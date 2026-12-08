// Pure, deterministic decision support. Inputs are assumptions, not causal estimates.
export const DEMO_ROWS = [
  {channel:'Instagram',market:'US',min:500,max:6000,ceiling:290,half:2500,downside:.72,upside:1.22},
  {channel:'TikTok',market:'US',min:500,max:5500,ceiling:370,half:3400,downside:.55,upside:1.35},
  {channel:'YouTube',market:'US',min:300,max:4500,ceiling:235,half:2100,downside:.82,upside:1.16},
  {channel:'Instagram',market:'UK',min:200,max:3500,ceiling:170,half:1400,downside:.75,upside:1.25},
];
export const ROW_FIELDS=['channel','market','min','max','ceiling','half','downside','upside'];
const finite=n=>typeof n==='number'&&Number.isFinite(n);
export function parseRows(csv) {
  const lines=csv.trim().split(/\r?\n/).filter(l=>l.trim());
  if(lines[0]?.trim()!==ROW_FIELDS.join(',')) throw Error('CSV header must be '+ROW_FIELDS.join(','));
  return lines.slice(1).map((line,i)=>{
    const cells=line.split(',').map(x=>x.trim());
    if(cells.length!==8||cells.some(x=>!x)) throw Error(`Row ${i+2}: expected eight nonempty fields (no quoted commas).`);
    return Object.fromEntries(ROW_FIELDS.map((k,j)=>[k,j<2?cells[j]:Number(cells[j])]));
  });
}
export const rowsToCsv=rows=>[ROW_FIELDS.join(','),...rows.map(r=>ROW_FIELDS.map(k=>r[k]).join(','))].join('\n');
export function validate(rows,budget,risk=0){
  if(!Array.isArray(rows)||!rows.length||rows.length>30)throw Error('Provide 1–30 channel/market rows.');
  if(!Number.isInteger(budget)||budget<1||budget>100000)throw Error('Budget must be a whole USD amount from 1 to 100,000.');
  if(!finite(risk)||risk<0||risk>1)throw Error('Risk weight must be 0–1.');
  const keys=new Set();
  for(const r of rows){
    if(!r.channel?.trim()||!r.market?.trim())throw Error('Channel and market required.');
    const key=JSON.stringify([r.channel.toLowerCase(),r.market.toLowerCase()]); if(keys.has(key))throw Error('Duplicate channel/market: '+r.channel+' / '+r.market);keys.add(key);
    if(!Number.isInteger(r.min)||!Number.isInteger(r.max)||r.min<0||r.max<r.min||r.max>100000)throw Error('Spend limits must be whole USD, 0 ≤ min ≤ max ≤ 100,000.');
    if(!finite(r.ceiling)||r.ceiling<=0||r.ceiling>1e9||!finite(r.half)||r.half<=0||r.half>1e9)throw Error('Ceiling and half-saturation spend must be positive and ≤ 1 billion.');
    if(!finite(r.downside)||r.downside<0||r.downside>1||!finite(r.upside)||r.upside<1||r.upside>3)throw Error('Downside multiplier must be 0–1 and upside 1–3.');
  }
  if(rows.reduce((s,r)=>s+r.min,0)>budget||rows.reduce((s,r)=>s+r.max,0)<budget)throw Error('Infeasible budget: sum of minimums must not exceed budget, and sum of maximums must cover it.');
}
export const response=(r,spend)=>r.ceiling*spend/(r.half+spend);
const weighted=(r,risk)=>1-risk+risk*r.downside;
// Marginal response for the next dollar; stable formula avoids cancellation.
const marginal=(r,s,risk)=>r.ceiling*r.half/((r.half+s)*(r.half+s+1))*weighted(r,risk);
function allocate(rows,budget,risk,baseline=false){
  const spends=rows.map(r=>r.min);let remaining=budget-spends.reduce((a,b)=>a+b,0);
  while(remaining-- >0){
    let best=-1, score=-Infinity;
    for(let i=0;i<rows.length;i++)if(spends[i]<rows[i].max){
      const v=baseline?-spends[i]:marginal(rows[i],spends[i],risk);
      if(v>score){score=v;best=i;}
    }
    if(best<0)throw Error('Infeasible allocation');spends[best]++;
  }
  return spends;
}
export function summarize(rows,spends){
  return rows.reduce((s,r,i)=>{const y=response(r,spends[i]);return {low:s.low+y*r.downside,mid:s.mid+y,high:s.high+y*r.upside,spend:s.spend+spends[i]};},{low:0,mid:0,high:0,spend:0});
}
export function optimize(rows,budget,risk=0){
  validate(rows,budget,risk);
  const baseline=allocate(rows,budget,risk,true), optimized=allocate(rows,budget,risk);
  const before=summarize(rows,baseline),after=summarize(rows,optimized);
  return {budget,risk,before,after,modeledLift:before.mid?(after.mid/before.mid-1)*100:null,
    downsideLift:before.low?(after.low/before.low-1)*100:null,
    allocation:rows.map((r,i)=>({...r,baseline:baseline[i],optimized:optimized[i],delta:optimized[i]-baseline[i],nextDollar:marginal(r,optimized[i],risk)}))};
}
export function wilson(success,n,z=1.959963984540054){
  if(!Number.isInteger(n)||n<1||!Number.isInteger(success)||success<0||success>n)throw Error('Counts must be integers with 0 ≤ conversions ≤ visitors, visitors ≥ 1.');
  const p=success/n,z2=z*z,d=1+z2/n,c=(p+z2/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z2/(4*n*n))/d;
  return {p,low:success===0?0:Math.max(0,c-h),high:success===n?1:Math.min(1,c+h)};
}
// Newcombe score interval for independent proportions (treatment minus control).
export function experimentResult({controlN,controlY,treatmentN,treatmentY,mde,randomized=false,fixedHorizon=false}){
  if(!finite(mde)||mde<=0||mde>=1)throw Error('Minimum meaningful absolute lift must be between 0 and 100 percentage points.');
  const a=wilson(controlY,controlN),b=wilson(treatmentY,treatmentN),diff=b.p-a.p;
  const low=diff-Math.hypot(b.p-b.low,a.high-a.p),high=diff+Math.hypot(b.high-b.p,a.p-a.low);
  let verdict='Inconclusive';
  if(!randomized||!fixedHorizon)verdict='Evidence gate blocked';
  else if(low>=mde)verdict='Eligible for human scale review';
  else if(high<0)verdict='Evidence of harm — review';
  else if(high<mde)verdict='Meaningful lift not supported';
  return {control:a.p,treatment:b.p,diff,low,high,verdict,randomized,fixedHorizon,mde};
}
export function sampleSize(p,mde){
  if(!finite(p)||!finite(mde)||p<=0||mde<=0||p+mde>=1)throw Error('Baseline and lift must be positive and sum to less than 100%.');
  const q=p+mde,avg=(p+q)/2;
  return Math.ceil((1.959964*Math.sqrt(2*avg*(1-avg))+.841621*Math.sqrt(p*(1-p)+q*(1-q)))**2/mde**2);
}
export function createDecision({result,rows,source,campaignId,approval,note,now=new Date().toISOString(),id=globalThis.crypto.randomUUID()}){
  if(!['proposed','approved','rejected'].includes(approval))throw Error('Invalid decision status');
  if(!note?.trim())throw Error('A decision rationale is required.');
  if(!source?.trim())throw Error('Assumption provenance is required.');
  return {schemaVersion:1,id,createdAt:now,campaignId:campaignId||null,source,note:note.trim(),approval,rows:structuredClone(rows),result:structuredClone(result),warning:'Modeled outcomes, not measured or causal; approval is local documentation only.'};
}
