import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SERIF, SANS, MONO, BLUE, BLUE_LT, INK, PAPER, MUTED, OUT, INOUT, tween, Backdrop, Mono, ZSpin} from './Ad';
import {Captions, Fade, FadeInner, Phone, StatusBar, RED} from './Reel';

// Reel 03 (series doc): "Don't build a website. Build an outcome." 1080x1920 @ 30fps.
// Word timings from faster-whisper on public/vo4.wav (tightened take). Fictional Brightwell Plumbing.
export const REEL3_FRAMES = 1104;
const OFFSET = 0.2;
const at = (s: number) => Math.round((s + OFFSET) * 30);
const GREEN = '#22c55e';

const CAPS: [number, number, string][] = [
  [2.94, 3.95, "You don't just need a website."],
  [4.42, 5.5, 'You need it to do something.'],
  [5.76, 7.3, 'So what do you actually want it to do?'],
  [7.6, 8.2, 'More leads?'],
  [8.54, 10.9, 'Then it needs a short enquiry form and a call button.'],
  [11.08, 11.95, 'More bookings?'],
  [12.32, 14.2, 'A calendar people can use in two taps.'],
  [14.5, 15.3, 'More sales?'],
  [15.58, 17.2, 'Clear products and a fast checkout.'],
  [17.46, 18.2, 'More trust?'],
  [18.48, 20.6, 'Reviews, real photos and past work.'],
  [20.88, 22.5, 'Your goal should decide your design.'],
  [22.86, 26.6, 'A website without a business objective is just... a very expensive brochure.'],
  [26.92, 29.8, 'Before you build your next website, write down one sentence:'],
  [30.04, 32.9, '"After someone visits, I want them to... blank."'],
  [33.16, 34.0, 'Comment yours.'],
];

/* ---------- helpers ---------- */
const Big: React.FC<{children: React.ReactNode; start?: number; size?: number; color?: string; style?: React.CSSProperties}> = ({children, start = 0, size = 150, color = 'white', style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - start, fps, config: {damping: 15, stiffness: 190}});
  if (f < start) return null;
  return (
    <div
      style={{
        textAlign: 'center',
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: '-0.045em',
        lineHeight: 0.95,
        color,
        opacity: Math.min(1, s * 1.4),
        transform: `translateY(${(1 - s) * 60}px) scale(${1.15 - s * 0.15})`,
        filter: `blur(${(1 - Math.min(1, s)) * 10}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Glow: React.FC<{on: number; children: React.ReactNode; style?: React.CSSProperties; pulse?: number}> = ({on, children, style, pulse = 0}) => (
  <div style={{borderRadius: 22, boxShadow: `0 0 0 ${5 * on}px ${BLUE}, 0 0 ${40 * on}px rgba(37,99,235,${0.75 * on})`, transform: `scale(${1 + pulse})`, ...style}}>{children}</div>
);

const Tap: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => {
  const f = useCurrentFrame();
  if (f < t - 8 || f > t + 22) return null;
  const pre = tween(f, t - 8, 8, 0, 1);
  const p = tween(f, t, 18, 0, 1);
  return (
    <>
      <div style={{position: 'absolute', left: x - 32, top: y - 32, width: 64, height: 64, borderRadius: 32, background: 'rgba(37,99,235,0.35)', opacity: pre * (1 - p)}} />
      {f >= t && <div style={{position: 'absolute', left: x - 56, top: y - 56, width: 112, height: 112, borderRadius: 56, border: `4px solid ${BLUE}`, opacity: 1 - p, transform: `scale(${0.4 + p})`}} />}
    </>
  );
};

const Line: React.FC<{w: string; h?: number; c?: string}> = ({w, h = 12, c = '#e2e8f0'}) => <div style={{width: w, height: h, borderRadius: h / 2, background: c}} />;

/* ---------- 1. hook: "I JUST NEED A WEBSITE" + cross-out slam on "just" ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tSlam = at(1.7);
  const slam = spring({frame: f - tSlam, fps, config: {damping: 11, stiffness: 260}});
  const shake = f >= tSlam && f < tSlam + 10 ? Math.sin((f - tSlam) * 3) * (10 - (f - tSlam)) * 2 : 0;
  const lines = ['I JUST', 'NEED A', 'WEBSITE'];
  return (
    <AbsoluteFill style={{background: '#000', alignItems: 'center', paddingTop: 330}}>
      <div style={{opacity: tween(f, 2, 14, 0, 1), marginBottom: 46}}>
        <Mono style={{color: MUTED}}>Stop telling your developer</Mono>
      </div>
      <div style={{position: 'relative', transform: `translateX(${shake}px)`}}>
        {lines.map((l, i) => {
          const s = spring({frame: f - i * 3, fps, config: {damping: 14, stiffness: 220}});
          return (
            <div key={l} style={{fontFamily: SANS, fontWeight: 800, fontSize: 200, lineHeight: 0.9, letterSpacing: '-0.05em', color: 'white', textAlign: 'center', opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 70}px)`}}>
              {l}
            </div>
          );
        })}
        {f >= tSlam && (
          <div style={{position: 'absolute', left: -50, right: -50, top: '50%', height: 30, marginTop: -15, borderRadius: 15, background: RED, boxShadow: `0 10px 50px ${RED}aa`, transform: `rotate(-14deg) scaleX(${slam})`, transformOrigin: 'left center'}} />
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 2. "You need it to DO something" ---------- */
const DoSomething: React.FC = () => {
  const f = useCurrentFrame();
  const t2 = at(4.42) - at(2.9);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 300}}>
      {f < t2 ? (
        <Big size={130}>
          YOU DON'T
          <br />
          <span style={{color: MUTED}}>JUST NEED</span>
          <br />A WEBSITE.
        </Big>
      ) : (
        <Big start={t2} size={140}>
          IT NEEDS TO
          <br />
          <span style={{color: BLUE_LT}}>DO</span> SOMETHING.
        </Big>
      )}
    </AbsoluteFill>
  );
};

/* ---------- 3. "What do you want it to do?" + four goals flash ---------- */
const GOALS = ['LEADS', 'BOOKINGS', 'SALES', 'TRUST'];
const WhatDo: React.FC = () => {
  const f = useCurrentFrame();
  const L = (s: number) => at(s) - at(5.6);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 340}}>
      <Big size={120}>
        WHAT DO YOU
        <br />
        WANT IT <span style={{color: BLUE_LT}}>TO DO?</span>
      </Big>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, marginTop: 80}}>
        {GOALS.map((g, i) => {
          const p = tween(f, L(6.2) + i * 5, 10, 0, 1);
          return (
            <div key={g} style={{width: 400, padding: '30px 0', borderRadius: 28, textAlign: 'center', background: 'rgba(37,99,235,0.16)', border: `2px solid ${BLUE}`, fontFamily: SANS, fontWeight: 800, fontSize: 56, color: 'white', opacity: p, transform: `scale(${0.7 + p * 0.3})`}}>
              <span style={{fontFamily: MONO, fontSize: 24, color: MUTED, display: 'block', fontWeight: 400, letterSpacing: '0.16em', marginBottom: 6}}>MORE</span>
              {g}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 4. the same site, only the main element changes ---------- */
const PW = 580;
const PH = 860;

const LeadsMain: React.FC<{f: number; L: (s: number) => number}> = ({f, L}) => {
  const on = tween(f, L(8.54), 12, 0, 1);
  const pulse = f > L(10.22) ? 0.05 * Math.max(0, Math.sin(((f - L(10.22)) / 18) * Math.PI)) : 0;
  return (
    <Glow on={on} style={{background: 'white', padding: 26}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#0c0c0f', marginBottom: 16}}>Get a free quote</div>
      {['Your name', 'Phone number', 'What do you need?'].map((p) => (
        <div key={p} style={{height: 60, borderRadius: 14, border: '2px solid #e2e8f0', marginBottom: 12, display: 'flex', alignItems: 'center', paddingLeft: 18, fontFamily: SANS, fontSize: 24, color: '#94a3b8'}}>{p}</div>
      ))}
      <div style={{display: 'flex', gap: 12, marginTop: 6}}>
        <div style={{flex: 1, height: 70, borderRadius: 999, background: BLUE, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Send enquiry</div>
        <div style={{width: 160, height: 70, borderRadius: 999, background: GREEN, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + pulse})`, boxShadow: pulse ? `0 0 30px ${GREEN}` : undefined}}>Call</div>
      </div>
    </Glow>
  );
};

const BookingsMain: React.FC<{f: number; L: (s: number) => number}> = ({f, L}) => {
  const day = f >= L(12.42);
  const slot = f >= L(13.54);
  const booked = tween(f, L(13.85), 10, 0, 1);
  return (
    <Glow on={tween(f, L(11.4), 12, 0, 1)} style={{background: 'white', padding: 24, position: 'relative'}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#0c0c0f', marginBottom: 14}}>Book a visit</div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8}}>
        {Array.from({length: 21}).map((_, k) => {
          const sel = day && k === 10;
          return (
            <div key={k} style={{height: 54, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 22, background: sel ? BLUE : k % 7 > 4 ? '#f8fafc' : '#eef2ff', color: sel ? 'white' : k % 7 > 4 ? '#cbd5e1' : '#334155'}}>
              {k + 6}
            </div>
          );
        })}
      </div>
      <div style={{display: 'flex', gap: 10, marginTop: 16, opacity: day ? 1 : 0.35}}>
        {['9:00', '11:30', '14:00'].map((t, k) => (
          <div key={t} style={{flex: 1, height: 60, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 24, background: slot && k === 1 ? BLUE : 'white', color: slot && k === 1 ? 'white' : '#334155', border: slot && k === 1 ? 'none' : '2px solid #e2e8f0'}}>
            {t}
          </div>
        ))}
      </div>
      <Tap x={270} y={190} t={L(12.42)} />
      <Tap x={270} y={330} t={L(13.54)} />
      {booked > 0 && (
        <div style={{position: 'absolute', left: 24, right: 24, bottom: -86, height: 66, borderRadius: 18, background: GREEN, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: booked, transform: `translateY(${(1 - booked) * 20}px)`}}>
          ✓ Booked: Thu, 11:30
        </div>
      )}
    </Glow>
  );
};

const SalesMain: React.FC<{f: number; L: (s: number) => number}> = ({f, L}) => {
  const cart = (f >= L(15.78) ? 1 : 0) + (f >= L(16.18) ? 1 : 0);
  const checkout = tween(f, L(16.46), 10, 0, 1);
  const items = [
    ['Boiler check', '£79'],
    ['Service plan', '£12/mo'],
    ['Tap repair', '£45'],
    ['Radiator bleed', '£35'],
  ];
  return (
    <div style={{position: 'relative'}}>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}}>
        {items.map(([n, p], k) => (
          <div key={n} style={{background: 'white', borderRadius: 20, padding: 14, boxShadow: '0 4px 14px rgba(15,23,42,0.08)'}}>
            <div style={{height: 110, borderRadius: 14, background: ['linear-gradient(135deg,#dbeafe,#93c5fd)', 'linear-gradient(135deg,#e0e7ff,#c7d2fe)', 'linear-gradient(135deg,#e0f2fe,#bae6fd)', 'linear-gradient(135deg,#ede9fe,#c4b5fd)'][k]}} />
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 22, color: '#0c0c0f', marginTop: 10}}>{n}</div>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4}}>
              <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 24, color: BLUE}}>{p}</span>
              <span style={{width: 40, height: 40, borderRadius: 20, background: (k === 0 && cart > 0) || (k === 1 && cart > 1) ? GREEN : '#eff6ff', color: (k === 0 && cart > 0) || (k === 1 && cart > 1) ? 'white' : BLUE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 26}}>
                {(k === 0 && cart > 0) || (k === 1 && cart > 1) ? '✓' : '+'}
              </span>
            </div>
          </div>
        ))}
      </div>
      <Glow on={checkout} style={{marginTop: 18, height: 80, background: BLUE, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}} pulse={f >= L(16.68) && f < L(16.68) + 8 ? -0.04 : 0}>
        Checkout · {cart} item{cart === 1 ? '' : 's'} →
      </Glow>
      <Tap x={222} y={250} t={L(15.78)} />
      <Tap x={478} y={250} t={L(16.18)} />
      <Tap x={260} y={505} t={L(16.68)} />
    </div>
  );
};

const TrustMain: React.FC<{f: number; L: (s: number) => number}> = ({f, L}) => {
  const rev = (k: number) => tween(f, L(18.48) + k * 4, 10, 0, 1);
  const ph = (k: number) => tween(f, L(19.26) + k * 3, 10, 0, 1);
  const work = tween(f, L(19.92), 12, 0, 1);
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
      <Glow on={rev(0)} style={{background: 'white', padding: 18}}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{display: 'flex', gap: 14, alignItems: 'center', padding: '8px 0', opacity: rev(k), transform: `translateX(${(1 - rev(k)) * 30}px)`}}>
            <div style={{width: 46, height: 46, borderRadius: 23, background: ['#bfdbfe', '#c7d2fe', '#bae6fd'][k], flexShrink: 0}} />
            <div style={{flex: 1}}>
              <div style={{color: '#f59e0b', fontSize: 22, lineHeight: 1}}>★★★★★</div>
              <div style={{height: 8}} />
              <Line w={['90%', '75%', '82%'][k]} h={10} />
            </div>
          </div>
        ))}
      </Glow>
      <div style={{display: 'flex', gap: 10}}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{flex: 1, height: 120, borderRadius: 16, background: ['linear-gradient(135deg,#94a3b8,#cbd5e1)', 'linear-gradient(135deg,#93c5fd,#bfdbfe)', 'linear-gradient(135deg,#a5b4fc,#c7d2fe)'][k], opacity: ph(k), transform: `scale(${0.85 + ph(k) * 0.15})`}} />
        ))}
      </div>
      <div style={{background: 'white', borderRadius: 18, padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: work, transform: `translateY(${(1 - work) * 20}px)`}}>
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 24, color: '#0c0c0f'}}>Past work: 140+ jobs</span>
        <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 20, color: BLUE}}>See projects →</span>
      </div>
    </div>
  );
};

const GoalSite: React.FC = () => {
  const f = useCurrentFrame();
  const FROM = at(7.45);
  const L = (s: number) => at(s) - FROM;
  const cuts = [L(7.45), L(11.0), L(14.42), L(17.38)];
  const idx = cuts.filter((c) => f >= c).length - 1;
  const since = f - cuts[Math.max(0, idx)];
  const slide = idx > 0 ? tween(since, 0, 10, 1, 0) : 0; // main element whips in from the right on each cut
  const enter = tween(f, 0, 18, 0, 1);
  const mains = [<LeadsMain f={f} L={L} />, <BookingsMain f={f} L={L} />, <SalesMain f={f} L={L} />, <TrustMain f={f} L={L} />];
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      {/* goal label above the phone, swaps per cut */}
      <div style={{position: 'absolute', top: 175, display: 'flex', alignItems: 'baseline', gap: 22}}>
        <span style={{fontFamily: MONO, fontSize: 30, letterSpacing: '0.16em', color: MUTED}}>I NEED MORE</span>
        <span key={idx} style={{fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: '-0.04em', color: BLUE_LT, display: 'inline-block', transform: `translateY(${tween(since, 0, 10, 40, 0)}px)`, opacity: tween(since, 0, 8, 0, 1)}}>
          {GOALS[idx]}
        </span>
      </div>
      <div style={{position: 'absolute', top: 330, transform: `translateY(${(1 - enter) * 300}px)`, opacity: enter}}>
        <Phone w={PW} h={PH} radius={74} bezel={15}>
          <div style={{position: 'absolute', inset: 0, background: '#f1f5f9', fontFamily: SANS}}>
            <StatusBar />
            {/* the part that never changes */}
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 30px 14px'}}>
              <span style={{fontWeight: 800, fontSize: 30, color: '#0c0c0f'}}>
                Brightwell<span style={{color: BLUE}}>.</span>
              </span>
              <span style={{fontSize: 30, color: '#334155'}}>☰</span>
            </div>
            <div style={{padding: '0 30px'}}>
              <div style={{fontFamily: SERIF, fontSize: 52, lineHeight: 1, color: '#0c0c0f'}}>
                Plumbing, <i style={{color: BLUE}}>sorted.</i>
              </div>
              <div style={{marginTop: 10, marginBottom: 24}}>
                <Line w="80%" />
              </div>
            </div>
            {/* the one part that changes with the goal */}
            <div style={{padding: '0 22px', transform: `translateX(${slide * 600}px)`, opacity: 1 - slide * 0.6}}>{mains[idx]}</div>
            <div style={{position: 'absolute', right: 44, bottom: 22, fontFamily: MONO, fontSize: 14, letterSpacing: '0.1em', color: '#94a3b8'}}>DEMO SITE</div>
          </div>
        </Phone>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 5. "Your goal should decide your design" ---------- */
const GoalDecides: React.FC = () => {
  const f = useCurrentFrame();
  const arrow = tween(f, 16, 14, 0, 1, INOUT);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 380}}>
      <Big size={150} color={BLUE_LT}>
        GOAL
      </Big>
      <svg width="80" height="190" viewBox="0 0 80 190" style={{margin: '20px 0'}}>
        <path d="M40 10 V160" stroke="white" strokeWidth="8" strokeLinecap="round" strokeDasharray={150} strokeDashoffset={150 * (1 - arrow)} />
        <path d="M14 140 L40 172 L66 140" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity={arrow > 0.9 ? 1 : 0} />
      </svg>
      <Big size={150} start={24}>
        DESIGN
      </Big>
    </AbsoluteFill>
  );
};

/* ---------- 6. the very expensive brochure ---------- */
const Brochure: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = (s: number) => at(s) - at(22.7);
  const fold = spring({frame: f - 4, fps, config: {damping: 18, stiffness: 70}});
  const tag = spring({frame: f - L(25.3), fps, config: {damping: 8, stiffness: 120}});
  const swing = f > L(25.3) ? Math.sin((f - L(25.3)) / 6) * 10 * Math.exp(-(f - L(25.3)) / 30) : 0;
  const panel = (k: number): React.CSSProperties => ({
    width: 230,
    height: 420,
    background: k === 1 ? 'linear-gradient(160deg,#ffffff,#e2e8f0)' : 'linear-gradient(160deg,#f8fafc,#cbd5e1)',
    boxShadow: '0 30px 60px rgba(0,0,0,0.45)',
    transformOrigin: k === 0 ? 'right center' : 'left center',
    transform: k === 1 ? 'none' : `rotateY(${(k === 0 ? 1 : -1) * (75 - fold * 55)}deg)`,
    padding: 22,
    boxSizing: 'border-box',
  });
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 250}}>
      <Big size={92}>
        A WEBSITE
        <br />
        WITHOUT A GOAL <span style={{color: MUTED}}>=</span>
      </Big>
      <div style={{position: 'relative', display: 'flex', marginTop: 70, perspective: 1400}}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={panel(k)}>
            {k === 1 && (
              <>
                <div style={{fontFamily: SERIF, fontSize: 40, color: '#0c0c0f', lineHeight: 1}}>Brightwell</div>
                <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: '0.14em', color: '#64748b', marginTop: 6}}>QUALITY · SERVICE · VALUE</div>
                <div style={{height: 150, borderRadius: 8, background: 'linear-gradient(135deg,#bfdbfe,#93c5fd)', marginTop: 20}} />
                <div style={{display: 'flex', flexDirection: 'column', gap: 8, marginTop: 18}}>
                  <Line w="90%" h={9} c="#cbd5e1" />
                  <Line w="70%" h={9} c="#cbd5e1" />
                  <Line w="80%" h={9} c="#cbd5e1" />
                </div>
              </>
            )}
            {k !== 1 && (
              <div style={{display: 'flex', flexDirection: 'column', gap: 10, marginTop: 40}}>
                {[90, 70, 85, 60, 75].map((w, i) => (
                  <Line key={i} w={`${w}%`} h={9} c="#cbd5e1" />
                ))}
              </div>
            )}
          </div>
        ))}
        {/* price tag swings in on "very" */}
        {f >= L(25.3) && (
          <div style={{position: 'absolute', right: -70, top: -40, transformOrigin: 'top center', transform: `rotate(${12 + swing}deg) scale(${tag})`}}>
            <div style={{width: 4, height: 60, background: '#cbd5e1', margin: '0 auto'}} />
            <div style={{padding: '18px 26px', borderRadius: 18, background: RED, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: '-0.03em', boxShadow: `0 20px 50px ${RED}88`}}>£££££</div>
          </div>
        )}
      </div>
      <div style={{marginTop: 70}}>
        <Big start={L(25.3)} size={104} color={RED}>
          VERY EXPENSIVE
          <br />
          BROCHURE.
        </Big>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 7. write one sentence ---------- */
const OneSentence: React.FC = () => {
  const f = useCurrentFrame();
  const L = (s: number) => at(s) - at(26.8);
  const tSentence = L(30.04);
  const full = 'After someone visits, I want them to';
  const typed = Math.floor(tween(f, tSentence, 26, 0, full.length, Easing.linear));
  const blankOn = f >= L(31.88);
  const blink = blankOn ? 0.55 + 0.45 * Math.abs(Math.sin((f - L(31.88)) / 5)) : 1;
  const pen = tween(f, 6, 60, 0, 1, Easing.linear);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 250}}>
      {f < tSentence ? (
        <>
          <Big size={120}>
            WRITE DOWN
            <br />
            <span style={{color: BLUE_LT}}>ONE SENTENCE.</span>
          </Big>
          <div style={{position: 'relative', marginTop: 70, width: 820, height: 520, borderRadius: 26, background: '#fdfcf7', boxShadow: '0 40px 90px rgba(0,0,0,0.5)', backgroundImage: 'repeating-linear-gradient(transparent 0 62px, #dbe4f0 62px 64px)', backgroundPosition: '0 70px', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 90, top: 0, bottom: 0, width: 3, background: '#fca5a5'}} />
            <svg width="820" height="520" style={{position: 'absolute', inset: 0}}>
              <path d="M120 120 C 180 90, 220 150, 280 115 S 380 95, 440 120 S 560 140, 640 112 S 720 100, 760 118" fill="none" stroke={BLUE} strokeWidth="6" strokeLinecap="round" strokeDasharray={760} strokeDashoffset={760 * (1 - pen)} />
            </svg>
          </div>
        </>
      ) : (
        <>
          <Big size={120} start={tSentence}>
            I WANT VISITORS
            <br />
            TO <span style={{color: BLUE_LT, opacity: blink}}>____</span>
          </Big>
          <div style={{marginTop: 70, width: 900, padding: '50px 54px', borderRadius: 34, background: 'white', boxShadow: '0 40px 90px rgba(0,0,0,0.5)'}}>
            <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: '0.16em', color: '#64748b'}}>FINISH THE SENTENCE</div>
            <div style={{fontFamily: SERIF, fontSize: 76, lineHeight: 1.08, color: '#0c0c0f', marginTop: 16}}>
              {full.slice(0, typed)}
              {typed >= full.length && (
                <span style={{display: 'inline-block', width: 220, marginLeft: 16, borderBottom: `9px solid ${blankOn ? BLUE : '#cbd5e1'}`, transform: 'translateY(-10px)', opacity: blink}} />
              )}
              {typed < full.length && <span style={{color: BLUE}}>|</span>}
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ---------- 8. comment yours ---------- */
const CommentYours: React.FC = () => {
  const f = useCurrentFrame();
  const answer = 'book a visit';
  const typed = Math.floor(tween(f, 6, 22, 0, answer.length, Easing.linear));
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 330}}>
      <Big size={150}>
        COMMENT
        <br />
        <span style={{color: BLUE_LT}}>YOURS.</span>
      </Big>
      <div style={{marginTop: 80, width: 900, padding: '26px 30px', borderRadius: 30, background: 'rgba(15,18,28,0.9)', border: '1px solid rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', gap: 22, opacity: tween(f, 2, 10, 0, 1)}}>
        <div style={{width: 74, height: 74, borderRadius: 37, background: 'linear-gradient(135deg,#f59e0b,#ec4899)', flexShrink: 0}} />
        <div style={{fontFamily: SANS, fontSize: 38, color: 'white'}}>
          I want them to <span style={{color: BLUE_LT, fontWeight: 800}}>{answer.slice(0, typed)}</span>
          <span style={{color: BLUE_LT, opacity: Math.floor(f / 8) % 2 ? 0 : 1}}>|</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 9. end card ---------- */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 200, mass: 0.9}});
  const spin = interpolate(f, [0, 45], [71, 30], {easing: OUT, extrapolateRight: 'clamp'});
  const name = tween(f, 6, 22, 0, 1);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 220}}>
      <AbsoluteFill style={{background: `radial-gradient(600px 600px at 50% 38%, rgba(37,99,235,${0.4 * s}), transparent 70%)`}} />
      <div style={{transform: `scale(${0.7 + s * 0.3})`, opacity: s}}>
        <ZSpin index={spin} size={520} />
      </div>
      <div style={{overflow: 'hidden', marginTop: -40}}>
        <div style={{fontFamily: SERIF, fontSize: 160, color: PAPER, lineHeight: 1, transform: `translateY(${(1 - name) * 105}%)`}}>Zyntriax</div>
      </div>
      <div style={{marginTop: 30, width: 860, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 52, lineHeight: 1.1, letterSpacing: '-0.02em', color: 'white', opacity: tween(f, 16, 16, 0, 1)}}>
        Follow for practical <span style={{color: BLUE_LT}}>digital growth</span> tips.
      </div>
      <div style={{marginTop: 26, opacity: tween(f, 24, 16, 0, 1)}}>
        <Mono style={{color: BLUE_LT, fontSize: 30}}>@zyntriax</Mono>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- master ---------- */
export const Reel3: React.FC = () => {
  const f = useCurrentFrame();
  const hideCaps = f < at(2.85) || f >= at(34.3);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Backdrop />
      <Fade from={0} to={at(2.9)} inDur={1} outDur={8}>
        <Hook />
      </Fade>
      <Fade from={at(2.85)} to={at(5.65)}>
        <DoSomething />
      </Fade>
      <Fade from={at(5.6)} to={at(7.5)}>
        <WhatDo />
      </Fade>
      <Fade from={at(7.45)} to={at(20.8)}>
        <GoalSite />
      </Fade>
      <Fade from={at(20.75)} to={at(22.75)}>
        <GoalDecides />
      </Fade>
      <Fade from={at(22.7)} to={at(26.85)}>
        <Brochure />
      </Fade>
      <Fade from={at(26.8)} to={at(33.1)}>
        <OneSentence />
      </Fade>
      <Fade from={at(33.05)} to={at(34.45)} outDur={8}>
        <CommentYours />
      </Fade>
      <Sequence from={at(34.4)}>
        <FadeInner dur={REEL3_FRAMES} inDur={10} outDur={1}>
          <EndCard />
        </FadeInner>
      </Sequence>
      {!hideCaps && <Captions caps={CAPS} offset={OFFSET} top={1450} />}
      <Audio src={staticFile('music4.wav')} volume={0.2} />
      <Sequence from={Math.round(OFFSET * 30)}>
        <Audio src={staticFile('vo4.wav')} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const Reel3Cover: React.FC = () => (
  <AbsoluteFill style={{background: INK}}>
    <Backdrop />
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', top: 330}}>
        <ZSpin index={30} size={260} />
      </div>
      <div style={{textAlign: 'center', marginTop: 140, fontFamily: SANS, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.95}}>
        <div style={{position: 'relative', display: 'inline-block', fontSize: 124, color: 'rgba(255,255,255,0.6)'}}>
          DON'T BUILD
          <br />A WEBSITE.
          <div style={{position: 'absolute', left: -20, right: -20, top: '50%', height: 18, marginTop: -9, borderRadius: 9, background: RED, transform: 'rotate(-10deg)'}} />
        </div>
        <div style={{fontSize: 140, color: 'white', marginTop: 40}}>BUILD AN</div>
        <div style={{fontSize: 170, color: BLUE_LT}}>OUTCOME.</div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
