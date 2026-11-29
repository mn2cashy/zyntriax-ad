import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SERIF, SANS, MONO, BLUE, BLUE_LT, INK, PAPER, MUTED, ZSpin} from '../Ad';

/* Zyntriax carousel template (Instagram / X image posts), 1080x1080 per slide.
   Ink background with blue glow + faint grid, sharp 3D Z + "Zyntriax" top left, 0N / 0T
   counter top right, a progress line along the bottom that continues across slides,
   @ZYNTRIAX + SWIPE -> footer. A post only supplies its slides and its progress marks. */
export const S = 1080;
export const RED = '#ff4d5e';
export const GREEN = '#22c55e';
export {SERIF, SANS, MONO, BLUE, BLUE_LT, INK, PAPER, MUTED};

export type MarkDef = {label: string; x: number};

const Bg: React.FC<{seed: number}> = ({seed}) => (
  <AbsoluteFill style={{background: INK}}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(700px 600px at ${[22, 78, 30, 70, 50][seed % 5]}% ${[24, 30, 70, 28, 40][seed % 5]}%, rgba(37,99,235,0.30), transparent 70%),
                     radial-gradient(600px 500px at ${[85, 20, 80, 25, 15][seed % 5]}% ${[85, 80, 20, 85, 75][seed % 5]}%, rgba(96,165,250,0.12), transparent 70%)`,
      }}
    />
    <AbsoluteFill
      style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
        maskImage: 'radial-gradient(ellipse at center, black 35%, transparent 80%)',
        WebkitMaskImage: 'radial-gradient(ellipse at center, black 35%, transparent 80%)',
      }}
    />
  </AbsoluteFill>
);

const Header: React.FC<{i: number; total: number}> = ({i, total}) => (
  <div style={{position: 'absolute', top: 56, left: 72, right: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
      <ZSpin index={30} size={84} style={{filter: 'drop-shadow(0 6px 16px rgba(37,99,235,0.45))', margin: '-10px -6px -10px -14px'}} />
      <span style={{fontFamily: SERIF, fontSize: 40, color: PAPER}}>Zyntriax</span>
    </div>
    <span style={{fontFamily: MONO, fontSize: 22, letterSpacing: '0.18em', color: MUTED}}>
      {String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
    </span>
  </div>
);

/* Progress line. Each slide shows only its own marks, at fixed x positions. The blue line
   runs edge to edge and continues across the swipe, starting at the first mark on slide 1
   and ending at the last mark on the final slide. */
const Timeline: React.FC<{i: number; total: number; marks: MarkDef[]}> = ({i, total, marks}) => {
  const start = i === 0 ? marks[0].x : 0;
  const end = i === total - 1 ? marks[marks.length - 1].x : S;
  return (
    <div style={{position: 'absolute', left: 0, top: 952, width: S, height: 60}}>
      <div style={{position: 'absolute', left: start, width: end - start, top: 13, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${BLUE}, ${BLUE_LT})`, boxShadow: `0 0 18px ${BLUE}`}} />
      {marks.map(({label, x}) => (
        <div key={label} style={{position: 'absolute', left: x, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{width: 20, height: 20, borderRadius: 10, marginTop: 6, background: BLUE_LT, border: `3px solid ${BLUE_LT}`, boxShadow: `0 0 14px ${BLUE_LT}`}} />
          <span style={{fontFamily: MONO, fontSize: 20, letterSpacing: '0.08em', color: BLUE_LT, marginTop: 6, whiteSpace: 'nowrap'}}>{label}</span>
        </div>
      ))}
    </div>
  );
};

const Footer: React.FC<{i: number; total: number; lastCta: string}> = ({i, total, lastCta}) => (
  <div style={{position: 'absolute', bottom: 34, left: 72, right: 72, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: MONO, fontSize: 20, letterSpacing: '0.14em', color: MUTED}}>
    <span>@ZYNTRIAX</span>
    <span style={{color: BLUE_LT}}>{i < total - 1 ? 'SWIPE →' : lastCta}</span>
  </div>
);

export const Label: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{display: 'inline-block', padding: '10px 18px', borderRadius: 999, background: 'rgba(37,99,235,0.18)', border: `1px solid ${BLUE}`, fontFamily: MONO, fontSize: 22, letterSpacing: '0.16em', color: BLUE_LT}}>{children}</div>
);

export const Mark: React.FC<{ok: boolean; size?: number}> = ({ok, size = 56}) => (
  <div style={{width: size, height: size, borderRadius: size / 2, background: ok ? GREEN : RED, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 8px 24px ${ok ? GREEN : RED}66`}}>
    <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
      {ok ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M6 6l12 12M18 6L6 18" />}
    </svg>
  </div>
);

/* House headline: serif with an italic blue tail */
export const Title: React.FC<{lead: React.ReactNode; accent: React.ReactNode; size?: number; style?: React.CSSProperties}> = ({lead, accent, size = 112, style}) => (
  <div style={{fontFamily: SERIF, fontSize: size, lineHeight: 1, color: PAPER, ...style}}>
    {lead} <i style={{color: BLUE_LT}}>{accent}</i>
  </div>
);

export const Body: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{fontFamily: SANS, fontSize: 34, lineHeight: 1.3, color: MUTED, ...style}}>{children}</div>
);
export const Em: React.FC<{children: React.ReactNode}> = ({children}) => <span style={{color: PAPER, fontWeight: 700}}>{children}</span>;

export const Frame: React.FC<{i: number; total: number; marks: MarkDef[][]; lastCta?: string; children: React.ReactNode}> = ({i, total, marks, lastCta = 'SAVE THIS ↓', children}) => (
  <AbsoluteFill>
    <Bg seed={i} />
    <Header i={i} total={total} />
    {children}
    <Timeline i={i} total={total} marks={marks[i]} />
    <Footer i={i} total={total} lastCta={lastCta} />
  </AbsoluteFill>
);
