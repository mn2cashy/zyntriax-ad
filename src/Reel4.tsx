import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SERIF, SANS, MONO, BLUE, BLUE_LT, PAPER, MUTED, OUT, INOUT, tween, Mono, ZSpin} from './Ad';
import {Captions, Fade, FadeInner, Phone, StatusBar, RED} from './Reel';

// Reel 05 (series doc): "The 5-second test". 1080x1920 @ 30fps, PHOTO style: every scene sits on a
// blurred, darkened real photo of the business on screen. Fail + pass on the same fictional salon
// (Juniper Hair Studio, as the doc asks), then a quick PASS montage: bakery, dog groomer, landscaper.
// VO = public/vo5.wav: the raw take with a 5.3s silent countdown spliced in after "Start the clock."
// and a 3.6s gap after "...looks like." Times below are seconds in that edited track.
export const REEL4_FRAMES = 1056;
const OFFSET = 0.2;
const at = (s: number) => Math.round((s + OFFSET) * 30);
const GREEN = '#22c55e';
const OLD_INK = '#2b4c7e';

const CAPS: [number, number, string][] = [
  [3.14, 4.7, 'Open your homepage on your phone.'],
  [4.9, 5.8, 'Start the clock.'],
  [11.92, 13.1, 'Now answer three things.'],
  [13.6, 14.7, 'What does this business do?'],
  [14.94, 15.7, 'Who is it for?'],
  [15.98, 17.1, 'And what should I do next?'],
  [17.88, 21.5, "If you can't answer all three straight away, your customer can't either..."],
  [21.76, 23.8, "...and most won't stick around to work it out."],
  [24.42, 25.95, 'This is what passing looks like.'],
  [29.8, 30.9, 'Try it on your website.'],
  [31.24, 32.6, 'Comment PASS or FAIL.'],
];

/* ---------- photo background (blurred, darkened, slow push) ---------- */
const PhotoBg: React.FC<{name: string; dark?: number}> = ({name, dark = 0.62}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 300], [1.06, 1.14], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Img src={staticFile(`photos/${name}.jpg`)} style={{position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', filter: 'blur(16px) saturate(1.2) brightness(1.05)', transform: `scale(${z})`}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(6,8,14,${dark + 0.1}) 0%, rgba(6,8,14,${dark - 0.1}) 45%, rgba(6,8,14,${dark + 0.18}) 100%)`}} />
    </AbsoluteFill>
  );
};
const Photo: React.FC<{name: string; style?: React.CSSProperties; pos?: string}> = ({name, style, pos = 'center'}) => (
  <Img src={staticFile(`photos/${name}.jpg`)} style={{objectFit: 'cover', objectPosition: pos, display: 'block', ...style}} />
);

const Big: React.FC<{children: React.ReactNode; start?: number; size?: number; color?: string; style?: React.CSSProperties}> = ({children, start = 0, size = 150, color = 'white', style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - start, fps, config: {damping: 15, stiffness: 190}});
  if (f < start) return null;
  return (
    <div style={{textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: '-0.045em', lineHeight: 0.95, color, opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 50}px) scale(${1.15 - s * 0.15})`, filter: `blur(${(1 - Math.min(1, s)) * 10}px)`, textShadow: '0 8px 40px rgba(0,0,0,0.5)', ...style}}>
      {children}
    </div>
  );
};

const Stamp: React.FC<{text: string; start: number; color: string; rotate?: number}> = ({text, start, color, rotate = -8}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - start, fps, config: {damping: 12, stiffness: 180}});
  if (f < start) return null;
  return (
    <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 200, letterSpacing: '-0.04em', color: 'white', background: color, padding: '0 50px 14px', borderRadius: 30, boxShadow: `0 30px 90px ${color}99`, transform: `rotate(${rotate + (1 - s) * 10}deg) scale(${2 - s})`, opacity: Math.min(1, s * 1.5)}}>
      {text}
    </div>
  );
};

/* green or red ring that draws itself around an element */
const Ring: React.FC<{start: number; ok: boolean; style: React.CSSProperties}> = ({start, ok, style}) => {
  const f = useCurrentFrame();
  const p = tween(f, start, 10, 0, 1, INOUT);
  if (f < start) return null;
  const c = ok ? GREEN : RED;
  return <div style={{position: 'absolute', borderRadius: 18, border: `6px solid ${c}`, boxShadow: `0 0 24px ${c}`, opacity: p, transform: `scale(${1.25 - p * 0.25})`, ...style}} />;
};

/* ---------- the salon's two homepages ---------- */
const PW = 560;
const PH = 1000;

const OldSalon: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: '#f6f0e6', fontFamily: 'Times New Roman, serif'}}>
    <StatusBar />
    <div style={{background: OLD_INK, padding: '12px 18px', color: 'white', fontSize: 30, fontWeight: 700}}>Juniper Hair Studio</div>
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 6, padding: '10px 14px', background: '#e7dfd0'}}>
      {['Home', 'Gallery', 'Prices', 'About', 'Contact'].map((m) => (
        <span key={m} style={{padding: '6px 12px', border: '2px outset #cfc6b0', fontSize: 20, color: '#333', background: '#f3ece0'}}>{m}</span>
      ))}
    </div>
    <div style={{padding: '20px 18px'}}>
      <div style={{fontSize: 46, fontWeight: 700, color: OLD_INK, lineHeight: 1.05}}>Welcome to our website!</div>
      <div style={{display: 'flex', gap: 14, marginTop: 18}}>
        <Photo name="salon-stylist" style={{width: 190, height: 150, filter: 'saturate(0.5) contrast(0.85) blur(0.8px)', border: '4px ridge #999'}} />
        <div style={{fontSize: 21, color: '#555', lineHeight: 1.3}}>We are a friendly salon offering a wide range of services for all your needs. Please browse our site.</div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 10, marginTop: 22}}>
        {[90, 80, 86, 60, 75].map((w, k) => (
          <div key={k} style={{height: 12, width: `${w}%`, background: '#ddd3c2'}} />
        ))}
      </div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, background: OLD_INK, color: '#c7d2e4', fontSize: 16, padding: '10px 18px'}}>Tel: 0117 000 0000 · © 2012</div>
    <div style={{position: 'absolute', right: 14, bottom: 46, fontFamily: MONO, fontSize: 14, color: '#9b9586'}}>DEMO</div>
  </div>
);

const NewSalon: React.FC<{f: number; t0: number}> = ({f, t0}) => (
  <div style={{position: 'absolute', inset: 0, background: '#0c0c0f', fontFamily: SANS}}>
    <Photo name="salon-blowdry" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} pos="60% center" />
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,8,12,0.55) 0%, rgba(8,8,12,0.15) 35%, rgba(8,8,12,0.88) 70%)'}} />
    <div style={{position: 'relative'}}>
      <StatusBar dark />
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 28px'}}>
        <span style={{fontFamily: SERIF, fontSize: 34, color: 'white'}}>Juniper</span>
        <span style={{padding: '8px 16px', borderRadius: 999, background: 'rgba(255,255,255,0.18)', color: 'white', fontWeight: 700, fontSize: 18}}>☎ Call</span>
      </div>
    </div>
    <div style={{position: 'absolute', left: 30, right: 30, bottom: 70}}>
      <div style={{fontFamily: SERIF, fontSize: 66, lineHeight: 0.98, color: 'white'}}>
        Hair colour & cuts, <i style={{color: '#f9a8d4'}}>done properly.</i>
      </div>
      <div style={{fontSize: 25, color: '#e5e7eb', marginTop: 16, lineHeight: 1.3}}>For busy people who want hair that looks good all week.</div>
      <div style={{marginTop: 24, height: 84, borderRadius: 999, background: '#f9a8d4', color: '#1a0b14', fontWeight: 800, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${f > t0 + 40 ? 1 + 0.03 * Math.max(0, Math.sin((f - t0) / 7)) : 1})`}}>
        Book online →
      </div>
    </div>
    <div style={{position: 'absolute', right: 16, bottom: 16, fontFamily: MONO, fontSize: 14, color: 'rgba(255,255,255,0.7)'}}>DEMO</div>
  </div>
);

/* ---------- scenes ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const n = spring({frame: f, fps, config: {damping: 11, stiffness: 170}});
  return (
    <AbsoluteFill>
      <PhotoBg name="salon-blowdry" dark={0.66} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 520, lineHeight: 0.8, color: 'white', letterSpacing: '-0.06em', transform: `scale(${0.5 + n * 0.5})`, opacity: Math.min(1, n * 1.5), textShadow: '0 20px 80px rgba(0,0,0,0.6)'}}>5</div>
        <Big start={4} size={130}>SECONDS.</Big>
        <div style={{height: 26}} />
        <Big start={14} size={92} color={BLUE_LT}>
          JUDGE YOUR WEBSITE.
        </Big>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const TestScene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = (s: number) => at(s) - at(2.9);
  const enter = spring({frame: f - L(3.1), fps, config: {damping: 20, stiffness: 80}});
  // countdown: 5 at 6.3s, 4 at 7.3 ... 1 at 10.3, clears at 11.4
  const cd0 = L(6.3);
  const sec = Math.floor((f - cd0) / 30);
  const showCd = f >= cd0 && f < L(11.4);
  const num = 5 - sec;
  const within = ((f - cd0) % 30) / 30;
  const clockIn = tween(f, L(4.9), 12, 0, 1);
  const qs = [
    {t: 'WHAT?', at: L(13.6), sub: 'does this business do'},
    {t: 'WHO?', at: L(14.94), sub: 'is it for'},
    {t: 'WHAT NEXT?', at: L(15.98), sub: 'should I do'},
  ];
  const fail = L(20.7);
  return (
    <AbsoluteFill>
      <PhotoBg name="salon-stylist" />
      <AbsoluteFill style={{alignItems: 'center'}}>
        <div style={{position: 'absolute', top: 300, transform: `translateY(${(1 - enter) * 700}px) rotate(${(1 - enter) * 8}deg)`, opacity: Math.min(1, enter * 1.3), filter: f >= fail ? `saturate(${1 - tween(f, fail, 12, 0, 0.6)})` : undefined}}>
          <Phone w={PW} h={PH} radius={76} bezel={16}>
            <OldSalon />
          </Phone>
          {/* red rings on the three failures */}
          <Ring start={L(18.3)} ok={false} style={{left: 34, top: 150, width: 492, height: 120}} />
          <Ring start={L(18.7)} ok={false} style={{left: 34, top: 300, width: 492, height: 170}} />
          <Ring start={L(19.1)} ok={false} style={{left: 34, top: 88, width: 492, height: 64}} />
        </div>
        {/* timer chip before the count */}
        {f >= L(4.9) && !showCd && f < L(11.4) && (
          <div style={{position: 'absolute', top: 175, padding: '14px 30px', borderRadius: 999, background: 'rgba(0,0,0,0.6)', border: '2px solid rgba(255,255,255,0.3)', fontFamily: MONO, fontSize: 34, color: 'white', letterSpacing: '0.1em', opacity: clockIn}}>
            READY? 5 SECONDS
          </div>
        )}
        {/* live countdown over the homepage */}
        {showCd && num >= 1 && (
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 200}}>
            <div style={{position: 'relative', width: 460, height: 460, borderRadius: 230, background: 'rgba(5,7,12,0.72)', backdropFilter: 'blur(6px)', boxShadow: '0 30px 100px rgba(0,0,0,0.6)'}}>
              <svg width="460" height="460" style={{position: 'absolute', inset: 0}}>
                <circle cx="230" cy="230" r="205" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="18" />
                <circle cx="230" cy="230" r="205" fill="none" stroke={num === 1 ? RED : BLUE_LT} strokeWidth="18" strokeLinecap="round" strokeDasharray={2 * Math.PI * 205} strokeDashoffset={2 * Math.PI * 205 * (1 - (num - within) / 5)} transform="rotate(-90 230 230)" />
              </svg>
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 280, color: num === 1 ? RED : 'white', transform: `scale(${1.25 - 0.25 * Math.min(1, within * 4)})`}}>{num}</div>
            </div>
          </AbsoluteFill>
        )}
        {/* the three questions */}
        <div style={{position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 22}}>
          {qs.map((q, k) => {
            const p = spring({frame: f - q.at, fps, config: {damping: 13, stiffness: 200}});
            const x = tween(f, L(18.3) + k * 12, 10, 0, 1);
            if (f < q.at) return null;
            return (
              <div key={q.t} style={{position: 'relative', padding: '16px 26px', borderRadius: 22, background: x > 0 ? RED : 'white', color: x > 0 ? 'white' : '#0c0c0f', fontFamily: SANS, fontWeight: 800, fontSize: 52, letterSpacing: '-0.03em', transform: `scale(${(1.4 - p * 0.4) * (1 + x * 0.04)}) rotate(${[-3, 2, -2][k]}deg)`, opacity: Math.min(1, p * 1.5), boxShadow: '0 16px 40px rgba(0,0,0,0.45)'}}>
                {q.t}
                {x > 0 && <span style={{position: 'absolute', right: -14, top: -16, width: 44, height: 44, borderRadius: 22, background: 'white', color: RED, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${x})`}}>✕</span>}
              </div>
            );
          })}
        </div>
        {/* FAIL */}
        {f >= fail && (
          <AbsoluteFill style={{alignItems: 'center', paddingTop: 700}}>
            <Stamp text="FAIL" start={fail} color={RED} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const PassScene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = (s: number) => at(s) - at(24.25);
  const enter = spring({frame: f - 2, fps, config: {damping: 20, stiffness: 95}});
  const flash = interpolate(f, [0, 3, 14], [0, 0.6, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <PhotoBg name="salon-blowdry" dark={0.55} />
      <AbsoluteFill style={{alignItems: 'center'}}>
        <div style={{position: 'absolute', top: 300, transform: `translateY(${(1 - enter) * 500}px) scale(${0.92 + enter * 0.08})`, opacity: Math.min(1, enter * 1.3)}}>
          <Phone w={PW} h={PH} radius={76} bezel={16}>
            <NewSalon f={f} t0={0} />
          </Phone>
          <Ring start={L(24.9)} ok style={{left: 26, top: 578, width: 508, height: 160}} />
          <Ring start={L(25.3)} ok style={{left: 26, top: 742, width: 508, height: 72}} />
          <Ring start={L(25.7)} ok style={{left: 26, top: 822, width: 508, height: 98}} />
        </div>
        <div style={{position: 'absolute', top: 130, display: 'flex', gap: 18}}>
          {['WHAT', 'WHO', 'NEXT'].map((t, k) => {
            const p = spring({frame: f - L([24.9, 25.3, 25.7][k]), fps, config: {damping: 13, stiffness: 200}});
            if (f < L([24.9, 25.3, 25.7][k])) return null;
            return (
              <div key={t} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '14px 24px', borderRadius: 22, background: GREEN, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 44, transform: `scale(${1.3 - p * 0.3})`, opacity: Math.min(1, p * 1.5), boxShadow: `0 16px 40px ${GREEN}66`}}>
                ✓ {t}
              </div>
            );
          })}
        </div>
        {f >= L(26.0) && (
          <AbsoluteFill style={{alignItems: 'center', paddingTop: 470}}>
            <Stamp text="PASS" start={L(26.0)} color={GREEN} rotate={6} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'white', opacity: flash}} />
    </AbsoluteFill>
  );
};

/* quick PASS montage: three more businesses, a different trade each */
const MONTAGE = [
  {photo: 'bakery-loaf', bg: 'bakery-rack', name: 'Oak & Crumb Bakery', head: 'Sourdough, baked daily.', who: 'For locals who like real bread.', btn: 'Order for tomorrow', tint: '#fbbf24', ink: '#1c1206'},
  {photo: 'dog-white', bg: 'dog-small', name: 'Fernhill Dog Spa', head: 'Grooming, minus the stress.', who: 'For nervous and older dogs.', btn: 'Book a groom', tint: '#86efac', ink: '#052e16'},
  {photo: 'garden-beds', bg: 'garden-lawn', name: 'Larch & Stone Gardens', head: 'Gardens you’ll actually use.', who: 'For homeowners who want it done.', btn: 'Get a free visit', tint: '#a7f3d0', ink: '#022c22'},
];
const Montage: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const len = 24; // 0.8s each
  const k = Math.min(2, Math.floor(f / len));
  const m = MONTAGE[k];
  const local = f - k * len;
  const s = spring({frame: local, fps, config: {damping: 16, stiffness: 160}});
  return (
    <AbsoluteFill>
      <PhotoBg name={m.bg} dark={0.5} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 230}}>
        <Mono style={{color: 'white', fontSize: 30, opacity: 0.85}}>Same test. Different business.</Mono>
        <div style={{marginTop: 50, transform: `translateX(${(1 - s) * 400}px) rotate(${(1 - s) * 6}deg)`, opacity: Math.min(1, s * 1.4)}}>
          <Phone w={500} h={880} radius={70} bezel={15}>
            <div style={{position: 'absolute', inset: 0, fontFamily: SANS, background: '#0c0c0f'}}>
              <Photo name={m.photo} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
              <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0.05) 35%, rgba(0,0,0,0.85) 72%)'}} />
              <div style={{position: 'absolute', top: 70, left: 26, fontWeight: 800, fontSize: 22, color: 'white'}}>{m.name}</div>
              <div style={{position: 'absolute', left: 26, right: 26, bottom: 54}}>
                <div style={{fontFamily: SERIF, fontSize: 54, lineHeight: 1, color: 'white'}}>{m.head}</div>
                <div style={{fontSize: 22, color: '#e5e7eb', marginTop: 12}}>{m.who}</div>
                <div style={{marginTop: 20, height: 72, borderRadius: 999, background: m.tint, color: m.ink, fontWeight: 800, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{m.btn} →</div>
              </div>
              <div style={{position: 'absolute', right: 16, bottom: 14, fontFamily: MONO, fontSize: 13, color: 'rgba(255,255,255,0.7)'}}>DEMO</div>
            </div>
          </Phone>
        </div>
        <div style={{position: 'absolute', top: 1180, display: 'flex', gap: 14}}>
          {['WHAT', 'WHO', 'NEXT'].map((t, i) => {
            const p = tween(local, 6 + i * 3, 6, 0, 1);
            return (
              <div key={t} style={{padding: '10px 20px', borderRadius: 18, background: GREEN, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 36, opacity: p, transform: `scale(${1.3 - p * 0.3})`}}>
                ✓ {t}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CommentScene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = (s: number) => at(s) - at(29.6);
  const pass = spring({frame: f - L(31.46), fps, config: {damping: 12, stiffness: 200}});
  const failB = spring({frame: f - L(31.84), fps, config: {damping: 12, stiffness: 200}});
  return (
    <AbsoluteFill>
      <PhotoBg name="salon-stylist" dark={0.68} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 360}}>
        <Big size={120}>
          TRY IT ON
          <br />
          <span style={{color: BLUE_LT}}>YOUR WEBSITE.</span>
        </Big>
        <div style={{marginTop: 80}}>
          <Big start={L(31.24)} size={64} color="#e5e7eb">
            COMMENT
          </Big>
        </div>
        <div style={{display: 'flex', gap: 30, marginTop: 30}}>
          {[
            {t: 'PASS', c: GREEN, s: pass},
            {t: 'FAIL', c: RED, s: failB},
          ].map(({t, c, s}) => (
            <div key={t} style={{width: 380, padding: '30px 0', borderRadius: 34, background: c, color: 'white', textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 110, letterSpacing: '-0.04em', boxShadow: `0 24px 70px ${c}88`, transform: `scale(${s})`, opacity: Math.min(1, s * 1.4)}}>
              {t}
            </div>
          ))}
        </div>
      </AbsoluteFill>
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
    <AbsoluteFill>
      <PhotoBg name="salon-blowdry" dark={0.74} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 220}}>
        <AbsoluteFill style={{background: `radial-gradient(600px 600px at 50% 40%, rgba(37,99,235,${0.35 * s}), transparent 70%)`}} />
        <div style={{transform: `scale(${0.7 + s * 0.3})`, opacity: s}}>
          <ZSpin index={spin} size={500} />
        </div>
        <div style={{overflow: 'hidden', marginTop: -40}}>
          <div style={{fontFamily: SERIF, fontSize: 160, color: PAPER, lineHeight: 1, transform: `translateY(${(1 - name) * 105}%)`}}>Zyntriax</div>
        </div>
        <div style={{marginTop: 28, fontFamily: SANS, fontWeight: 800, fontSize: 50, color: 'white', opacity: tween(f, 14, 16, 0, 1)}}>
          Failed? DM <span style={{color: BLUE_LT}}>"WEBSITE"</span>
        </div>
        <div style={{marginTop: 22, opacity: tween(f, 22, 16, 0, 1)}}>
          <Mono style={{color: MUTED, fontSize: 30}}>@zyntriax</Mono>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- master ---------- */
export const Reel4: React.FC = () => {
  const f = useCurrentFrame();
  const hideCaps = f < at(3.0) || (f >= at(5.95) && f < at(11.8)) || (f >= at(26.0) && f < at(29.6)) || f >= at(32.7);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fade from={0} to={at(3.0)} inDur={1} outDur={8}>
        <Hook />
      </Fade>
      <Fade from={at(2.9)} to={at(24.4)}>
        <TestScene />
      </Fade>
      <Fade from={at(24.25)} to={at(27.25)} inDur={4}>
        <PassScene />
      </Fade>
      <Fade from={at(27.1)} to={at(29.75)} inDur={6}>
        <Montage />
      </Fade>
      <Fade from={at(29.6)} to={at(32.85)}>
        <CommentScene />
      </Fade>
      <Sequence from={at(32.7)}>
        <FadeInner dur={REEL4_FRAMES} inDur={10} outDur={1}>
          <EndCard />
        </FadeInner>
      </Sequence>
      {!hideCaps && <Captions caps={CAPS} offset={OFFSET} top={1460} />}
      <Audio src={staticFile('music5.wav')} volume={0.2} />
      <Sequence from={Math.round(OFFSET * 30)}>
        <Audio src={staticFile('vo5.wav')} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const Reel4Cover: React.FC = () => (
  <AbsoluteFill>
    <PhotoBg name="salon-blowdry" dark={0.6} />
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', top: 330}}>
        <ZSpin index={30} size={240} />
      </div>
      <div style={{textAlign: 'center', fontFamily: SANS, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.9, marginTop: 120, textShadow: '0 10px 50px rgba(0,0,0,0.5)'}}>
        <div style={{fontSize: 130, color: 'white'}}>THE</div>
        <div style={{fontSize: 360, color: BLUE_LT, lineHeight: 0.85}}>5-SEC</div>
        <div style={{fontSize: 118, color: 'white'}}>WEBSITE TEST</div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

export {PhotoBg, Photo, Big, Stamp, Ring};
