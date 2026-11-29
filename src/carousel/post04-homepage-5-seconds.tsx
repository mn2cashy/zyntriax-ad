import React from 'react';
import {Frame, Label, Mark, S, RED, GREEN, SERIF, SANS, MONO, BLUE, BLUE_LT, PAPER, MUTED, MarkDef} from './kit';

// Post 04: "Your homepage has 5 seconds" (4 slides)
const MARKS: MarkDef[][] = [
  [{label: '0s', x: 90}],
  [{label: '1s', x: 300}, {label: '2s', x: 780}],
  [{label: '3s', x: 300}, {label: '4s', x: 780}],
  [{label: '5s', x: 540}],
];
const T = 4;
const F: React.FC<{i: number; children: React.ReactNode}> = ({i, children}) => (
  <Frame i={i} total={T} marks={MARKS}>
    {children}
  </Frame>
);

/* ---------- stopwatch ---------- */
// Closed ring of 5 equal segments (one per second), a solid segment centred at the top where
// the stem joins. Number and label are SVG text anchored to the exact centre, so nothing drifts.
const Stopwatch: React.FC = () => {
  const cx = 150;
  const cy = 190;
  const r = 120;
  const sw = 14;
  const C = 2 * Math.PI * r;
  const gapDeg = 7;
  const seg = (C * (72 - gapDeg)) / 360;
  const gap = (C * gapDeg) / 360;
  return (
    <svg width="300" height="340" viewBox="0 0 300 340" style={{overflow: 'visible'}}>
      <defs>
        <filter id="sw-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* stem and button, drawn first so the ring sits on top of the stem's end */}
      <rect x={cx - 8} y={cy - r - sw / 2 - 20} width="16" height="26" rx="3" fill={BLUE_LT} />
      <rect x={cx - 24} y={cy - r - sw / 2 - 40} width="48" height="22" rx="7" fill={BLUE_LT} />
      {/* face */}
      <circle cx={cx} cy={cy} r={r - sw / 2 - 2} fill="rgba(12,15,24,0.92)" />
      {/* segmented ring: rotation centres a solid segment at 12 o'clock, under the stem */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={BLUE_LT}
        strokeWidth={sw}
        strokeLinecap="butt"
        strokeDasharray={`${seg} ${gap}`}
        transform={`rotate(${-90 - (72 - gapDeg) / 2} ${cx} ${cy})`}
        filter="url(#sw-glow)"
      />
      <text x={cx} y={cy - 14} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={132} fill="white" letterSpacing="-4">
        5
      </text>
      <text x={cx} y={cy + 56} textAnchor="middle" dominantBaseline="central" fontFamily={MONO} fontSize={18} letterSpacing="5" fill={MUTED}>
        SECONDS
      </text>
    </svg>
  );
};

/* ---------- slides ---------- */
const Slide1: React.FC = () => (
  <F i={0}>
    <div style={{position: 'absolute', left: 72, top: 190, width: 940}}>
      <Label>WEBSITE ADVICE</Label>
      <div style={{fontFamily: SERIF, fontSize: 96, lineHeight: 0.98, color: PAPER, marginTop: 34}}>Your homepage has</div>
      <div style={{fontFamily: SERIF, fontSize: 210, lineHeight: 0.9, color: BLUE_LT, fontStyle: 'italic', marginTop: 4, whiteSpace: 'nowrap'}}>5 seconds.</div>
      <div style={{fontFamily: SANS, fontSize: 36, lineHeight: 1.3, color: MUTED, marginTop: 40, width: 560}}>
        Here's what a visitor needs to see in each one, <span style={{color: PAPER, fontWeight: 700}}>before they leave.</span>
      </div>
    </div>
    {/* stopwatch: one SVG, every element on the same centre (150, 190) */}
    <div style={{position: 'absolute', right: 84, top: 586, width: 300, height: 340}}>
      <Stopwatch />
    </div>
  </F>
);

const Slide2: React.FC = () => (
  <F i={1}>
    <div style={{position: 'absolute', left: 72, right: 72, top: 180}}>
      <Label>SECONDS 1–2</Label>
      <div style={{fontFamily: SERIF, fontSize: 112, lineHeight: 1, color: PAPER, marginTop: 26}}>
        What do <i style={{color: BLUE_LT}}>you do?</i>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 22, marginTop: 44}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 26, padding: '26px 30px', borderRadius: 24, background: '#f7f3e8', opacity: 0.92}}>
          <Mark ok={false} />
          <div>
            <div style={{fontFamily: MONO, fontSize: 18, color: '#8a7f66', letterSpacing: '0.1em'}}>VAGUE</div>
            <div style={{fontFamily: 'Times New Roman, serif', fontWeight: 700, fontSize: 50, color: '#2b4c7e', textDecoration: `line-through ${RED} 5px`}}>Welcome to our website</div>
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 26, padding: '26px 30px', borderRadius: 24, background: 'white', boxShadow: '0 30px 60px rgba(0,0,0,0.4)'}}>
          <Mark ok />
          <div>
            <div style={{fontFamily: MONO, fontSize: 18, color: '#64748b', letterSpacing: '0.1em'}}>CLEAR</div>
            <div style={{fontFamily: SERIF, fontSize: 60, lineHeight: 1, color: '#0c0c0f'}}>
              Emergency plumber, <i style={{color: BLUE}}>24/7.</i>
            </div>
          </div>
        </div>
      </div>
      <div style={{fontFamily: SANS, fontSize: 34, lineHeight: 1.3, color: MUTED, marginTop: 40}}>
        Name the <span style={{color: PAPER, fontWeight: 700}}>service</span> and <span style={{color: PAPER, fontWeight: 700}}>who it's for</span> in your headline. Nobody reads past "Welcome".
      </div>
    </div>
  </F>
);

const TrustRow: React.FC<{icon: React.ReactNode; title: string; sub: string}> = ({icon, title, sub}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 26, padding: '22px 28px', borderRadius: 24, background: 'rgba(15,18,28,0.8)', border: '1px solid rgba(255,255,255,0.1)'}}>
    <div style={{width: 76, height: 76, borderRadius: 20, background: 'rgba(37,99,235,0.2)', border: `1px solid ${BLUE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{icon}</div>
    <div style={{flex: 1}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 36, color: PAPER}}>{title}</div>
      <div style={{fontFamily: SANS, fontSize: 26, color: MUTED, marginTop: 4}}>{sub}</div>
    </div>
    <Mark ok size={48} />
  </div>
);

const Slide3: React.FC = () => (
  <F i={2}>
    <div style={{position: 'absolute', left: 72, right: 72, top: 180}}>
      <Label>SECONDS 3–4</Label>
      <div style={{fontFamily: SERIF, fontSize: 112, lineHeight: 1, color: PAPER, marginTop: 26}}>
        Can I <i style={{color: BLUE_LT}}>trust you?</i>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 18, marginTop: 40}}>
        <TrustRow
          icon={<span style={{color: '#fbbf24', fontSize: 34}}>★</span>}
          title="Real reviews, near the top"
          sub="Not buried on a page nobody opens"
        />
        <TrustRow
          icon={
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke={BLUE_LT} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
            </svg>
          }
          title="Phone number in the header"
          sub="Not tiny text in the footer"
        />
        <TrustRow
          icon={
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke={BLUE_LT} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <circle cx="9" cy="10" r="2" />
              <path d="M21 16l-5-5-8 8" />
            </svg>
          }
          title="Photos of your actual work"
          sub="Stock photos read as fake"
        />
      </div>
    </div>
  </F>
);

const Slide4: React.FC = () => (
  <F i={3}>
    <div style={{position: 'absolute', left: 72, right: 72, top: 180}}>
      <Label>SECOND 5</Label>
      <div style={{fontFamily: SERIF, fontSize: 112, lineHeight: 1, color: PAPER, marginTop: 26}}>
        What do I <i style={{color: BLUE_LT}}>do next?</i>
      </div>
      <div style={{position: 'relative', marginTop: 50, display: 'flex', alignItems: 'center', gap: 30}}>
        <div style={{padding: '30px 58px', borderRadius: 999, background: BLUE, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 48, boxShadow: `0 24px 70px rgba(37,99,235,0.6), 0 0 0 10px rgba(37,99,235,0.18)`}}>Get a free quote →</div>
        <svg width="70" height="70" viewBox="0 0 24 24" style={{marginLeft: -64, marginTop: 70, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.5))'}}>
          <path d="M4 2l16 9-7 2-3 7z" fill="white" stroke="#0c0c0f" strokeWidth="1.3" />
        </svg>
      </div>
      <div style={{fontFamily: SANS, fontSize: 34, lineHeight: 1.3, color: MUTED, marginTop: 36, width: 860}}>
        <span style={{color: PAPER, fontWeight: 700}}>One main button.</span> Call, book or quote. Pick one, then repeat it down the page.
      </div>
      <div style={{marginTop: 46, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '26px 30px', borderRadius: 26, background: 'rgba(15,18,28,0.85)', border: `1px solid ${BLUE}`}}>
        <div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 34, color: PAPER}}>Not sure yours passes?</div>
          <div style={{fontFamily: SANS, fontSize: 26, color: MUTED, marginTop: 4}}>We'll check it for free.</div>
        </div>
        <div style={{padding: '16px 26px', borderRadius: 16, background: 'white', color: '#0c0c0f', fontFamily: SANS, fontWeight: 800, fontSize: 28}}>
          DM <span style={{color: BLUE}}>"WEBSITE"</span>
        </div>
      </div>
    </div>
  </F>
);

export const HomepageSlide: React.FC<{n: number}> = ({n}) => [<Slide1 key={1} />, <Slide2 key={2} />, <Slide3 key={3} />, <Slide4 key={4} />][n];
