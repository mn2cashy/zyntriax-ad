import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SERIF, SANS, MONO, BLUE, BLUE_LT, INK, PAPER, MUTED, OUT, INOUT, tween, Backdrop, Mono, ZSpin} from './Ad';
import {Captions, Fade, FadeInner, Phone, StatusBar, Tap, RED} from './Reel';

// Reel 02: "3 signs your website needs a redesign" — 1080x1920 @ 30fps.
// Fictional business from the series asset kit: Brightwell Plumbing (demo content only).
export const REEL2_FRAMES = 1156;
const OFFSET = 0.2; // voice starts 0.2s in
const at = (s: number) => Math.round((s + OFFSET) * 30);
const GREEN = '#22c55e';

const CAPS: [number, number, string][] = [
  [2.94, 4.95, 'Number one. It looks terrible on mobile.'],
  [5.29, 7.86, 'More than half of web traffic now comes from phones.'],
  [8.2, 12.53, 'So if the text is tiny and the buttons are hard to tap, you lose people before they read a word.'],
  [12.87, 13.57, 'Number two.'],
  [13.91, 15.58, "Visitors can't tell what you do."],
  [16.11, 20.15, 'If your headline says "Welcome" instead of what you sell and who it\'s for, they have to guess...'],
  [20.48, 21.13, "Most won't."],
  [21.48, 22.16, 'Number three.'],
  [22.5, 23.77, "There's no clear next step."],
  [24.12, 26.64, 'No button, or ten buttons all asking for attention.'],
  [27.0, 28.03, 'Pick one main action:'],
  [28.21, 29.61, 'call, book, or get a quote.'],
  [29.95, 31.77, "A website shouldn't make customers think."],
  [32.11, 33.86, 'It should make the next action obvious.'],
  [34.21, 35.77, 'Save this, and check yours today.'],
];

/* ---------------- helpers ---------------- */
const BigText: React.FC<{children: React.ReactNode; start?: number; size?: number; color?: string; top?: number}> = ({children, start = 0, size = 150, color = 'white', top}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - start, fps, config: {damping: 15, stiffness: 180}});
  return (
    <div
      style={{
        position: top === undefined ? 'relative' : 'absolute',
        top,
        left: 0,
        right: 0,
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
      }}
    >
      {children}
    </div>
  );
};

const Tick: React.FC<{start: number; size?: number; ok?: boolean}> = ({start, size = 120, ok = true}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - start, fps, config: {damping: 12, stiffness: 200}});
  const draw = tween(f, start + 2, 12, 0, 1);
  if (f < start) return null;
  const c = ok ? GREEN : RED;
  return (
    <div style={{width: size, height: size, borderRadius: size / 2, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: `0 16px 40px ${c}77`}}>
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        {ok ? <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray={24} strokeDashoffset={24 * (1 - draw)} /> : <path d="M6 6l12 12M18 6L6 18" strokeDasharray={34} strokeDashoffset={34 * (1 - draw)} />}
      </svg>
    </div>
  );
};

/* red marker circle that draws itself around something */
const Circle: React.FC<{start: number; w: number; h: number; x: number; y: number; dur?: number}> = ({start, w, h, x, y, dur = 12}) => {
  const f = useCurrentFrame();
  const p = tween(f, start, dur, 0, 1, INOUT);
  if (f < start) return null;
  const len = Math.PI * (w + h);
  return (
    <svg style={{position: 'absolute', left: x - 14, top: y - 14, overflow: 'visible'}} width={w + 28} height={h + 28}>
      <ellipse cx={(w + 28) / 2} cy={(h + 28) / 2} rx={w / 2 + 8} ry={h / 2 + 8} fill="none" stroke={RED} strokeWidth="7" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} transform={`rotate(-8 ${(w + 28) / 2} ${(h + 28) / 2})`} />
    </svg>
  );
};

const DemoTag: React.FC = () => (
  <div style={{position: 'absolute', right: 10, bottom: 10, padding: '3px 8px', borderRadius: 6, background: 'rgba(0,0,0,0.55)', color: 'white', fontFamily: MONO, fontSize: 12, letterSpacing: '0.1em'}}>DEMO SITE</div>
);

/* ---------------- the asset kit: old + new Brightwell homepages ---------------- */
// Old homepage: desktop layout squeezed onto a phone. 7 menu links, auto-sliding banner,
// "Welcome to our website", tiny phone number in the footer, no clear button.
const OldHome: React.FC<{f: number; manyButtons?: boolean; ringFrom?: number}> = ({f, manyButtons, ringFrom = 1e9}) => {
  const slide = Math.floor(f / 45) % 3;
  return (
    <div style={{width: 1024, transformOrigin: 'top left', fontFamily: 'Times New Roman, serif', color: '#333', background: '#f7f3e8'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px', background: '#2b4c7e'}}>
        <div style={{color: 'white', fontSize: 30, fontWeight: 700}}>Brightwell Plumbing</div>
        <div style={{display: 'flex', gap: 18, fontSize: 18, color: '#dbe4f3', textDecoration: 'underline'}}>
          {['Home', 'About', 'Services', 'Gallery', 'News', 'Links', 'Contact'].map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      </div>
      <div style={{height: 260, position: 'relative', overflow: 'hidden', background: '#9aa5b1'}}>
        <div style={{display: 'flex', width: 1024 * 3, transform: `translateX(${-slide * 1024}px)`, transition: 'none'}}>
          {['#7d8a99', '#8f8070', '#6f8f7a'].map((c, i) => (
            <div key={i} style={{width: 1024, height: 260, background: `repeating-linear-gradient(45deg, ${c} 0 18px, ${c}dd 18px 36px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 34, fontStyle: 'italic'}}>
              {['Quality you can trust', 'Est. 1998', 'Family run business'][i]}
            </div>
          ))}
        </div>
      </div>
      <div style={{padding: '26px 30px'}}>
        <div id="welcome" style={{fontSize: 52, color: '#2b4c7e', fontWeight: 700}}>Welcome to our website</div>
        <div style={{fontSize: 20, lineHeight: 1.4, marginTop: 14, maxWidth: 900}}>
          Thank you for visiting. We have been providing services to our valued customers for many years. Please use the menu above to find out more about what we do and get in touch with any enquiries you may have.
        </div>
        {manyButtons && (
          <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 20}}>
            {['Click here', 'Learn more', 'Call us', 'Email us', 'Get a quote', 'Our services', 'Gallery', 'Read more', 'Contact', 'Book now'].map((b, i) => (
              <div key={b} style={{position: 'relative', padding: '10px 18px', fontSize: 20, fontFamily: 'Arial', color: 'white', background: ['#c0392b', '#2980b9', '#27ae60', '#8e44ad', '#d35400', '#16a085', '#7f8c8d', '#2c3e50', '#e67e22', '#c0392b'][i], borderRadius: 4}}>
                {b}
                {f >= ringFrom + i * 5 && (
                  <div style={{position: 'absolute', inset: -9, borderRadius: 30, border: `5px solid ${RED}`, opacity: tween(f, ringFrom + i * 5, 8, 0, 1), transform: `scale(${1.4 - tween(f, ringFrom + i * 5, 8, 0, 1) * 0.4})`}} />
                )}
              </div>
            ))}
          </div>
        )}
        <div style={{display: 'flex', gap: 20, marginTop: 24}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{flex: 1, height: 140, background: '#e2dccb', border: '2px solid #cfc6b0'}} />
          ))}
        </div>
      </div>
      <div style={{padding: '10px 30px', background: '#2b4c7e', color: '#c7d2e4', fontSize: 13}}>© Brightwell Plumbing · Tel: 0113 000 0000 · Privacy · Terms · Sitemap</div>
    </div>
  );
};

// New homepage: headline names the service, phone number in the header, one main button,
// 3 review cards (placeholder text, not invented quotes), works on a phone.
const NewHome: React.FC<{f: number; pulse?: boolean; pulseFrom?: number}> = ({f, pulse, pulseFrom = 0}) => {
  const k = pulse ? 1 + 0.05 * Math.max(0, Math.sin(((f - pulseFrom) / 30) * Math.PI * 2)) : 1;
  return (
    <div style={{width: '100%', height: '100%', background: '#f8fafc', fontFamily: SANS}}>
      <StatusBar />
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 28px 16px'}}>
        <div style={{fontWeight: 800, fontSize: 26, color: '#0c0c0f'}}>
          Brightwell<span style={{color: BLUE}}>.</span>
        </div>
        <div style={{padding: '8px 14px', borderRadius: 999, background: '#eff6ff', color: BLUE, fontWeight: 800, fontSize: 18}}>☎ Call now</div>
      </div>
      <div style={{padding: '18px 28px'}}>
        <div style={{display: 'inline-block', padding: '6px 12px', borderRadius: 999, background: '#dcfce7', color: '#166534', fontWeight: 700, fontSize: 16}}>● Out today, 24/7</div>
        <div id="headline" style={{fontFamily: SERIF, fontSize: 64, lineHeight: 0.98, color: '#0c0c0f', marginTop: 14}}>
          Emergency plumber, <i style={{color: BLUE}}>24/7.</i>
        </div>
        <div style={{fontSize: 22, color: '#475569', marginTop: 12, lineHeight: 1.35}}>Fixed prices. Local engineers. Here within the hour.</div>
        <div style={{marginTop: 22, padding: '22px 0', borderRadius: 999, background: BLUE, color: 'white', fontWeight: 800, fontSize: 28, textAlign: 'center', transform: `scale(${k})`, boxShadow: `0 ${14 * k}px ${30 * k}px rgba(37,99,235,0.4)`}}>
          Get a free quote →
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 12, marginTop: 24}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{padding: 16, borderRadius: 18, background: 'white', boxShadow: '0 4px 14px rgba(15,23,42,0.07)'}}>
              <div style={{color: '#f59e0b', fontSize: 18}}>★★★★★</div>
              <div style={{height: 10, width: '85%', background: '#e2e8f0', borderRadius: 5, marginTop: 10}} />
              <div style={{height: 10, width: '55%', background: '#e2e8f0', borderRadius: 5, marginTop: 8}} />
            </div>
          ))}
        </div>
      </div>
      <DemoTag />
    </div>
  );
};

/* old site squeezed into a phone screen (scale 1024 -> phone width) */
const OldOnPhone: React.FC<{f: number; screenW: number; zoom?: number; zx?: number; zy?: number; manyButtons?: boolean}> = ({f, screenW, zoom = 1, zx = 0, zy = 0, manyButtons}) => {
  const base = screenW / 1024;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#f7f3e8'}}>
      <StatusBar />
      <div style={{position: 'absolute', left: 0, top: 64, transform: `translate(${-zx * (zoom - 1)}px, ${-zy * (zoom - 1)}px) scale(${base * zoom})`, transformOrigin: 'top left'}}>
        <OldHome f={f} manyButtons={manyButtons} />
      </div>
      <DemoTag />
    </div>
  );
};

/* ---------------- scenes ---------------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const three = spring({frame: f, fps, config: {damping: 11, stiffness: 160}});
  const words = ['YOUR', 'WEBSITE', 'IS', 'COSTING', 'YOU', 'MONEY'];
  return (
    <AbsoluteFill style={{background: '#000', alignItems: 'center', paddingTop: 300}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 26, transform: `scale(${0.6 + three * 0.4}) rotate(${(1 - three) * -12}deg)`, opacity: Math.min(1, three * 1.5)}}>
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 420, lineHeight: 0.8, color: BLUE_LT, letterSpacing: '-0.06em'}}>3</span>
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 170, lineHeight: 0.8, color: 'white', letterSpacing: '-0.05em'}}>SIGNS</span>
      </div>
      <div style={{marginTop: 60, width: 900, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 96, lineHeight: 1, letterSpacing: '-0.04em'}}>
        {words.map((w, i) => {
          const p = tween(f, 10 + i * 4, 12, 0, 1);
          return (
            <span key={w} style={{display: 'inline-block', marginRight: '0.22em', color: w === 'MONEY' ? RED : 'white', opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SignTitle: React.FC<{n: number; label: string}> = ({n, label}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 12, stiffness: 150}});
  const bar = tween(f, 6, 18, 0, 1);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 420}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 380, lineHeight: 0.85, color: BLUE_LT, letterSpacing: '-0.06em', transform: `scale(${0.5 + s * 0.5})`, opacity: Math.min(1, s * 1.5)}}>{n}.</div>
      <div style={{marginTop: 40, height: 10, width: 260, borderRadius: 5, background: RED, transform: `scaleX(${bar})`}} />
      <div style={{marginTop: 46, width: 940}}>
        <BigText start={4} size={label.length > 16 ? 104 : 120}>
          {label}
        </BigText>
      </div>
    </AbsoluteFill>
  );
};

const MobileStat: React.FC = () => {
  const f = useCurrentFrame();
  const lit = Math.min(6, Math.floor(tween(f, 14, 36, 0, 6.99, Easing.linear)));
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
      <BigText size={120}>
        MORE THAN
        <br />
        <span style={{color: BLUE_LT}}>HALF</span>
      </BigText>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 30, marginTop: 70}}>
        {Array.from({length: 10}).map((_, i) => {
          const on = i < lit;
          const p = tween(f, 4 + i * 2, 12, 0, 1);
          return (
            <div key={i} style={{width: 110, height: 190, borderRadius: 24, border: `6px solid ${on ? BLUE_LT : 'rgba(255,255,255,0.18)'}`, background: on ? 'rgba(37,99,235,0.35)' : 'transparent', opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${on ? 1.04 : 1})`, boxShadow: on ? `0 0 30px rgba(96,165,250,0.45)` : undefined}} />
          );
        })}
      </div>
      <div style={{marginTop: 50, opacity: tween(f, 30, 20, 0, 1)}}>
        <Mono style={{color: MUTED, fontSize: 26}}>of web traffic comes from phones</Mono>
      </div>
    </AbsoluteFill>
  );
};

const PW = 460; // split-screen phone width
const PH = 940;

const MobileSplit: React.FC = () => {
  const f = useCurrentFrame();
  const L = (s: number) => at(s) - at(8.05);
  const tPinch = L(8.6);
  const tMiss = L(10.2);
  const tNew = L(10.9);
  const zoom = interpolate(f, [tPinch, tPinch + 26, tPinch + 40, tPinch + 52], [1, 2.4, 2.4, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: INOUT});
  const fingers = f >= tPinch && f < tPinch + 40 ? tween(f, tPinch, 26, 0, 1, INOUT) : null;
  const newIn = tween(f, tNew, 22, 0, 1);
  const screenW = PW - 28;
  return (
    <AbsoluteFill style={{flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', gap: 50, paddingTop: 240}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
        <Mono style={{color: RED, fontSize: 26}}>Before</Mono>
        <div style={{position: 'relative'}}>
          <Phone w={PW} h={PH} radius={64} bezel={14}>
            <OldOnPhone f={f} screenW={screenW} zoom={zoom} zx={120} zy={160} />
            {fingers !== null && (
              <>
                <div style={{position: 'absolute', left: 170 - fingers * 70, top: 330 - fingers * 50, width: 58, height: 58, borderRadius: 29, background: 'rgba(255,255,255,0.55)', border: '3px solid white'}} />
                <div style={{position: 'absolute', left: 230 + fingers * 70, top: 390 + fingers * 50, width: 58, height: 58, borderRadius: 29, background: 'rgba(255,255,255,0.55)', border: '3px solid white'}} />
              </>
            )}
            <Tap x={330} y={92} at={tMiss} />
            {f >= tMiss + 4 && f < tMiss + 40 && (
              <div style={{position: 'absolute', left: 290, top: 120, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: 'white', background: RED, padding: '6px 12px', borderRadius: 10, opacity: 1 - tween(f, tMiss + 30, 10, 0, 1)}}>Missed!</div>
            )}
          </Phone>
          <div style={{position: 'absolute', right: -20, bottom: -30}}>
            <Tick start={tMiss + 6} ok={false} size={110} />
          </div>
        </div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, opacity: newIn, transform: `translateX(${(1 - newIn) * 120}px)`}}>
        <Mono style={{color: GREEN, fontSize: 26}}>After</Mono>
        <div style={{position: 'relative'}}>
          <Phone w={PW} h={PH} radius={64} bezel={14}>
            <div style={{position: 'absolute', inset: 0, transform: `scale(${screenW / 560})`, transformOrigin: 'top left', width: 560, height: (PH - 28) / (screenW / 560)}}>
              <NewHome f={f} />
            </div>
          </Phone>
          <div style={{position: 'absolute', right: -20, bottom: -30}}>
            <Tick start={tNew + 10} size={110} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const WelcomeCircle: React.FC = () => {
  const f = useCurrentFrame();
  const q = (i: number) => tween(f, 22 + i * 7, 14, 0, 1);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
      <div style={{position: 'relative', width: 960, height: 760, borderRadius: 34, overflow: 'hidden', boxShadow: '0 60px 140px rgba(0,0,0,0.6)', transform: `scale(${interpolate(f, [0, 70], [1, 1.05])})`}}>
        <div style={{transform: 'scale(0.9375)', transformOrigin: 'top left'}}>
          <OldHome f={f} />
        </div>
        <Circle start={6} x={16} y={322} w={560} h={66} />
        <DemoTag />
      </div>
      {['What do they do?', 'Who is this for?', '?'].map((t, i) => (
        <div
          key={t}
          style={{
            position: 'absolute',
            left: [120, 600, 860][i],
            top: [230, 200, 330][i],
            padding: '16px 24px',
            borderRadius: 26,
            background: 'white',
            color: '#0c0c0f',
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: i === 2 ? 70 : 36,
            opacity: q(i),
            transform: `translateY(${(1 - q(i)) * 30}px) rotate(${[-4, 3, 8][i]}deg)`,
            boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
          }}
        >
          {t}
        </div>
      ))}
    </AbsoluteFill>
  );
};

const HeadlineSwap: React.FC = () => {
  const f = useCurrentFrame();
  const L = (s: number) => at(s) - at(16.0);
  const tNew = L(17.6);
  const strike = tween(f, 8, 16, 0, 1, INOUT);
  const newIn = tween(f, tNew, 22, 0, 1);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 290, gap: 0}}>
      <div style={{position: 'relative', width: 920, padding: '40px 44px', borderRadius: 30, background: '#f7f3e8', boxShadow: '0 40px 100px rgba(0,0,0,0.5)', transform: `scale(${1 - newIn * 0.06})`, opacity: 1 - newIn * 0.35}}>
        <Mono style={{color: '#8a7f66', fontSize: 20}}>Old headline</Mono>
        <div style={{fontFamily: 'Times New Roman, serif', fontWeight: 700, fontSize: 78, color: '#2b4c7e', marginTop: 10, position: 'relative', display: 'inline-block'}}>
          Welcome to our website
          <div style={{position: 'absolute', left: -10, right: -10, top: '52%', height: 9, background: RED, transform: `scaleX(${strike}) rotate(-2deg)`, transformOrigin: 'left', borderRadius: 5}} />
        </div>
        <div style={{position: 'absolute', right: -30, top: -40}}>
          <Tick start={10} ok={false} size={100} />
        </div>
      </div>
      <div style={{height: 90, display: 'flex', alignItems: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 60, color: BLUE_LT, opacity: newIn}}>↓</div>
      <div style={{position: 'relative', width: 920, padding: '40px 44px', borderRadius: 30, background: 'white', boxShadow: '0 40px 100px rgba(0,0,0,0.5)', opacity: newIn, transform: `translateY(${(1 - newIn) * 80}px) scale(${0.94 + newIn * 0.06})`}}>
        <Mono style={{color: '#64748b', fontSize: 20}}>New headline</Mono>
        <div style={{fontFamily: SERIF, fontSize: 96, lineHeight: 1, color: '#0c0c0f', marginTop: 10}}>
          Emergency plumber, <i style={{color: BLUE}}>24/7.</i>
        </div>
        <div style={{fontFamily: SANS, fontSize: 30, color: '#475569', marginTop: 14}}>What you do. Who it's for. Instantly.</div>
        <div style={{position: 'absolute', right: -30, top: -40}}>
          <Tick start={tNew + 10} size={100} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const MostWont: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 300}}>
    <BigText size={170} color={RED}>
      MOST
      <br />
      WON'T.
    </BigText>
  </AbsoluteFill>
);

const TenButtons: React.FC = () => {
  const f = useCurrentFrame();
  const L = (s: number) => at(s) - at(22.4);
  const tCircles = L(24.2);
  const shake = f > tCircles + 40 ? Math.sin(f * 1.7) * 3 : 0;
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
      <div style={{position: 'relative', width: 960, height: 900, borderRadius: 34, overflow: 'hidden', boxShadow: '0 60px 140px rgba(0,0,0,0.6)', transform: `translateX(${shake}px)`}}>
        <div style={{transform: 'scale(0.9375)', transformOrigin: 'top left'}}>
          <OldHome f={f} manyButtons ringFrom={tCircles} />
        </div>
        <DemoTag />
      </div>
      <div style={{position: 'absolute', top: 1240, opacity: tween(f, tCircles + 20, 16, 0, 1)}}>
        <BigText size={90} color={RED} start={tCircles + 20}>
          10 BUTTONS. 0 FOCUS.
        </BigText>
      </div>
    </AbsoluteFill>
  );
};

const OneAction: React.FC = () => {
  const f = useCurrentFrame();
  const L = (s: number) => at(s) - at(26.8);
  const chips = [
    {t: 'Call', at: L(28.3)},
    {t: 'Book', at: L(28.65)},
    {t: 'Get a quote', at: L(29.0)},
  ];
  const pick = L(29.45);
  const toPhone = 0;
  const pulse = f >= pick ? 1 + 0.06 * Math.max(0, Math.sin(((f - pick) / 22) * Math.PI * 2)) : 1;
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 280}}>
      <div style={{opacity: tween(f, 0, 14, 0, 1) * (1 - toPhone)}}>
        <BigText size={110}>
          PICK <span style={{color: BLUE_LT}}>ONE</span>
          <br />
          MAIN ACTION
        </BigText>
      </div>
      <div style={{display: 'flex', gap: 26, marginTop: 60, opacity: 1 - toPhone}}>
        {chips.map((c, i) => {
          const p = tween(f, c.at - 4, 12, 0, 1);
          const chosen = i === 2;
          const fade = chosen ? 0 : tween(f, pick, 10, 0, 1);
          return (
            <div key={c.t} style={{padding: '24px 38px', borderRadius: 999, background: chosen && f >= pick ? BLUE : 'rgba(255,255,255,0.08)', border: `3px solid ${chosen && f >= pick ? BLUE : 'rgba(255,255,255,0.2)'}`, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 44, opacity: p * (1 - fade * 0.8), transform: `scale(${(0.8 + p * 0.2) * (chosen && f >= pick ? 1.12 * pulse : 1)})`, boxShadow: chosen && f >= pick ? '0 20px 60px rgba(37,99,235,0.55)' : undefined}}>
              {c.t}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{lines: React.ReactNode; sub?: React.ReactNode}> = ({lines, sub}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: sub ? 'flex-start' : 'center', paddingTop: sub ? 270 : 0, paddingBottom: sub ? 0 : 340}}>
      <BigText size={sub ? 110 : 130}>{lines}</BigText>
      {sub && <div style={{marginTop: 50, opacity: tween(f, 14, 16, 0, 1)}}>{sub}</div>}
    </AbsoluteFill>
  );
};

const NewPhoneSmall: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Phone w={380} h={730} radius={58} bezel={12}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${356 / 560})`, transformOrigin: 'top left', width: 560, height: 706 / (356 / 560)}}>
        <NewHome f={f} pulse pulseFrom={10} />
      </div>
    </Phone>
  );
};

const SaveThis: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const fill = tween(f, 16, 14, 0, 1);
  const pop = spring({frame: f - 16, fps, config: {damping: 10, stiffness: 200}});
  const checks = ['Works on a phone', 'Says what you do', 'One clear button'];
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
        <BigText size={170}>SAVE THIS</BigText>
      </div>
      <svg width="170" height="200" viewBox="0 0 24 28" style={{marginTop: 30, transform: `scale(${f >= 16 ? 0.9 + pop * 0.1 : 0.9})`}}>
        <path d="M4 2h16v24l-8-6-8 6z" fill={fill > 0 ? `rgba(255,255,255,${fill})` : 'none'} stroke="white" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <div style={{marginTop: 50, display: 'flex', flexDirection: 'column', gap: 22}}>
        {checks.map((c, i) => {
          const p = tween(f, 22 + i * 6, 12, 0, 1);
          return (
            <div key={c} style={{display: 'flex', alignItems: 'center', gap: 22, opacity: p, transform: `translateX(${(1 - p) * 40}px)`}}>
              <div style={{width: 52, height: 52, borderRadius: 14, border: `4px solid ${GREEN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: GREEN, fontFamily: SANS, fontWeight: 800, fontSize: 34}}>{f > 30 + i * 6 ? '✓' : ''}</div>
              <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 46, color: 'white'}}>
                {i + 1}. {c}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 200, mass: 0.9}});
  const spin = interpolate(f, [0, 45], [71, 30], {easing: OUT, extrapolateRight: 'clamp'});
  const name = tween(f, 6, 22, 0, 1);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 200}}>
      <AbsoluteFill style={{background: `radial-gradient(600px 600px at 50% 40%, rgba(37,99,235,${0.4 * s}), transparent 70%)`}} />
      <div style={{transform: `scale(${0.7 + s * 0.3})`, opacity: s}}>
        <ZSpin index={spin} size={560} />
      </div>
      <div style={{overflow: 'hidden', marginTop: -50}}>
        <div style={{fontFamily: SERIF, fontSize: 170, color: PAPER, lineHeight: 1, transform: `translateY(${(1 - name) * 105}%)`}}>Zyntriax</div>
      </div>
      <div style={{marginTop: 24, opacity: tween(f, 18, 16, 0, 1)}}>
        <Mono style={{color: BLUE_LT, fontSize: 32}}>@zyntriax</Mono>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- master ---------------- */
export const Reel2: React.FC = () => {
  const f = useCurrentFrame();
  const hideCaps = f < at(2.85) || f >= at(36.0);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Backdrop />
      <Fade from={0} to={at(2.85)} inDur={1} outDur={8}>
        <Hook />
      </Fade>
      <Fade from={at(2.8)} to={at(5.15)}>
        <SignTitle n={1} label="BAD MOBILE EXPERIENCE" />
      </Fade>
      <Fade from={at(5.1)} to={at(8.05)}>
        <MobileStat />
      </Fade>
      <Fade from={at(8.0)} to={at(12.75)}>
        <MobileSplit />
      </Fade>
      <Fade from={at(12.7)} to={at(14.0)}>
        <SignTitle n={2} label="CONFUSING MESSAGE" />
      </Fade>
      <Fade from={at(13.95)} to={at(16.05)}>
        <WelcomeCircle />
      </Fade>
      <Fade from={at(16.0)} to={at(20.4)}>
        <HeadlineSwap />
      </Fade>
      <Fade from={at(20.35)} to={at(21.4)} inDur={6}>
        <MostWont />
      </Fade>
      <Fade from={at(21.35)} to={at(22.45)}>
        <SignTitle n={3} label="NO CLEAR CTA" />
      </Fade>
      <Fade from={at(22.4)} to={at(26.85)}>
        <TenButtons />
      </Fade>
      <Fade from={at(26.8)} to={at(29.85)}>
        <OneAction />
      </Fade>
      <Fade from={at(29.8)} to={at(32.05)}>
        <Payoff
          lines={
            <>
              DON'T MAKE
              <br />
              CUSTOMERS <span style={{color: RED}}>THINK.</span>
            </>
          }
        />
      </Fade>
      <Fade from={at(32.0)} to={at(34.1)}>
        <Payoff
          lines={
            <>
              MAKE THE NEXT STEP
              <br />
              <span style={{color: BLUE_LT}}>OBVIOUS.</span>
            </>
          }
          sub={<NewPhoneSmall />}
        />
      </Fade>
      <Fade from={at(34.05)} to={at(36.1)}>
        <SaveThis />
      </Fade>
      <Sequence from={at(36.05)}>
        <FadeInner dur={REEL2_FRAMES} inDur={10} outDur={1}>
          <EndCard />
        </FadeInner>
      </Sequence>
      {!hideCaps && <Captions caps={CAPS} offset={OFFSET} top={1450} />}
      <Audio src={staticFile('music3.wav')} volume={0.2} />
      <Sequence from={Math.round(OFFSET * 30)}>
        <Audio src={staticFile('vo3.wav')} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const Reel2Cover: React.FC = () => (
  <AbsoluteFill style={{background: INK}}>
    <Backdrop />
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', top: 340}}>
        <ZSpin index={30} size={260} />
      </div>
      <div style={{textAlign: 'center', marginTop: 140, fontFamily: SANS, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.92}}>
        <div style={{fontSize: 330, color: BLUE_LT, lineHeight: 0.8}}>3</div>
        <div style={{fontSize: 140, color: 'white'}}>SIGNS YOU</div>
        <div style={{fontSize: 140, color: 'white'}}>NEED A NEW</div>
        <div style={{fontSize: 140, color: RED}}>WEBSITE</div>
      </div>
      <div style={{position: 'absolute', bottom: 400}}>
        <Mono style={{color: BLUE_LT}}>Save this · check yours today</Mono>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
