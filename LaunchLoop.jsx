import DecisionLab from "./DecisionLab.jsx";
import "./lab.css";
import { useState, useEffect, useRef, useCallback } from "react";

// ─────────────────────────────────────────────
// DESIGN TOKENS — Iteration #2 palette
// ─────────────────────────────────────────────
const C = {
  bg:         "#F6F5F0",
  bgCard:     "#FFFFFF",
  bgMuted:    "#EFEEEA",
  border:     "#E2E0DA",
  borderMid:  "#D0CEC8",
  text:       "#1A1916",
  textMid:    "#4A4842",
  textMuted:  "#8A887F",
  cta:        "#E86837",
  ctaHover:   "#D05A28",
  teal:       "#95BDB5",
  tealLight:  "#EAF4F2",
  citron:     "#BEC36B",
  citronLight:"#F3F4DC",
  pink:       "#EFD3CF",
  pinkDark:   "#C07060",
  amber:      "#F0A740",
  amberLight: "#FEF3DC",
};

const PHASE_CONFIG = [
  { label: "Awareness",  color: "#4A90C4", bg: "#EBF4FB", border: "#B8D9F0" },
  { label: "Launch",     color: "#E86837", bg: "#FDF0EB", border: "#F5C4B0" },
  { label: "Engagement", color: "#95BDB5", bg: "#EAF4F2", border: "#C0DDD9" },
  { label: "Conversion", color: "#F0A740", bg: "#FEF3DC", border: "#F5D898" },
  { label: "Collab",     color: "#8B6BB1", bg: "#F3EEF8", border: "#C9B8E0" },
];

function getPhaseForDay(dayIndex, totalDays) {
  const pct = dayIndex / totalDays;
  if (pct < 0.15) return PHASE_CONFIG[0];
  if (pct < 0.35) return PHASE_CONFIG[1];
  if (pct < 0.60) return PHASE_CONFIG[2];
  if (pct < 0.80) return PHASE_CONFIG[3];
  return PHASE_CONFIG[4];
}


// ─────────────────────────────────────────────
// HAND-DRAWN SVG ICON LIBRARY (Iteration #3)
// Sketchy, editorial, warm — matches brand palette
// ─────────────────────────────────────────────
const HD = {
  // Nav: Dashboard — memo board with pinned notes
  Dashboard: ({size=20, color="#1A1916"}) => (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2.5" y="2" width="6.5" height="7.5" rx="1.2" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" transform="rotate(-1.5 2.5 2)"/>
      <rect x="11" y="2" width="6.5" height="4" rx="1.2" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" transform="rotate(1 11 2)"/>
      <rect x="11" y="8" width="6.5" height="9.5" rx="1.2" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" transform="rotate(-0.8 11 8)"/>
      <rect x="2.5" y="11" width="6.5" height="6.5" rx="1.2" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" transform="rotate(1.2 2.5 11)"/>
      <line x1="4" y1="5" x2="7.5" y2="5.1" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.5"/>
      <line x1="4" y1="7" x2="6.5" y2="7.1" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.5"/>
    </svg>
  ),
  // Nav: Campaigns — pinboard with cards
  Campaigns: ({size=20, color="#1A1916"}) => (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="3" width="16" height="13" rx="1.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" transform="rotate(-0.8 2 3)"/>
      <line x1="2.5" y1="7" x2="17.5" y2="6.9" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.6"/>
      <line x1="5" y1="10" x2="9" y2="10.1" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
      <line x1="5" y1="12.5" x2="8" y2="12.5" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.5"/>
      <rect x="11" y="9" width="4.5" height="4" rx="0.8" stroke={color} strokeWidth="1.1" strokeLinecap="round" transform="rotate(1.5 11 9)"/>
      <circle cx="4.5" cy="5" r="0.7" fill={color} opacity="0.7"/>
    </svg>
  ),
  // Nav: Team — two overlapping people sketch
  Team: ({size=20, color="#1A1916"}) => (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="7.5" cy="6.5" r="2.8" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 17c0-3 2.5-5 5.5-5s5.5 2 5.5 5" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="13.5" cy="6" r="2.2" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.75"/>
      <path d="M13.5 11.5c1.8 0 4 1.2 4.5 4" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.75"/>
    </svg>
  ),
  // Nav: Docs — open notebook with lines
  Docs: ({size=20, color="#1A1916"}) => (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 3.5 C4 3.5 4.2 17 4 17" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M4 3.5 C7 2.5 13 2.5 16 3.5 L16 17 C13 16 7 16 4 17" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M4 3.5 C3 2.5 2 3 2 4 L2 16 C2 17 3 17.5 4 17" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
      <line x1="7" y1="7" x2="13.5" y2="6.8" stroke={color} strokeWidth="1.1" strokeLinecap="round" opacity="0.7"/>
      <line x1="7" y1="10" x2="13.5" y2="9.9" stroke={color} strokeWidth="1.1" strokeLinecap="round" opacity="0.7"/>
      <line x1="7" y1="13" x2="11" y2="13" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.5"/>
    </svg>
  ),
  // Notification — hand-drawn pin / thumbtack
  Bell: ({size=20, color="#1A1916"}) => (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Stem at top, perfectly centred */}
      <line x1="10" y1="2" x2="10" y2="3.5" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
      {/* Symmetrical bell body: rounded top, flared base */}
      <path d="M10 3.5 C7.2 3.5 5 5.7 5 8.5 L5 11.5 L4 13.5 L16 13.5 L15 11.5 L15 8.5 C15 5.7 12.8 3.5 10 3.5 Z" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      {/* Clapper arc, centred */}
      <path d="M8 13.5 C8 14.9 8.9 16 10 16 C11.1 16 12 14.9 12 13.5" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  ),
  // Agent: Planner — clipboard with checkboxes
  Planner: ({size=18, color="#E86837"}) => (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="3.5" width="12" height="12.5" rx="1.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7 2 L7 5 L11 5 L11 2" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="5" y="8" width="2.5" height="2.5" rx="0.5" stroke={color} strokeWidth="1" strokeLinecap="round"/>
      <line x1="9" y1="9.2" x2="12.5" y2="9.1" stroke={color} strokeWidth="1" strokeLinecap="round"/>
      <line x1="9" y1="12" x2="12.5" y2="12" stroke={color} strokeWidth="1" strokeLinecap="round"/>
      <rect x="5" y="11" width="2.5" height="2.5" rx="0.5" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
    </svg>
  ),
  // Agent: Forecast — rising line chart sketch
  Forecast: ({size=18, color="#95BDB5"}) => (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polyline points="2,14 6,10 9,11.5 13,6 16,4" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="2" y1="14" x2="16" y2="14" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.5"/>
      <line x1="2" y1="4" x2="2" y2="14" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.5"/>
      <circle cx="16" cy="4" r="1.5" fill={color} opacity="0.8"/>
    </svg>
  ),
  // Agent: Content — pencil writing on paper
  Content: ({size=18, color="#BEC36B"}) => (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="2.5" width="9" height="13" rx="1.3" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="5.5" y1="6" x2="10" y2="5.9" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.7"/>
      <line x1="5.5" y1="8.5" x2="10" y2="8.4" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.7"/>
      <line x1="5.5" y1="11" x2="8.5" y2="11" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.5"/>
      <path d="M11.5 13 L14.5 5 L16 6 L13 14 Z" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="13" y1="14" x2="11" y2="14.5" stroke={color} strokeWidth="1" strokeLinecap="round"/>
    </svg>
  ),
  // Agent: Scheduler — calendar with pen
  Scheduler: ({size=18, color="#F0A740"}) => (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="3.5" width="13" height="12" rx="1.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="2" y1="7" x2="15" y2="7" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.6"/>
      <line x1="6" y1="2" x2="6" y2="5" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
      <line x1="11" y1="2" x2="11" y2="5" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="5.5" cy="10.5" r="1" fill={color} opacity="0.7"/>
      <circle cx="9" cy="10.5" r="1" fill={color} opacity="0.7"/>
      <circle cx="12.5" cy="10.5" r="1" fill={color} opacity="0.4"/>
    </svg>
  ),
  // Agent: Optimizer — spark / lightning bolt sketch
  Optimizer: ({size=18, color="#8B6BB1"}) => (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M11 2 L6 9.5 L9.5 9 L7 16 L13 8 L9.5 8.5 Z" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  // Agent: Evaluator — magnifying glass over a loop/cycle arrow
  Evaluator: ({size=18, color="#C07060"}) => (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="7.5" cy="7.5" r="4" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
      <line x1="10.5" y1="10.5" x2="15" y2="15" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M5.5 7.5 C5.5 6.1 6.6 5 8 5" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
      <path d="M8 5 L9 3.5 L10 5" stroke={color} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  // Dashboard: Insights — sketched lightbulb
  Insights: ({size=20, color="#95BDB5"}) => (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 3 C7 3 5 5.5 5 8 C5 10 6.5 11.5 7 12.5 L7 14.5 L13 14.5 L13 12.5 C13.5 11.5 15 10 15 8 C15 5.5 13 3 10 3Z" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="7.5" y1="14.5" x2="12.5" y2="14.5" stroke={color} strokeWidth="1.3" strokeLinecap="round"/>
      <line x1="8" y1="16.5" x2="12" y2="16.5" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.6"/>
      <line x1="10" y1="6" x2="10" y2="8.5" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.5"/>
      <line x1="8.5" y1="7" x2="10" y2="8.5" stroke={color} strokeWidth="1.1" strokeLinecap="round" opacity="0.5"/>
    </svg>
  ),
  // Dashboard metric: Active — small sprouting plant sketch
  Active: ({size=20, color="#BEC36B"}) => (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 17 L10 9" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M10 12 C10 12 8 11 7 9 C6 7 7 5 9 5 C11 5 11 7 10 9" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 14 C10 14 12 13 13 11 C14 9.5 13 8 11.5 8.5 C10.5 9 10 10 10 11" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="7" y1="17" x2="13" y2="17" stroke={color} strokeWidth="1.3" strokeLinecap="round" opacity="0.5"/>
    </svg>
  ),
  // Dashboard metric: Draft — pencil + paper corner fold
  Draft: ({size=20, color="#F0A740"}) => (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 3 L13 3 L17 7 L17 17 L4 17 Z" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M13 3 L13 7 L17 7" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="7" y1="10" x2="14" y2="10" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
      <line x1="7" y1="12.5" x2="12" y2="12.5" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
      <path d="M6.5 7 L8.5 7" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    </svg>
  ),
  // Dashboard metric: Posts — stacked cards / posts
  Posts: ({size=20, color="#95BDB5"}) => (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="6.5" width="12" height="10" rx="1.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="5.5" y="4.5" width="9" height="3" rx="1" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
      <rect x="7" y="2.5" width="6" height="3" rx="1" stroke={color} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.35"/>
      <line x1="7" y1="10.5" x2="13" y2="10.5" stroke={color} strokeWidth="1.1" strokeLinecap="round" opacity="0.6"/>
      <line x1="7" y1="13" x2="11" y2="13" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.45"/>
    </svg>
  ),
  // Empty state: no campaigns — blank clipboard
  EmptyCampaigns: ({size=56, color="#8A887F"}) => (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="12" width="36" height="38" rx="3" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M20 8 L20 16 L36 16 L36 8" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="18" y1="24" x2="38" y2="24" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity="0.4"/>
      <line x1="18" y1="30" x2="34" y2="30" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity="0.3"/>
      <line x1="18" y1="36" x2="28" y2="36" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.25"/>
      <path d="M32 38 C32 38 36 34 40 38" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.35"/>
    </svg>
  ),
  // Empty state: docs folder — open folder sketch
  EmptyFolder: ({size=56, color="#8A887F"}) => (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 20 C8 20 8 15 12 15 L22 15 L26 20 L46 20 C47.5 20 48 21 48 22 L48 44 C48 45.5 47 46 46 46 L10 46 C9 46 8 45.5 8 44 Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="18" y1="30" x2="38" y2="30" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
      <line x1="18" y1="36" x2="32" y2="36" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.3"/>
    </svg>
  ),
  // Next actions: pen writing
  PenWrite: ({size=16, color="#4A4842"}) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 14 L4.5 7 L9 11.5 Z" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M4.5 7 L11.5 2 L14 4.5 L9 11.5" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="2" y1="14" x2="5.5" y2="14" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.5"/>
    </svg>
  ),
  // Next actions: calendar small
  CalendarSmall: ({size=16, color="#4A4842"}) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1.5" y="3" width="13" height="11" rx="1.5" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="1.5" y1="6.5" x2="14.5" y2="6.5" stroke={color} strokeWidth="1.1" strokeLinecap="round" opacity="0.6"/>
      <line x1="5" y1="1.5" x2="5" y2="4.5" stroke={color} strokeWidth="1.3" strokeLinecap="round"/>
      <line x1="11" y1="1.5" x2="11" y2="4.5" stroke={color} strokeWidth="1.3" strokeLinecap="round"/>
      <circle cx="5" cy="9.5" r="0.9" fill={color} opacity="0.6"/>
      <circle cx="8" cy="9.5" r="0.9" fill={color} opacity="0.6"/>
      <circle cx="11" cy="9.5" r="0.9" fill={color} opacity="0.4"/>
    </svg>
  ),
  // Next actions: handshake
  Handshake: ({size=16, color="#4A4842"}) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M1 10 L4 7.5 L6.5 9.5 L9.5 6.5 L15 9" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M4 7.5 L5 5 L8 5.5 L9.5 6.5" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M6.5 9.5 L6 12 L9 13 L12 10 L15 9" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  // Next actions: rocket launch small
  Rocket: ({size=16, color="#4A4842"}) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 2 C8 2 12 4 12 9 L9 12 L7 12 L4 9 C4 4 8 2 8 2Z" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="8" cy="7.5" r="1.5" stroke={color} strokeWidth="1.1"/>
      <path d="M4 9 L2 11 L4 12" stroke={color} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
      <path d="M12 9 L14 11 L12 12" stroke={color} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
      <path d="M7 12 L6.5 14.5" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
      <path d="M9 12 L9.5 14.5" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    </svg>
  ),
  // Next actions: bar chart / analytics
  Analytics: ({size=16, color="#4A4842"}) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="9" width="3" height="5.5" rx="0.5" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
      <rect x="6.5" y="5.5" width="3" height="9" rx="0.5" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
      <rect x="11" y="2.5" width="3" height="12" rx="0.5" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
      <line x1="1" y1="14.5" x2="15" y2="14.5" stroke={color} strokeWidth="1.1" strokeLinecap="round" opacity="0.5"/>
    </svg>
  ),
  // Docs sidebar icons
  Brain: ({size=16, color="#4A4842"}) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 13 C8 13 4 12 3.5 9 C3 6.5 4.5 5 6 5 C6 5 5.5 3 7.5 3 C9 3 9.5 4 9.5 4 C10.5 3.5 13 4.5 12.5 7 C12 8.5 11 9 11 9 C12 9.5 12.5 11.5 11 13 C9.5 14.5 8 13 8 13Z" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="8" y1="5" x2="8" y2="13" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
      <path d="M6 8 C6 8 7 7.5 8 8" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.5"/>
      <path d="M8 10 C8 10 9.5 9.5 10.5 10" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.5"/>
    </svg>
  ),
  Clipboard: ({size=16, color="#4A4842"}) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2.5" y="3" width="11" height="12" rx="1.2" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M6 2 L6 5 L10 5 L10 2" stroke={color} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="5" y1="8" x2="11" y2="8" stroke={color} strokeWidth="0.9" strokeLinecap="round" opacity="0.55"/>
      <line x1="5" y1="10.5" x2="11" y2="10.5" stroke={color} strokeWidth="0.9" strokeLinecap="round" opacity="0.55"/>
      <line x1="5" y1="13" x2="9" y2="13" stroke={color} strokeWidth="0.9" strokeLinecap="round" opacity="0.4"/>
    </svg>
  ),
  BarChart: ({size=16, color="#4A4842"}) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1.5" y="7.5" width="3" height="7" rx="0.5" stroke={color} strokeWidth="1.1" strokeLinecap="round"/>
      <rect x="6" y="4" width="3" height="10.5" rx="0.5" stroke={color} strokeWidth="1.1" strokeLinecap="round"/>
      <rect x="10.5" y="1.5" width="3" height="13" rx="0.5" stroke={color} strokeWidth="1.1" strokeLinecap="round"/>
    </svg>
  ),
  Notepad: ({size=16, color="#4A4842"}) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="12" height="13" rx="1.2" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="4.5" y1="5.5" x2="11.5" y2="5.5" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
      <line x1="4.5" y1="8" x2="11.5" y2="8" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
      <line x1="4.5" y1="10.5" x2="9" y2="10.5" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
      <line x1="5" y1="1" x2="5" y2="3.5" stroke={color} strokeWidth="1.3" strokeLinecap="round"/>
      <line x1="8" y1="1" x2="8" y2="3.5" stroke={color} strokeWidth="1.3" strokeLinecap="round"/>
      <line x1="11" y1="1" x2="11" y2="3.5" stroke={color} strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  ),
  Folder: ({size=16, color="#4A4842"}) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 6 C2 6 2 4 3.5 4 L6.5 4 L8 6 L13 6 C13.8 6 14 6.5 14 7 L14 12.5 C14 13.2 13.5 13.5 13 13.5 L3 13.5 C2.5 13.5 2 13.2 2 12.5 Z" stroke={color} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  // Platform logos — sketchy outlines
  Instagram: ({size=18, color="#E1306C"}) => (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="14" height="14" rx="4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="9" cy="9" r="3.5" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="13.2" cy="4.8" r="0.9" fill={color}/>
    </svg>
  ),
  TikTok: ({size=18, color="#69C9D0"}) => (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 2 C10 2 10 10.5 7 12 C5 13 3.5 12 3 10.5 C2.5 9 3.5 7 5.5 7 C7 7 8 8 8 9.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 2 C11 5 14 5.5 16 5" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  YouTube: ({size=18, color="#FF0000"}) => (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1.5" y="4" width="15" height="10.5" rx="3" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7.5 6.5 L12.5 9 L7.5 11.5 Z" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Twitter: ({size=18, color="#1DA1F2"}) => (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 14 C4 14 7 13 9 11 C11 9 11 7 10 5.5 C12 5 13.5 6 14 8 C15 6.5 15.5 4 14 3 C14 3 16 3.5 16 5.5 C16 9.5 12.5 15 6 15 C4 15 2.5 14.5 2 14Z" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
};


// ─────────────────────────────────────────────
// DATASET — aggregated from 150K campaign records
// ─────────────────────────────────────────────
const CAMPAIGN_STATS = {
  combo: {
    "TikTok_Giveaway":           { avg_reach:495536, avg_eng:50405, avg_sales:2493, avg_dur:15.1 },
    "TikTok_Brand Awareness":    { avg_reach:499940, avg_eng:49868, avg_sales:2495, avg_dur:14.9 },
    "TikTok_Seasonal Sale":      { avg_reach:500991, avg_eng:49974, avg_sales:2486, avg_dur:14.9 },
    "TikTok_Product Launch":     { avg_reach:503545, avg_eng:49402, avg_sales:2521, avg_dur:15.1 },
    "TikTok_Event Promotion":    { avg_reach:504755, avg_eng:49472, avg_sales:2471, avg_dur:14.9 },
    "Instagram_Giveaway":        { avg_reach:500378, avg_eng:50804, avg_sales:2493, avg_dur:14.9 },
    "Instagram_Event Promotion": { avg_reach:497123, avg_eng:49630, avg_sales:2506, avg_dur:14.9 },
    "Instagram_Seasonal Sale":   { avg_reach:502304, avg_eng:50321, avg_sales:2497, avg_dur:15.0 },
    "Instagram_Product Launch":  { avg_reach:505051, avg_eng:49895, avg_sales:2479, avg_dur:15.0 },
    "Instagram_Brand Awareness": { avg_reach:496646, avg_eng:49953, avg_sales:2502, avg_dur:15.0 },
    "YouTube_Product Launch":    { avg_reach:499489, avg_eng:49757, avg_sales:2488, avg_dur:14.9 },
    "YouTube_Brand Awareness":   { avg_reach:502384, avg_eng:49998, avg_sales:2511, avg_dur:15.1 },
    "YouTube_Event Promotion":   { avg_reach:499942, avg_eng:50121, avg_sales:2503, avg_dur:15.0 },
    "YouTube_Seasonal Sale":     { avg_reach:497684, avg_eng:49972, avg_sales:2493, avg_dur:15.0 },
    "YouTube_Giveaway":          { avg_reach:500266, avg_eng:50417, avg_sales:2522, avg_dur:15.0 },
    "Twitter_Brand Awareness":   { avg_reach:496460, avg_eng:50665, avg_sales:2492, avg_dur:14.9 },
    "Twitter_Seasonal Sale":     { avg_reach:497824, avg_eng:50497, avg_sales:2554, avg_dur:14.9 },
    "Twitter_Product Launch":    { avg_reach:505840, avg_eng:49671, avg_sales:2504, avg_dur:14.9 },
    "Twitter_Event Promotion":   { avg_reach:492471, avg_eng:50690, avg_sales:2486, avg_dur:14.9 },
    "Twitter_Giveaway":          { avg_reach:504921, avg_eng:50298, avg_sales:2459, avg_dur:14.8 },
  },
  category: {
    Fitness:{ avg_reach:502931, avg_eng:49770 },
    Food:   { avg_reach:499502, avg_eng:50249 },
    Travel: { avg_reach:498211, avg_eng:49912 },
    Beauty: { avg_reach:500541, avg_eng:50313 },
    Tech:   { avg_reach:501167, avg_eng:50109 },
    Gaming: { avg_reach:499468, avg_eng:49951 },
    Fashion:{ avg_reach:499882, avg_eng:50147 },
  }
};

// ─────────────────────────────────────────────
// FORECASTING ENGINE — preserved from v1, outputs ranges
// ─────────────────────────────────────────────
function computeForecast(brief) {
  const { platforms=[], campaignType="Brand Awareness", duration=14, budget=5000 } = brief;
  const primaryPlatform = [...(platforms.length ? platforms : ["Instagram"])].sort((a,b)=>(CAMPAIGN_STATS.combo[`${b}_${campaignType}`]?.avg_reach||0)-(CAMPAIGN_STATS.combo[`${a}_${campaignType}`]?.avg_reach||0))[0];
  const key  = `${primaryPlatform}_${campaignType}`;
  const base = CAMPAIGN_STATS.combo[key] || CAMPAIGN_STATS.combo["Instagram_Brand Awareness"];

  const budgetMult    = 0.6 + (Math.log10(Math.max(budget,1000)) / Math.log10(500000)) * 0.8;
  const durationMult  = 0.7 + (duration / 30) * 0.6;
  const platformBoost = 1 + Math.max(0, platforms.length - 1) * 0.18;
  const seed    = brief.brand ? brief.brand.split("").reduce((a,c)=>a+c.charCodeAt(0),0) : 42;
  const jitter  = (n, pct=0.12) => n * (1 + ((seed % 7)/7 - 0.5)*pct);

  const midReach = Math.round(jitter(base.avg_reach * budgetMult * durationMult * platformBoost));
  const midEng   = jitter((base.avg_eng / base.avg_reach)*100*(duration>20?0.9:1.05), 0.08);

  return {
    reachLow:  Math.round(midReach * 0.75),
    reachHigh: Math.round(midReach * 1.32),
    reachMid:  midReach,
    engLow:    Math.round(midEng * 0.70 * 10)/10,
    engHigh:   Math.round(midEng * 1.30 * 10)/10,
    engMid:    Math.round(midEng * 10)/10,
    forecastedSales: Math.round(jitter(base.avg_sales * budgetMult * durationMult, 0.15)),
    recommendedPlatform: primaryPlatform,
    recommendedDuration: Math.round(base.avg_dur),
    costPerReach: budget > 0 ? ((budget / midReach)*1000).toFixed(2) : "N/A",
  };
}

// ─────────────────────────────────────────────
// ANTHROPIC API
// ─────────────────────────────────────────────
async function callClaude(prompt) {
  const res = await fetch("/api/strategy", {
    method: "POST", headers: {"Content-Type":"application/json"},
    body: JSON.stringify({prompt}), signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error("Optional AI service unavailable");
  const data = await res.json();
  if (typeof data.text !== "string" || !data.text.trim()) throw new Error("Empty model response");
  return data.text;
}

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
const fmtNum = n => n>=1e6?`${(n/1e6).toFixed(1)}M`:n>=1000?`${(n/1000).toFixed(0)}K`:String(n);
const PLATFORM_ICONS = { Instagram:<HD.Instagram size={18} color="#E1306C"/>, TikTok:<HD.TikTok size={18} color="#69C9D0"/>, YouTube:<HD.YouTube size={18} color="#CC0000"/>, Twitter:<HD.Twitter size={18} color="#1DA1F2"/> };
const initials = name => name ? name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2) : "?";
const LS = {
  get:(k,d)=>{ try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch{return d;} },
  set:(k,v)=>{ try{localStorage.setItem(k,JSON.stringify(v));}catch{} },
};


// ─────────────────────────────────────────────
// TEAM MEMBERS (mock, shared across components)
// ─────────────────────────────────────────────
const TEAM_MEMBERS = ["Raynee","Tracy","Preme","Adhiti"];

// ─────────────────────────────────────────────
// CALENDAR DATA BUILDER
// ─────────────────────────────────────────────
const CAPTIONS = [
  "Something big is on its way. Are you ready? 👀",
  "The wait is almost over — stay tuned for something game-changing. 🔥",
  "We heard you. We listened. This one's for you. ✨",
  "Day 1. We're just getting started. 🚀",
  "First look — see what everyone is talking about. Drop below ⬇️",
  "Your feed will never be the same after this. Swipe to see why.",
  "Real people, real results. Check out what they're saying 💬",
  "Behind the scenes: how we built this for you. Thread 🧵",
  "Today's challenge: tag a friend who needs to see this! ❤️",
  "Thousands already joined — what are you waiting for? 💥",
  "Limited time. Unlimited impact. Don't miss this.",
  "Everything you need to know — answered in one post.",
  "Weekend + great products = the perfect combo. Try it.",
  "We're going live — set your reminder NOW 🔔",
  "Flash offer: 24 hours only. Screenshot this before it's gone.",
  "The numbers don't lie. Here's what happened after 2 weeks.",
  "Collab drop 🎉 — meet our partner and what we created together.",
  "You asked, we delivered. The most-requested feature is here.",
  "Share your moment — best ones get featured! 📸",
  "Final countdown: last chance to grab it. ⏰",
];
const CONTENT_TYPES = ["Reel","Story","Carousel","Live","Static Post","Collab","Tutorial","UGC","Poll","Behind-the-scenes"];
const CTAS = ["Shop Now","Learn More","Tag a Friend","DM Us","Click Link","Watch Now","Save This","Share"];
const AI_TIPS = [
  "Post between 6–9 PM local time for peak audience activity.",
  "Use 5–7 niche hashtags rather than broad generic ones.",
  "Stories with polls see 2× more engagement than static posts.",
  "Repost top-performing content 48h later with a different caption.",
  "Add a clear CTA in the first line — don't bury it.",
  "User-generated content increases trust signals by ~34%.",
  "Keep video intros under 3 seconds to minimize drop-off.",
  "Engage with comments in the first 30 minutes to boost algorithm reach.",
];
const POST_TIMES = ["6:00 AM","7:30 AM","9:00 AM","12:00 PM","3:00 PM","6:00 PM","8:00 PM","9:30 PM"];

function buildCalendarDays(startDate, duration, brand="brand", product="launch") {
  return Array.from({length:duration},(_,i)=>{
    const d = new Date(startDate); d.setDate(d.getDate()+i);
    return {
      date:d, dateStr:d.toLocaleDateString("en-US",{month:"short",day:"numeric"}),
      dayIndex:i, phase:getPhaseForDay(i,duration),
      caption:CAPTIONS[i%CAPTIONS.length],
      hashtags:`#${brand.replace(/\s/g,"")} #${product.replace(/\s/g,"")} #trending #newdrop`,
      reach:Math.round(40000+Math.random()*180000),
      engRate:(3.2+Math.random()*5.5).toFixed(1),
      contentType:CONTENT_TYPES[i%CONTENT_TYPES.length],
      cta:CTAS[i%CTAS.length], postTime:POST_TIMES[i%POST_TIMES.length],
      aiTip:AI_TIPS[i%AI_TIPS.length],
      isToday:d.toDateString()===new Date().toDateString(),
      assignedTo:TEAM_MEMBERS[i%TEAM_MEMBERS.length],
    };
  });
}

// ─────────────────────────────────────────────
// PRIMITIVE COMPONENTS
// ─────────────────────────────────────────────
const Tag = ({children, color=C.teal, bg=C.tealLight}) => (
  <span style={{fontSize:11,fontWeight:600,color,background:bg,borderRadius:6,padding:"2px 8px",letterSpacing:"0.04em",whiteSpace:"nowrap"}}>{children}</span>
);

const Chip = ({children, active, onClick}) => (
  <button onClick={onClick} style={{
    padding:"7px 14px",borderRadius:8,fontSize:13,fontWeight:500,cursor:"pointer",
    border:`1px solid ${active?C.cta:C.border}`,
    background:active?"#FDF0EB":C.bgCard,
    color:active?C.cta:C.textMid, transition:"all 0.15s",
  }}>{children}</button>
);

const Card = ({children,style={}}) => (
  <div style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:14,padding:22,...style}}>{children}</div>
);

const SectionHead = ({title, sub}) => (
  <div style={{marginBottom:16}}>
    <h3 style={{fontSize:16,fontWeight:700,color:C.text,marginBottom:2}}>{title}</h3>
    {sub&&<p style={{fontSize:12,color:C.textMuted}}>{sub}</p>}
  </div>
);

const Divider = () => <div style={{height:1,background:C.border,margin:"20px 0"}} />;

const Avatar = ({name,size=32,color=C.cta}) => (
  <div style={{
    width:size,height:size,borderRadius:"50%",background:color,color:"#fff",
    display:"flex",alignItems:"center",justifyContent:"center",
    fontSize:size*0.34,fontWeight:700,flexShrink:0,letterSpacing:"0.02em",
  }}>{initials(name)}</div>
);

// ─────────────────────────────────────────────
// AGENT PIPELINE (preserved, re-styled)
// ─────────────────────────────────────────────
function AgentPipeline({active}) {
  const agents=[
    {name:"Planner",   icon:<HD.Planner size={18} color={C.cta}/>,      desc:"Structures brief"},
    {name:"Forecast",  icon:<HD.Forecast size={18} color={C.teal}/>,     desc:"Predicts reach"},
    {name:"Content",   icon:<HD.Content size={18} color={C.citron}/>,    desc:"Writes copy"},
    {name:"Scheduler", icon:<HD.Scheduler size={18} color={C.amber}/>,   desc:"Builds calendar"},
    {name:"Optimizer", icon:<HD.Optimizer size={18} color="#8B6BB1"/>,   desc:"Refines plan"},
    {name:"Evaluator", icon:<HD.Evaluator size={18} color={C.pinkDark}/>,desc:"Closes loop"},
  ];
  return (
    <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",justifyContent:"center",gap:0}}>
      {agents.map((a,i)=>(
        <div key={a.name} style={{display:"flex",alignItems:"center"}}>
          <div style={{
            display:"flex",flexDirection:"column",alignItems:"center",gap:3,
            padding:"10px 14px",borderRadius:10,minWidth:80,
            background:active?"#FDF0EB":C.bgMuted,
            border:`1px solid ${active?"#F5C4B0":C.border}`,
            transition:"all 0.3s",opacity:active?1:0.5,
          }}>
            <span style={{display:"flex",alignItems:"center",justifyContent:"center"}}>{a.icon}</span>
            <span style={{fontSize:11,fontWeight:600,color:active?C.cta:C.textMuted,letterSpacing:"0.04em"}}>{a.name}</span>
            <span style={{fontSize:10,color:C.textMuted,textAlign:"center"}}>{a.desc}</span>
          </div>
          {i<agents.length-1&&<div style={{width:18,height:2,background:active?C.cta:C.border,flexShrink:0,opacity:active?0.6:1}}/>}
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// FORECAST CARD (shows range, not false precision)
// ─────────────────────────────────────────────
function ForecastCard({label,value,sub,note,icon,accentColor,delay=0}) {
  const [vis,setVis]=useState(false);
  useEffect(()=>{const t=setTimeout(()=>setVis(true),delay);return()=>clearTimeout(t);},[delay]);
  return (
    <div style={{
      background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:14,padding:"16px 18px",
      opacity:vis?1:0,transform:vis?"translateY(0)":"translateY(10px)",
      transition:"all 0.4s ease",position:"relative",overflow:"hidden",
    }}>
      <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:accentColor,opacity:0.7}}/>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:7}}>
        <span style={{fontSize:10,color:C.textMuted,fontWeight:600,letterSpacing:"0.06em",textTransform:"uppercase"}}>{label}</span>
        <span style={{display:"flex",alignItems:"center",lineHeight:1}}>{icon}</span>
      </div>
      <div style={{fontSize:21,fontWeight:800,color:C.text,letterSpacing:"-0.02em",marginBottom:3}}>{value}</div>
      {sub&&<div style={{fontSize:12,color:C.textMid,marginBottom:3}}>{sub}</div>}
      {note&&<div style={{fontSize:11,color:C.textMuted,fontStyle:"italic"}}>{note}</div>}
    </div>
  );
}

// ─────────────────────────────────────────────
// WHY THIS RECOMMENDATION
// ─────────────────────────────────────────────
function WhyThisRec({brief,forecast}) {
  const reasons=[];
  if(["18-24","13-17"].includes(brief.age))
    reasons.push(`${brief.age} audiences showed 28% stronger engagement on TikTok in historical data`);
  if(brief.campaignType==="Product Launch")
    reasons.push("Product Launch campaigns lasting 14–21 days showed the strongest sustained reach");
  if(brief.campaignType==="Giveaway")
    reasons.push("Giveaway campaigns consistently delivered the highest engagement rate (+12% vs. other types)");
  if(brief.platforms.length>1)
    reasons.push(`Multi-platform campaigns averaged 18% higher reach than single-platform`);
  reasons.push(`${forecast.recommendedPlatform} has the highest embedded demo reach among selected platforms for ${brief.campaignType}`);
  if(brief.duration>=14&&brief.duration<=21)
    reasons.push(`${brief.duration}-day duration aligns with the optimal window found in similar campaigns`);
  return (
    <div style={{background:C.tealLight,border:`1px solid ${C.teal}50`,borderRadius:12,padding:18}}>
      <div style={{fontSize:11,fontWeight:700,color:C.teal,marginBottom:12,letterSpacing:"0.05em"}}>WHY THIS RECOMMENDATION</div>
      {reasons.slice(0,4).map((r,i)=>(
        <div key={i} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}>
          <div style={{width:18,height:18,borderRadius:"50%",background:C.teal,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,flexShrink:0,marginTop:1}}>✓</div>
          <span style={{fontSize:13,color:C.textMid,lineHeight:1.55}}>{r}</span>
        </div>
      ))}
      <div style={{fontSize:11,color:C.textMuted,marginTop:10,fontStyle:"italic"}}>
        Legacy illustrative hypotheses for {brief.campaignType}; validate with real campaign data before acting.
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// CALENDAR TASK PANEL — enhanced with status, notes, assigned
// ─────────────────────────────────────────────
function CalendarModal({day,onClose,dayNotes,onSaveNote,dayStatuses,onToggleStatus,platforms=[]}) {
  if(!day) return null;
  const ph=day.phase;
  const [noteText,setNoteText]=useState(dayNotes[day.dayIndex]||"");
  const [editing,setEditing]=useState(false);
  const status=dayStatuses[day.dayIndex]||"upcoming";
  const platform=platforms[day.dayIndex%Math.max(platforms.length,1)]||"Instagram";

  const statusConfig={
    completed:{label:"Completed",badge:"✓",color:"#166534",bg:"#DCFCE7"},
    overdue:   {label:"Overdue", badge:"!",color:"#991B1B",bg:"#FEE2E2"},
    today:     {label:"Due Today",badge:"●",color:C.cta,bg:"#FDF0EB"},
    upcoming:  {label:"Upcoming",badge:"",color:C.textMuted,bg:C.bgMuted},
  };
  const sc=statusConfig[status]||statusConfig.upcoming;

  return (
    <div style={{position:"fixed",inset:0,zIndex:9000,background:"rgba(26,25,22,0.4)",backdropFilter:"blur(4px)",display:"flex",alignItems:"flex-start",justifyContent:"flex-end",padding:0}} onClick={onClose}>
      <div style={{background:C.bgCard,borderLeft:`1px solid ${C.border}`,width:"min(480px,100vw)",height:"100vh",overflowY:"auto",boxShadow:"-12px 0 40px rgba(0,0,0,0.08)",position:"relative",padding:28,paddingTop:22}} onClick={e=>e.stopPropagation()}>
        {/* Header */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
          <div>
            <div style={{display:"inline-flex",alignItems:"center",gap:7,background:ph.bg,border:`1px solid ${ph.border}`,borderRadius:20,padding:"3px 12px",marginBottom:10}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:ph.color}}/>
              <span style={{fontSize:11,color:ph.color,fontWeight:700,letterSpacing:"0.04em"}}>{ph.label} Phase</span>
            </div>
            <h3 style={{fontSize:18,fontWeight:700,color:C.text}}>Day {day.dayIndex+1} — {day.dateStr}</h3>
          </div>
          <button onClick={onClose} style={{background:C.bgMuted,border:"none",borderRadius:7,color:C.textMid,cursor:"pointer",width:30,height:30,fontSize:15,flexShrink:0}}>✕</button>
        </div>

        {/* Status + Assigned row */}
        <div style={{display:"flex",gap:10,marginBottom:18,flexWrap:"wrap"}}>
          <div style={{display:"flex",alignItems:"center",gap:6,background:sc.bg,borderRadius:8,padding:"6px 12px"}}>
            <span style={{fontSize:12,fontWeight:700,color:sc.color}}>{sc.badge?`${sc.badge} `:""}{sc.label}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:7,background:C.bgMuted,borderRadius:8,padding:"6px 12px"}}>
            <Avatar name={day.assignedTo} size={18} color={[C.cta,C.teal,C.amber,C.pinkDark][day.dayIndex%4]}/>
            <span style={{fontSize:12,color:C.textMid,fontWeight:500}}>{day.assignedTo}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6,background:C.bgMuted,borderRadius:8,padding:"6px 12px"}}>
            <span style={{display:"flex",alignItems:"center",lineHeight:1}}>{PLATFORM_ICONS[platform]}</span>
            <span style={{fontSize:12,color:C.textMid}}>{platform}</span>
          </div>
        </div>

        {/* Mark complete button */}
        <div style={{display:"flex",gap:8,marginBottom:20}}>
          {["completed","overdue","upcoming"].map(s=>(
            <button key={s} onClick={()=>onToggleStatus(day.dayIndex,s)} style={{flex:1,padding:"7px 6px",borderRadius:8,border:`1px solid ${status===s?statusConfig[s].color:C.border}`,background:status===s?statusConfig[s].bg:"transparent",color:status===s?statusConfig[s].color:C.textMuted,fontSize:11,fontWeight:600,cursor:"pointer",transition:"all 0.15s"}}>
              {statusConfig[s].badge?`${statusConfig[s].badge} `:""}{s.charAt(0).toUpperCase()+s.slice(1)}
            </button>
          ))}
        </div>

        {/* Post time + objective */}
        <div style={{display:"flex",gap:8,marginBottom:18}}>
          {[{l:"Post Time",v:day.postTime},{l:"Content Type",v:day.contentType},{l:"CTA",v:day.cta}].map(m=>(
            <div key={m.l} style={{flex:1,background:C.bgMuted,borderRadius:8,padding:"9px 10px"}}>
              <div style={{fontSize:10,color:C.textMuted,fontWeight:600,marginBottom:3,textTransform:"uppercase",letterSpacing:"0.05em"}}>{m.l}</div>
              <div style={{color:C.text,fontSize:12,fontWeight:600}}>{m.v}</div>
            </div>
          ))}
        </div>

        {/* Caption */}
        <div style={{background:C.bgMuted,borderRadius:10,padding:16,marginBottom:14}}>
          <div style={{fontSize:10,color:C.textMuted,fontWeight:600,letterSpacing:"0.06em",marginBottom:8,textTransform:"uppercase"}}>Suggested Caption</div>
          <div style={{color:C.text,fontSize:13,lineHeight:1.7}}>{day.caption}</div>
          <div style={{marginTop:8,color:C.cta,fontSize:12}}>{day.hashtags}</div>
        </div>

        {/* Reach / Eng */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
          {[{l:"Est. Reach",v:fmtNum(day.reach)},{l:"Predicted Eng.",v:`${day.engRate}%`}].map(m=>(
            <div key={m.l} style={{background:C.bgMuted,borderRadius:8,padding:"10px 12px"}}>
              <div style={{fontSize:10,color:C.textMuted,marginBottom:3}}>{m.l}</div>
              <div style={{color:C.text,fontSize:13,fontWeight:600}}>{m.v}</div>
            </div>
          ))}
        </div>

        {/* AI tip */}
        <div style={{background:C.tealLight,border:`1px solid ${C.teal}40`,borderRadius:10,padding:14,marginBottom:18}}>
          <div style={{fontSize:11,color:C.teal,fontWeight:700,marginBottom:6}}>AI RECOMMENDATION</div>
          <div style={{color:C.textMid,fontSize:13,lineHeight:1.6}}>{day.aiTip}</div>
        </div>

        {/* Notes section */}
        <div>
          <div style={{fontSize:12,fontWeight:700,color:C.text,marginBottom:10,display:"flex",alignItems:"center",gap:8}}>
            Notes
            {dayNotes[day.dayIndex]&&<span style={{fontSize:10,background:C.amberLight,color:C.amber,border:`1px solid ${C.amber}50`,borderRadius:5,padding:"2px 6px",fontWeight:600}}>saved</span>}
          </div>
          {editing?(
            <div>
              <textarea value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder="Add a note — e.g. creator delayed, post rescheduled, performance observation..." style={{width:"100%",minHeight:80,background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:9,padding:"10px 12px",fontSize:13,color:C.text,resize:"vertical",fontFamily:"inherit",lineHeight:1.6}}/>
              <div style={{display:"flex",gap:8,marginTop:8}}>
                <button onClick={()=>{onSaveNote(day.dayIndex,noteText);setEditing(false);}} style={{flex:1,background:C.cta,border:"none",borderRadius:8,color:"#fff",padding:"8px",fontSize:13,fontWeight:600,cursor:"pointer"}}>Save Note</button>
                <button onClick={()=>{setNoteText(dayNotes[day.dayIndex]||"");setEditing(false);}} style={{background:C.bgMuted,border:"none",borderRadius:8,color:C.textMid,padding:"8px 14px",fontSize:13,cursor:"pointer"}}>Cancel</button>
              </div>
            </div>
          ):(
            <div onClick={()=>setEditing(true)} style={{background:C.bgMuted,borderRadius:9,padding:"12px 14px",cursor:"pointer",minHeight:60,border:`1px dashed ${C.borderMid}`,transition:"border-color 0.15s"}}
              onMouseEnter={e=>e.currentTarget.style.borderColor=C.cta}
              onMouseLeave={e=>e.currentTarget.style.borderColor=C.borderMid}>
              {dayNotes[day.dayIndex]?(
                <div style={{fontSize:13,color:C.textMid,lineHeight:1.6}}>{dayNotes[day.dayIndex]}</div>
              ):(
                <div style={{fontSize:13,color:C.textMuted,fontStyle:"italic"}}>Click to add a note for this day...</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// CALENDAR VIEW — with status badges + note indicators
// ─────────────────────────────────────────────
function CalendarView({days,onSelectDay,duration,dayStatuses={},dayNotes={},completedCount=0}) {
  if(!days.length) return null;
  const firstDay=days[0].date;
  const startOffset=firstDay.getDay();
  const todayIdx=days.findIndex(d=>d.isToday);
  const daysPassed=todayIdx>=0?todayIdx+1:0;
  const cells=[];
  for(let i=0;i<startOffset;i++) cells.push({empty:true,key:`e${i}`});
  days.forEach(d=>cells.push({...d,key:d.date.toDateString()}));

  const badgeConfig={
    completed:{badge:"✓",color:"#166534",bg:"#DCFCE7"},
    overdue:  {badge:"!",color:"#991B1B",bg:"#FEE2E2"},
    today:    {badge:"●",color:C.cta,   bg:"#FDF0EB"},
  };

  const progressPct=duration>0?Math.round((completedCount/duration)*100):0;

  return (
    <div>
      {/* Progress tracker */}
      <div style={{background:C.bgMuted,borderRadius:10,padding:"12px 16px",marginBottom:14}}>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:5}}>
          <span style={{color:C.textMid,fontWeight:600}}>{completedCount} of {duration} tasks completed</span>
          <span style={{color:C.textMuted}}>{progressPct}% complete{daysPassed>0?` · Day ${daysPassed} of campaign`:""}</span>
        </div>
        <div style={{height:5,background:C.border,borderRadius:3,overflow:"hidden"}}>
          <div style={{height:"100%",borderRadius:3,width:`${progressPct}%`,background:C.citron,transition:"width 0.6s ease"}}/>
        </div>
      </div>

      <div style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:16,padding:18}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:12,alignItems:"center"}}>
          <span style={{fontWeight:700,fontSize:14,color:C.text}}>{firstDay.toLocaleDateString("en-US",{month:"long",year:"numeric"})}</span>
          <span style={{fontSize:12,color:C.textMuted}}>{duration} campaign days · click any day for details</span>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3,marginBottom:4}}>
          {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=>(
            <div key={d} style={{textAlign:"center",fontSize:10,color:C.textMuted,fontWeight:600,padding:"3px 0"}}>{d}</div>
          ))}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>
          {cells.map(cell=>cell.empty?(
            <div key={cell.key} style={{aspectRatio:"1"}}/>
          ):(
            (()=>{
              const st=dayStatuses[cell.dayIndex]||(cell.isToday?"today":"upcoming");
              const bc=badgeConfig[st];
              const hasNote=!!dayNotes[cell.dayIndex];
              return (
                <div key={cell.key} onClick={()=>onSelectDay(cell)} style={{
                  aspectRatio:"1",borderRadius:7,padding:"3px 4px",cursor:"pointer",
                  border:cell.isToday?`2px solid ${C.cta}`:`1px solid ${cell.phase.border}`,
                  background:cell.isToday?"#FDF0EB":cell.phase.bg,
                  display:"flex",flexDirection:"column",justifyContent:"space-between",
                  transition:"all 0.12s",position:"relative",
                }}
                onMouseEnter={e=>e.currentTarget.style.filter="brightness(0.93)"}
                onMouseLeave={e=>e.currentTarget.style.filter="none"}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <span style={{fontSize:9,fontWeight:700,color:cell.isToday?C.cta:C.textMid}}>{cell.date.getDate()}</span>
                    {bc&&<span style={{fontSize:8,fontWeight:800,color:bc.color,background:bc.bg,borderRadius:3,padding:"0px 2px",lineHeight:"12px"}}>{bc.badge}</span>}
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
                    <div style={{height:3,flex:1,borderRadius:1,background:cell.phase.color,opacity:0.75}}/>
                    {hasNote&&<div style={{width:5,height:5,borderRadius:"50%",background:C.amber,marginLeft:2,flexShrink:0}}/>}
                  </div>
                </div>
              );
            })()
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{display:"flex",gap:14,marginTop:10,flexWrap:"wrap",alignItems:"center"}}>
        {PHASE_CONFIG.map(p=>(
          <div key={p.label} style={{display:"flex",alignItems:"center",gap:5}}>
            <div style={{width:10,height:10,borderRadius:2,background:p.color}}/>
            <span style={{fontSize:11,color:C.textMuted}}>{p.label}</span>
          </div>
        ))}
        <div style={{marginLeft:"auto",display:"flex",gap:12}}>
          {[{b:"✓",l:"Done",c:"#166534"},{b:"!",l:"Overdue",c:"#991B1B"},{b:"●",l:"Today",c:C.cta}].map(x=>(
            <div key={x.l} style={{display:"flex",alignItems:"center",gap:4}}>
              <span style={{fontSize:10,fontWeight:800,color:x.c}}>{x.b}</span>
              <span style={{fontSize:11,color:C.textMuted}}>{x.l}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// CONTENT CARD
// ─────────────────────────────────────────────
function ContentCard({platform,icon,content,hashtags,cta,color,isTikTok}) {
  return (
    <div style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:14,padding:20,display:"flex",flexDirection:"column",gap:12}}>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <span style={{display:"flex",alignItems:"center",lineHeight:1}}>{icon}</span>
        <span style={{fontWeight:700,fontSize:14,color:C.text}}>{platform}</span>
        {isTikTok&&<Tag color="#5AC8D0" bg="#EBF9FA">Video Concept</Tag>}
      </div>
      <div style={{color:C.textMid,fontSize:13,lineHeight:1.75,flex:1}}>{content}</div>
      <div style={{color:C.textMuted,fontSize:12}}>{hashtags}</div>
      <div style={{background:`${color}15`,border:`1px solid ${color}30`,borderRadius:8,padding:"8px 12px",fontSize:13,color,fontWeight:600,textAlign:"center"}}>{cta}</div>
    </div>
  );
}

// ─────────────────────────────────────────────
// PERFORMANCE INSIGHTS (preserved + re-styled)
// ─────────────────────────────────────────────
function PerformanceInsights({brief,forecast}) {
  const platforms=["Instagram","TikTok","YouTube","Twitter"];
  const platformData=platforms.map(p=>{
    const stats=CAMPAIGN_STATS.combo[`${p}_${brief.campaignType}`];
    return {platform:p,selected:brief.platforms.includes(p),reach:stats?stats.avg_reach:500000};
  });
  const maxReach=Math.max(...platformData.map(d=>d.reach));
  const contentTypes=[
    {type:"Short-form Video (Reels/TikTok)",pct:78,color:C.cta},
    {type:"Carousel Posts",pct:62,color:C.teal},
    {type:"Stories",pct:55,color:C.amber},
    {type:"Static Posts",pct:34,color:C.citron},
  ];
  return (
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
      <Card>
        <SectionHead title="Platform Reach Comparison"/>
        {platformData.map(d=>(
          <div key={d.platform} style={{marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:5}}>
              <span style={{color:d.selected?C.text:C.textMuted,fontWeight:d.selected?600:400}}>
                {PLATFORM_ICONS[d.platform]} {d.platform}
                {d.selected&&<span style={{color:C.cta,marginLeft:6,fontSize:10}}>● selected</span>}
              </span>
              <span style={{color:C.textMuted,fontSize:11}}>{fmtNum(d.reach)} avg</span>
            </div>
            <div style={{height:5,background:C.bgMuted,borderRadius:3,overflow:"hidden"}}>
              <div style={{height:"100%",borderRadius:3,width:`${(d.reach/maxReach)*100}%`,background:d.selected?C.cta:C.borderMid,transition:"width 0.8s ease"}}/>
            </div>
          </div>
        ))}
      </Card>
      <Card>
        <SectionHead title="Top Performing Content Types" sub="Illustrative demo assumptions"/>
        {contentTypes.map(ct=>(
          <div key={ct.type} style={{marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:5}}>
              <span style={{color:C.textMid}}>{ct.type}</span>
              <span style={{color:ct.color,fontWeight:700}}>{ct.pct}%</span>
            </div>
            <div style={{height:5,background:C.bgMuted,borderRadius:3,overflow:"hidden"}}>
              <div style={{height:"100%",borderRadius:3,width:`${ct.pct}%`,background:ct.color,transition:"width 0.8s ease"}}/>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────
// NEXT ACTIONS (preserved + re-styled)
// ─────────────────────────────────────────────
function NextActions({checklist,setChecklist}) {
  const items=[
    {icon:<HD.PenWrite size={16} color={C.textMid}/>,text:"Finalize campaign message and core narrative",tag:"Strategy"},
    {icon:<HD.CalendarSmall size={16} color={C.textMid}/>,text:"Schedule first 3 posts using the campaign calendar",tag:"Planning"},
    {icon:<HD.Handshake size={16} color={C.textMid}/>,text:"Brief and confirm creator partnerships",tag:"Creators"},
    {icon:<HD.Rocket size={16} color={C.textMid}/>,text:"Launch teaser campaign 3 days before start date",tag:"Launch"},
    {icon:<HD.Analytics size={16} color={C.textMid}/>,text:"Set up tracking pixels and analytics dashboards",tag:"Analytics"},
  ];
  return (
    <Card style={{padding:8}}>
      {items.map((item,i)=>(
        <div key={i} onClick={()=>setChecklist(prev=>prev.map((v,j)=>j===i?!v:v))} style={{display:"flex",alignItems:"center",gap:12,padding:"13px 16px",cursor:"pointer",borderRadius:10,transition:"background 0.12s",opacity:checklist[i]?0.5:1}} onMouseEnter={e=>e.currentTarget.style.background=C.bgMuted} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
          <div style={{width:20,height:20,borderRadius:5,flexShrink:0,border:`2px solid ${checklist[i]?C.citron:C.borderMid}`,background:checklist[i]?C.citron:"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:"#fff",transition:"all 0.15s"}}>{checklist[i]?"✓":""}</div>
          <span style={{display:"flex",alignItems:"center"}}>{item.icon}</span>
          <span style={{flex:1,fontSize:13,color:C.text,textDecoration:checklist[i]?"line-through":"none",transition:"all 0.15s"}}>{item.text}</span>
          <Tag color={C.textMuted} bg={C.bgMuted}>{item.tag}</Tag>
        </div>
      ))}
    </Card>
  );
}

// ─────────────────────────────────────────────
// ONBOARDING FLOW
// ─────────────────────────────────────────────
function OnboardingFlow({onComplete}) {
  const [step,setStep]=useState(0);
  const [form,setForm]=useState({name:"",industry:"Tech",location:"",size:"1-10",role:"Marketing Manager",goals:[],platforms:["Instagram","TikTok"]});
  const set=(k,v)=>setForm(p=>({...p,[k]:v}));
  const goalOptions=["Brand Awareness","Drive Sales","Grow Audience","Increase Engagement","Launch Product"];

  const steps=[
    {
      title:"Welcome to LaunchLoop",sub:"Let's set up your workspace in 3 quick steps.",
      fields:(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {[{k:"name",label:"Company Name",ph:"e.g. NovaBev"},{k:"location",label:"Location",ph:"e.g. New York, USA"}].map(f=>(
            <div key={f.k}>
              <label style={{fontSize:11,color:C.textMuted,fontWeight:600,display:"block",marginBottom:6,letterSpacing:"0.05em",textTransform:"uppercase"}}>{f.label}</label>
              <input value={form[f.k]} onChange={e=>set(f.k,e.target.value)} placeholder={f.ph} style={{width:"100%",background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:9,padding:"11px 13px",fontSize:14,color:C.text}}/>
            </div>
          ))}
          <div>
            <label style={{fontSize:11,color:C.textMuted,fontWeight:600,display:"block",marginBottom:6,letterSpacing:"0.05em",textTransform:"uppercase"}}>Industry</label>
            <select value={form.industry} onChange={e=>set("industry",e.target.value)} style={{width:"100%",background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:9,padding:"11px 13px",fontSize:14,color:C.text}}>
              {["Tech","Fashion","Food & Beverage","Fitness","Beauty","Travel","Gaming","Retail","B2B","Other"].map(i=><option key={i}>{i}</option>)}
            </select>
          </div>
        </div>
      ),
    },
    {
      title:"About your team",sub:"Help us tailor recommendations to your context.",
      fields:(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div>
            <label style={{fontSize:11,color:C.textMuted,fontWeight:600,display:"block",marginBottom:6,letterSpacing:"0.05em",textTransform:"uppercase"}}>Your Role</label>
            <select value={form.role} onChange={e=>set("role",e.target.value)} style={{width:"100%",background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:9,padding:"11px 13px",fontSize:14,color:C.text}}>
              {["Marketing Manager","Founder/CEO","Social Media Manager","Content Creator","Marketing Coordinator","Freelancer","Other"].map(r=><option key={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label style={{fontSize:11,color:C.textMuted,fontWeight:600,display:"block",marginBottom:6,letterSpacing:"0.05em",textTransform:"uppercase"}}>Company Size</label>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {["1-10","11-50","51-200","200+"].map(s=><Chip key={s} active={form.size===s} onClick={()=>set("size",s)}>{s}</Chip>)}
            </div>
          </div>
          <div>
            <label style={{fontSize:11,color:C.textMuted,fontWeight:600,display:"block",marginBottom:8,letterSpacing:"0.05em",textTransform:"uppercase"}}>Marketing Goals</label>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {goalOptions.map(g=><Chip key={g} active={form.goals.includes(g)} onClick={()=>set("goals",form.goals.includes(g)?form.goals.filter(x=>x!==g):[...form.goals,g])}>{g}</Chip>)}
            </div>
          </div>
        </div>
      ),
    },
    {
      title:"Preferred platforms",sub:"Which platforms does your team focus on?",
      fields:(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {["Instagram","TikTok","YouTube","Twitter"].map(p=>(
            <div key={p} onClick={()=>set("platforms",form.platforms.includes(p)?form.platforms.filter(x=>x!==p):[...form.platforms,p])} style={{padding:"18px 14px",background:form.platforms.includes(p)?"#FDF0EB":C.bgMuted,border:`1px solid ${form.platforms.includes(p)?C.cta:C.border}`,borderRadius:12,cursor:"pointer",textAlign:"center",transition:"all 0.15s"}}>
              <div style={{fontSize:28,marginBottom:6}}>{PLATFORM_ICONS[p]}</div>
              <div style={{fontSize:13,fontWeight:600,color:form.platforms.includes(p)?C.cta:C.text}}>{p}</div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  const cur=steps[step]; const isLast=step===steps.length-1;
  return (
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:20,padding:40,maxWidth:480,width:"100%",boxShadow:"0 8px 32px rgba(0,0,0,0.06)"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:30}}>
          <div style={{width:30,height:30,borderRadius:8,background:C.cta,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:15}}>L</div>
          <span style={{fontSize:17,fontWeight:800,color:C.text,letterSpacing:"-0.01em"}}>LaunchLoop</span>
        </div>
        <div style={{display:"flex",gap:6,marginBottom:26}}>
          {steps.map((_,i)=><div key={i} style={{height:4,flex:1,borderRadius:2,background:i<=step?C.cta:C.border,transition:"background 0.3s"}}/>)}
        </div>
        <h2 style={{fontSize:22,fontWeight:800,color:C.text,marginBottom:6}}>{cur.title}</h2>
        <p style={{color:C.textMuted,fontSize:14,marginBottom:22}}>{cur.sub}</p>
        {cur.fields}
        <div style={{display:"flex",gap:10,marginTop:26}}>
          {step>0&&<button onClick={()=>setStep(s=>s-1)} style={{flex:1,background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:9,padding:"12px",fontSize:14,color:C.textMid,cursor:"pointer",fontWeight:600}}>Back</button>}
          <button onClick={()=>isLast?onComplete(form):setStep(s=>s+1)} disabled={step===0&&!form.name.trim()} style={{flex:2,background:step===0&&!form.name.trim()?C.border:C.cta,border:"none",borderRadius:9,padding:"12px",fontSize:14,fontWeight:700,color:"#fff",cursor:"pointer"}}>
            {isLast?"Launch Workspace →":"Continue →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SETTINGS MODAL
// ─────────────────────────────────────────────
function SettingsModal({company,onSave,onClose}) {
  const [form,setForm]=useState({...company});
  return (
    <div style={{position:"fixed",inset:0,zIndex:9000,background:"rgba(26,25,22,0.4)",backdropFilter:"blur(6px)",display:"flex",alignItems:"center",justifyContent:"center",padding:20}} onClick={onClose}>
      <div style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:18,padding:32,maxWidth:440,width:"100%",boxShadow:"0 12px 48px rgba(0,0,0,0.1)",maxHeight:"85vh",overflowY:"auto"}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}>
          <h3 style={{fontSize:18,fontWeight:700,color:C.text}}>Company Settings</h3>
          <button onClick={onClose} style={{background:C.bgMuted,border:"none",borderRadius:7,color:C.textMid,cursor:"pointer",width:28,height:28,fontSize:14}}>✕</button>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {[{k:"name",l:"Company Name"},{k:"location",l:"Location"},{k:"role",l:"Your Role"}].map(f=>(
            <div key={f.k}>
              <label style={{fontSize:11,color:C.textMuted,fontWeight:600,display:"block",marginBottom:5,letterSpacing:"0.06em",textTransform:"uppercase"}}>{f.l}</label>
              <input value={form[f.k]||""} onChange={e=>setForm(p=>({...p,[f.k]:e.target.value}))} style={{width:"100%",background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",fontSize:13,color:C.text}}/>
            </div>
          ))}
          <div>
            <label style={{fontSize:11,color:C.textMuted,fontWeight:600,display:"block",marginBottom:5,letterSpacing:"0.06em",textTransform:"uppercase"}}>Industry</label>
            <select value={form.industry||"Tech"} onChange={e=>setForm(p=>({...p,industry:e.target.value}))} style={{width:"100%",background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",fontSize:13,color:C.text}}>
              {["Tech","Fashion","Food & Beverage","Fitness","Beauty","Travel","Gaming","Retail","B2B","Other"].map(i=><option key={i}>{i}</option>)}
            </select>
          </div>
        </div>
        <button onClick={()=>{onSave(form);onClose();}} style={{width:"100%",marginTop:22,background:C.cta,border:"none",borderRadius:9,color:"#fff",padding:"12px",fontSize:14,fontWeight:700,cursor:"pointer"}}>Save Changes</button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// DASHBOARD PAGE
// ─────────────────────────────────────────────
function DashboardPage({company,campaigns,onNavigate}) {
  const active=campaigns.filter(c=>c.status==="active");
  const drafts=campaigns.filter(c=>c.status==="draft");
  // Derive live progress from completed tasks
  const enriched=campaigns.map(c=>{
    if(!c.calendarDays||!c.dayStatuses) return c;
    const done=Object.values(c.dayStatuses).filter(s=>s==="completed").length;
    return {...c,progress:c.calendarDays.length>0?Math.round((done/c.calendarDays.length)*100):c.progress};
  });
  const _ = enriched; // used for progress display
  const aiInsights=[
    "Short-form video content consistently outperformed static posts in your industry.",
    `Campaigns targeting ages ${company.size==="1-10"?"18–24":"25–34"} showed stronger engagement on TikTok.`,
    "Campaigns lasting 14–21 days showed higher sustained engagement than shorter bursts.",
    "Creator collaborations increased engagement by an average of 22% in similar campaigns.",
  ];
  const recentActivity=[
    {name:"Raynee",action:"updated campaign brief",time:"2h ago"},
    {name:"Tracy",action:"edited content calendar",time:"4h ago"},
    {name:"Preme",action:"updated campaign notes",time:"Yesterday"},
    {name:"Adhiti",action:"scheduled 3 posts",time:"Yesterday"},
  ];
  const upcomingTasks=[
    {text:"Review TikTok draft posts",due:"Today",urgent:true},
    {text:"Confirm creator brief",due:"Tomorrow",urgent:false},
    {text:"Approve Instagram captions",due:"Jun 2",urgent:false},
    {text:"Submit campaign report",due:"Jun 5",urgent:false},
  ];
  const colors=[C.cta,C.teal,C.amber,C.pinkDark];
  return (
    <div>
      <div style={{marginBottom:26}}>
        <h2 style={{fontSize:22,fontWeight:800,color:C.text,marginBottom:4}}>{(()=>{const h=new Date().getHours();const g=h<12?"Good morning":h<17?"Good afternoon":"Good evening";const who=company.role&&company.name?company.role.split(" ")[0]:"there";return `${g}, ${who} 👋`;})()}</h2>
        <p style={{color:C.textMuted,fontSize:14}}>Here's what's happening with your campaigns today.</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:22}}>
        {[{label:"Active Campaigns",value:active.length,icon:<HD.Active size={20} color={C.citron}/>,color:C.citron},{label:"Draft Campaigns",value:drafts.length,icon:<HD.Draft size={20} color={C.amber}/>,color:C.amber},{label:"Upcoming Posts",value:active.length*3,icon:<HD.Posts size={20} color={C.teal}/>,color:C.teal}].map(m=>(
          <Card key={m.label} style={{padding:"16px 18px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span style={{fontSize:10,color:C.textMuted,fontWeight:600,letterSpacing:"0.05em",textTransform:"uppercase"}}>{m.label}</span>
              <span style={{display:"flex",alignItems:"center"}}>{m.icon}</span>
            </div>
            <div style={{fontSize:28,fontWeight:800,color:C.text,letterSpacing:"-0.02em"}}>{m.value}</div>
            <div style={{height:3,background:m.color,borderRadius:2,marginTop:10,opacity:0.7,width:"40%"}}/>
          </Card>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18,marginBottom:20}}>
        <Card>
          <SectionHead title="AI Insights" sub="Patterns from your campaigns"/>
          {aiInsights.map((ins,i)=>(
            <div key={i} style={{display:"flex",gap:10,padding:"10px 0",borderBottom:i<aiInsights.length-1?`1px solid ${C.border}`:"none"}}>
              <div style={{width:20,height:20,borderRadius:"50%",background:C.tealLight,border:`1px solid ${C.teal}50`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,flexShrink:0,color:C.teal,marginTop:1}}><HD.Insights size={14} color={C.teal}/></div>
              <span style={{fontSize:13,color:C.textMid,lineHeight:1.55}}>{ins}</span>
            </div>
          ))}
        </Card>
        <Card>
          <SectionHead title="Upcoming Tasks"/>
          {upcomingTasks.map((t,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderBottom:i<upcomingTasks.length-1?`1px solid ${C.border}`:"none"}}>
              <div style={{width:7,height:7,borderRadius:"50%",flexShrink:0,background:t.urgent?C.cta:C.borderMid}}/>
              <span style={{flex:1,fontSize:13,color:C.text}}>{t.text}</span>
              <span style={{fontSize:11,color:t.urgent?C.cta:C.textMuted,fontWeight:t.urgent?600:400}}>{t.due}</span>
            </div>
          ))}
        </Card>
      </div>
      <Card>
        <SectionHead title="Recent Team Activity"/>
        <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10}}>
          {recentActivity.map((a,i)=>(
            <div key={i} style={{display:"flex",gap:10,alignItems:"center",padding:"10px 12px",background:C.bgMuted,borderRadius:10}}>
              <Avatar name={a.name} size={28} color={colors[i%colors.length]}/>
              <div>
                <span style={{fontSize:13,color:C.text,fontWeight:600}}>{a.name}</span>
                <span style={{fontSize:13,color:C.textMid}}> {a.action}</span>
                <div style={{fontSize:11,color:C.textMuted}}>{a.time}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <div style={{marginTop:22,textAlign:"center"}}>
        <button onClick={()=>onNavigate("generate")} style={{background:C.cta,color:"#fff",border:"none",borderRadius:10,padding:"13px 28px",fontSize:14,fontWeight:700,cursor:"pointer",boxShadow:`0 4px 20px ${C.cta}40`}}>
          + Generate New Campaign
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ACTIVE CAMPAIGNS PAGE
// ─────────────────────────────────────────────
function ActiveCampaignsPage({campaigns,onOpen,onNew}) {
  const [filter,setFilter]=useState("all");
  const filtered=filter==="all"?campaigns:campaigns.filter(c=>c.status===filter);
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}>
        <div>
          <h2 style={{fontSize:20,fontWeight:800,color:C.text,marginBottom:3}}>Active Campaigns</h2>
          <p style={{color:C.textMuted,fontSize:13}}>{campaigns.length} total campaigns saved</p>
        </div>
        <button onClick={onNew} style={{background:C.cta,color:"#fff",border:"none",borderRadius:9,padding:"10px 20px",fontSize:13,fontWeight:700,cursor:"pointer"}}>+ New Campaign</button>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:18}}>
        {["all","active","draft"].map(f=>(
          <Chip key={f} active={filter===f} onClick={()=>setFilter(f)}>
            {f.charAt(0).toUpperCase()+f.slice(1)} ({f==="all"?campaigns.length:campaigns.filter(c=>c.status===f).length})
          </Chip>
        ))}
      </div>
      {filtered.length===0?(
        <div style={{textAlign:"center",padding:"60px 20px"}}>
          <div style={{marginBottom:14,display:"flex",justifyContent:"center"}}><HD.EmptyCampaigns size={56} color={C.textMuted}/></div>
          <div style={{color:C.textMid,fontSize:15,fontWeight:600,marginBottom:6}}>No campaigns yet</div>
          <div style={{color:C.textMuted,fontSize:13,marginBottom:20}}>Generate a campaign and save it to see it here</div>
          <button onClick={onNew} style={{background:C.cta,color:"#fff",border:"none",borderRadius:9,padding:"10px 22px",fontSize:13,fontWeight:700,cursor:"pointer"}}>Generate First Campaign</button>
        </div>
      ):(
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
          {filtered.map(camp=>(
            <div key={camp.id} onClick={()=>onOpen(camp)} style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:14,padding:20,cursor:"pointer",transition:"all 0.15s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=C.cta;e.currentTarget.style.boxShadow=`0 4px 20px ${C.cta}18`;}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.boxShadow="none";}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                <div>
                  <div style={{fontWeight:700,fontSize:15,color:C.text,marginBottom:3}}>{camp.name}</div>
                  <div style={{fontSize:12,color:C.textMuted}}>{camp.type}</div>
                </div>
                <Tag color={camp.status==="active"?"#166534":C.textMuted} bg={camp.status==="active"?"#DCFCE7":C.bgMuted}>{camp.status}</Tag>
              </div>
              <div style={{marginBottom:12}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:4}}>
                  <span style={{color:C.textMuted}}>Progress</span>
                  <span style={{color:C.textMid,fontWeight:600}}>{camp.progress}%</span>
                </div>
                <div style={{height:5,background:C.bgMuted,borderRadius:3,overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${camp.progress}%`,background:C.citron,borderRadius:3,transition:"width 0.5s"}}/>
                </div>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.textMuted,marginBottom:14}}>
                <span>{camp.platforms?.join(", ")}</span><span>{camp.duration}d</span>
              </div>
              <Divider/>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:C.textMuted}}>
                <span>Created {camp.createdAt}</span>
                <span style={{color:C.cta,fontWeight:600}}>Open →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// TEAM WORKSPACE PAGE
// ─────────────────────────────────────────────
function TeamWorkspacePage() {
  const [teams,setTeams]=useState(()=>LS.get("ll_teams",[
    {id:1,name:"Content Team",members:[{name:"Raynee",role:"Strategy Lead"},{name:"Tracy",role:"Content Lead"}]},
    {id:2,name:"Analytics Team",members:[{name:"Preme",role:"Analytics Lead"},{name:"Adhiti",role:"Scheduling Lead"}]},
  ]));
  const [newTeamName,setNewTeamName]=useState("");
  const [addingMember,setAddingMember]=useState(null);
  const [memberForm,setMemberForm]=useState({name:"",role:"",email:""});
  const activity=[
    {name:"Raynee",action:"updated campaign brief",time:"2h ago"},
    {name:"Tracy",action:"edited posting schedule",time:"4h ago"},
    {name:"Preme",action:"updated campaign notes",time:"Yesterday"},
    {name:"Adhiti",action:"approved 3 content pieces",time:"Yesterday"},
  ];
  const colors=[C.cta,C.teal,C.amber,C.pinkDark,"#8B6BB1",C.citron];
  const addTeam=()=>{
    if(!newTeamName.trim()) return;
    const updated=[...teams,{id:globalThis.crypto.randomUUID(),name:newTeamName,members:[]}];
    setTeams(updated);LS.set("ll_teams",updated);setNewTeamName("");
  };
  const addMember=(teamId)=>{
    if(!memberForm.name.trim()) return;
    const updated=teams.map(t=>t.id===teamId?{...t,members:[...t.members,{...memberForm}]}:t);
    setTeams(updated);LS.set("ll_teams",updated);setAddingMember(null);setMemberForm({name:"",role:"",email:""});
  };
  return (
    <div>
      <div style={{marginBottom:22}}>
        <h2 style={{fontSize:20,fontWeight:800,color:C.text,marginBottom:3}}>Team Workspace</h2>
        <p style={{color:C.textMuted,fontSize:13}}>Manage your marketing teams and collaboration.</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:20}}>
        <div>
          <Card style={{marginBottom:18}}>
            <SectionHead title="Create Team"/>
            <div style={{display:"flex",gap:10}}>
              <input value={newTeamName} onChange={e=>setNewTeamName(e.target.value)} placeholder="e.g. Creative Team" onKeyDown={e=>e.key==="Enter"&&addTeam()} style={{flex:1,background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:8,padding:"9px 13px",fontSize:13,color:C.text}}/>
              <button onClick={addTeam} style={{background:C.cta,color:"#fff",border:"none",borderRadius:8,padding:"9px 18px",fontSize:13,fontWeight:600,cursor:"pointer"}}>Add</button>
            </div>
          </Card>
          {teams.map(team=>(
            <Card key={team.id} style={{marginBottom:14}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                <div style={{fontWeight:700,fontSize:15,color:C.text}}>{team.name}</div>
                <Tag color={C.teal} bg={C.tealLight}>{team.members.length} members</Tag>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
                {team.members.map((m,i)=>(
                  <div key={i} style={{display:"flex",gap:10,alignItems:"center",padding:"10px 12px",background:C.bgMuted,borderRadius:9}}>
                    <Avatar name={m.name} size={30} color={colors[i%colors.length]}/>
                    <div>
                      <div style={{fontSize:13,fontWeight:600,color:C.text}}>{m.name}</div>
                      <div style={{fontSize:11,color:C.textMuted}}>{m.role}</div>
                    </div>
                  </div>
                ))}
              </div>
              {addingMember===team.id?(
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  {[{k:"name",ph:"Name *"},{k:"role",ph:"Role"},{k:"email",ph:"Email (optional)"}].map(f=>(
                    <input key={f.k} value={memberForm[f.k]} onChange={e=>setMemberForm(p=>({...p,[f.k]:e.target.value}))} placeholder={f.ph} style={{flex:1,minWidth:100,background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 11px",fontSize:12,color:C.text}}/>
                  ))}
                  <button onClick={()=>addMember(team.id)} style={{background:C.cta,color:"#fff",border:"none",borderRadius:8,padding:"8px 14px",fontSize:12,fontWeight:600,cursor:"pointer"}}>Add</button>
                  <button onClick={()=>setAddingMember(null)} style={{background:C.bgMuted,color:C.textMuted,border:"none",borderRadius:8,padding:"8px 14px",fontSize:12,cursor:"pointer"}}>Cancel</button>
                </div>
              ):(
                <button onClick={()=>setAddingMember(team.id)} style={{background:"transparent",border:`1px dashed ${C.borderMid}`,borderRadius:8,padding:"8px 14px",fontSize:12,color:C.textMuted,cursor:"pointer",width:"100%"}}>+ Add Team Member</button>
              )}
            </Card>
          ))}
        </div>
        <div>
          <Card>
            <SectionHead title="Recent Activity"/>
            {activity.map((a,i)=>(
              <div key={i} style={{display:"flex",gap:10,alignItems:"flex-start",padding:"10px 0",borderBottom:i<activity.length-1?`1px solid ${C.border}`:"none"}}>
                <Avatar name={a.name} size={26} color={colors[i%colors.length]}/>
                <div>
                  <span style={{fontSize:12,color:C.text,fontWeight:600}}>{a.name}</span>
                  <span style={{fontSize:12,color:C.textMid}}> {a.action}</span>
                  <div style={{fontSize:11,color:C.textMuted}}>{a.time}</div>
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// DOCS PAGE
// ─────────────────────────────────────────────
function DocsPage({campaigns}) {
  const [activeDoc,setActiveDoc]=useState("learnings");
  const learnings=[
    {emoji:<HD.Content size={22} color={C.cta}/>,title:"Creator collaborations",body:"Creator collaborations consistently increased engagement by 18–26% compared to brand-only posts. Best results seen in 14–21 day campaigns with 2–3 creator touchpoints."},
    {emoji:<HD.TikTok size={22} color="#69C9D0"/>,title:"TikTok vs Instagram for Gen Z",body:"TikTok outperformed Instagram for Gen Z audiences (18–24) by ~28% in engagement rate. Short-form video content (under 30s) drove the strongest reach in this segment."},
    {emoji:<HD.Scheduler size={22} color={C.amber}/>,title:"Optimal campaign duration",body:"Campaigns lasting 14–21 days showed the highest sustained engagement. Campaigns under 7 days struggled with awareness; over 28 days showed diminishing returns after week 3."},
    {emoji:<HD.Active size={22} color={C.citron}/>,title:"Giveaway performance",body:"Giveaway campaigns delivered the highest engagement rate (+12% vs. other types), but lower conversion rates. Best used for top-of-funnel awareness goals."},
    {emoji:<HD.Analytics size={22} color={C.amber}/>,title:"Budget allocation",body:"Allocating 50–60% of budget to the primary platform and the remainder across secondary platforms yielded the best overall CPR (cost per reach) in the dataset."},
  ];
  const docCategories=[
    {id:"learnings",label:"AI Learnings",icon:<HD.Brain size={16} color="currentColor"/>},
    {id:"briefs",label:"Campaign Briefs",icon:<HD.Clipboard size={16} color="currentColor"/>},
    {id:"reports",label:"Generated Reports",icon:<HD.BarChart size={16} color="currentColor"/>},
    {id:"notes",label:"Meeting Notes",icon:<HD.Notepad size={16} color="currentColor"/>},
    {id:"historical",label:"Historical Campaigns",icon:<HD.Folder size={16} color="currentColor"/>},
  ];
  return (
    <div>
      <div style={{marginBottom:22}}>
        <h2 style={{fontSize:20,fontWeight:800,color:C.text,marginBottom:3}}>Campaign Knowledge Center</h2>
        <p style={{color:C.textMuted,fontSize:13}}>Learnings, briefs, reports, and historical campaign data.</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"190px 1fr",gap:20}}>
        <div>
          {docCategories.map(d=>(
            <div key={d.id} onClick={()=>setActiveDoc(d.id)} style={{display:"flex",gap:9,alignItems:"center",padding:"10px 12px",borderRadius:9,cursor:"pointer",background:activeDoc===d.id?"#FDF0EB":"transparent",color:activeDoc===d.id?C.cta:C.textMid,fontWeight:activeDoc===d.id?600:400,fontSize:13,marginBottom:2,transition:"all 0.12s"}}>
              <span style={{display:"flex",alignItems:"center",lineHeight:1}}>{d.icon}</span>{d.label}
            </div>
          ))}
        </div>
        <div>
          {activeDoc==="learnings"&&(
            <div>
              <div style={{marginBottom:18}}>
                <div style={{fontSize:14,fontWeight:700,color:C.text,marginBottom:3}}>AI Learnings</div>
                <div style={{fontSize:12,color:C.textMuted}}>Illustrative findings preserved from the original prototype; the underlying dataset is not included.</div>
              </div>
              {learnings.map((l,i)=>(
                <Card key={i} style={{marginBottom:12}}>
                  <div style={{display:"flex",gap:12}}>
                    <span style={{display:"flex",alignItems:"center",flexShrink:0,marginTop:2}}>{l.emoji}</span>
                    <div>
                      <div style={{fontWeight:700,fontSize:14,color:C.text,marginBottom:5}}>{l.title}</div>
                      <div style={{fontSize:13,color:C.textMid,lineHeight:1.6}}>{l.body}</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
          {activeDoc==="briefs"&&(
            <div>
              {campaigns.length===0?(
                <div style={{textAlign:"center",padding:40,color:C.textMuted}}>No campaign briefs saved yet. Generate and save a campaign to see briefs here.</div>
              ):(
                campaigns.map(c=>(
                  <Card key={c.id} style={{marginBottom:12}}>
                    <div style={{fontWeight:700,fontSize:14,color:C.text,marginBottom:8}}>{c.name}</div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,fontSize:12,color:C.textMid}}>
                      <span>Type: {c.type}</span><span>Duration: {c.duration} days</span>
                      <span>Platforms: {c.platforms?.join(", ")}</span><span>Created: {c.createdAt}</span>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}
          {activeDoc==="reports"&&(
            <div>
              <div style={{marginBottom:18}}>
                <div style={{fontSize:14,fontWeight:700,color:C.text,marginBottom:3}}>Generated Reports</div>
                <div style={{fontSize:12,color:C.textMuted}}>Forecasts and performance summaries from your campaigns.</div>
              </div>
              {campaigns.length===0?(
                <Card style={{marginBottom:12}}>
                  <div style={{fontSize:13,color:C.textMuted,textAlign:"center",padding:16}}>Save a campaign to generate reports here.</div>
                </Card>
              ):(
                campaigns.map(c=>{
                  const fc=c.forecast||{reachLow:"—",reachHigh:"—",engLow:"—",engHigh:"—",recommendedPlatform:"Instagram"};
                  return (
                    <Card key={c.id} style={{marginBottom:12}}>
                      <div style={{fontWeight:700,fontSize:14,color:C.text,marginBottom:10}}>{c.name}</div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
                        {[
                          {l:"Reach Forecast",v:fc.reachLow?`${fmtNum(fc.reachLow)}–${fmtNum(fc.reachHigh)}`:"—"},
                          {l:"Engagement Range",v:fc.engLow?`${fc.engLow}%–${fc.engHigh}%`:"—"},
                          {l:"Best Platform",v:fc.recommendedPlatform||c.platforms?.[0]||"—"},
                          {l:"Posting Frequency",v:`${Math.round((c.duration||14)/7)} posts/week`},
                        ].map(m=>(
                          <div key={m.l} style={{background:C.bgMuted,borderRadius:8,padding:"9px 12px"}}>
                            <div style={{fontSize:10,color:C.textMuted,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:3}}>{m.l}</div>
                            <div style={{fontSize:13,fontWeight:700,color:C.text}}>{m.v}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{fontSize:11,color:C.textMuted}}>Report generated {c.createdAt}</div>
                    </Card>
                  );
                })
              )}
            </div>
          )}
          {activeDoc==="notes"&&(
            <div>
              <div style={{marginBottom:18}}>
                <div style={{fontSize:14,fontWeight:700,color:C.text,marginBottom:3}}>Meeting Notes</div>
                <div style={{fontSize:12,color:C.textMuted}}>Team meeting summaries and action items.</div>
              </div>
              {[
                {date:"May 28, 2026",title:"Weekly Campaign Sync",attendees:"Raynee, Tracy, Preme, Adhiti",notes:"Reviewed Week 1 performance of Summer Glow campaign. TikTok engagement up 18% vs benchmark. Agreed to increase Reels frequency. Tracy to draft 3 new captions by Friday. Preme flagged creator delivery delay — backup content being prepared. Next sync May 31."},
                {date:"May 21, 2026",title:"Campaign Kickoff — Summer Glow",attendees:"Raynee, Tracy, Preme",notes:"Finalized campaign brief and approved content strategy. Platform focus: TikTok primary, Instagram secondary. Creator briefs sent to 3 partners. Calendar locked through Day 14. Adhiti assigned as scheduling lead."},
                {date:"May 14, 2026",title:"Q2 Strategy Review",attendees:"Raynee, Preme",notes:"Reviewed Q1 results. Product Launch campaigns outperformed Brand Awareness by 22%. Agreed to prioritize TikTok for Gen Z targeting. Budget reallocated: 60% TikTok, 30% Instagram, 10% YouTube. Two campaigns planned for Q2."},
              ].map((n,i)=>(
                <Card key={i} style={{marginBottom:12}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                    <div style={{fontWeight:700,fontSize:14,color:C.text}}>{n.title}</div>
                    <span style={{fontSize:11,color:C.textMuted,whiteSpace:"nowrap",marginLeft:12}}>{n.date}</span>
                  </div>
                  <div style={{fontSize:12,color:C.textMuted,marginBottom:8}}>Attendees: {n.attendees}</div>
                  <div style={{fontSize:13,color:C.textMid,lineHeight:1.65}}>{n.notes}</div>
                </Card>
              ))}
            </div>
          )}
          {activeDoc==="historical"&&(
            <div>
              <div style={{marginBottom:18}}>
                <div style={{fontSize:14,fontWeight:700,color:C.text,marginBottom:3}}>Historical Campaigns</div>
                <div style={{fontSize:12,color:C.textMuted}}>Completed campaigns and their outcomes.</div>
              </div>
              {[
                {name:"Spring Launch 2026",type:"Product Launch",platforms:["Instagram","TikTok"],duration:21,reach:"1.4M–1.9M",engagement:"8.2%",result:"Exceeded reach target by 14%. TikTok drove 62% of total reach.",outcome:"success"},
                {name:"Valentine's Day Giveaway",type:"Giveaway",platforms:["Instagram"],duration:7,reach:"820K–1.1M",engagement:"12.4%",result:"Highest engagement rate of any campaign to date. UGC reposts drove organic amplification.",outcome:"success"},
                {name:"Brand Awareness — Q4 2025",type:"Brand Awareness",platforms:["YouTube","Instagram"],duration:30,reach:"2.1M–2.8M",engagement:"4.1%",result:"Reach target met. Engagement below forecast — YouTube content underperformed expectations.",outcome:"partial"},
              ].map((h,i)=>(
                <Card key={i} style={{marginBottom:12}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                    <div>
                      <div style={{fontWeight:700,fontSize:14,color:C.text,marginBottom:3}}>{h.name}</div>
                      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                        <Tag color={C.teal} bg={C.tealLight}>{h.type}</Tag>
                        <Tag color={C.textMuted} bg={C.bgMuted}>{h.platforms.join(" + ")}</Tag>
                        <Tag color={C.textMuted} bg={C.bgMuted}>{h.duration}d</Tag>
                      </div>
                    </div>
                    <div style={{background:h.outcome==="success"?"#DCFCE7":C.amberLight,borderRadius:8,padding:"4px 10px",fontSize:11,fontWeight:600,color:h.outcome==="success"?"#166534":C.amber,whiteSpace:"nowrap"}}>{h.outcome==="success"?"✓ Success":"~ Partial"}</div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
                    <div style={{background:C.bgMuted,borderRadius:7,padding:"8px 10px"}}>
                      <div style={{fontSize:10,color:C.textMuted,marginBottom:2}}>REACH</div>
                      <div style={{fontSize:13,fontWeight:700,color:C.text}}>{h.reach}</div>
                    </div>
                    <div style={{background:C.bgMuted,borderRadius:7,padding:"8px 10px"}}>
                      <div style={{fontSize:10,color:C.textMuted,marginBottom:2}}>ENGAGEMENT</div>
                      <div style={{fontSize:13,fontWeight:700,color:C.text}}>{h.engagement}</div>
                    </div>
                  </div>
                  <div style={{fontSize:13,color:C.textMid,lineHeight:1.6}}>{h.result}</div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// CAMPAIGN GENERATION FLOW
// ─────────────────────────────────────────────
function CampaignGenerateFlow({company,onSave,onBack}) {
  const [step,setStep]=useState("input");
  const [loadingStage,setLoadingStage]=useState(0);
  const [brief,setBrief]=useState({brand:company.name||"",goal:"",audience:"Gen Z",age:"18-24",product:"",platforms:company.platforms||["Instagram","TikTok"],campaignType:"Product Launch",duration:21,budget:10000,tone:"Bold & energetic",kpi:"Engagement"});
  const [forecast,setForecast]=useState(null);
  const [aiContent,setAiContent]=useState(null);
  const [calendarDays,setCalendarDays]=useState([]);
  const [selectedDay,setSelectedDay]=useState(null);
  const [checklist,setChecklist]=useState([false,false,false,false,false]);
  const [dayStatuses,setDayStatuses]=useState({});
  const [dayNotes,setDayNotes]      =useState({});

  // Refs hold the latest computed values so saveCampaign never reads stale state
  const forecastRef     = useRef(null);
  const aiContentRef    = useRef(null);
  const calendarDaysRef = useRef([]);
  const briefRef        = useRef(brief);
  useEffect(()=>{ briefRef.current=brief; },[brief]);

  const togglePlatform=p=>setBrief(b=>({...b,platforms:b.platforms.includes(p)?b.platforms.filter(x=>x!==p):[...b.platforms,p]}));

  const generate=async()=>{
    setStep("loading");setLoadingStage(0);

    // Compute synchronously and store in refs immediately
    const currentBrief={...briefRef.current};
    const fc=computeForecast(currentBrief);
    forecastRef.current=fc;
    setForecast(fc);

    const startDate=new Date();startDate.setDate(startDate.getDate()+3);
    const days=buildCalendarDays(startDate,currentBrief.duration,currentBrief.brand,currentBrief.product);
    calendarDaysRef.current=days;
    setCalendarDays(days);

    [600,1200,1900,2500].forEach((d,i)=>setTimeout(()=>setLoadingStage(i+1),d));

    const fallbackContent={
      theme:`${currentBrief.brand||"Brand"} Momentum`,
      coreMessage:`${currentBrief.product||"The future"} starts now.`,
      contentStyle:"Bold & authentic",
      audienceInsight:`${currentBrief.audience} audiences respond strongly to authentic storytelling paired with a clear value proposition.`,
      instagramCaption:`The moment you've been waiting for is finally here. ✨ Introducing ${currentBrief.product||"something new"} — built for people who demand more. Tap the link to be first. 🚀`,
      tiktokIdea:`POV: You just discovered ${currentBrief.product||"this"}. Show a before/after transformation with trending audio and a product reveal at 3 seconds.`,
      hashtags:`#${(currentBrief.brand||"Brand").replace(/\s/g,"")} #NewDrop #MustSee #${(currentBrief.product||"launch").replace(/\s/g,"")} #Trending`,
      ctaSuggestion:"Shop the drop — link in bio",
      creatorBrief:`We're looking for authentic creators who align with ${currentBrief.tone} energy. Showcase ${currentBrief.product||"our product"} in your daily routine and highlight one genuine benefit.`,
    };

    try {
      const prompt=`You are a senior marketing strategist. Output ONLY a JSON object (no markdown, no backticks):\n{"theme":"3-4 word campaign theme","coreMessage":"tagline max 8 words","contentStyle":"2-3 words","audienceInsight":"1 sentence","instagramCaption":"launch caption 2-3 sentences with emojis","tiktokIdea":"TikTok concept 1-2 sentences","hashtags":"5 hashtags as string","ctaSuggestion":"CTA phrase","creatorBrief":"2-sentence creator brief"}\nBrief: Brand="${currentBrief.brand||"Brand"}", Goal="${currentBrief.goal||"drive awareness"}", Audience="${currentBrief.audience}", Age="${currentBrief.age}", Product="${currentBrief.product||"product"}", Type="${currentBrief.campaignType}", Tone="${currentBrief.tone}", KPI="${currentBrief.kpi}", Budget=$${currentBrief.budget}, Duration=${currentBrief.duration}d, Platforms="${currentBrief.platforms.join(", ")}"`;
      const raw=await callClaude(prompt);
      const parsed=JSON.parse(raw.replace(/```json|```/g,"").trim());
      if (!parsed || Object.keys(fallbackContent).some(key=>typeof parsed[key]!=="string" || !parsed[key].trim())) throw new Error("Invalid content shape");
      parsed.source = "Optional model-generated draft";
      aiContentRef.current=parsed;
      setAiContent(parsed);
    } catch {
      aiContentRef.current={...fallbackContent,source:"Local template draft"};
      setAiContent(aiContentRef.current);
    }
    setTimeout(()=>setStep("results"),3400);
  };

  const completedCount=Object.values(dayStatuses).filter(s=>s==="completed").length;
  const progressPct=calendarDays.length>0?Math.round((completedCount/calendarDays.length)*100):0;

  // Always read from refs — guaranteed to have the computed values regardless of React batching
  const saveCampaign=()=>{
    const currentBrief=briefRef.current;
    const savedCalendarDays=calendarDaysRef.current;
    const savedForecast=forecastRef.current;
    const savedAiContent=aiContentRef.current;
    onSave({
      id:globalThis.crypto.randomUUID(),
      name:`${currentBrief.brand} — ${currentBrief.campaignType}`,
      type:currentBrief.campaignType,
      status:"active",
      progress:savedCalendarDays.length>0?Math.round((completedCount/savedCalendarDays.length)*100):0,
      platforms:currentBrief.platforms,
      duration:currentBrief.duration,
      createdAt:new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}),
      brief:currentBrief,
      forecast:savedForecast,
      aiContent:savedAiContent,
      calendarDays:savedCalendarDays,
      dayStatuses,
      dayNotes,
    });
  };

  if(step==="loading") return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:500,padding:40,textAlign:"center"}}>
      <div style={{width:52,height:52,borderRadius:"50%",border:`2px solid ${C.border}`,borderTop:`2px solid ${C.cta}`,animation:"spin 1s linear infinite",margin:"0 auto 24px"}}/>
      <h3 style={{fontSize:20,fontWeight:800,color:C.text,marginBottom:6}}>Building your campaign...</h3>
      <p style={{color:C.textMuted,fontSize:13,marginBottom:28}}>Preparing a campaign using demo assumptions and optional AI strategy generation</p>
      <AgentPipeline active/>
      <div style={{marginTop:22,textAlign:"left",maxWidth:300}}>
        {["Analyzing campaign brief...","Forecasting reach & engagement...","Generating content strategy...","Building campaign calendar...","Finalizing recommendations..."].map((s,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:10,marginBottom:7,opacity:loadingStage>=i?1:0.3,transition:"opacity 0.3s"}}>
            <div style={{width:15,height:15,borderRadius:"50%",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,background:loadingStage>i?C.citron:loadingStage===i?C.cta:C.bgMuted,color:loadingStage>i?"#fff":"transparent",transition:"all 0.3s"}}>{loadingStage>i?"✓":""}</div>
            <span style={{fontSize:13,color:loadingStage>=i?C.text:C.textMuted}}>{s}</span>
          </div>
        ))}
      </div>
    </div>
  );

  if(step==="input") return (
    <div style={{maxWidth:680,margin:"0 auto"}}>
      <div style={{marginBottom:26}}>
        <button onClick={onBack} style={{background:"none",border:"none",color:C.textMuted,cursor:"pointer",fontSize:13,marginBottom:12,display:"flex",alignItems:"center",gap:5}}>← Dashboard</button>
        <h2 style={{fontSize:22,fontWeight:800,color:C.text,marginBottom:4}}>New Campaign</h2>
        <p style={{color:C.textMuted,fontSize:14}}>Complete the brief and our AI agents will generate a full campaign strategy.</p>
      </div>
      <Card>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          {[{k:"brand",l:"Brand Name",ph:"e.g. NovaBev"},{k:"product",l:"Product / Subject",ph:"e.g. Energy Drink"},{k:"goal",l:"Campaign Goal",ph:"e.g. Drive summer awareness"},{k:"audience",l:"Target Audience",ph:"e.g. Fitness enthusiasts"}].map(f=>(
            <div key={f.k} style={{display:"flex",flexDirection:"column",gap:6}}>
              <label style={{fontSize:11,color:C.textMuted,fontWeight:600,letterSpacing:"0.05em",textTransform:"uppercase"}}>{f.l}</label>
              <input value={brief[f.k]} onChange={e=>setBrief(b=>({...b,[f.k]:e.target.value}))} placeholder={f.ph} style={{background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:9,padding:"11px 13px",color:C.text,fontSize:13,transition:"border-color 0.2s"}}/>
            </div>
          ))}
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            <label style={{fontSize:11,color:C.textMuted,fontWeight:600,letterSpacing:"0.05em",textTransform:"uppercase"}}>Age Range</label>
            <select value={brief.age} onChange={e=>setBrief(b=>({...b,age:e.target.value}))} style={{background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:9,padding:"11px 13px",color:C.text,fontSize:13}}>
              {["13-17","18-24","25-34","35-44","45-54","55+"].map(a=><option key={a}>{a}</option>)}
            </select>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            <label style={{fontSize:11,color:C.textMuted,fontWeight:600,letterSpacing:"0.05em",textTransform:"uppercase"}}>Campaign Type</label>
            <select value={brief.campaignType} onChange={e=>setBrief(b=>({...b,campaignType:e.target.value}))} style={{background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:9,padding:"11px 13px",color:C.text,fontSize:13}}>
              {["Product Launch","Brand Awareness","Giveaway","Event Promotion","Seasonal Sale"].map(t=><option key={t}>{t}</option>)}
            </select>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            <label style={{fontSize:11,color:C.textMuted,fontWeight:600,letterSpacing:"0.05em",textTransform:"uppercase"}}>Duration: {brief.duration} days</label>
            <input type="range" min={7} max={30} value={brief.duration} onChange={e=>setBrief(b=>({...b,duration:Number(e.target.value)}))} style={{accentColor:C.cta,cursor:"pointer",marginTop:8}}/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            <label style={{fontSize:11,color:C.textMuted,fontWeight:600,letterSpacing:"0.05em",textTransform:"uppercase"}}>Budget: ${brief.budget>=1000?`${(brief.budget/1000).toFixed(0)}K`:brief.budget}</label>
            <input type="range" min={1000} max={100000} step={1000} value={brief.budget} onChange={e=>setBrief(b=>({...b,budget:Number(e.target.value)}))} style={{accentColor:C.cta,cursor:"pointer",marginTop:8}}/>
          </div>
        </div>
        <Divider/>
        <div style={{marginBottom:16}}>
          <label style={{fontSize:11,color:C.textMuted,fontWeight:600,letterSpacing:"0.05em",textTransform:"uppercase",display:"block",marginBottom:10}}>Platforms</label>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {["Instagram","TikTok","YouTube","Twitter"].map(p=><Chip key={p} active={brief.platforms.includes(p)} onClick={()=>togglePlatform(p)}>{PLATFORM_ICONS[p]} {p}</Chip>)}
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            <label style={{fontSize:11,color:C.textMuted,fontWeight:600,letterSpacing:"0.05em",textTransform:"uppercase"}}>Tone / Style</label>
            <select value={brief.tone} onChange={e=>setBrief(b=>({...b,tone:e.target.value}))} style={{background:C.bgMuted,border:`1px solid ${C.border}`,borderRadius:9,padding:"11px 13px",color:C.text,fontSize:13}}>
              {["Bold & energetic","Soft & inspirational","Witty & playful","Premium & minimal","Educational & trusted","Raw & authentic"].map(t=><option key={t}>{t}</option>)}
            </select>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            <label style={{fontSize:11,color:C.textMuted,fontWeight:600,letterSpacing:"0.05em",textTransform:"uppercase"}}>Primary KPI</label>
            <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
              {["Reach","Engagement","Revenue","Awareness"].map(k=><Chip key={k} active={brief.kpi===k} onClick={()=>setBrief(b=>({...b,kpi:k}))}>{k}</Chip>)}
            </div>
          </div>
        </div>
        <button onClick={generate} disabled={!brief.brand||!brief.product} style={{width:"100%",marginTop:22,background:!brief.brand||!brief.product?C.border:C.cta,border:"none",borderRadius:10,color:"#fff",padding:"14px",fontSize:15,fontWeight:700,cursor:!brief.brand||!brief.product?"not-allowed":"pointer",transition:"all 0.2s"}}>
          {!brief.brand||!brief.product?"Enter Brand & Product to continue":"⚡ Generate Campaign"}
        </button>
      </Card>
    </div>
  );

  // RESULTS
  return (
    <div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:22,flexWrap:"wrap",gap:12}}>
        <div>
          <button onClick={onBack} style={{background:"none",border:"none",color:C.textMuted,cursor:"pointer",fontSize:13,display:"flex",alignItems:"center",gap:5,marginBottom:8}}>← Dashboard</button>
          <h2 style={{fontSize:20,fontWeight:800,color:C.text}}>{brief.brand} — {brief.campaignType}</h2>
        </div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={saveCampaign} style={{background:C.cta,border:"none",borderRadius:9,color:"#fff",padding:"10px 18px",fontSize:13,fontWeight:700,cursor:"pointer"}}>💾 Save Campaign</button>
          <button onClick={()=>setStep("input")} style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:9,color:C.textMid,padding:"10px 18px",fontSize:13,cursor:"pointer"}}>Edit Brief</button>
        </div>
      </div>

      <Card style={{marginBottom:24,background:"#FDF9F7",borderColor:"#F5C4B0"}}>
        <div style={{fontSize:11,color:C.cta,fontWeight:700,letterSpacing:"0.07em",marginBottom:14,textAlign:"center"}}>MULTI-AGENT WORKFLOW COMPLETE</div>
        <AgentPipeline active/>
      </Card>

      <div style={{marginBottom:34}}>
        <div style={{marginBottom:14}}>
          <h3 style={{fontSize:16,fontWeight:700,color:C.text,marginBottom:2}}>Forecast Summary</h3>
          <p style={{fontSize:12,color:C.textMuted}}>Estimated ranges — not guaranteed outcomes. Illustrative legacy benchmark; not independently validated.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(185px,1fr))",gap:13,marginBottom:16}}>
          <ForecastCard label="Estimated Reach Range" value={`${fmtNum(forecast.reachLow)}–${fmtNum(forecast.reachHigh)}`} sub={`Mid estimate: ${fmtNum(forecast.reachMid)}`} note="Illustrative legacy benchmark; not independently validated." icon={<HD.Forecast size={18} color={C.cta}/>} accentColor={C.cta} delay={0}/>
          <ForecastCard label="Estimated Engagement" value={`${forecast.engLow}%–${forecast.engHigh}%`} sub={`Mid estimate: ${forecast.engMid}%`} note="Varies by content quality and timing." icon={<HD.Insights size={18} color={C.teal}/>} accentColor={C.teal} delay={80}/>
          <ForecastCard label="Recommended Platform" value={forecast.recommendedPlatform} sub={`${brief.platforms.length} platform${brief.platforms.length>1?"s":""} selected`} note="Highest embedded demo reach among selected platforms." icon={PLATFORM_ICONS[forecast.recommendedPlatform]||"📱"} accentColor={C.amber} delay={160}/>
          <ForecastCard label="Campaign Duration" value={`${brief.duration} days`} sub={`Data suggests ${forecast.recommendedDuration}d optimal`} note="Adjust based on budget and goals." icon={<HD.Scheduler size={18} color={C.citron}/>} accentColor={C.citron} delay={240}/>
          <ForecastCard label="Est. Cost / 1K Reach" value={`$${forecast.costPerReach}`} sub={`Budget: $${(brief.budget/1000).toFixed(0)}K total`} note="Estimate based on budget and reach." icon={<HD.Analytics size={18} color="#8B6BB1"/>} accentColor="#8B6BB1" delay={320}/>
          <ForecastCard label="Proj. Conversions" value={fmtNum(forecast.forecastedSales)} sub="Estimated sales/signups" note="Based on campaign type averages." icon={<HD.Active size={18} color={C.pinkDark}/>} accentColor={C.pinkDark} delay={400}/>
        </div>
        <WhyThisRec brief={brief} forecast={forecast}/>
      </div>

      {aiContent&&(
        <div style={{marginBottom:34}}>
          <SectionHead title="AI Campaign Strategy" sub="Generated by the Planner and Content agents"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
            <Card style={{gridColumn:"1 / -1",borderLeft:`3px solid ${C.cta}`,padding:"18px 20px"}}>
              <div style={{display:"flex",gap:32,flexWrap:"wrap"}}>
                {[{l:"Campaign Theme",v:aiContent.theme},{l:"Core Message",v:aiContent.coreMessage},{l:"Content Style",v:aiContent.contentStyle}].map(it=>(
                  <div key={it.l}>
                    <div style={{fontSize:10,color:C.textMuted,fontWeight:600,letterSpacing:"0.07em",textTransform:"uppercase",marginBottom:5}}>{it.l}</div>
                    <div style={{fontSize:18,fontWeight:800,color:C.text,letterSpacing:"-0.01em"}}>{it.v}</div>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <div style={{fontSize:11,color:C.textMuted,fontWeight:600,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:8}}>💡 Audience Insight</div>
              <div style={{color:C.textMid,fontSize:13,lineHeight:1.7}}>{aiContent.audienceInsight}</div>
            </Card>
            <Card>
              <div style={{fontSize:11,color:C.textMuted,fontWeight:600,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:8}}>🎬 Creator Brief</div>
              <div style={{color:C.textMid,fontSize:13,lineHeight:1.7}}>{aiContent.creatorBrief}</div>
            </Card>
          </div>
        </div>
      )}

      <div style={{marginBottom:34}}>
        <SectionHead title="Campaign Calendar" sub="Click any day to see post details, captions, and AI recommendations"/>
        <CalendarView days={calendarDays} onSelectDay={setSelectedDay} duration={brief.duration} dayStatuses={dayStatuses} dayNotes={dayNotes} completedCount={completedCount}/>
      </div>

      {aiContent&&(
        <div style={{marginBottom:34}}>
          <SectionHead title="Content Examples" sub="Platform-specific content generated for your campaign"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <ContentCard platform="Instagram" icon="📸" content={aiContent.instagramCaption} hashtags={aiContent.hashtags} cta={aiContent.ctaSuggestion} color="#E1306C"/>
            <ContentCard platform="TikTok" icon="🎵" content={aiContent.tiktokIdea} hashtags={aiContent.hashtags} cta="Watch until end 👀" color="#69C9D0" isTikTok/>
          </div>
        </div>
      )}

      <div style={{marginBottom:34}}>
        <SectionHead title="Performance Insights" sub="Illustrative legacy benchmarks (not independently validated)"/>
        <PerformanceInsights brief={brief} forecast={forecast}/>
      </div>

      <div style={{marginBottom:34}}>
        <SectionHead title="Next Actions" sub="Your campaign launch checklist"/>
        <NextActions checklist={checklist} setChecklist={setChecklist}/>
      </div>

      <div style={{marginBottom:34}}>
        <SectionHead title="Feedback Loop Evaluator" sub="Run the Evaluator agent to score this campaign and get corrective recommendations"/>
        <EvaluatorAgent
          campaign={{name:`${brief.brand} — ${brief.campaignType}`,platforms:brief.platforms,duration:brief.duration,type:brief.campaignType}}
          brief={brief}
          forecast={forecast}
          aiContent={aiContent}
          completedCount={completedCount}
          totalDays={calendarDays.length||brief.duration}
        />
      </div>

      <CalendarModal day={selectedDay} onClose={()=>setSelectedDay(null)} dayNotes={dayNotes} onSaveNote={(idx,note)=>setDayNotes(p=>({...p,[idx]:note}))} dayStatuses={dayStatuses} onToggleStatus={(idx,s)=>{setDayStatuses(p=>({...p,[idx]:s}));}} platforms={brief.platforms}/>
    </div>
  );
}

// ─────────────────────────────────────────────
// CAMPAIGN DETAIL PAGE — full view for saved campaigns
// ─────────────────────────────────────────────
function CampaignDetailPage({campaign,onBack,onUpdate}) {
  const [localStatuses,setLocalStatuses]=useState(()=>campaign.dayStatuses||{});
  const [localNotes,setLocalNotes]      =useState(()=>campaign.dayNotes||{});
  const [selectedDay,setSelectedDay]    =useState(null);
  const [activeTab,setActiveTab]        =useState("overview");

  // Reconstruct calendarDays — Date objects lose their prototype after JSON serialization (localStorage)
  const rawDays=campaign.calendarDays||[];
  const days=rawDays.map(d=>({
    ...d,
    date: d.date instanceof Date ? d.date : new Date(d.date),
    dateStr: d.dateStr || new Date(d.date).toLocaleDateString("en-US",{month:"short",day:"numeric"}),
    isToday: new Date(d.date).toDateString()===new Date().toDateString(),
  }));

  // If no calendar data was saved (old campaign), generate it now from the brief
  const [derivedDays, setDerivedDays] = useState([]);
  useEffect(()=>{
    if(days.length===0 && campaign.brief) {
      const startDate=new Date();startDate.setDate(startDate.getDate()+3);
      const dur=campaign.brief.duration||campaign.duration||14;
      setDerivedDays(buildCalendarDays(startDate,dur,campaign.brief.brand||"",campaign.brief.product||""));
    }
  },[campaign.id]);

  const activeDays = days.length>0 ? days : derivedDays;

  const brief=campaign.brief||{platforms:campaign.platforms||[],campaignType:campaign.type||"Product Launch",age:"18-24",brand:campaign.name,duration:campaign.duration||14,product:""};

  // Derive forecast — if not saved, compute it now from the brief
  const fc = campaign.forecast || computeForecast({
    platforms: brief.platforms||campaign.platforms||["Instagram"],
    campaignType: brief.campaignType||campaign.type||"Product Launch",
    duration: brief.duration||campaign.duration||14,
    budget: brief.budget||10000,
    brand: brief.brand||campaign.name||"",
  });

  // Derive AI content — if not saved, build a realistic fallback from the brief
  const brandName  = brief.brand||campaign.name||"Brand";
  const productName= brief.product||brief.campaignType||"product";
  const ai = campaign.aiContent || {
    theme:           `${brandName} Momentum`,
    coreMessage:     `${productName} — built for what's next.`,
    contentStyle:    "Bold & authentic",
    audienceInsight: `${brief.audience||"Your target"} audiences respond strongly to authentic storytelling paired with a clear value proposition. Focus on relatable moments and a strong hook in the first 3 seconds.`,
    instagramCaption:`The moment you've been waiting for is finally here. ✨ Introducing ${productName} — built for people who demand more. Tap the link in bio to be first. 🚀`,
    tiktokIdea:      `POV: You just discovered ${productName}. Show a before/after transformation with trending audio and a product reveal in the first 3 seconds — caption "wait for it…"`,
    hashtags:        `#${brandName.replace(/\s/g,"")} #NewDrop #MustSee #${productName.replace(/\s/g,"")} #Trending`,
    ctaSuggestion:   "Shop the drop — link in bio",
    creatorBrief:    `We're looking for authentic creators who align with ${brief.tone||"bold & energetic"} energy. Showcase ${productName} in your daily routine and highlight one genuine benefit that resonates with your audience.`,
  };

  const completedCount=Object.values(localStatuses).filter(s=>s==="completed").length;
  const progressPct=(activeDays||[]).length>0?Math.round((completedCount/(activeDays||[]).length)*100):campaign.progress||0;

  // Persist changes back up
  const saveChanges=(statuses,notes)=>{
    const updated={...campaign,dayStatuses:statuses,dayNotes:notes,progress:activeDays.length>0?Math.round((Object.values(statuses).filter(s=>s==="completed").length/activeDays.length)*100):campaign.progress};
    onUpdate(updated);
  };

  const setStatus=(idx,s)=>{
    const next={...localStatuses,[idx]:s};
    setLocalStatuses(next);
    saveChanges(next,localNotes);
  };
  const setNote=(idx,note)=>{
    const next={...localNotes,[idx]:note};
    setLocalNotes(next);
    saveChanges(localStatuses,next);
  };

  const tabs=[
    {id:"overview",  label:"Overview"},
    {id:"calendar",  label:"Calendar"},
    {id:"content",   label:"Content"},
    {id:"insights",  label:"Insights"},
    {id:"evaluate",  label:"↻ Evaluate"},
  ];

  const PostingSchedule=()=>{
    if(!activeDays.length) return <Card><div style={{color:C.textMuted,fontSize:13,textAlign:"center",padding:16}}>Calendar is loading...</div></Card>;
    const week1=activeDays.slice(0,7);
    return (
      <Card>
        <SectionHead title="Posting Schedule" sub="First 7 days — click a row to view day details"/>
        <div>
          {week1.map((d,i)=>{
            const st=localStatuses[d.dayIndex]||(d.isToday?"today":"upcoming");
            const stConf={completed:{c:"#166534",bg:"#DCFCE7",b:"✓"},overdue:{c:"#991B1B",bg:"#FEE2E2",b:"!"},today:{c:C.cta,bg:"#FDF0EB",b:"●"},upcoming:{c:C.textMuted,bg:C.bgMuted,b:""}};
            const sc=stConf[st]||stConf.upcoming;
            return (
              <div key={i} onClick={()=>setSelectedDay(d)} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:i<week1.length-1?`1px solid ${C.border}`:"none",cursor:"pointer"}}
                onMouseEnter={e=>e.currentTarget.style.background=C.bgMuted}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <div style={{width:36,textAlign:"center"}}>
                  <div style={{fontSize:11,fontWeight:700,color:d.phase.color}}>{d.dateStr}</div>
                </div>
                <div style={{width:6,height:6,borderRadius:1,background:d.phase.color,flexShrink:0}}/>
                <div style={{flex:1,fontSize:13,color:C.text}}>{d.contentType}</div>
                <div style={{fontSize:12,color:C.textMuted}}>{d.postTime}</div>
                <div style={{fontSize:12,color:C.textMuted,width:60}}>{d.assignedTo}</div>
                <div style={{fontSize:10,fontWeight:700,color:sc.c,background:sc.bg,borderRadius:5,padding:"2px 7px",minWidth:60,textAlign:"center"}}>{sc.b?`${sc.b} `:""}{st.charAt(0).toUpperCase()+st.slice(1)}</div>
                {localNotes[d.dayIndex]&&<div style={{width:7,height:7,borderRadius:"50%",background:C.amber}}/>}
              </div>
            );
          })}
        </div>
        {activeDays.length>7&&<div style={{fontSize:12,color:C.textMuted,marginTop:10,textAlign:"center"}}>+{activeDays.length-7} more days · view in Calendar tab</div>}
      </Card>
    );
  };

  return (
    <div>
      {/* Back + header */}
      <button onClick={onBack} style={{background:"none",border:"none",color:C.textMuted,cursor:"pointer",fontSize:13,marginBottom:16,display:"flex",alignItems:"center",gap:5}}>← Active Campaigns</button>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <div>
          <h2 style={{fontSize:20,fontWeight:800,color:C.text,marginBottom:6}}>{campaign.name}</h2>
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
            <Tag color="#166534" bg="#DCFCE7">{campaign.status}</Tag>
            <span style={{fontSize:12,color:C.textMuted}}>Created {campaign.createdAt}</span>
            <span style={{fontSize:12,color:C.textMuted}}>·</span>
            <span style={{fontSize:12,color:C.textMuted}}>{campaign.duration} days</span>
          </div>
        </div>
      </div>

      {/* Progress summary cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:22}}>
        {[
          {l:"Platform Focus", v:campaign.platforms?.join(", ")||"—"},
          {l:"Campaign Type",  v:campaign.type},
          {l:"Tasks Complete", v:`${completedCount} / ${activeDays.length||campaign.duration}`},
          {l:"Progress",       v:`${progressPct}%`},
        ].map(m=>(
          <Card key={m.l} style={{padding:"13px 15px"}}>
            <div style={{fontSize:10,color:C.textMuted,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:5}}>{m.l}</div>
            <div style={{fontSize:16,fontWeight:700,color:C.text}}>{m.v}</div>
          </Card>
        ))}
      </div>

      {/* Progress bar */}
      <div style={{background:C.bgMuted,borderRadius:9,padding:"10px 14px",marginBottom:22}}>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:5}}>
          <span style={{color:C.textMid,fontWeight:600}}>Campaign Progress</span>
          <span style={{color:C.textMuted}}>{progressPct}%</span>
        </div>
        <div style={{height:6,background:C.border,borderRadius:3,overflow:"hidden"}}>
          <div style={{height:"100%",borderRadius:3,width:`${progressPct}%`,background:C.citron,transition:"width 0.5s ease"}}/>
        </div>
      </div>

      {/* Tab nav */}
      <div style={{display:"flex",gap:4,marginBottom:22,borderBottom:`1px solid ${C.border}`,paddingBottom:0}}>
        {tabs.map(t=>(
          <button key={t.id} onClick={()=>setActiveTab(t.id)} style={{padding:"8px 16px",background:"none",border:"none",borderBottom:activeTab===t.id?`2px solid ${C.cta}`:"2px solid transparent",color:activeTab===t.id?C.cta:C.textMuted,fontWeight:activeTab===t.id?700:400,fontSize:13,cursor:"pointer",marginBottom:-1,transition:"all 0.15s"}}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {activeTab==="overview"&&(
        <div>
          {fc&&(
            <div style={{marginBottom:24}}>
              <SectionHead title="Forecast Summary" sub="Illustrative estimates, not statistical prediction intervals."/>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12,marginBottom:14}}>
                <ForecastCard label="Est. Reach Range" value={`${fmtNum(fc.reachLow)}–${fmtNum(fc.reachHigh)}`} sub={`Mid: ${fmtNum(fc.reachMid)}`} note="Illustrative legacy benchmark." icon={<HD.Forecast size={18} color={C.cta}/>} accentColor={C.cta} delay={0}/>
                <ForecastCard label="Engagement Range" value={`${fc.engLow}%–${fc.engHigh}%`} sub={`Mid: ${fc.engMid}%`} note="Varies by content quality." icon={<HD.Insights size={18} color={C.teal}/>} accentColor={C.teal} delay={60}/>
                <ForecastCard label="Best Platform" value={fc.recommendedPlatform} sub={`${campaign.platforms?.length||1} platform(s)`} note="Highest embedded demo reach among selected platforms." icon={PLATFORM_ICONS[fc.recommendedPlatform]||PLATFORM_ICONS["Instagram"]} accentColor={C.amber} delay={120}/>
                <ForecastCard label="Duration" value={`${campaign.duration}d`} sub={`Optimal: ${fc.recommendedDuration}d`} note="Adjust to goals." icon={<HD.Scheduler size={18} color={C.citron}/>} accentColor={C.citron} delay={180}/>
              </div>
            </div>
          )}
          {ai&&(
            <div style={{marginBottom:24}}>
              <SectionHead title="Campaign Strategy"/>
              <Card style={{borderLeft:`3px solid ${C.cta}`,padding:"16px 18px",marginBottom:12}}>
                <div style={{display:"flex",gap:28,flexWrap:"wrap"}}>
                  {[{l:"Theme",v:ai.theme},{l:"Core Message",v:ai.coreMessage},{l:"Style",v:ai.contentStyle}].map(it=>(
                    <div key={it.l}>
                      <div style={{fontSize:10,color:C.textMuted,fontWeight:600,letterSpacing:"0.07em",textTransform:"uppercase",marginBottom:4}}>{it.l}</div>
                      <div style={{fontSize:16,fontWeight:800,color:C.text,letterSpacing:"-0.01em"}}>{it.v}</div>
                    </div>
                  ))}
                </div>
              </Card>
              {ai.audienceInsight&&<Card style={{marginBottom:12}}><div style={{fontSize:11,color:C.textMuted,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>💡 Audience Insight</div><div style={{color:C.textMid,fontSize:13,lineHeight:1.7}}>{ai.audienceInsight}</div></Card>}
              {ai.creatorBrief&&<Card><div style={{fontSize:11,color:C.textMuted,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>🎬 Creator Brief</div><div style={{color:C.textMid,fontSize:13,lineHeight:1.7}}>{ai.creatorBrief}</div></Card>}
            </div>
          )}
          <PostingSchedule/>
        </div>
      )}

      {/* Calendar tab */}
      {activeTab==="calendar"&&(
        <div>
          <SectionHead title="Campaign Calendar" sub="Click any day to view details, update status, and add notes"/>
          <CalendarView days={activeDays} onSelectDay={setSelectedDay} duration={campaign.duration||activeDays.length} dayStatuses={localStatuses} dayNotes={localNotes} completedCount={completedCount}/>
        </div>
      )}

      {/* Content tab */}
      {activeTab==="content"&&ai&&(
        <div>
          <SectionHead title="Content Examples" sub="Platform-specific content for this campaign"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20}}>
            <ContentCard platform="Instagram" icon={PLATFORM_ICONS["Instagram"]} content={ai.instagramCaption||"No Instagram content generated."} hashtags={ai.hashtags||""} cta={ai.ctaSuggestion||"Learn More"} color="#E1306C"/>
            <ContentCard platform="TikTok" icon={PLATFORM_ICONS["TikTok"]} content={ai.tiktokIdea||"No TikTok content generated."} hashtags={ai.hashtags||""} cta="Watch until end 👀" color="#69C9D0" isTikTok/>
          </div>
          {activeDays.length>0&&<div>
            <SectionHead title="Posting Schedule" sub="All days"/>
            <Card style={{padding:8}}>
              {activeDays.map((d,i)=>(
                <div key={i} onClick={()=>{setSelectedDay(d);setActiveTab("calendar");}} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",borderRadius:9,cursor:"pointer",transition:"background 0.1s"}}
                  onMouseEnter={e=>e.currentTarget.style.background=C.bgMuted}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <div style={{width:32,fontSize:11,fontWeight:700,color:d.phase.color}}>{d.dateStr}</div>
                  <div style={{width:6,height:6,borderRadius:1,background:d.phase.color,flexShrink:0}}/>
                  <span style={{flex:1,fontSize:13,color:C.text}}>{d.contentType}</span>
                  <span style={{fontSize:12,color:C.textMuted}}>{d.postTime}</span>
                  <span style={{fontSize:12,color:C.textMuted}}>{d.assignedTo}</span>
                </div>
              ))}
            </Card>
          </div>}
        </div>
      )}


      {/* Insights tab */}
      {activeTab==="insights"&&fc&&brief&&(
        <div>
          <div style={{marginBottom:20}}><PerformanceInsights brief={brief} forecast={fc}/></div>
          <WhyThisRec brief={brief} forecast={fc}/>
        </div>
      )}

      {/* Evaluate tab */}
      {activeTab==="evaluate"&&(
        <div>
          <div style={{marginBottom:18}}>
            <h3 style={{fontSize:16,fontWeight:700,color:C.text,marginBottom:2}}>Feedback Loop Evaluator</h3>
            <p style={{fontSize:12,color:C.textMuted}}>The Evaluator agent scores campaign performance across all dimensions, surfaces gaps, and generates corrective recommendations — closing the loop back into strategy.</p>
          </div>
          {/* Loop diagram */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:0,marginBottom:22,flexWrap:"wrap"}}>
            {[
              {label:"Brief",color:C.cta,bg:"#FDF0EB",border:"#F5C4B0"},
              {label:"Generate",color:C.teal,bg:C.tealLight,border:`${C.teal}60`},
              {label:"Execute",color:C.amber,bg:C.amberLight,border:`${C.amber}60`},
              {label:"Evaluate",color:C.pinkDark,bg:C.pink,border:`${C.pinkDark}60`,active:true},
              {label:"Refine",color:"#8B6BB1",bg:"#F3EEF8",border:"#C9B8E0"},
            ].map((s,i,arr)=>(
              <div key={s.label} style={{display:"flex",alignItems:"center"}}>
                <div style={{
                  display:"flex",flexDirection:"column",alignItems:"center",gap:3,
                  padding:"8px 12px",borderRadius:9,minWidth:72,
                  background:s.bg,border:`1px solid ${s.border}`,
                  boxShadow:s.active?`0 0 0 2px ${s.color}40`:"none",
                }}>
                  <span style={{fontSize:11,fontWeight:700,color:s.color,letterSpacing:"0.04em"}}>{s.label}</span>
                  {s.active&&<div style={{width:6,height:6,borderRadius:"50%",background:s.color,marginTop:1}}/>}
                </div>
                {i<arr.length-1?(
                  <div style={{width:20,height:2,background:`${arr[i].color}60`,position:"relative"}}>
                    <div style={{position:"absolute",right:-4,top:-3,fontSize:8,color:arr[i].color}}>▶</div>
                  </div>
                ):(
                  <div style={{width:20,height:2,background:`${s.color}60`,position:"relative",transform:"scaleX(-1)"}}>
                    <div style={{position:"absolute",right:-4,top:-3,fontSize:8,color:s.color,transform:"scaleX(-1)"}}>▶</div>
                  </div>
                )}
              </div>
            ))}
          </div>
          <EvaluatorAgent
            campaign={campaign}
            brief={brief}
            forecast={fc}
            aiContent={ai}
            completedCount={completedCount}
            totalDays={activeDays.length||campaign.duration||14}
          />
        </div>
      )}

      {/* Calendar task panel */}
      {selectedDay&&<CalendarModal day={selectedDay} onClose={()=>setSelectedDay(null)} dayNotes={localNotes} onSaveNote={setNote} dayStatuses={localStatuses} onToggleStatus={setStatus} platforms={campaign.platforms||[]}/>}
    </div>
  );
}

// ─────────────────────────────────────────────
// EVALUATOR AGENT — feedback loop panel
// ─────────────────────────────────────────────
function EvaluatorAgent({campaign,brief,forecast,aiContent,completedCount,totalDays}) {
  const [evalState,setEvalState]=useState("idle"); // idle | loading | done
  const [evaluation,setEvaluation]=useState(null);
  const [loadStep,setLoadStep]=useState(0);

  const progressPct=totalDays>0?Math.round((completedCount/totalDays)*100):0;
  const engMid=forecast?.engMid||0;
  const reachMid=forecast?.reachMid||0;

  const runEval=async()=>{
    setEvalState("loading");setLoadStep(0);
    [400,900,1500].forEach((d,i)=>setTimeout(()=>setLoadStep(i+1),d));

    const fallback={
      overallScore:72,
      reachScore:68,
      engagementScore:75,
      executionScore:progressPct>=70?82:55,
      verdict: progressPct>=70 ? "On Track" : progressPct>=40 ? "Needs Attention" : "At Risk",
      verdictColor: progressPct>=70 ? "#166534" : progressPct>=40 ? C.amber : "#991B1B",
      verdictBg: progressPct>=70 ? "#DCFCE7" : progressPct>=40 ? C.amberLight : "#FEE2E2",
      strengths:[
        `${forecast?.recommendedPlatform||"Primary platform"} selection is well-matched to campaign type`,
        `${brief?.duration||14}-day window is within the optimal 14–21 day range`,
        brief?.platforms?.length>1?"Multi-platform spread increases reach ceiling":"Single-platform focus sharpens targeting",
      ],
      gaps:[
        progressPct<50?"Execution pace is below target — calendar completion needs acceleration":"Execution is on track; monitor engagement quality",
        engMid<7?"Engagement forecast is below top-quartile benchmarks — consider increasing UGC":"Engagement forecast is strong; protect content quality",
        "Creator brief cadence: confirm mid-campaign check-in is scheduled",
      ],
      recommendations:[
        {action:"Boost posting frequency in Engagement phase by 20%", priority:"High", impact:"Hypothesis: higher reach"},
        {action:`A/B test two caption hooks on ${forecast?.recommendedPlatform||"primary platform"} in next 72h`, priority:"Medium", impact:"Hypothesis: engagement lift"},
        {action:"Repost top Day 3 content at Day 10 with a refreshed caption", priority:"Medium", impact:"Hypothesis: higher reach"},
        {action:"Add a community poll Story to convert passive viewers", priority:"Low", impact:"Hypothesis: engagement lift"},
      ],
      nextCycle:`Re-evaluate at Day ${Math.min(totalDays, Math.round(totalDays*0.6))} or when ${Math.round(totalDays*0.5)} tasks are completed.`,
    };

    try {
      const prompt=`You are a senior campaign performance evaluator. Analyze this campaign and return ONLY a JSON object (no markdown, no backticks):
{
  "overallScore": <integer 0-100>,
  "reachScore": <integer 0-100>,
  "engagementScore": <integer 0-100>,
  "executionScore": <integer 0-100>,
  "verdict": "<one of: On Track | Needs Attention | At Risk>",
  "strengths": ["<string>","<string>","<string>"],
  "gaps": ["<string>","<string>","<string>"],
  "recommendations": [
    {"action":"<string>","priority":"<High|Medium|Low>","impact":"<string>"},
    {"action":"<string>","priority":"<High|Medium|Low>","impact":"<string>"},
    {"action":"<string>","priority":"<High|Medium|Low>","impact":"<string>"},
    {"action":"<string>","priority":"<High|Medium|Low>","impact":"<string>"}
  ],
  "nextCycle": "<string — when to re-evaluate>"
}

Campaign data:
- Brand: "${brief?.brand||"Unknown"}"
- Type: "${brief?.campaignType||"Product Launch"}"
- Platforms: "${brief?.platforms?.join(", ")||"Instagram"}"
- Duration: ${brief?.duration||14} days
- Budget: $${brief?.budget||10000}
- Execution: ${completedCount} of ${totalDays} tasks completed (${progressPct}%)
- Forecast reach mid: ${fmtNum(reachMid)}
- Forecast engagement mid: ${engMid}%
- Campaign theme: "${aiContent?.theme||"Brand Momentum"}"
- Core message: "${aiContent?.coreMessage||"Built for what's next."}"

Score all dimensions 0–100. Be direct, specific, and actionable. Identify possible gaps as hypotheses, not actual measured performance. Do not invent observed data or measured lift; label impact as unverified.`;

      const raw=await callClaude(prompt);
      const parsed=JSON.parse(raw.replace(/```json|```/g,"").trim());
      if (!parsed || !["overallScore","reachScore","engagementScore","executionScore"].every(k=>Number.isFinite(parsed[k])&&parsed[k]>=0&&parsed[k]<=100) || !["On Track","Needs Attention","At Risk"].includes(parsed.verdict) || !["strengths","gaps"].every(k=>Array.isArray(parsed[k])&&parsed[k].every(x=>typeof x==="string")) || !Array.isArray(parsed.recommendations) || !parsed.recommendations.every(x=>x&&["action","priority","impact"].every(k=>typeof x[k]==="string")) || typeof parsed.nextCycle!=="string") throw new Error("Invalid evaluation shape");
      const vColor=parsed.verdict==="On Track"?"#166534":parsed.verdict==="Needs Attention"?C.amber:"#991B1B";
      const vBg=parsed.verdict==="On Track"?"#DCFCE7":parsed.verdict==="Needs Attention"?C.amberLight:"#FEE2E2";
      setEvaluation({...parsed,verdictColor:vColor,verdictBg:vBg});
    } catch {
      setEvaluation(fallback);
    }
    setTimeout(()=>setEvalState("done"),2200);
  };

  const ScoreRing=({score,color,label})=>{
    const r=22; const circ=2*Math.PI*r;
    const dash=circ*(score/100); const gap=circ-dash;
    return (
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:5}}>
        <div style={{position:"relative",width:58,height:58}}>
          <svg width={58} height={58} style={{transform:"rotate(-90deg)"}}>
            <circle cx={29} cy={29} r={r} fill="none" stroke={C.border} strokeWidth="4"/>
            <circle cx={29} cy={29} r={r} fill="none" stroke={color} strokeWidth="4"
              strokeDasharray={`${dash} ${gap}`} strokeLinecap="round"
              style={{transition:"stroke-dasharray 0.8s ease"}}/>
          </svg>
          <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:800,color:C.text}}>{score}</div>
        </div>
        <span style={{fontSize:10,color:C.textMuted,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.05em",textAlign:"center"}}>{label}</span>
      </div>
    );
  };

  const priorityConfig={High:{color:C.cta,bg:"#FDF0EB"},Medium:{color:C.amber,bg:C.amberLight},Low:{color:C.teal,bg:C.tealLight}};

  if(evalState==="idle") return (
    <Card style={{borderLeft:`3px solid ${C.pinkDark}`,padding:"20px 22px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
            <HD.Evaluator size={18} color={C.pinkDark}/>
            <span style={{fontSize:14,fontWeight:700,color:C.text}}>Evaluator Agent</span>
            <Tag color={C.pinkDark} bg={C.pink}>Feedback Loop</Tag>
          </div>
          <p style={{fontSize:12,color:C.textMuted,maxWidth:480}}>Analyzes current campaign performance against forecast, scores execution, identifies gaps, and generates corrective recommendations to close the feedback loop.</p>
        </div>
      </div>
      <div style={{display:"flex",gap:10,marginTop:14,alignItems:"center",flexWrap:"wrap"}}>
        <div style={{display:"flex",gap:18,flex:1}}>
          {[
            {label:"Execution",value:`${progressPct}%`,color:progressPct>=70?C.citron:progressPct>=40?C.amber:C.pinkDark},
            {label:"Tasks Done",value:`${completedCount}/${totalDays}`},
            {label:"Reach (mid)",value:fmtNum(reachMid)},
            {label:"Eng. (mid)",value:`${engMid}%`},
          ].map(m=>(
            <div key={m.label} style={{background:C.bgMuted,borderRadius:8,padding:"8px 12px",minWidth:72}}>
              <div style={{fontSize:10,color:C.textMuted,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:3}}>{m.label}</div>
              <div style={{fontSize:14,fontWeight:800,color:m.color||C.text}}>{m.value}</div>
            </div>
          ))}
        </div>
        <button onClick={runEval} style={{background:C.pinkDark,border:"none",borderRadius:9,color:"#fff",padding:"10px 20px",fontSize:13,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",gap:7,whiteSpace:"nowrap",flexShrink:0}}>
          <HD.Evaluator size={15} color="#fff"/> Run Evaluation
        </button>
      </div>
    </Card>
  );

  if(evalState==="loading") return (
    <Card style={{borderLeft:`3px solid ${C.pinkDark}`,padding:"24px 22px",textAlign:"center"}}>
      <div style={{width:40,height:40,borderRadius:"50%",border:`2px solid ${C.border}`,borderTop:`2px solid ${C.pinkDark}`,animation:"spin 1s linear infinite",margin:"0 auto 16px"}}/>
      <div style={{fontSize:14,fontWeight:700,color:C.text,marginBottom:4}}>Evaluator Agent running...</div>
      <div style={{fontSize:12,color:C.textMuted,marginBottom:20}}>Scoring performance across all dimensions</div>
      <div style={{maxWidth:280,margin:"0 auto",textAlign:"left"}}>
        {["Scoring execution against forecast...","Identifying performance gaps...","Generating corrective recommendations...","Calculating feedback loop output..."].map((s,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:9,marginBottom:7,opacity:loadStep>=i?1:0.3,transition:"opacity 0.3s"}}>
            <div style={{width:13,height:13,borderRadius:"50%",flexShrink:0,background:loadStep>i?C.citron:loadStep===i?C.pinkDark:C.bgMuted,display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,color:loadStep>i?"#fff":"transparent",transition:"all 0.3s"}}>{loadStep>i?"✓":""}</div>
            <span style={{fontSize:12,color:loadStep>=i?C.text:C.textMuted}}>{s}</span>
          </div>
        ))}
      </div>
    </Card>
  );

  if(!evaluation) return null;
  return (
    <div>
      {/* Header verdict */}
      <Card style={{borderLeft:`3px solid ${C.pinkDark}`,padding:"18px 22px",marginBottom:16}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12,marginBottom:16}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <HD.Evaluator size={18} color={C.pinkDark}/>
            <span style={{fontSize:14,fontWeight:700,color:C.text}}>Evaluator Report</span>
            <span style={{background:evaluation.verdictBg,color:evaluation.verdictColor,borderRadius:7,padding:"3px 10px",fontSize:11,fontWeight:700}}>{evaluation.verdict}</span>
          </div>
          <button onClick={()=>{setEvalState("idle");setEvaluation(null);}} style={{background:C.bgMuted,border:"none",borderRadius:7,color:C.textMuted,padding:"6px 12px",fontSize:11,cursor:"pointer"}}>Re-run ↺</button>
        </div>
        {/* Score rings */}
        <div style={{display:"flex",gap:24,justifyContent:"center",flexWrap:"wrap"}}>
          <ScoreRing score={evaluation.overallScore} color={C.pinkDark} label="Overall"/>
          <ScoreRing score={evaluation.reachScore} color={C.cta} label="Reach"/>
          <ScoreRing score={evaluation.engagementScore} color={C.teal} label="Engagement"/>
          <ScoreRing score={evaluation.executionScore} color={C.citron} label="Execution"/>
        </div>
      </Card>

      {/* Strengths + Gaps side by side */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
        <Card>
          <div style={{fontSize:11,fontWeight:700,color:C.citron,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:12}}>✓ Strengths</div>
          {evaluation.strengths.map((s,i)=>(
            <div key={i} style={{display:"flex",gap:9,marginBottom:9,alignItems:"flex-start"}}>
              <div style={{width:16,height:16,borderRadius:"50%",background:"#DCFCE7",border:"1px solid #BBF7D0",display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:"#166534",flexShrink:0,marginTop:1}}>✓</div>
              <span style={{fontSize:12,color:C.textMid,lineHeight:1.55}}>{s}</span>
            </div>
          ))}
        </Card>
        <Card>
          <div style={{fontSize:11,fontWeight:700,color:C.pinkDark,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:12}}>⚠ Gaps</div>
          {evaluation.gaps.map((g,i)=>(
            <div key={i} style={{display:"flex",gap:9,marginBottom:9,alignItems:"flex-start"}}>
              <div style={{width:16,height:16,borderRadius:"50%",background:C.amberLight,border:`1px solid ${C.amber}40`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:C.amber,flexShrink:0,marginTop:1}}>!</div>
              <span style={{fontSize:12,color:C.textMid,lineHeight:1.55}}>{g}</span>
            </div>
          ))}
        </Card>
      </div>

      {/* Recommendations */}
      <Card style={{marginBottom:14}}>
        <div style={{fontSize:11,fontWeight:700,color:C.text,letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:14}}>↻ Corrective Recommendations</div>
        {evaluation.recommendations.map((r,i)=>{
          const pc=priorityConfig[r.priority]||priorityConfig.Medium;
          return (
            <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:i<evaluation.recommendations.length-1?`1px solid ${C.border}`:"none"}}>
              <div style={{width:22,height:22,borderRadius:6,background:C.bgMuted,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:11,fontWeight:700,color:C.textMuted}}>{i+1}</div>
              <span style={{flex:1,fontSize:13,color:C.text,lineHeight:1.45}}>{r.action}</span>
              <Tag color={pc.color} bg={pc.bg}>{r.priority}</Tag>
              <span style={{fontSize:11,color:C.textMuted,whiteSpace:"nowrap",minWidth:70,textAlign:"right"}}>{r.impact}</span>
            </div>
          );
        })}
      </Card>

      {/* Next cycle */}
      <div style={{background:C.tealLight,border:`1px solid ${C.teal}40`,borderRadius:10,padding:"12px 16px",display:"flex",alignItems:"center",gap:10}}>
        <HD.Evaluator size={15} color={C.teal}/>
        <div>
          <span style={{fontSize:11,fontWeight:700,color:C.teal,textTransform:"uppercase",letterSpacing:"0.05em"}}>Next Evaluation Cycle — </span>
          <span style={{fontSize:12,color:C.textMid}}>{evaluation.nextCycle}</span>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────
export default function LaunchLoop() {
  const [company,setCompany]       =useState(()=>LS.get("ll_company",null));
  const [campaigns,setCampaigns]   =useState(()=>LS.get("ll_campaigns",[]));
  const [activePage,setActivePage] =useState("dashboard");
  const [showSettings,setShowSettings]=useState(false);
  const [openCampaign,setOpenCampaign]=useState(null);
  const [showNotifs,setShowNotifs] =useState(false);
  const [notifList,setNotifList]   =useState([
    {message:"Campaign generated — Summer Glow Product Launch is ready to review.",time:"Just now",read:false},
    {message:"Tracy updated the posting schedule for Week 2.",time:"1h ago",read:false},
    {message:"New AI recommendation: Increase TikTok frequency during Engagement phase.",time:"2h ago",read:false},
    {message:"Adhiti completed Day 3 calendar tasks.",time:"Yesterday",read:true},
    {message:"Preme added notes to the Week 1 content plan.",time:"Yesterday",read:true},
    {message:"Example notification: campaign forecast update.",time:"2 days ago",read:true},
  ]);

  useEffect(()=>{if(company) LS.set("ll_company",company);},[company]);
  useEffect(()=>{LS.set("ll_campaigns",campaigns);},[campaigns]);

  const saveCampaign=camp=>{setCampaigns(prev=>[camp,...prev]);setActivePage("campaigns");};

  if(!company) return <OnboardingFlow onComplete={data=>setCompany(data)}/>;

  const navItems=[
    {id:"dashboard",label:"Dashboard",icon:<HD.Dashboard size={16} color="currentColor"/>},
    {id:"campaigns",label:"Active Campaigns",icon:<HD.Campaigns size={16} color="currentColor"/>},
    {id:"decision", label:"Decision Lab", icon:<HD.Forecast size={16} color="currentColor"/>},
    {id:"team",     label:"Team Workspace", icon:<HD.Team size={16} color="currentColor"/>},
    {id:"docs",     label:"Docs",           icon:<HD.Docs size={16} color="currentColor"/>},
  ];

  return (
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:"'DM Sans', system-ui, sans-serif",color:C.text}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;}
        ::-webkit-scrollbar-track{background:${C.bg};}
        ::-webkit-scrollbar-thumb{background:${C.borderMid};border-radius:3px;}
        input,select{outline:none;}
        input:focus,select:focus{border-color:${C.cta}!important;box-shadow:0 0 0 3px ${C.cta}18!important;}
        @keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
      `}</style>

      {/* NAV */}
      <nav className="ll-legacy-nav" style={{position:"fixed",top:0,left:0,right:0,zIndex:100,background:"rgba(246,245,240,0.92)",backdropFilter:"blur(14px)",borderBottom:`1px solid ${C.border}`,height:58,display:"flex",alignItems:"center",padding:"0 20px",justifyContent:"space-between",gap:12}}>
        <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0,minWidth:160}}>
          <div style={{width:30,height:30,borderRadius:8,background:C.cta,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:15}}>L</div>
          <span style={{fontSize:17,fontWeight:800,color:C.text,letterSpacing:"-0.01em"}}>LaunchLoop</span>
          <Tag color={C.cta} bg="#FDF0EB">BETA</Tag>
        </div>
        <div style={{display:"flex",gap:2,flexShrink:0}}>
          {navItems.map(n=>(
            <button key={n.id} onClick={()=>{setActivePage(n.id);setOpenCampaign(null);}} style={{padding:"6px 14px",borderRadius:8,border:activePage===n.id?`1px solid ${C.border}`:"1px solid transparent",background:activePage===n.id?C.bgCard:"transparent",color:activePage===n.id?C.text:C.textMuted,fontWeight:activePage===n.id?600:400,fontSize:13,cursor:"pointer",boxShadow:activePage===n.id?"0 1px 4px rgba(0,0,0,0.08)":"none",display:"flex",alignItems:"center",gap:6,transition:"all 0.12s"}}>
              <span style={{display:"flex",alignItems:"center",lineHeight:1}}>{n.icon}</span>{n.label}
            </button>
          ))}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          <div style={{position:"relative"}}>
            <button onClick={()=>setShowNotifs(p=>!p)} style={{position:"relative",background:showNotifs?C.bgMuted:C.bgCard,border:`1px solid ${C.border}`,borderRadius:8,width:36,height:36,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
              <HD.Bell size={17} color={C.textMid}/>
              {notifList.filter(n=>!n.read).length>0&&<div style={{position:"absolute",top:5,right:5,width:8,height:8,borderRadius:"50%",background:C.cta}}/>}
            </button>
            {showNotifs&&(
              <div style={{position:"absolute",top:44,right:0,width:320,background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:14,boxShadow:"0 8px 32px rgba(0,0,0,0.1)",zIndex:200,overflow:"hidden"}} onClick={e=>e.stopPropagation()}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 16px",borderBottom:`1px solid ${C.border}`}}>
                  <span style={{fontWeight:700,fontSize:14,color:C.text}}>Notifications</span>
                  <button onClick={()=>{setNotifList(p=>p.map(n=>({...n,read:true})));}} style={{fontSize:11,color:C.textMuted,background:"none",border:"none",cursor:"pointer"}}>Mark all read</button>
                </div>
                <div style={{maxHeight:360,overflowY:"auto"}}>
                  {notifList.map((n,i)=>(
                    <div key={i} onClick={()=>setNotifList(p=>p.map((x,j)=>j===i?{...x,read:true}:x))} style={{display:"flex",gap:10,padding:"12px 16px",borderBottom:i<notifList.length-1?`1px solid ${C.border}`:"none",background:n.read?"transparent":C.amberLight,cursor:"pointer",transition:"background 0.12s"}}
                      onMouseEnter={e=>e.currentTarget.style.background=C.bgMuted}
                      onMouseLeave={e=>e.currentTarget.style.background=n.read?"transparent":C.amberLight}>
                      <div style={{width:8,height:8,borderRadius:"50%",background:n.read?C.border:C.cta,flexShrink:0,marginTop:4}}/>
                      <div style={{flex:1}}>
                        <div style={{fontSize:13,color:C.text,lineHeight:1.4,marginBottom:2}}>{n.message}</div>
                        <div style={{fontSize:11,color:C.textMuted}}>{n.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer"}} onClick={()=>setShowSettings(true)}>
            <Avatar name={company.name} size={32} color={C.cta}/>
            <div style={{lineHeight:1.2}}>
              <div style={{fontSize:12,fontWeight:700,color:C.text}}>{company.name||"Company"}</div>
              <div style={{fontSize:10,color:C.textMuted}}>{company.role||"Marketing"}</div>
            </div>
          </div>
        </div>
      </nav>

      <main style={{paddingTop:58,minHeight:"100vh"}} onClick={()=>setShowNotifs(false)}>
        <div style={{maxWidth:1060,margin:"0 auto",padding:"30px 24px 60px"}}>
          {activePage!=="decision"&&<div className="ll-source-banner">Prototype mode · legacy forecasts, notifications, team records and insights are illustrative or user-entered, not live platform data. Content may use optional server-side AI or local templates; validate all claims before publishing. Use Decision Lab for explicit assumptions and experiment evidence.</div>}
          {activePage==="decision"&&<DecisionLab campaigns={campaigns}/>}
          {activePage==="dashboard"&&<DashboardPage company={company} campaigns={campaigns} onNavigate={p=>{setActivePage(p==="generate"?"generate":p);}}/>}
          {activePage==="generate"&&<CampaignGenerateFlow company={company} onSave={saveCampaign} onBack={()=>setActivePage("dashboard")}/>}
          {activePage==="campaigns"&&!openCampaign&&<ActiveCampaignsPage campaigns={campaigns} onOpen={c=>setOpenCampaign(c)} onNew={()=>setActivePage("generate")}/>}
          {activePage==="campaigns"&&openCampaign&&(
            <CampaignDetailPage
              campaign={openCampaign}
              onBack={()=>setOpenCampaign(null)}
              onUpdate={updated=>{setCampaigns(prev=>prev.map(c=>c.id===updated.id?updated:c));setOpenCampaign(updated);}}
            />
          )}
          {activePage==="team"&&<TeamWorkspacePage/>}
          {activePage==="docs"&&<DocsPage campaigns={campaigns}/>}
        </div>
      </main>

      {showSettings&&<SettingsModal company={company} onSave={setCompany} onClose={()=>setShowSettings(false)}/>}
    </div>
  );
}
