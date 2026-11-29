import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SERIF, SANS, MONO, BLUE, BLUE_LT, INK, PAPER, MUTED, OUT, INOUT, tween, Backdrop, Mono, ZSpin} from './Ad';

// "Your website is costing you customers" — vertical Reel, 1080x1920 @ 30fps.
export const REEL_FRAMES = 1012;
const VO_START = 6; // voice starts 0.2s in so the hook text lands first
const at = (s: number) => Math.round((s + 0.2) * 30); // VO seconds -> frame
const RED = '#ff4d5e';

/* ---------------- shared bits ---------------- */
const Fade: React.FC<{from: number; to: number; children: React.ReactNode; inDur?: number; outDur?: number}> = ({from, to, children, inDur = 14, outDur = 12}) => (
  <Sequence from={from} durationInFrames={to - from}>
    <FadeInner dur={to - from} inDur={inDur} outDur={outDur}>
      {children}
    </FadeInner>
  </Sequence>
);
const FadeInner: React.FC<{dur: number; inDur: number; outDur: number; children: React.ReactNode}> = ({dur, inDur, outDur, children}) => {
  const f = useCurrentFrame();
  const i = tween(f, 0, inDur, 0, 1);
  const o = tween(f, dur - outDur, outDur, 0, 1, INOUT);
  return (
    <AbsoluteFill style={{opacity: i * (1 - o), filter: `blur(${(1 - i) * 12 + o * 10}px)`, transform: `scale(${(1.03 - 0.03 * i) * (1 - 0.02 * o)})`}}>
      {children}
    </AbsoluteFill>
  );
};

/* Big punchy stamp word, e.g. "SLOW." */
const Stamp: React.FC<{text: string; start: number; end?: number; color?: string; top?: number; rotate?: number}> = ({text, start, end = 1e9, color = RED, top = 760, rotate = -6}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - start, fps, config: {damping: 13, stiffness: 170}});
  if (f < start || f >= end + 8) return null;
  const gone = tween(f, end, 8, 0, 1, INOUT);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, opacity: 1 - gone, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: text.length > 6 ? 140 : 180,
          letterSpacing: '-0.03em',
          color: 'white',
          background: color,
          padding: '6px 44px 14px',
          borderRadius: 26,
          boxShadow: `0 30px 80px ${color}88`,
          transform: `rotate(${rotate + (1 - s) * 10}deg) scale(${(2.1 - s * 1.1) * (1 - gone * 0.15)})`,
          opacity: Math.min(1, s * 1.6),
        }}
      >
        {text}
      </div>
    </div>
  );
};

/* Phone shell; children = screen */
const Phone: React.FC<{children: React.ReactNode; w?: number; h?: number; style?: React.CSSProperties; radius?: number; bezel?: number}> = ({children, w = 600, h = 1220, style, radius = 78, bezel = 16}) => (
  <div style={{width: w, height: h, borderRadius: radius, background: '#0b0d12', padding: bezel, boxSizing: 'border-box', boxShadow: '0 80px 160px rgba(0,0,0,0.65), 0 0 0 2px rgba(255,255,255,0.08)', ...style}}>
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: radius - bezel, overflow: 'hidden', background: 'white'}}>{children}</div>
  </div>
);

const StatusBar: React.FC<{dark?: boolean}> = ({dark}) => (
  <div style={{height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 44px', fontFamily: SANS, fontWeight: 700, fontSize: 24, color: dark ? 'white' : '#0c0c0f'}}>
    <span>9:41</span>
    <div style={{width: 120, height: 34, borderRadius: 20, background: '#0b0d12', position: 'absolute', left: '50%', top: 14, transform: 'translateX(-50%)'}} />
    <span>●●● ▮</span>
  </div>
);

const Tap: React.FC<{x: number; y: number; at: number}> = ({x, y, at: t}) => {
  const f = useCurrentFrame();
  const p = tween(f, t, 20, 0, 1);
  if (f < t - 10 || f > t + 26) return null;
  const pre = tween(f, t - 10, 10, 0, 1);
  return (
    <>
      <div style={{position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 34, background: 'rgba(37,99,235,0.35)', opacity: pre * (1 - p * 0.6), transform: `scale(${1 - p * 0.25})`}} />
      <div style={{position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: 60, border: `4px solid ${BLUE}`, opacity: f >= t ? 1 - p : 0, transform: `scale(${0.4 + p})`}} />
    </>
  );
};

/* ---------------- 0. Hook ---------------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lines = [
    {t: 'YOUR', d: 0},
    {t: 'WEBSITE', d: 3},
    {t: '=', d: 9, c: BLUE_LT},
    {t: 'LOST', d: 12, c: RED},
    {t: 'CUSTOMERS?', d: 15, c: RED},
  ];
  const shake = f > 15 && f < 26 ? Math.sin(f * 2.4) * (26 - f) * 0.9 : 0;
  return (
    <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 340}}>
      <div style={{transform: `translateX(${shake}px) scale(${interpolate(f, [0, 140], [1, 1.05])})`, transformOrigin: 'center top', textAlign: 'center'}}>
        {lines.map(({t, d, c}) => {
          const s = spring({frame: f - d, fps, config: {damping: 14, stiffness: 220}});
          return (
            <div
              key={t}
              style={{
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: t.length > 8 ? 152 : 208,
                lineHeight: 0.92,
                letterSpacing: '-0.045em',
                color: c ?? 'white',
                opacity: Math.min(1, s * 1.4),
                transform: `translateY(${(1 - s) * 80}px) scale(${1.25 - s * 0.25})`,
                filter: `blur(${(1 - Math.min(1, s)) * 12}px)`,
              }}
            >
              {t}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 250, opacity: tween(f, 24, 20, 0, 1)}}>
        <Mono style={{color: MUTED}}>Small business check</Mono>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 1. The bad journey on a phone ---------------- */
const BadJourney: React.FC = () => {
  const f = useCurrentFrame(); // local, starts at FROM below
  const FROM = at(4.9);
  const L = (s: number) => at(s) - FROM;
  const tClick = L(7.4);
  const tLoad = L(8.85);
  const tOld = L(11.22);
  const tConf = L(13.25);
  const tLeave = L(15.62);
  const enter = tween(f, 0, 30, 0, 1);

  // Screen 1: search results
  const query = 'plumber near me';
  const typed = Math.floor(tween(f, 6, 26, 0, query.length, Easing.linear));
  const results = [
    {name: 'Your Business', url: 'yourbusiness.co.uk', hl: true},
    {name: 'Rapid Plumb Ltd', url: 'rapidplumb.co.uk'},
    {name: 'City Heating & Gas', url: 'cityheating.co.uk'},
  ];
  // Screen 2: loading — spinner and a crawling bar with a ticking timer
  const loadSecs = Math.max(0, (f - tLoad) / 30) * 1.6;
  const loadBar = 0.08 + 0.22 * (1 - Math.exp(-(f - tLoad) / 40));
  // Screen 4: confused tap wandering over a cluttered menu
  const wander = (k: number) => {
    const t = (f - tConf) / 30;
    return [260 + Math.sin(t * 2.3 + k) * 150 + Math.sin(t * 5.1) * 30, 420 + Math.cos(t * 1.7) * 230 + Math.sin(t * 3.3) * 50];
  };
  const [wx, wy] = wander(0);
  // Leave: card shrinks into app switcher and flicks up
  const shrink = tween(f, tLeave, 16, 0, 1, INOUT);
  const fling = tween(f, tLeave + 14, 18, 0, 1, Easing.bezier(0.5, 0, 0.9, 0.4));

  const screen = f < tLoad ? 'search' : f < tOld ? 'load' : f < tConf ? 'old' : 'menu';

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 170}}>
      <div style={{transform: `translateY(${(1 - enter) * 300}px) rotate(${(1 - enter) * 6}deg)`, opacity: enter}}>
        <Phone>
          {/* home screen behind the app (seen when they swipe away) */}
          <AbsoluteFill style={{background: 'linear-gradient(160deg,#1e293b,#0f172a)'}}>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 34, padding: '120px 46px'}}>
              {Array.from({length: 16}).map((_, i) => (
                <div key={i} style={{width: 92, height: 92, borderRadius: 24, background: `hsl(${(i * 47) % 360} 55% 55% / 0.85)`}} />
              ))}
            </div>
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              background: 'white',
              borderRadius: 40 * shrink,
              transform: `translateY(${-fling * 1500}px) scale(${1 - shrink * 0.32})`,
              boxShadow: shrink > 0 ? '0 30px 80px rgba(0,0,0,0.5)' : undefined,
              overflow: 'hidden',
            }}
          >
            <StatusBar />
            {screen === 'search' && (
              <div style={{padding: '24px 34px'}}>
                <div style={{height: 76, borderRadius: 38, border: '2px solid #e2e8f0', display: 'flex', alignItems: 'center', padding: '0 30px', fontFamily: SANS, fontSize: 30, color: '#0c0c0f', boxShadow: '0 4px 16px rgba(15,23,42,0.06)'}}>
                  <span style={{color: '#94a3b8', marginRight: 16}}>⌕</span>
                  {query.slice(0, typed)}
                  <span style={{opacity: Math.floor(f / 12) % 2 ? 0 : 1, color: BLUE}}>|</span>
                </div>
                <div style={{marginTop: 34, display: 'flex', flexDirection: 'column', gap: 30}}>
                  {results.map((r, i) => {
                    const p = tween(f, 34 + i * 6, 20, 0, 1);
                    return (
                      <div key={r.url} style={{opacity: p, transform: `translateY(${(1 - p) * 30}px)`, padding: 24, borderRadius: 22, background: r.hl ? '#eff6ff' : 'white', border: r.hl ? `2px solid ${BLUE}` : '2px solid #f1f5f9'}}>
                        <div style={{fontFamily: MONO, fontSize: 20, color: '#64748b'}}>{r.url}</div>
                        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 34, color: '#1d4ed8', marginTop: 6}}>{r.name}</div>
                        <div style={{display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14}}>
                          <div style={{height: 12, width: '90%', background: '#e2e8f0', borderRadius: 6}} />
                          <div style={{height: 12, width: '60%', background: '#e2e8f0', borderRadius: 6}} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <Tap x={250} y={250} at={tClick} />
              </div>
            )}
            {screen === 'load' && (
              <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
                <div style={{margin: '0 30px', height: 54, borderRadius: 14, background: '#f1f5f9', display: 'flex', alignItems: 'center', padding: '0 20px', fontFamily: MONO, fontSize: 20, color: '#64748b'}}>yourbusiness.co.uk</div>
                <div style={{height: 6, margin: '14px 0 0', background: '#f1f5f9'}}>
                  <div style={{height: 6, width: `${loadBar * 100}%`, background: BLUE}} />
                </div>
                <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34, marginTop: -120}}>
                  <div style={{width: 90, height: 90, borderRadius: 45, border: '9px solid #e2e8f0', borderTopColor: '#94a3b8', transform: `rotate(${f * 10}deg)`}} />
                  <div style={{fontFamily: MONO, fontSize: 30, color: '#94a3b8'}}>Loading… {loadSecs.toFixed(1)}s</div>
                </div>
              </div>
            )}
            {screen === 'old' && (
              <div style={{background: '#fffbe6', height: '100%', fontFamily: 'Times New Roman, serif', color: '#333'}}>
                <div style={{background: '#003399', color: '#ffff66', fontSize: 40, padding: '18px 24px', fontWeight: 700, fontFamily: 'Comic Sans MS, Times New Roman'}}>
                  Welcome to Our Website!!!
                </div>
                <div style={{whiteSpace: 'nowrap', overflow: 'hidden', background: '#cc0000', color: 'white', fontSize: 22, padding: '6px 0'}}>
                  <span style={{display: 'inline-block', transform: `translateX(${600 - ((f - tOld) * 6) % 1200}px)`}}>*** SPECIAL OFFER *** CALL NOW *** BEST PRICES IN TOWN ***</span>
                </div>
                <div style={{padding: 22, display: 'flex', flexDirection: 'column', gap: 14}}>
                  <div style={{fontSize: 20, lineHeight: 1.25}}>
                    We are a family run business established in 1998 providing quality services to the local area. Please browse our site using the links on the left. Best viewed at 800x600.
                  </div>
                  <div style={{display: 'flex', gap: 12}}>
                    <div style={{width: 200, height: 150, background: 'repeating-linear-gradient(45deg,#ddd 0 10px,#eee 10px 20px)', border: '3px ridge #999'}} />
                    <div style={{fontSize: 18, color: '#0000ee', textDecoration: 'underline', display: 'flex', flexDirection: 'column', gap: 8}}>
                      <span>Click here</span>
                      <span>Guestbook</span>
                      <span>Links page</span>
                      <span>Webring</span>
                    </div>
                  </div>
                  <div style={{fontSize: 16, color: '#888'}}>Visitors: 004183 · Last updated 12/03/2011</div>
                </div>
              </div>
            )}
            {screen === 'menu' && (
              <div style={{height: '100%', background: '#f4f4f4'}}>
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 26px', background: '#333', color: 'white', fontFamily: 'Arial', fontSize: 26}}>
                  <span>MENU ▾</span>
                  <span>☰</span>
                </div>
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, padding: 10}}>
                  {['Home', 'About', 'About Us (2)', 'Info', 'Services', 'Our Services', 'Products', 'Gallery', 'News', 'Blog (old)', 'Links', 'Downloads', 'FAQ', 'Help', 'Areas', 'Testimonials', 'Prices?', 'Sitemap', 'Contact', 'Contact Form 2'].map((m, i) => {
                    const hover = Math.abs(wx - (i % 2 ? 400 : 140)) < 130 && Math.abs(wy - (110 + Math.floor(i / 2) * 64)) < 32;
                    return (
                      <div key={m} style={{padding: '14px 12px', background: hover ? '#ffe08a' : '#e5e5e5', fontFamily: 'Arial', fontSize: 22, color: '#444', textDecoration: 'underline'}}>
                        {m}
                      </div>
                    );
                  })}
                </div>
                {/* wandering finger */}
                <div style={{position: 'absolute', left: wx - 30, top: wy + 64, width: 60, height: 60, borderRadius: 30, background: 'rgba(37,99,235,0.35)', border: `3px solid ${BLUE}`}} />
                <div style={{position: 'absolute', left: wx + 30, top: wy + 20, fontFamily: SANS, fontWeight: 800, fontSize: 56, color: RED, opacity: 0.4 + 0.6 * Math.abs(Math.sin((f - tConf) / 8))}}>?</div>
              </div>
            )}
          </AbsoluteFill>
        </Phone>
      </div>
      <Stamp text="SLOW." start={L(9.4)} end={tOld} top={600} />
      <Stamp text="OUTDATED." start={L(11.8)} end={tConf} top={640} rotate={5} />
      <Stamp text="CONFUSING." start={L(13.9)} end={tLeave} top={620} rotate={-4} />
    </AbsoluteFill>
  );
};

/* ---------------- 2. No complaint / no message / no second chance ---------------- */
const Silence: React.FC = () => {
  const f = useCurrentFrame();
  const FROM = at(16.7);
  const rows = [
    {t: 'No complaint.', s: at(16.9) - FROM, icon: '💬'},
    {t: 'No message.', s: at(17.86) - FROM, icon: '✉'},
    {t: 'No second chance.', s: at(18.69) - FROM, icon: '↻'},
  ];
  const sum = at(19.6) - FROM;
  const out = tween(f, sum - 6, 10, 0, 1);
  const words = ['SLOW.', 'CONFUSING.', 'OUTDATED.'];
  const eq = tween(f, sum + 10, 18, 0, 1);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 46, opacity: 1 - out, transform: `scale(${1 - out * 0.05})`}}>
        {rows.map((r) => {
          const p = tween(f, r.s - 3, 18, 0, 1);
          const strike = tween(f, r.s + 10, 14, 0, 1, INOUT);
          return (
            <div key={r.t} style={{display: 'flex', alignItems: 'center', gap: 34, opacity: p, transform: `translateX(${(1 - p) * 80}px)`, filter: `blur(${(1 - p) * 8}px)`}}>
              <div style={{position: 'relative', width: 110, height: 110, borderRadius: 30, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, color: MUTED}}>
                <span style={{fontFamily: SANS}}>{r.icon === '💬' ? '…' : r.icon}</span>
                <div style={{position: 'absolute', width: 120, height: 6, background: RED, borderRadius: 3, transform: `rotate(-40deg) scaleX(${strike})`}} />
              </div>
              <div style={{fontFamily: SERIF, fontSize: 112, color: PAPER, fontStyle: 'italic'}}>{r.t}</div>
            </div>
          );
        })}
      </div>
      {f >= sum - 4 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
            {words.map((w, i) => {
              const p = tween(f, sum + i * 3, 12, 0, 1);
              return (
                <div key={w} style={{fontFamily: SANS, fontWeight: 800, fontSize: 150, letterSpacing: '-0.04em', color: 'white', lineHeight: 1, opacity: p * (1 - eq * 0.55), transform: `translateY(${(1 - p) * 40}px)`}}>
                  {w}
                </div>
              );
            })}
            <div style={{marginTop: 30, fontFamily: SANS, fontWeight: 800, fontSize: 96, letterSpacing: '-0.03em', color: RED, opacity: eq, transform: `scale(${0.8 + eq * 0.2})`, textAlign: 'center', lineHeight: 1}}>
              = LOST
              <br />
              OPPORTUNITIES.
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- 3. The good website: phone -> desktop -> CTA ---------------- */
const ModernSite: React.FC<{compact: number; f: number; t0: number}> = ({compact, f, t0}) => {
  // compact: 0 = phone layout, 1 = desktop layout
  const loaded = tween(f, t0, 20, 0, 1);
  return (
    <div style={{width: '100%', height: '100%', background: 'linear-gradient(180deg,#f8fafc,#eef2ff)', fontFamily: SANS, position: 'relative'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `${interpolate(compact, [0, 1], [80, 26])}px ${interpolate(compact, [0, 1], [40, 46])}px 18px`}}>
        <div style={{fontWeight: 800, fontSize: 30, color: '#0c0c0f'}}>Rapid<span style={{color: BLUE}}>Fix</span></div>
        {compact > 0.5 ? (
          <div style={{display: 'flex', gap: 30, fontSize: 20, color: '#334155', opacity: (compact - 0.5) * 2}}>
            <span>Services</span>
            <span>Reviews</span>
            <span>Areas</span>
          </div>
        ) : (
          <div style={{fontSize: 30, color: '#334155'}}>☰</div>
        )}
      </div>
      <div style={{display: 'flex', flexDirection: compact > 0.5 ? 'row' : 'column', gap: 30, padding: `20px ${interpolate(compact, [0, 1], [40, 46])}px`}}>
        <div style={{flex: 1.2, opacity: loaded, transform: `translateY(${(1 - loaded) * 30}px)`}}>
          <div style={{display: 'inline-block', padding: '8px 16px', borderRadius: 999, background: '#dcfce7', color: '#166534', fontWeight: 700, fontSize: 18, marginBottom: 18}}>● Available today</div>
          <div style={{fontFamily: SERIF, fontSize: interpolate(compact, [0, 1], [74, 60]), lineHeight: 1, color: '#0c0c0f'}}>
            Leaks fixed <i style={{color: BLUE}}>today.</i>
          </div>
          <div style={{fontSize: 24, color: '#475569', marginTop: 18, lineHeight: 1.4}}>Local, fixed-price plumbing. 4.9★ from 380 reviews.</div>
          <div id="cta" style={{marginTop: 28, display: 'inline-block', padding: '22px 38px', borderRadius: 999, background: BLUE, color: 'white', fontWeight: 800, fontSize: 28, boxShadow: '0 14px 30px rgba(37,99,235,0.35)'}}>
            Get a free quote →
          </div>
        </div>
        <div style={{flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, opacity: tween(f, t0 + 8, 20, 0, 1)}}>
          {['Emergency call-outs', 'Boiler repair', 'Bathrooms', 'Leak detection'].map((s, i) => (
            <div key={s} style={{padding: 20, borderRadius: 20, background: 'white', boxShadow: '0 6px 20px rgba(15,23,42,0.07)'}}>
              <div style={{width: 46, height: 46, borderRadius: 14, background: i % 2 ? '#e0e7ff' : '#dbeafe', marginBottom: 12}} />
              <div style={{fontWeight: 700, fontSize: 20, color: '#0c0c0f'}}>{s}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const GoodJourney: React.FC = () => {
  const f = useCurrentFrame();
  const FROM = at(20.3);
  const L = (s: number) => at(s) - FROM;
  const {fps} = useVideoConfig();
  const sweep = tween(f, 0, 26, 0, 1, INOUT);
  const enter = spring({frame: f - 6, fps, config: {damping: 20, stiffness: 80}});
  const tMorph = L(23.1);
  const morph = tween(f, tMorph, 30, 0, 1, INOUT);
  const w = interpolate(morph, [0, 1], [600, 1000]);
  const h = interpolate(morph, [0, 1], [1220, 700]);
  const radius = interpolate(morph, [0, 1], [78, 28]);
  const tClick = L(24.4);
  const click = tween(f, tClick, 10, 0, 1);
  const btnScale = f >= tClick && f < tClick + 10 ? 1 - Math.sin(click * Math.PI) * 0.08 : 1;
  const notif = spring({frame: f - (tClick + 12), fps, config: {damping: 16, stiffness: 120}});
  const speed = tween(f, 18, 20, 0, 1);
  const cursorX = interpolate(f, [tMorph + 20, tClick], [820, 300], {easing: OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cursorY = interpolate(f, [tMorph + 20, tClick], [640, 470], {easing: OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start'}}>
      {/* light sweep transition */}
      <AbsoluteFill style={{background: `linear-gradient(115deg, transparent ${sweep * 140 - 40}%, rgba(96,165,250,0.5) ${sweep * 140 - 20}%, transparent ${sweep * 140}%)`, opacity: 1 - tween(f, 22, 10, 0, 1)}} />
      <div style={{position: 'absolute', top: 150, width: 960, textAlign: 'center', opacity: tween(f, 4, 20, 0, 1)}}>
        <div style={{fontFamily: SERIF, fontSize: 84, lineHeight: 1.02, color: PAPER}}>
          {f < L(23.0) ? (
            <>
              Not just your <i style={{color: BLUE_LT}}>online presence.</i>
            </>
          ) : (
            <>
              Part of your <i style={{color: BLUE_LT}}>sales process.</i>
            </>
          )}
        </div>
      </div>
      <div style={{position: 'absolute', top: interpolate(morph, [0, 1], [380, 560]), transform: `translateY(${(1 - enter) * 500}px) scale(${0.9 + enter * 0.1})`, opacity: Math.min(1, enter * 1.4)}}>
        <Phone w={w * 0.9} h={h * 0.78} radius={radius} bezel={interpolate(morph, [0, 1], [16, 12])}>
          <div style={{transform: `scale(${btnScale === 1 ? 1 : 1})`, width: '100%', height: '100%'}}>
            <ModernSite compact={morph} f={f} t0={10} />
          </div>
          <div style={{position: 'absolute', right: 20, bottom: 20, padding: '10px 18px', borderRadius: 999, background: '#16a34a', color: 'white', fontFamily: MONO, fontWeight: 800, fontSize: 20, opacity: speed, transform: `scale(${0.8 + speed * 0.2})`}}>
            ⚡ 0.6s
          </div>
          {f > tMorph + 16 && (
            <svg style={{position: 'absolute', left: cursorX, top: cursorY, transform: `scale(${f >= tClick && f < tClick + 8 ? 0.85 : 1})`}} width="44" height="44" viewBox="0 0 24 24">
              <path d="M4 2l16 9-7 2-3 7z" fill="#0c0c0f" stroke="white" strokeWidth="1.5" />
            </svg>
          )}
          {f >= tClick && (
            <div style={{position: 'absolute', left: cursorX - 30, top: cursorY - 30, width: 80, height: 80, borderRadius: 40, border: `4px solid ${BLUE}`, opacity: 1 - click, transform: `scale(${0.4 + click})`}} />
          )}
        </Phone>
      </div>
      {/* new enquiry notification */}
      <div
        style={{
          position: 'absolute',
          top: interpolate(notif, [0, 1], [-200, 380]),
          width: 880,
          padding: '26px 30px',
          borderRadius: 34,
          background: 'rgba(255,255,255,0.96)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          opacity: f > tClick + 12 ? 1 : 0,
        }}
      >
        <div style={{width: 76, height: 76, borderRadius: 20, background: BLUE, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 40}}>✉</div>
        <div style={{fontFamily: SANS}}>
          <div style={{fontWeight: 800, fontSize: 30, color: '#0c0c0f'}}>New enquiry</div>
          <div style={{fontSize: 26, color: '#475569'}}>"Can you come out this afternoon?"</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 4. Logo + question ---------------- */
const Logo: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 200, mass: 1.1}});
  const spin = interpolate(f, [0, 70], [71, 30], {easing: OUT, extrapolateRight: 'clamp'});
  const name = tween(f, 10, 30, 0, 1);
  const q = tween(f, 34, 26, 0, 1);
  const floatY = Math.sin(f / 26) * 10;
  const helping = tween(f, 70, 20, 0, 1);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <AbsoluteFill style={{background: `radial-gradient(640px 640px at 50% 38%, rgba(37,99,235,${0.4 * s}), transparent 70%)`}} />
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -160}}>
        <div style={{transform: `translateY(${(1 - s) * 120 + floatY}px) scale(${0.7 + s * 0.3})`, opacity: s}}>
          <ZSpin index={spin} size={640} />
        </div>
        <div style={{overflow: 'hidden', marginTop: -60}}>
          <div style={{fontFamily: SERIF, fontSize: 190, color: PAPER, lineHeight: 1, transform: `translateY(${(1 - name) * 105}%)`}}>Zyntriax</div>
        </div>
        <div style={{marginTop: 50, textAlign: 'center', opacity: q, transform: `translateY(${(1 - q) * 30}px)`, filter: `blur(${(1 - q) * 8}px)`}}>
          <div style={{fontFamily: SANS, fontSize: 56, color: MUTED, lineHeight: 1.2}}>Is your website</div>
          <div style={{fontFamily: SERIF, fontSize: 104, color: PAPER, lineHeight: 1.05}}>
            <i style={{color: BLUE_LT, opacity: 0.5 + 0.5 * helping}}>helping</i> or <i style={{color: RED}}>hurting?</i>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 5. CTA: DM "WEBSITE" ---------------- */
const DM: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: f, fps, config: {damping: 20, stiffness: 90}});
  const word = 'WEBSITE';
  const typed = Math.floor(tween(f, 14, 20, 0, word.length, Easing.linear));
  const sent = spring({frame: f - 40, fps, config: {damping: 14, stiffness: 150}});
  const reply = tween(f, 62, 18, 0, 1);
  const big = tween(f, 4, 24, 0, 1);
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 210, textAlign: 'center', opacity: big, transform: `translateY(${(1 - big) * 40}px)`}}>
        <Mono style={{color: BLUE_LT, marginBottom: 20}}>Not sure?</Mono>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 128, letterSpacing: '-0.04em', color: 'white', lineHeight: 0.95}}>
          DM us
          <br />
          <span style={{color: BLUE_LT}}>"WEBSITE"</span>
        </div>
      </div>
      <div style={{position: 'absolute', top: 700, transform: `translateY(${(1 - enter) * 400}px)`, opacity: Math.min(1, enter * 1.3)}}>
        <div style={{width: 860, height: 780, borderRadius: 46, background: '#0f1117', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 60px 140px rgba(0,0,0,0.6)', padding: 34, boxSizing: 'border-box', display: 'flex', flexDirection: 'column'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20, paddingBottom: 26, borderBottom: '1px solid rgba(255,255,255,0.08)'}}>
            <div style={{width: 84, height: 84, borderRadius: 42, padding: 4, background: 'linear-gradient(45deg,#f59e0b,#ec4899,#8b5cf6)'}}>
              <div style={{width: '100%', height: '100%', borderRadius: 40, background: '#0b0d12', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
                <ZSpin index={30} size={84} style={{filter: 'none'}} />
              </div>
            </div>
            <div>
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 34, color: 'white'}}>zyntriax</div>
              <div style={{fontFamily: SANS, fontSize: 24, color: MUTED}}>Websites & apps · replies same day</div>
            </div>
          </div>
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 18}}>
            {f >= 40 && (
              <div style={{alignSelf: 'flex-end', padding: '22px 34px', borderRadius: 34, background: 'linear-gradient(135deg,#6d28d9,#2563eb)', color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 44, transform: `scale(${0.5 + sent * 0.5})`, transformOrigin: 'right bottom', opacity: Math.min(1, sent * 1.5)}}>
                WEBSITE
              </div>
            )}
            {f >= 40 && <div style={{alignSelf: 'flex-end', fontFamily: SANS, fontSize: 22, color: MUTED, opacity: sent}}>Sent</div>}
            {f >= 62 && (
              <div style={{alignSelf: 'flex-start', maxWidth: '82%', padding: '22px 30px', borderRadius: 34, background: '#262a33', color: 'white', fontFamily: SANS, fontSize: 32, lineHeight: 1.3, opacity: reply, transform: `translateY(${(1 - reply) * 24}px)`}}>
                Send us your link. We'll take a look.
              </div>
            )}
          </div>
          <div style={{marginTop: 22, height: 88, borderRadius: 44, border: '1px solid rgba(255,255,255,0.16)', display: 'flex', alignItems: 'center', padding: '0 34px', fontFamily: SANS, fontSize: 34, color: 'white'}}>
            {f < 40 ? (
              <>
                {word.slice(0, typed)}
                <span style={{color: BLUE_LT, opacity: Math.floor(f / 10) % 2 ? 0 : 1}}>|</span>
              </>
            ) : (
              <span style={{color: '#6b7280'}}>Message…</span>
            )}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- burned-in captions ---------------- */
const CAPTIONS: [number, number, string][] = [
  [2.72, 4.21, "and you probably don't even know it."],
  [5.14, 6.77, 'A customer finds your business.'],
  [7.16, 8.29, 'They click your website.'],
  [8.85, 10.36, 'It takes too long to load.'],
  [11.22, 12.87, 'The design looks outdated.'],
  [13.25, 15.17, "And they can't figure out what to do next."],
  [15.62, 16.5, 'So they leave.'],
  [20.54, 22.86, "Your website isn't just your online presence."],
  [23.26, 24.88, "It's part of your sales process."],
  [25.81, 29.16, "If you're not sure whether your website is helping or hurting your business..."],
];

export const Captions: React.FC<{caps?: [number, number, string][]; offset?: number; top?: number}> = ({caps = CAPTIONS, offset = 0.2, top = 1420}) => {
  const CAPTIONS = caps;
  const f = useCurrentFrame();
  const t = f / 30 - offset;
  const idx = CAPTIONS.findIndex(([s, e], i) => t >= s - 0.08 && t < (CAPTIONS[i + 1] ? Math.min(CAPTIONS[i + 1][0] - 0.08, e + 0.5) : e + 0.5));
  if (idx < 0) return null;
  const [s, e, text] = CAPTIONS[idx];
  const words = text.split(' ');
  const appear = tween(f, Math.round((s + offset) * 30) - 3, 8, 0, 1);
  const prog = (t - s) / Math.max(0.1, e - s);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top, display: 'flex', justifyContent: 'center'}}>
      <div style={{textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 60, lineHeight: 1.15, letterSpacing: '-0.01em', opacity: appear, transform: `translateY(${(1 - appear) * 16}px)`}}>
        {words.map((w, i) => {
          const on = prog * words.length >= i;
          const cur = Math.floor(prog * words.length) === i;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                marginRight: '0.26em',
                color: cur ? BLUE_LT : on ? 'white' : 'rgba(255,255,255,0.45)',
                textShadow: '0 4px 24px rgba(0,0,0,0.85), 0 2px 4px rgba(0,0,0,0.6)',
                transform: cur ? 'scale(1.06)' : undefined,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- master ---------------- */
export const Reel: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [REEL_FRAMES - 20, REEL_FRAMES], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: INK}}>
      <Backdrop />
      <Fade from={0} to={at(4.9)} inDur={1}>
        <Hook />
      </Fade>
      <Fade from={at(4.9)} to={at(16.7)}>
        <BadJourney />
      </Fade>
      <Fade from={at(16.7)} to={at(20.3) + 4}>
        <Silence />
      </Fade>
      <Fade from={at(20.3)} to={at(25.6)}>
        <GoodJourney />
      </Fade>
      <Fade from={at(25.6)} to={at(29.9)}>
        <Logo />
      </Fade>
      <Sequence from={at(29.9)}>
        <FadeInner dur={REEL_FRAMES} inDur={14} outDur={1}>
          <DM />
        </FadeInner>
      </Sequence>
      <Captions />
      <AbsoluteFill style={{background: 'black', opacity: 1 - fadeOut}} />
      <Audio src={staticFile('music2.wav')} volume={0.2} />
      <Sequence from={VO_START}>
        <Audio src={staticFile('vo2.mp3')} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ---------------- cover ---------------- */
export const ReelCover: React.FC = () => (
  <AbsoluteFill style={{background: INK}}>
    <Backdrop />
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', top: 330, opacity: 0.9}}>
        <ZSpin index={30} size={300} />
      </div>
      <div style={{textAlign: 'center', marginTop: 120}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 150, letterSpacing: '-0.045em', lineHeight: 0.92, color: 'white'}}>
          IS YOUR
          <br />
          WEBSITE
          <br />
          <span style={{color: RED}}>LOSING</span>
          <br />
          <span style={{color: RED}}>CUSTOMERS?</span>
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 420}}>
        <Mono style={{color: BLUE_LT}}>Zyntriax · Small business check</Mono>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

export {Fade, FadeInner, Stamp, Phone, StatusBar, Tap, RED};
