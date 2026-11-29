import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {SERIF, SANS, MONO, BLUE, BLUE_LT, INK, PAPER, MUTED, ZSpin} from '../Ad';

/* Zyntriax carousel template (Instagram / X image posts), 1080x1080 per slide.
   Sharp 3D Z + "Zyntriax" top left, 0N / 0T counter top right, a progress line along the bottom
   that continues across slides, @ZYNTRIAX + SWIPE -> footer. A post supplies its slides and marks.

   Background styles are themes (wrap slides in <ThemeProvider theme="...">, default 'ink'):
     ink    dark ink + blue glow + faint grid (the original)
     paper  light editorial, off-white, ink text (matches the website's light theme)
     royal  solid Zyntriax-blue gradient, white text
     aurora dark with blue/violet/cyan colour clouds, frosted-glass panels
     photo  each slide's background is a blurred, darkened photo (pass `photos`, one per slide)
   Components read colours from useTheme(), so the same slide code renders in every style. */
export const S = 1080;
export const RED = '#ff4d5e';
export const GREEN = '#22c55e';
export {SERIF, SANS, MONO, BLUE, BLUE_LT, INK, PAPER, MUTED};

export type MarkDef = {label: string; x: number};
export type ThemeName = 'ink' | 'paper' | 'royal' | 'aurora' | 'photo';

export type Theme = {
  name: ThemeName;
  fg: string; // main text
  muted: string; // secondary text
  accent: string; // italic headline tail, labels, progress marks
  line: string; // progress line gradient start
  panel: string; // dark/frosted info panels
  panelBorder: string;
  labelBg: string;
  labelBorder: string;
  logoBadge: boolean; // put the Z on a dark badge (blue Z would vanish on a blue background)
  bad: string; // 'wrong' text colour (red, softened where red clashes with the background)
  good: string;
  photos?: string[];
};

export const THEMES: Record<ThemeName, Theme> = {
  ink: {name: 'ink', fg: PAPER, muted: MUTED, accent: BLUE_LT, line: BLUE, panel: 'rgba(15,18,28,0.85)', panelBorder: 'rgba(255,255,255,0.1)', labelBg: 'rgba(37,99,235,0.18)', labelBorder: BLUE, logoBadge: false, bad: RED, good: GREEN},
  paper: {name: 'paper', fg: '#0c0c0f', muted: '#475569', accent: BLUE, line: BLUE, panel: '#ffffff', panelBorder: '#d4d9e2', labelBg: '#dbeafe', labelBorder: '#93c5fd', logoBadge: false, bad: '#e11d48', good: '#15803d'},
  royal: {name: 'royal', fg: '#ffffff', muted: '#dbeafe', accent: '#a5f3fc', line: '#ffffff', panel: 'rgba(8,20,70,0.55)', panelBorder: 'rgba(255,255,255,0.25)', labelBg: 'rgba(255,255,255,0.14)', labelBorder: 'rgba(255,255,255,0.5)', logoBadge: true, bad: '#ffc2cb', good: '#bbf7d0'},
  aurora: {name: 'aurora', fg: '#ffffff', muted: '#b9c3dd', accent: '#a5b4fc', line: '#818cf8', panel: 'rgba(255,255,255,0.08)', panelBorder: 'rgba(255,255,255,0.18)', labelBg: 'rgba(129,140,248,0.18)', labelBorder: '#818cf8', logoBadge: false, bad: '#fb7185', good: '#4ade80'},
  photo: {name: 'photo', fg: '#ffffff', muted: '#d6dbe6', accent: BLUE_LT, line: BLUE, panel: 'rgba(8,10,16,0.72)', panelBorder: 'rgba(255,255,255,0.16)', labelBg: 'rgba(37,99,235,0.35)', labelBorder: BLUE_LT, logoBadge: false, bad: '#ff6b7a', good: '#4ade80'},
};

const ThemeCtx = createContext<Theme>(THEMES.ink);
export const useTheme = () => useContext(ThemeCtx);
export const ThemeProvider: React.FC<{theme?: ThemeName; photos?: string[]; children: React.ReactNode}> = ({theme = 'ink', photos, children}) => (
  <ThemeCtx.Provider value={{...THEMES[theme], photos}}>{children}</ThemeCtx.Provider>
);

const Grid: React.FC<{color: string; size?: number}> = ({color, size = 60}) => (
  <AbsoluteFill
    style={{
      backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
      backgroundSize: `${size}px ${size}px`,
      maskImage: 'radial-gradient(ellipse at center, black 35%, transparent 80%)',
      WebkitMaskImage: 'radial-gradient(ellipse at center, black 35%, transparent 80%)',
    }}
  />
);

const Bg: React.FC<{seed: number}> = ({seed}) => {
  const t = useTheme();
  const s = seed % 5;
  if (t.name === 'paper') {
    return (
      <AbsoluteFill style={{background: '#f3f5f9'}}>
        <AbsoluteFill style={{background: `radial-gradient(800px 600px at ${[85, 15, 80, 20, 50][s]}% ${[10, 15, 90, 85, 50][s]}%, rgba(37,99,235,0.10), transparent 70%)`}} />
        <Grid color="rgba(12,12,15,0.05)" />
      </AbsoluteFill>
    );
  }
  if (t.name === 'royal') {
    return (
      <AbsoluteFill style={{background: 'linear-gradient(150deg, #2f6df6 0%, #1d4ed8 45%, #172f8f 100%)'}}>
        <AbsoluteFill style={{background: `radial-gradient(700px 600px at ${[20, 80, 25, 75, 50][s]}% ${[15, 20, 80, 75, 40][s]}%, rgba(255,255,255,0.18), transparent 70%)`}} />
        <Grid color="rgba(255,255,255,0.07)" />
      </AbsoluteFill>
    );
  }
  if (t.name === 'aurora') {
    const blobs = [
      ['#2563eb', [18, 22], 620],
      ['#7c3aed', [82, 30], 560],
      ['#06b6d4', [70, 85], 520],
      ['#4f46e5', [15, 80], 480],
    ] as const;
    return (
      <AbsoluteFill style={{background: '#060814'}}>
        {blobs.map(([c, [x, y], r], k) => {
          const dx = [0, 8, -6, 5][(k + s) % 4];
          const dy = [0, -6, 7, -4][(k + s) % 4];
          return <AbsoluteFill key={k} style={{background: `radial-gradient(${r}px ${r}px at ${x + dx}% ${y + dy}%, ${c}b3, transparent 70%)`, filter: 'blur(10px)'}} />;
        })}
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.45) 100%)'}} />
      </AbsoluteFill>
    );
  }
  if (t.name === 'photo' && t.photos?.[seed]) {
    return (
      <AbsoluteFill style={{background: '#000'}}>
        <Img src={staticFile(`photos/${t.photos[seed]}.jpg`)} style={{position: 'absolute', inset: -40, width: S + 80, height: S + 80, objectFit: 'cover', filter: 'blur(12px) saturate(1.25) brightness(1.1)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,8,14,0.70) 0%, rgba(6,8,14,0.50) 45%, rgba(6,8,14,0.80) 100%)'}} />
      </AbsoluteFill>
    );
  }
  // ink (default)
  return (
    <AbsoluteFill style={{background: INK}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(700px 600px at ${[22, 78, 30, 70, 50][s]}% ${[24, 30, 70, 28, 40][s]}%, rgba(37,99,235,0.30), transparent 70%),
                       radial-gradient(600px 500px at ${[85, 20, 80, 25, 15][s]}% ${[85, 80, 20, 85, 75][s]}%, rgba(96,165,250,0.12), transparent 70%)`,
        }}
      />
      <Grid color="rgba(255,255,255,0.035)" />
    </AbsoluteFill>
  );
};

const Header: React.FC<{i: number; total: number}> = ({i, total}) => {
  const t = useTheme();
  return (
    <div style={{position: 'absolute', top: 56, left: 72, right: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
        {t.logoBadge ? (
          <div style={{width: 70, height: 70, borderRadius: 20, background: '#0b1230', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.3)'}}>
            <ZSpin index={30} size={84} style={{filter: 'none'}} />
          </div>
        ) : (
          <ZSpin index={30} size={84} style={{filter: 'drop-shadow(0 6px 16px rgba(37,99,235,0.45))', margin: '-10px -6px -10px -14px'}} />
        )}
        <span style={{fontFamily: SERIF, fontSize: 40, color: t.fg}}>Zyntriax</span>
      </div>
      <span style={{fontFamily: MONO, fontSize: 22, letterSpacing: '0.18em', color: t.muted}}>
        {String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>
    </div>
  );
};

/* Progress line. Each slide shows only its own marks, at fixed x positions. The line runs edge
   to edge and continues across the swipe, starting at the first mark on slide 1 and ending at
   the last mark on the final slide. */
const Timeline: React.FC<{i: number; total: number; marks: MarkDef[]}> = ({i, total, marks}) => {
  const t = useTheme();
  const start = i === 0 ? marks[0].x : 0;
  const end = i === total - 1 ? marks[marks.length - 1].x : S;
  const glow = t.name === 'paper' ? 'none' : `0 0 18px ${t.line}`;
  return (
    <div style={{position: 'absolute', left: 0, top: 952, width: S, height: 60}}>
      <div style={{position: 'absolute', left: start, width: end - start, top: 13, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${t.line}, ${t.accent})`, boxShadow: glow}} />
      {marks.map(({label, x}) => (
        <div key={label} style={{position: 'absolute', left: x, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{width: 20, height: 20, borderRadius: 10, marginTop: 6, background: t.accent, border: `3px solid ${t.accent}`, boxShadow: t.name === 'paper' ? 'none' : `0 0 14px ${t.accent}`}} />
          <span style={{fontFamily: MONO, fontSize: 20, letterSpacing: '0.08em', color: t.accent, marginTop: 6, whiteSpace: 'nowrap'}}>{label}</span>
        </div>
      ))}
    </div>
  );
};

const Footer: React.FC<{i: number; total: number; lastCta: string}> = ({i, total, lastCta}) => {
  const t = useTheme();
  return (
    <div style={{position: 'absolute', bottom: 34, left: 72, right: 72, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: MONO, fontSize: 20, letterSpacing: '0.14em', color: t.muted}}>
      <span>@ZYNTRIAX</span>
      <span style={{color: t.accent}}>{i < total - 1 ? 'SWIPE →' : lastCta}</span>
    </div>
  );
};

export const Label: React.FC<{children: React.ReactNode}> = ({children}) => {
  const t = useTheme();
  return <div style={{display: 'inline-block', padding: '10px 18px', borderRadius: 999, background: t.labelBg, border: `1px solid ${t.labelBorder}`, fontFamily: MONO, fontSize: 22, letterSpacing: '0.16em', color: t.name === 'paper' ? BLUE : t.accent}}>{children}</div>;
};

export const Mark: React.FC<{ok: boolean; size?: number}> = ({ok, size = 56}) => (
  <div style={{width: size, height: size, borderRadius: size / 2, background: ok ? GREEN : RED, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 8px 24px ${ok ? GREEN : RED}66`}}>
    <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
      {ok ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M6 6l12 12M18 6L6 18" />}
    </svg>
  </div>
);

/* Info panel (stat boxes, notes) that suits every theme */
export const Panel: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => {
  const t = useTheme();
  return (
    <div style={{borderRadius: 26, background: t.panel, border: `1px solid ${t.panelBorder}`, backdropFilter: t.name === 'aurora' ? 'blur(18px)' : undefined, boxShadow: t.name === 'paper' ? '0 10px 30px rgba(12,12,15,0.08)' : undefined, ...style}}>
      {children}
    </div>
  );
};

/* House headline: serif with an italic accent tail */
export const Title: React.FC<{lead: React.ReactNode; accent: React.ReactNode; size?: number; style?: React.CSSProperties}> = ({lead, accent, size = 112, style}) => {
  const t = useTheme();
  return (
    <div style={{fontFamily: SERIF, fontSize: size, lineHeight: 1, color: t.fg, ...style}}>
      {lead} <i style={{color: t.accent}}>{accent}</i>
    </div>
  );
};

export const Body: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => {
  const t = useTheme();
  return <div style={{fontFamily: SANS, fontSize: 34, lineHeight: 1.3, color: t.muted, ...style}}>{children}</div>;
};
export const Em: React.FC<{children: React.ReactNode}> = ({children}) => {
  const t = useTheme();
  return <span style={{color: t.fg, fontWeight: 700}}>{children}</span>;
};

export const Frame: React.FC<{i: number; total: number; marks: MarkDef[][]; lastCta?: string; children: React.ReactNode}> = ({i, total, marks, lastCta = 'SAVE THIS ↓', children}) => (
  <AbsoluteFill>
    <Bg seed={i} />
    <Header i={i} total={total} />
    {children}
    <Timeline i={i} total={total} marks={marks[i]} />
    <Footer i={i} total={total} lastCta={lastCta} />
  </AbsoluteFill>
);
