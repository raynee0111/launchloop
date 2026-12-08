// Optional, local-only API proxy. Never expose this service publicly without auth/rate limits.
import http from 'node:http';
const key=process.env.ANTHROPIC_API_KEY,model=process.env.ANTHROPIC_MODEL;
const port=Number(process.env.API_PORT||8787);
const allowed=new Set(['http://127.0.0.1:5173','http://localhost:5173','http://127.0.0.1:4173','http://localhost:4173']);
let inFlight=0;
function send(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(body));}
http.createServer(async(req,res)=>{
 if(req.url==='/api/health'&&req.method==='GET')return send(res,200,{configured:!!(key&&model),mode:'local-only'});
 if(req.url!=='/api/strategy'||req.method!=='POST')return send(res,404,{error:'Not found'});
 if(req.headers.origin&&!allowed.has(req.headers.origin))return send(res,403,{error:'Origin not allowed'});
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return send(res,415,{error:'JSON required'});
 if(!key||!model)return send(res,503,{error:'Optional AI is not configured'});
 if(inFlight>=2)return send(res,429,{error:'Too many concurrent requests'});
 inFlight++;
 try{
  let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>24000){send(res,413,{error:'Body too large'});return;}}
  let prompt;try{({prompt}=JSON.parse(body));}catch{return send(res,400,{error:'Invalid JSON'});}
  if(typeof prompt!=='string'||!prompt.trim()||prompt.length>16000)return send(res,400,{error:'Invalid prompt'});
  const upstream=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},body:JSON.stringify({model,max_tokens:1600,messages:[{role:'user',content:prompt}]}),signal:AbortSignal.timeout(20000)});
  if(!upstream.ok)return send(res,502,{error:'AI provider request failed'});
  const data=await upstream.json(),text=data.content?.filter(c=>c.type==='text').map(c=>c.text).join('\n');
  if(!text)return send(res,502,{error:'Empty AI provider response'});return send(res,200,{text});
 }catch{return send(res,502,{error:'AI service unavailable'});}finally{inFlight--;}
}).listen(port,'127.0.0.1',()=>console.log(`LaunchLoop local API on 127.0.0.1:${port} (${key&&model?'AI configured':'template mode'})`));
