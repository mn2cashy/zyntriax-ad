import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {loadFont as loadSerif} from '@remotion/google-fonts/InstrumentSerif';
import {loadFont as loadSans} from '@remotion/google-fonts/HankenGrotesk';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

const {fontFamily: SERIF} = loadSerif('normal', {weights: ['400'], subsets: ['latin']});
loadSerif('italic', {weights: ['400'], subsets: ['latin']});
const {fontFamily: SANS} = loadSans('normal', {weights: ['400', '600', '700', '800'], subsets: ['latin']});
const {fontFamily: MONO} = loadMono('normal', {weights: ['400', '800'], subsets: ['latin']});

export const AD_FRAMES = 990;
const VO_START = 15; // voiceover starts 0.5s in; all cue frames below already include this

// Brand
const BLUE = '#2563eb';
const BLUE_LT = '#60a5fa';
const INK = '#07080c';
const PAPER = '#f3f5f9';
const MUTED = '#a1aec2';

// Easing
const OUT = Easing.bezier(0.16, 1, 0.3, 1); // expo-out: fast start, long silky settle
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);

const tween = (f: number, start: number, dur: number, from: number, to: number, e = OUT) =>
  interpolate(f, [start, start + dur], [from, to], {
    easing: e,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/* ------------------------------------------------------------------ */
/* Background: drifting blue light, faint grid, grain, vignette        */
/* ------------------------------------------------------------------ */
const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const x1 = 30 + Math.sin(t * 0.35) * 12;
  const y1 = 30 + Math.cos(t * 0.27) * 10;
  const x2 = 72 + Math.cos(t * 0.31) * 12;
  const y2 = 72 + Math.sin(t * 0.22) * 10;
  return (
    <AbsoluteFill style={{background: INK}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 700px at ${x1}% ${y1}%, rgba(37,99,235,0.28), transparent 70%),
                       radial-gradient(800px 650px at ${x2}% ${y2}%, rgba(96,165,250,0.16), transparent 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
          backgroundPosition: `${(f * 0.25) % 80}px ${(f * 0.15) % 80}px`,
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
        }}
      />
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay'}}>
        <svg width="100%" height="100%">
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 6} />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene wrapper: soft blur/scale cross-dissolve in and out            */
/* ------------------------------------------------------------------ */
const Scene: React.FC<{from: number; to: number; children: React.ReactNode; push?: number}> = ({
  from,
  to,
  children,
  push = 0.035,
}) => {
  const dur = to - from;
  return (
    <Sequence from={from} durationInFrames={dur}>
      <SceneInner dur={dur} push={push}>
        {children}
      </SceneInner>
    </Sequence>
  );
};

const SceneInner: React.FC<{dur: number; push: number; children: React.ReactNode}> = ({dur, push, children}) => {
  const f = useCurrentFrame();
  const inP = tween(f, 0, 18, 0, 1);
  const outP = tween(f, dur - 16, 16, 0, 1, INOUT);
  const opacity = inP * (1 - outP);
  const blur = (1 - inP) * 14 + outP * 12;
  const scale = interpolate(f, [0, dur], [1, 1 + push]) * (1.03 - 0.03 * inP) * (1 - 0.025 * outP);
  return (
    <AbsoluteFill style={{opacity, filter: `blur(${blur}px)`, transform: `scale(${scale})`}}>{children}</AbsoluteFill>
  );
};

/* Word-by-word reveal */
const Words: React.FC<{
  text: string;
  start: number;
  stagger?: number;
  style?: React.CSSProperties;
  accent?: string[];
}> = ({text, start, stagger = 4, style, accent = []}) => {
  const f = useCurrentFrame();
  return (
    <span style={style}>
      {text.split(' ').map((w, i) => {
        const s = start + i * stagger;
        const p = tween(f, s, 22, 0, 1);
        const isAccent = accent.includes(w);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              marginRight: '0.24em',
              opacity: p,
              transform: `translateY(${(1 - p) * 0.55}em)`,
              filter: `blur(${(1 - p) * 10}px)`,
              fontStyle: isAccent ? 'italic' : undefined,
              color: isAccent ? BLUE_LT : undefined,
            }}
          >
            {w}
          </span>
        );
      })}
    </span>
  );
};

const Mono: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: '0.18em', textTransform: 'uppercase', color: MUTED, ...style}}>
    {children}
  </div>
);

/* 3D Z as a 72-frame turntable (the logo's Z, traced from logo.png).
   'blender' (default): Cycles renders from blender/z_logo.py, colour, gradient and
   lighting already baked in, shown as-is.
   'fusion': flat-blue Fusion 360 renders, graded here with a gradient masked to the
   Z's own alpha. */
const Z_SOURCE: 'blender' | 'fusion' = 'blender';
const ZSpin: React.FC<{index: number; size: number; style?: React.CSSProperties}> = ({index, size, style}) => {
  const i = Math.max(0, Math.min(71, Math.round(index)));
  const name = `z${String(i).padStart(3, '0')}.png`;
  // small sizes (headers, avatars) get a slight lift so the Z doesn't sink into the dark bg;
  // large sizes are shown raw, which matches the logo's colours
  if (Z_SOURCE === 'blender') {
    return (
      <div style={{position: 'relative', width: size, height: size, filter: 'drop-shadow(0 30px 60px rgba(37,99,235,0.45))', ...style}}>
        <Img src={staticFile(`zspin_blender/${name}`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: size < 200 ? 'brightness(1.14) saturate(1.2)' : undefined}} />
      </div>
    );
  }
  const src = staticFile(`zspin/${name}`);
  const mask: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
  };
  return (
    <div style={{position: 'relative', width: size, height: size, filter: 'drop-shadow(0 30px 60px rgba(37,99,235,0.45))', ...style}}>
      <div style={{position: 'absolute', inset: 0, isolation: 'isolate'}}>
        <Img src={src} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'saturate(2.6) hue-rotate(-7deg) brightness(0.84) contrast(1.12)'}} />
        <div style={{...mask, mixBlendMode: 'multiply', background: 'linear-gradient(180deg, #f2f5ff 8%, #b9c8f5 48%, #3550b8 95%)'}} />
        <div style={{...mask, mixBlendMode: 'soft-light', background: 'radial-gradient(60% 45% at 30% 22%, rgba(255,255,255,0.35), transparent 70%)'}} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1. "Your website should be bringing you customers."                 */
/* ------------------------------------------------------------------ */
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const line = tween(f, 58, 30, 0, 1);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{opacity: tween(f, 4, 20, 0, 1), marginBottom: 40}}>
        <Mono>Websites · Online stores · Phone apps</Mono>
      </div>
      <div style={{fontFamily: SERIF, fontSize: 128, color: PAPER, lineHeight: 1.02, textAlign: 'center', maxWidth: 1500}}>
        <Words text="Your website should be bringing you customers." start={12} stagger={5} accent={['customers.']} />
      </div>
      <div
        style={{
          marginTop: 28,
          height: 4,
          width: 520,
          borderRadius: 4,
          background: `linear-gradient(90deg, ${BLUE}, ${BLUE_LT})`,
          transform: `scaleX(${line})`,
          transformOrigin: 'left',
          boxShadow: `0 0 30px ${BLUE}`,
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2. "Not sitting there... slow, dated, and forgotten."               */
/* ------------------------------------------------------------------ */
const S2: React.FC = () => {
  const f = useCurrentFrame(); // local; scene starts at 84
  const slow = 124 - 84;
  const dated = 147 - 84;
  const forgot = 166 - 84;
  const enter = tween(f, 0, 30, 0, 1);
  const decay = tween(f, dated, 40, 0, 1, INOUT);
  const fade = tween(f, forgot, 40, 0, 1, INOUT);
  const progress = interpolate(f, [0, 200], [0.08, 0.34], {extrapolateRight: 'clamp'});
  const words = [
    {t: 'Slow.', at: slow},
    {t: 'Dated.', at: dated},
    {t: 'Forgotten.', at: forgot},
  ];
  return (
    <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 110, perspective: 1600}}>
      <div
        style={{
          width: 900,
          height: 600,
          borderRadius: 18,
          background: '#e9e6df',
          overflow: 'hidden',
          boxShadow: '0 60px 120px rgba(0,0,0,0.55)',
          transform: `translateY(${(1 - enter) * 80 + fade * 30}px) rotateY(${14 - enter * 4 + fade * 6}deg) rotateX(${4 + fade * 4}deg) scale(${1 - fade * 0.08})`,
          filter: `grayscale(${decay}) sepia(${decay * 0.35}) blur(${fade * 3}px)`,
          opacity: enter * (1 - fade * 0.55),
        }}
      >
        <div style={{height: 54, background: '#d6d2c8', display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px'}}>
          {['#c9c4b8', '#c9c4b8', '#c9c4b8'].map((c, i) => (
            <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: c}} />
          ))}
          <div style={{marginLeft: 20, flex: 1, height: 30, borderRadius: 8, background: '#ece9e2', fontFamily: MONO, fontSize: 16, color: '#8a8578', display: 'flex', alignItems: 'center', paddingLeft: 14}}>
            http://www.yourbusiness-site.co.uk/index.html
          </div>
        </div>
        <div style={{height: 4, background: '#d6d2c8'}}>
          <div style={{height: 4, width: `${progress * 100}%`, background: '#9aa3b5'}} />
        </div>
        <div style={{padding: 46, display: 'flex', flexDirection: 'column', gap: 22}}>
          <div style={{fontFamily: 'Times New Roman', fontSize: 44, color: '#6d6759'}}>Welcome to our website!</div>
          <div style={{fontFamily: MONO, fontSize: 15, color: '#9b9586'}}>Last updated: March 2014 · Best viewed in Internet Explorer</div>
          <div style={{display: 'flex', gap: 22, marginTop: 10}}>
            <div style={{width: 300, height: 220, background: '#d8d4ca', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 27,
                  border: '6px solid #c4bfb2',
                  borderTopColor: '#8f8a7c',
                  transform: `rotate(${f * 9}deg)`,
                }}
              />
            </div>
            <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 14}}>
              {[1, 0.9, 0.95, 0.6, 0.8, 0.4].map((w, i) => (
                <div key={i} style={{height: 16, width: `${w * 100}%`, background: '#d8d4ca', borderRadius: 3}} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 6, width: 560}}>
        <div style={{opacity: tween(f, 6, 20, 0, 1)}}>
          <Mono style={{marginBottom: 18}}>Not sitting there</Mono>
        </div>
        {words.map(({t, at}) => {
          const p = tween(f, at - 4, 24, 0, 1);
          const struck = tween(f, at + 12, 18, 0, 1, INOUT);
          return (
            <div
              key={t}
              style={{
                position: 'relative',
                fontFamily: SERIF,
                fontSize: 120,
                lineHeight: 1.04,
                color: PAPER,
                opacity: p * (t === 'Forgotten.' ? 1 - fade * 0.25 : 1),
                transform: `translateX(${(1 - p) * 60}px)`,
                filter: `blur(${(1 - p) * 10}px)`,
                fontStyle: 'italic',
              }}
            >
              {t}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: '60%',
                  height: 5,
                  width: '100%',
                  background: BLUE_LT,
                  transform: `scaleX(${struck})`,
                  transformOrigin: 'left',
                  opacity: 0.85,
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3. "Meet Zyntriax."                                                 */
/* ------------------------------------------------------------------ */
const S3: React.FC = () => {
  const f = useCurrentFrame(); // starts 192
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 200, mass: 1.1}});
  const spin = interpolate(f, [0, 60], [0, 30], {easing: OUT, extrapolateRight: 'clamp'});
  const bloom = interpolate(f, [0, 10, 50], [0, 0.9, 0.35], {extrapolateRight: 'clamp'});
  const word = tween(f, 12, 30, 0, 1);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <AbsoluteFill style={{background: `radial-gradient(600px 600px at 38% 50%, rgba(96,165,250,${bloom * 0.55}), transparent 70%)`}} />
      <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
        <div style={{transform: `scale(${0.6 + s * 0.4}) translateY(${(1 - s) * 60}px)`, opacity: s}}>
          <ZSpin index={spin} size={620} />
        </div>
        <div style={{overflow: 'hidden', paddingBottom: 20}}>
          <Mono style={{opacity: tween(f, 6, 20, 0, 1), marginBottom: 6, color: BLUE_LT}}>Meet</Mono>
          <div
            style={{
              fontFamily: SERIF,
              fontSize: 210,
              color: PAPER,
              lineHeight: 0.95,
              transform: `translateY(${(1 - word) * 100}%)`,
              letterSpacing: '-0.01em',
            }}
          >
            Zyntriax
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4. "We build fast, modern websites, online stores and phone apps"  */
/* ------------------------------------------------------------------ */
const Card: React.FC<{at: number; label: string; children: React.ReactNode; w: number; h: number}> = ({at, label, children, w, h}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - at, fps, config: {damping: 18, stiffness: 90, mass: 0.9}});
  const o = tween(f, at, 14, 0, 1);
  const float = Math.sin((f - at) / 22) * 6;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: o}}>
      <div
        style={{
          width: w,
          height: h,
          transform: `translateY(${(1 - p) * 160 + float}px) rotateX(${(1 - p) * 35}deg) scale(${0.85 + p * 0.15})`,
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
      </div>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 34, color: PAPER, transform: `translateY(${(1 - p) * 40}px)`}}>{label}</div>
    </div>
  );
};

const Bar: React.FC<{w: string; h?: number; c?: string}> = ({w, h = 12, c = '#e2e8f0'}) => (
  <div style={{width: w, height: h, borderRadius: h / 2, background: c}} />
);

const S4: React.FC = () => {
  const f = useCurrentFrame(); // starts 243
  const webAt = 282 - 243;
  const storeAt = 310 - 243;
  const appAt = 336 - 243;
  const smallAt = 362 - 243;
  const cart = Math.min(3, Math.max(0, Math.floor((f - storeAt - 20) / 14)));
  const glass: React.CSSProperties = {
    width: '100%',
    height: '100%',
    borderRadius: 26,
    background: '#ffffff',
    boxShadow: '0 50px 100px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)',
    overflow: 'hidden',
  };
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', perspective: 1800}}>
      <div style={{position: 'absolute', top: 120, textAlign: 'center'}}>
        <div style={{fontFamily: SERIF, fontSize: 96, color: PAPER, lineHeight: 1}}>
          <Words text="We build fast, modern" start={4} stagger={5} accent={['fast,', 'modern']} />
        </div>
      </div>
      <div style={{display: 'flex', gap: 70, alignItems: 'flex-end', marginTop: 120}}>
        <Card at={webAt} label="Websites" w={560} h={380}>
          <div style={glass}>
            <div style={{height: 40, background: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px'}}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{width: 11, height: 11, borderRadius: 6, background: '#cbd5e1'}} />
              ))}
            </div>
            <div style={{padding: 30, display: 'flex', flexDirection: 'column', gap: 14}}>
              <div style={{fontFamily: SERIF, fontSize: 46, color: '#0c0c0f', lineHeight: 1}}>
                Fresh bakes, <i style={{color: BLUE}}>daily.</i>
              </div>
              <Bar w="80%" />
              <Bar w="60%" />
              <div style={{display: 'flex', gap: 12, marginTop: 10}}>
                <div style={{padding: '12px 22px', background: BLUE, color: 'white', borderRadius: 999, fontFamily: SANS, fontWeight: 700, fontSize: 18}}>
                  Book a table
                </div>
                <div style={{padding: '12px 22px', border: '2px solid #e2e8f0', borderRadius: 999, fontFamily: SANS, fontWeight: 600, fontSize: 18, color: '#334155'}}>Menu</div>
              </div>
              <div style={{display: 'flex', gap: 12, marginTop: 6}}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{flex: 1, height: 64, borderRadius: 12, background: `linear-gradient(135deg, #dbeafe, #bfdbfe)`}} />
                ))}
              </div>
            </div>
          </div>
        </Card>
        <Card at={storeAt} label="Online stores" w={420} h={460}>
          <div style={{...glass, padding: 26, boxSizing: 'border-box'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 24, color: '#0c0c0f'}}>Shop</div>
              <div style={{position: 'relative', width: 40, height: 40, borderRadius: 10, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={BLUE} strokeWidth="2.2">
                  <path d="M6 6h15l-1.5 9h-12z M6 6 5 3H2 M9 20a1 1 0 1 0 0-.01 M18 20a1 1 0 1 0 0-.01" />
                </svg>
                {cart > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -8,
                      right: -8,
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      background: BLUE,
                      color: 'white',
                      fontFamily: SANS,
                      fontWeight: 800,
                      fontSize: 14,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transform: `scale(${1 + 0.35 * Math.max(0, 1 - ((f - storeAt - 20) % 14) / 6)})`,
                    }}
                  >
                    {cart}
                  </div>
                )}
              </div>
            </div>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16}}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{display: 'flex', flexDirection: 'column', gap: 8}}>
                  <div style={{height: 120, borderRadius: 14, background: i % 2 ? 'linear-gradient(135deg,#e0e7ff,#c7d2fe)' : 'linear-gradient(135deg,#dbeafe,#93c5fd)'}} />
                  <Bar w="80%" h={10} />
                  <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 16, color: BLUE}}>£{[24, 18, 32, 12][i]}.00</div>
                </div>
              ))}
            </div>
          </div>
        </Card>
        <Card at={appAt} label="Phone apps" w={250} h={500}>
          <div style={{...glass, borderRadius: 44, border: '10px solid #111318', boxSizing: 'border-box', background: '#f8fafc', padding: '34px 18px', display: 'flex', flexDirection: 'column', gap: 14}}>
            <div style={{width: 70, height: 8, borderRadius: 4, background: '#111318', alignSelf: 'center', marginTop: -22, marginBottom: 6}} />
            <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 22, color: '#0c0c0f'}}>Book a slot</div>
            {['9:00', '10:30', '13:00', '15:30'].map((t, i) => {
              const sel = i === 1 && f > appAt + 34;
              return (
                <div
                  key={t}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 14,
                    background: sel ? BLUE : 'white',
                    color: sel ? 'white' : '#334155',
                    fontFamily: SANS,
                    fontWeight: 700,
                    fontSize: 18,
                    boxShadow: '0 2px 8px rgba(15,23,42,0.06)',
                  }}
                >
                  {t}
                </div>
              );
            })}
            <div style={{marginTop: 'auto', padding: '14px', borderRadius: 999, background: '#0c0c0f', color: 'white', textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 16}}>
              Confirm
            </div>
          </div>
        </Card>
      </div>
      <div style={{position: 'absolute', bottom: 70, opacity: tween(f, smallAt, 24, 0, 1), transform: `translateY(${tween(f, smallAt, 24, 20, 0)}px)`}}>
        <Mono style={{color: BLUE_LT}}>— for small businesses —</Mono>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Written quote in 24h · fixed price · real delivery date          */
/* ------------------------------------------------------------------ */
const Check: React.FC<{p: number}> = ({p}) => (
  <svg width="64" height="64" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="29" fill="none" stroke="rgba(96,165,250,0.25)" strokeWidth="3" />
    <circle cx="32" cy="32" r="29" fill="none" stroke={BLUE_LT} strokeWidth="3" strokeDasharray={182} strokeDashoffset={182 * (1 - p)} transform="rotate(-90 32 32)" strokeLinecap="round" />
    <path d="M20 33 l8 8 l16 -18" fill="none" stroke={PAPER} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - tween(p, 0.5, 0.5, 0, 1))} />
  </svg>
);

const S5: React.FC = () => {
  const f = useCurrentFrame(); // starts 405
  const rows = [
    {at: 422 - 405, title: 'Written quote', sub: 'In your inbox within 24 hours'},
    {at: 502 - 405, title: 'Fixed price', sub: 'No surprises on the invoice'},
    {at: 543 - 405, title: 'Real delivery date', sub: 'Named, and in writing'},
  ];
  const doc = tween(f, 4, 34, 0, 1);
  const stamp = spring({frame: f - (506 - 405), fps: 30, config: {damping: 12, stiffness: 160}});
  const hours = Math.round(tween(f, 20, 70, 0, 24, INOUT));
  const date = tween(f, 548 - 405, 22, 0, 1);
  return (
    <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 120, perspective: 1600}}>
      <div
        style={{
          position: 'relative',
          width: 560,
          height: 700,
          borderRadius: 20,
          background: '#fbfcfe',
          boxShadow: '0 60px 120px rgba(0,0,0,0.55)',
          padding: 46,
          boxSizing: 'border-box',
          transform: `translateY(${(1 - doc) * 120}px) rotateY(${(1 - doc) * -25 + 8}deg) rotateZ(-2deg)`,
          opacity: doc,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
          <div style={{fontFamily: SERIF, fontSize: 56, color: '#0c0c0f'}}>Quote</div>
          <div style={{fontFamily: MONO, fontSize: 16, color: '#64748b'}}>#0241</div>
        </div>
        <div style={{fontFamily: MONO, fontSize: 15, color: BLUE, letterSpacing: '0.1em'}}>SENT IN {hours}H</div>
        <div style={{height: 1, background: '#e2e8f0', margin: '6px 0'}} />
        {[
          ['Website design & build', '✓'],
          ['Online booking', '✓'],
          ['Hosting & domain setup', '✓'],
          ['Revisions before launch', '✓'],
        ].map(([t], i) => {
          const p = tween(f, 26 + i * 8, 24, 0, 1);
          return (
            <div key={t} style={{display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontSize: 22, color: '#334155', opacity: p, transform: `translateX(${(1 - p) * 30}px)`}}>
              <span>{t}</span>
              <span style={{color: BLUE, fontWeight: 800}}>✓</span>
            </div>
          );
        })}
        <div style={{height: 1, background: '#e2e8f0', margin: '6px 0'}} />
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 24, color: '#0c0c0f'}}>Total</span>
          <span style={{fontFamily: SERIF, fontSize: 52, color: '#0c0c0f'}}>Fixed</span>
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, opacity: date}}>
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 22, color: '#0c0c0f'}}>Go-live</span>
          <span style={{fontFamily: MONO, fontSize: 20, color: 'white', background: BLUE, padding: '8px 14px', borderRadius: 10, transform: `scale(${0.8 + date * 0.2})`}}>
            FRI 14 NOV
          </span>
        </div>
        <div
          style={{
            position: 'absolute',
            right: -56,
            top: 34,
            padding: '14px 26px',
            border: `5px solid ${BLUE}`,
            borderRadius: 14,
            color: BLUE,
            fontFamily: MONO,
            fontWeight: 800,
            fontSize: 30,
            letterSpacing: '0.12em',
            background: 'rgba(239,246,255,0.92)',
            transform: `rotate(${-14 + (1 - stamp) * 20}deg) scale(${2.2 - stamp * 1.2})`,
            opacity: Math.min(1, stamp * 1.5),
          }}
        >
          FIXED PRICE
        </div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 54}}>
        {rows.map((r) => {
          const p = tween(f, r.at - 6, 26, 0, 1);
          const c = tween(f, r.at, 30, 0, 1, INOUT);
          return (
            <div key={r.title} style={{display: 'flex', alignItems: 'center', gap: 30, opacity: p, transform: `translateX(${(1 - p) * 70}px)`, filter: `blur(${(1 - p) * 8}px)`}}>
              <Check p={c} />
              <div>
                <div style={{fontFamily: SERIF, fontSize: 84, color: PAPER, lineHeight: 1}}>{r.title}</div>
                <div style={{fontFamily: SANS, fontSize: 28, color: MUTED, marginTop: 8}}>{r.sub}</div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Domain in your name · deal directly with the builder             */
/* ------------------------------------------------------------------ */
const S6: React.FC = () => {
  const f = useCurrentFrame(); // starts 590
  const domain = 'yourbusiness.co.uk';
  const typed = Math.floor(tween(f, 18, 36, 0, domain.length, Easing.linear));
  const caret = Math.floor(f / 15) % 2 === 0;
  const bar = tween(f, 6, 30, 0, 1);
  const owner = tween(f, 58, 24, 0, 1);
  const chatAt = 668 - 590;
  const chat = tween(f, chatAt - 6, 30, 0, 1);
  const b1 = tween(f, chatAt + 6, 22, 0, 1);
  const dots = f > chatAt + 26 && f < chatAt + 48;
  const b2 = tween(f, chatAt + 48, 22, 0, 1);
  const b3 = tween(f, chatAt + 76, 22, 0, 1);
  const bubble = (p: number, me: boolean): React.CSSProperties => ({
    alignSelf: me ? 'flex-end' : 'flex-start',
    maxWidth: '78%',
    padding: '18px 24px',
    borderRadius: 26,
    borderBottomLeftRadius: me ? 26 : 8,
    borderBottomRightRadius: me ? 8 : 26,
    background: me ? '#1e293b' : BLUE,
    color: 'white',
    fontFamily: SANS,
    fontSize: 26,
    lineHeight: 1.3,
    opacity: p,
    transform: `translateY(${(1 - p) * 30}px) scale(${0.92 + p * 0.08})`,
    transformOrigin: me ? 'right bottom' : 'left bottom',
  });
  return (
    <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 90}}>
      <div style={{width: 760, display: 'flex', flexDirection: 'column', gap: 34}}>
        <div style={{fontFamily: SERIF, fontSize: 104, color: PAPER, lineHeight: 1}}>
          <Words text="Your domain, your name." start={2} stagger={5} accent={['name.']} />
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            height: 84,
            borderRadius: 999,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.14)',
            padding: '0 30px',
            opacity: bar,
            transform: `translateY(${(1 - bar) * 30}px)`,
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={BLUE_LT} strokeWidth="2.2">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          <span style={{fontFamily: MONO, fontSize: 32, color: PAPER}}>
            {domain.slice(0, typed)}
            <span style={{opacity: caret ? 1 : 0, color: BLUE_LT}}>|</span>
          </span>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: owner, transform: `translateX(${(1 - owner) * 30}px)`}}>
          <div style={{padding: '10px 18px', borderRadius: 10, background: 'rgba(37,99,235,0.18)', border: `1px solid ${BLUE}`, fontFamily: MONO, fontSize: 20, color: BLUE_LT, letterSpacing: '0.1em'}}>
            REGISTRANT: YOU
          </div>
          <span style={{fontFamily: SANS, fontSize: 24, color: MUTED}}>Hosting, updates and backups handled.</span>
        </div>
      </div>
      <div
        style={{
          width: 640,
          height: 640,
          borderRadius: 34,
          background: 'rgba(15,18,28,0.85)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 60px 120px rgba(0,0,0,0.5)',
          padding: 34,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          opacity: chat,
          transform: `translateY(${(1 - chat) * 80}px) scale(${0.94 + chat * 0.06})`,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 18, borderBottom: '1px solid rgba(255,255,255,0.08)'}}>
          <div style={{width: 56, height: 56, borderRadius: 28, background: `linear-gradient(135deg, ${BLUE}, ${BLUE_LT})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SERIF, fontSize: 30, color: 'white'}}>Z</div>
          <div>
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, color: PAPER}}>Your builder</div>
            <div style={{fontFamily: SANS, fontSize: 19, color: '#4ade80'}}>● Online · replies same day</div>
          </div>
        </div>
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 16}}>
          <div style={bubble(b1, false)}>Your homepage draft is live. Have a look!</div>
          {dots && (
            <div style={{...bubble(1, true), display: 'flex', gap: 8, padding: '22px 26px'}}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{width: 10, height: 10, borderRadius: 5, background: MUTED, opacity: 0.4 + 0.6 * Math.abs(Math.sin((f + i * 6) / 6))}} />
              ))}
            </div>
          )}
          <div style={bubble(b2, true)}>Love it. Can the button be blue?</div>
          <div style={bubble(b3, false)}>Done. Refresh it now.</div>
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 70, opacity: tween(f, chatAt + 10, 24, 0, 1)}}>
        <Mono style={{color: BLUE_LT}}>No account managers. No handovers.</Mono>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7. End card                                                          */
/* ------------------------------------------------------------------ */
const S7: React.FC = () => {
  const f = useCurrentFrame(); // starts 745
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 200, mass: 1.2}});
  const spin = interpolate(f, [0, 70], [71, 30], {easing: OUT, extrapolateRight: 'clamp'});
  const name = tween(f, 10, 34, 0, 1);
  const ctaAt = 800 - 745;
  const cta = tween(f, ctaAt, 30, 0, 1);
  const pill = spring({frame: f - ctaAt - 10, fps, config: {damping: 14, stiffness: 110}});
  const shimmer = interpolate((f - ctaAt - 30) % 75, [0, 40], [-40, 140], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const floatY = Math.sin(f / 26) * 8;
  const tail = tween(f, 245 - 20, 20, 0, 1, INOUT); // fade to black at the very end
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <AbsoluteFill style={{background: `radial-gradient(700px 520px at 50% 34%, rgba(37,99,235,${0.35 * s}), transparent 70%)`}} />
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{transform: `translateY(${(1 - s) * 80 + floatY}px) scale(${0.7 + s * 0.3})`, opacity: s, marginBottom: -40}}>
          <ZSpin index={spin} size={430} />
        </div>
        <div style={{overflow: 'hidden'}}>
          <div style={{fontFamily: SERIF, fontSize: 150, color: PAPER, lineHeight: 1, transform: `translateY(${(1 - name) * 105}%)`}}>Zyntriax</div>
        </div>
        <div style={{marginTop: 26, opacity: cta, transform: `translateY(${(1 - cta) * 30}px)`, filter: `blur(${(1 - cta) * 8}px)`, fontFamily: SANS, fontSize: 40, color: MUTED}}>
          Get your <span style={{color: PAPER, fontWeight: 700}}>free quote</span> today
        </div>
        <div
          style={{
            position: 'relative',
            marginTop: 36,
            padding: '26px 64px',
            borderRadius: 999,
            background: BLUE,
            color: 'white',
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 46,
            letterSpacing: '0.01em',
            overflow: 'hidden',
            boxShadow: `0 20px 60px rgba(37,99,235,0.55)`,
            transform: `scale(${Math.max(0, pill)})`,
          }}
        >
          zyntriax.com&nbsp;&nbsp;→
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${shimmer}%`,
              width: '30%',
              background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.45), transparent)',
              transform: 'skewX(-20deg)',
            }}
          />
        </div>
        <div style={{marginTop: 40, opacity: tween(f, ctaAt + 30, 30, 0, 1)}}>
          <Mono>Websites · Online stores · Landing pages · Phone apps</Mono>
        </div>
      </div>
      <AbsoluteFill style={{background: 'black', opacity: tail}} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
export const Ad: React.FC = () => {
  const f = useCurrentFrame();
  const voVol = interpolate(f, [AD_FRAMES - 40, AD_FRAMES], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: INK}}>
      <Backdrop />
      <Scene from={0} to={96}>
        <S1 />
      </Scene>
      <Scene from={84} to={204}>
        <S2 />
      </Scene>
      <Scene from={192} to={255} push={0.05}>
        <S3 />
      </Scene>
      <Scene from={243} to={417} push={0.04}>
        <S4 />
      </Scene>
      <Scene from={405} to={602}>
        <S5 />
      </Scene>
      <Scene from={590} to={757}>
        <S6 />
      </Scene>
      <Sequence from={745}>
        <SceneInnerNoExit>
          <S7 />
        </SceneInnerNoExit>
      </Sequence>
      <Audio src={staticFile('music.wav')} volume={0.2} />
      <Sequence from={VO_START}>
        <Audio src={staticFile('vo.mp3')} volume={voVol} />
      </Sequence>
    </AbsoluteFill>
  );
};

const SceneInnerNoExit: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const p = tween(f, 0, 20, 0, 1);
  return <AbsoluteFill style={{opacity: p, filter: `blur(${(1 - p) * 14}px)`, transform: `scale(${1.03 - 0.03 * p})`}}>{children}</AbsoluteFill>;
};

export {SERIF, SANS, MONO, BLUE, BLUE_LT, INK, PAPER, MUTED, OUT, INOUT, tween, Backdrop, Words, Mono, ZSpin};
