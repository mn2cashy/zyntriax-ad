import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SERIF, SANS, MONO, BLUE, BLUE_LT, PAPER, MUTED, OUT, INOUT, tween, Mono, ZSpin} from './Ad';
import {Captions, Fade, FadeInner, Phone, StatusBar, RED} from './Reel';
import {PhotoBg, Photo, Big, Stamp, Ring} from './Reel4';

// Original script (not from the series doc): "Your contact form is scaring people off".
// 1080x1920 @ 30fps, PHOTO style. A different fictional business per part, real Unsplash photos:
// long form = Ashby & Rose (wedding photographer), dead-end "Thanks!" = Northside PT (personal trainer),
// fix = Meadowbank Vets, montage = Gearshift Driving School + Keynote Piano Lessons.
// Times are seconds in public/vo6.wav (tightened take), word-timed with faster-whisper.
export const REEL5_FRAMES = 1032;
const OFFSET = 0.2;
const at = (s: number) => Math.round((s + OFFSET) * 30);
const GREEN = '#22c55e';
const PW = 560;
const PH = 1000;

const CAPS: [number, number, string][] = [
  [3.32, 5.6, 'Every extra box is another reason to give up.'],
  [6.24, 8.9, 'Name. Email. Phone. Address. Budget. Date of birth?'],
  [9.12, 10.2, '"How did you hear about us?"'],
  [10.44, 12.3, "By box nine... they're gone."],
  [12.7, 13.9, 'And the ones who do send it?'],
  [14.28, 16.2, 'They get "Thanks!" and nothing else.'],
  [16.5, 18.3, 'No reply time. No next step.'],
  [18.68, 19.5, 'Did it even send?'],
  [19.86, 21.6, "Here's the fix. Three boxes:"],
  [22.02, 23.3, 'name, phone, what you need.'],
  [23.64, 24.5, 'One big button.'],
  [24.76, 26.6, "Then tell them exactly when you'll reply."],
  [27.06, 28.9, 'Less typing. More enquiries.'],
  [29.22, 30.5, 'Want us to check yours?'],
  [30.92, 31.9, 'DM "WEBSITE".'],
];

/* a form field that drops in */
const Field: React.FC<{label: string; t: number; f: number; h?: number; dark?: boolean}> = ({label, t, f, h = 62, dark}) => {
  const p = tween(f, t, 8, 0, 1);
  if (f < t) return null;
  return (
    <div style={{height: h, borderRadius: 12, border: `2px solid ${dark ? 'rgba(255,255,255,0.25)' : '#d6d3d1'}`, background: dark ? 'rgba(255,255,255,0.08)' : 'white', display: 'flex', alignItems: 'center', paddingLeft: 18, fontFamily: SANS, fontSize: 22, color: dark ? '#e5e7eb' : '#78716c', opacity: p, transform: `translateY(${(1 - p) * -20}px)`, flexShrink: 0}}>
      {label}
      <span style={{marginLeft: 'auto', marginRight: 16, color: RED, fontWeight: 800}}>*</span>
    </div>
  );
};

/* ---------- 1. hook ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 13, stiffness: 190}});
  return (
    <AbsoluteFill>
      <PhotoBg name="wedding-couple" dark={0.66} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 150, letterSpacing: '-0.05em', lineHeight: 0.92, color: 'white', textAlign: 'center', transform: `scale(${1.2 - s * 0.2})`, opacity: Math.min(1, s * 1.4), textShadow: '0 12px 50px rgba(0,0,0,0.5)'}}>
          YOUR
          <br />
          CONTACT
          <br />
          <span style={{color: RED}}>FORM</span>
        </div>
        <div style={{marginTop: 40, width: 900}}>
          <Big start={16} size={76} color="#e5e7eb">
            might be why nobody's contacting you.
          </Big>
        </div>
        {/* a 'send' button that is greyed out and can't be reached */}
        <div style={{marginTop: 70, padding: '24px 60px', borderRadius: 999, background: 'rgba(255,255,255,0.12)', border: '2px dashed rgba(255,255,255,0.35)', color: 'rgba(255,255,255,0.45)', fontFamily: SANS, fontWeight: 800, fontSize: 44, opacity: tween(f, 26, 14, 0, 1)}}>Send enquiry</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- 2. the 14-box form (wedding photographer) ---------- */
const LONG_FIELDS: [string, number][] = [
  ['Name', 6.24],
  ['Email', 6.44],
  ['Phone', 7.06],
  ['Address', 7.32],
  ['Budget (£)', 7.84],
  ['Date of birth', 8.18],
  ['How did you hear about us?', 9.12],
  ['Partner’s name', 9.7],
  ['Venue postcode', 10.0],
  ['Guest count', 10.3],
  ['Preferred style', 10.55],
  ['Instagram handle', 10.8],
];
const LongForm: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = (s: number) => at(s) - at(3.15);
  const enter = spring({frame: f - 4, fps, config: {damping: 20, stiffness: 85}});
  const shown = LONG_FIELDS.filter(([, t]) => f >= L(t)).length;
  const scroll = Math.max(0, shown - 6) * 78; // page scrolls as fields pile up
  const scrollS = interpolate(f, [L(9.6), L(11.0)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: INOUT}) * scroll;
  const tGone = L(11.72);
  const shrink = tween(f, tGone, 14, 0, 1, INOUT);
  const fling = tween(f, tGone + 10, 14, 0, 1, Easing.bezier(0.5, 0, 0.9, 0.4));
  const counter = Math.max(1, shown);
  return (
    <AbsoluteFill>
      <PhotoBg name="wedding-dress" />
      <AbsoluteFill style={{alignItems: 'center'}}>
        <div style={{position: 'absolute', top: 150, opacity: tween(f, 2, 12, 0, 1)}}>
          <Big size={64}>
            EVERY BOX = <span style={{color: RED}}>A REASON TO QUIT</span>
          </Big>
        </div>
        <div style={{position: 'absolute', top: 300, transform: `translateY(${(1 - enter) * 600 - fling * 1600}px) scale(${1 - shrink * 0.25})`, opacity: Math.min(1, enter * 1.3)}}>
          <Phone w={PW} h={PH} radius={76} bezel={16}>
            <div style={{position: 'absolute', inset: 0, background: '#faf7f2'}}>
              <StatusBar />
              <div style={{padding: '8px 26px 0'}}>
                <div style={{fontFamily: SERIF, fontSize: 34, color: '#1c1917'}}>Ashby & Rose</div>
                <div style={{fontFamily: MONO, fontSize: 14, letterSpacing: '0.16em', color: '#a8a29e'}}>WEDDING PHOTOGRAPHY</div>
              </div>
              <div style={{position: 'absolute', top: 150, left: 22, right: 22, bottom: 0, overflow: 'hidden'}}>
                <div style={{display: 'flex', flexDirection: 'column', gap: 16, transform: `translateY(${-scrollS}px)`}}>
                  <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#1c1917'}}>Enquiry form</div>
                  {LONG_FIELDS.map(([l, t]) => (
                    <Field key={l} label={l} t={L(t)} f={f} />
                  ))}
                </div>
              </div>
              <div style={{position: 'absolute', right: 16, bottom: 12, fontFamily: MONO, fontSize: 13, color: '#a8a29e'}}>DEMO</div>
            </div>
          </Phone>
          {/* box counter */}
          {f >= L(6.24) && (
            <div style={{position: 'absolute', right: -40, top: -36, width: 140, height: 140, borderRadius: 70, background: counter >= 9 ? RED : 'white', color: counter >= 9 ? 'white' : '#0c0c0f', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, boxShadow: '0 16px 40px rgba(0,0,0,0.5)', transform: `scale(${1 + 0.12 * Math.max(0, 1 - ((f - L(LONG_FIELDS[Math.max(0, shown - 1)][1])) / 6))})`}}>
              <span style={{fontSize: 64, lineHeight: 1}}>{counter}</span>
              <span style={{fontFamily: MONO, fontSize: 16, letterSpacing: '0.12em', fontWeight: 400}}>BOXES</span>
            </div>
          )}
        </div>
        {f >= tGone + 8 && (
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 300}}>
            <Stamp text="GONE." start={tGone + 8} color={RED} rotate={-6} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- 3. the dead-end "Thanks!" (personal trainer) ---------- */
const DeadEnd: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = (s: number) => at(s) - at(12.55);
  const enter = spring({frame: f - 2, fps, config: {damping: 20, stiffness: 90}});
  const tSend = L(13.6);
  const tThanks = L(14.6);
  const sent = f >= tThanks;
  const labels = [
    {t: 'NO REPLY TIME', at: L(16.5)},
    {t: 'NO NEXT STEP', at: L(17.58)},
  ];
  const tDid = L(18.68);
  return (
    <AbsoluteFill>
      <PhotoBg name="pt-client" />
      <AbsoluteFill style={{alignItems: 'center'}}>
        <div style={{position: 'absolute', top: 300, transform: `translateY(${(1 - enter) * 500}px)`, opacity: Math.min(1, enter * 1.3)}}>
          <Phone w={PW} h={PH} radius={76} bezel={16}>
            {!sent ? (
              <div style={{position: 'absolute', inset: 0, background: '#0c0c0f', fontFamily: SANS}}>
                <Photo name="pt-workout" style={{position: 'absolute', inset: 0, width: '100%', height: 460}} />
                <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 460, background: 'linear-gradient(180deg, rgba(0,0,0,0.4), rgba(12,12,15,1))'}} />
                <div style={{position: 'relative'}}>
                  <StatusBar dark />
                  <div style={{padding: '6px 28px', fontWeight: 800, fontSize: 26, color: 'white'}}>NORTHSIDE PT</div>
                </div>
                <div style={{position: 'absolute', top: 360, left: 26, right: 26, display: 'flex', flexDirection: 'column', gap: 14}}>
                  <div style={{fontWeight: 800, fontSize: 40, color: 'white', lineHeight: 1.05}}>Book a free taster session</div>
                  <Field label="Name" t={0} f={f} dark />
                  <Field label="Phone" t={0} f={f} dark />
                  <div style={{height: 80, borderRadius: 999, background: '#facc15', color: '#0c0c0f', fontWeight: 800, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${f >= tSend && f < tSend + 6 ? 0.95 : 1})`}}>Send</div>
                </div>
                {f >= tSend - 6 && f < tSend + 16 && (
                  <div style={{position: 'absolute', left: 240, top: 690, width: 90, height: 90, borderRadius: 45, border: `5px solid ${BLUE}`, opacity: 1 - tween(f, tSend, 16, 0, 1), transform: `scale(${0.5 + tween(f, tSend, 16, 0, 1)})`}} />
                )}
              </div>
            ) : (
              <div style={{position: 'absolute', inset: 0, background: 'white', fontFamily: 'Times New Roman, serif'}}>
                <StatusBar />
                <div style={{padding: '30px 26px', fontSize: 40, color: '#111'}}>Thanks!</div>
                {f >= tDid && (
                  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 260, color: '#d4d4d8', opacity: 0.4 + 0.6 * Math.abs(Math.sin((f - tDid) / 7))}}>?</div>
                )}
              </div>
            )}
            <div style={{position: 'absolute', right: 16, bottom: 12, fontFamily: MONO, fontSize: 13, color: '#a1a1aa'}}>DEMO</div>
          </Phone>
        </div>
        <div style={{position: 'absolute', top: 150, display: 'flex', gap: 18}}>
          {labels.map((l, k) => {
            const p = spring({frame: f - l.at, fps, config: {damping: 13, stiffness: 200}});
            if (f < l.at) return null;
            return (
              <div key={l.t} style={{padding: '14px 24px', borderRadius: 20, background: RED, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 40, transform: `scale(${1.3 - p * 0.3}) rotate(${[-3, 2][k]}deg)`, opacity: Math.min(1, p * 1.5), boxShadow: `0 16px 40px ${RED}66`}}>
                ✕ {l.t}
              </div>
            );
          })}
        </div>
        {sent && f < L(16.4) && (
          <div style={{position: 'absolute', top: 150}}>
            <Big start={tThanks} size={70}>
              "THANKS!" <span style={{color: MUTED}}>…THAT'S IT.</span>
            </Big>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- 4. the fix (vets) ---------- */
const Fix: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = (s: number) => at(s) - at(19.7);
  const enter = spring({frame: f - 2, fps, config: {damping: 20, stiffness: 95}});
  const flash = interpolate(f, [0, 3, 14], [0, 0.5, 0], {extrapolateRight: 'clamp'});
  const tBtn = L(23.64);
  const tTap = L(24.45);
  const tConfirm = L(24.76);
  const confirmed = f >= tConfirm;
  const conf = spring({frame: f - tConfirm, fps, config: {damping: 16, stiffness: 140}});
  const btnGlow = tween(f, tBtn, 10, 0, 1);
  const chips = [
    {t: '3 BOXES', at: L(20.92)},
    {t: '1 BUTTON', at: L(23.64)},
    {t: 'A REPLY TIME', at: L(25.32)},
  ];
  return (
    <AbsoluteFill>
      <PhotoBg name="vet-dog" dark={0.55} />
      <AbsoluteFill style={{alignItems: 'center'}}>
        <div style={{position: 'absolute', top: 150, display: 'flex', gap: 14}}>
          {chips.map((c) => {
            const p = spring({frame: f - c.at, fps, config: {damping: 13, stiffness: 200}});
            if (f < c.at) return null;
            return (
              <div key={c.t} style={{padding: '12px 20px', borderRadius: 18, background: GREEN, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 36, transform: `scale(${1.3 - p * 0.3})`, opacity: Math.min(1, p * 1.5), boxShadow: `0 14px 36px ${GREEN}66`}}>
                ✓ {c.t}
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', top: 300, transform: `translateY(${(1 - enter) * 500}px) scale(${0.94 + enter * 0.06})`, opacity: Math.min(1, enter * 1.3)}}>
          <Phone w={PW} h={PH} radius={76} bezel={16}>
            <div style={{position: 'absolute', inset: 0, background: '#f8fafc', fontFamily: SANS}}>
              <Photo name="vet-room" style={{position: 'absolute', top: 0, left: 0, right: 0, width: '100%', height: 340}} pos="center 30%" />
              <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 340, background: 'linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0.0) 40%, rgba(248,250,252,1))'}} />
              <div style={{position: 'relative'}}>
                <StatusBar dark />
                <div style={{padding: '4px 28px', fontWeight: 800, fontSize: 26, color: 'white'}}>Meadowbank Vets</div>
              </div>
              {!confirmed ? (
                <div style={{position: 'absolute', top: 300, left: 26, right: 26, display: 'flex', flexDirection: 'column', gap: 14}}>
                  <div style={{fontFamily: SERIF, fontSize: 52, lineHeight: 1, color: '#0c0c0f'}}>
                    Worried about your pet? <i style={{color: '#0d9488'}}>We'll call you.</i>
                  </div>
                  <Field label="Your name" t={L(22.02)} f={f} />
                  <Field label="Phone number" t={L(22.46)} f={f} />
                  <Field label="What's going on?" t={L(22.74)} f={f} h={90} />
                  {f >= tBtn - 2 && (
                    <div style={{height: 88, borderRadius: 999, background: '#0d9488', color: 'white', fontWeight: 800, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 ${8 * btnGlow}px rgba(13,148,136,0.3), 0 16px 40px rgba(13,148,136,${0.5 * btnGlow})`, transform: `scale(${f >= tTap && f < tTap + 6 ? 0.95 : 0.9 + btnGlow * 0.1})`}}>
                      Request a call back →
                    </div>
                  )}
                </div>
              ) : (
                <div style={{position: 'absolute', top: 330, left: 26, right: 26, opacity: Math.min(1, conf * 1.3), transform: `translateY(${(1 - conf) * 30}px)`}}>
                  <div style={{width: 110, height: 110, borderRadius: 55, background: GREEN, color: 'white', fontSize: 64, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${conf})`}}>✓</div>
                  <div style={{fontFamily: SERIF, fontSize: 58, lineHeight: 1.02, color: '#0c0c0f', marginTop: 24}}>Got it, Sam.</div>
                  <div style={{fontSize: 30, color: '#334155', marginTop: 14, lineHeight: 1.35}}>
                    A vet nurse will call you <span style={{background: '#bbf7d0', fontWeight: 800, color: '#14532d', padding: '0 6px', borderRadius: 6}}>by 4pm today.</span>
                  </div>
                  <div style={{fontSize: 24, color: '#64748b', marginTop: 18}}>Emergency? Call 01632 960 000 now.</div>
                </div>
              )}
              <div style={{position: 'absolute', right: 16, bottom: 12, fontFamily: MONO, fontSize: 13, color: '#94a3b8'}}>DEMO</div>
            </div>
          </Phone>
          {f >= tTap - 6 && f < tTap + 16 && (
            <div style={{position: 'absolute', left: 240, top: 830, width: 90, height: 90, borderRadius: 45, border: `5px solid ${BLUE}`, opacity: 1 - tween(f, tTap, 16, 0, 1), transform: `scale(${0.5 + tween(f, tTap, 16, 0, 1)})`}} />
          )}
          {confirmed && <Ring start={L(25.32)} ok style={{left: 30, top: 548, width: 500, height: 96}} />}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'white', opacity: flash}} />
    </AbsoluteFill>
  );
};

/* ---------- 5. less typing, more enquiries (driving school + piano teacher) ---------- */
const SHORT = [
  {photo: 'driving-lesson', name: 'Gearshift Driving School', head: 'Pass first time.', btn: 'Book a lesson', c: '#f97316'},
  {photo: 'piano-keys', name: 'Keynote Piano Lessons', head: 'Lessons for all ages.', btn: 'Try a free lesson', c: '#8b5cf6'},
];
const LessTyping: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = (s: number) => at(s) - at(26.9);
  return (
    <AbsoluteFill>
      <PhotoBg name="piano-keys" dark={0.6} />
      <AbsoluteFill style={{alignItems: 'center'}}>
        <div style={{position: 'absolute', top: 150, display: 'flex', gap: 30}}>
          <Big size={84} start={L(27.06)}>
            LESS TYPING.
          </Big>
        </div>
        <div style={{position: 'absolute', top: 260}}>
          <Big size={84} start={L(28.04)} color={GREEN}>
            MORE ENQUIRIES.
          </Big>
        </div>
        <div style={{position: 'absolute', top: 420, display: 'flex', gap: 34}}>
          {SHORT.map((m, k) => {
            const s = spring({frame: f - 2 - k * 4, fps, config: {damping: 18, stiffness: 120}});
            const notes = Math.max(0, Math.min(3, Math.floor((f - L(28.04) - k * 4) / 7) + 1));
            return (
              <div key={m.name} style={{position: 'relative', transform: `translateY(${(1 - s) * 400}px) rotate(${[-3, 3][k]}deg)`, opacity: Math.min(1, s * 1.3)}}>
                <Phone w={400} h={760} radius={60} bezel={13}>
                  <div style={{position: 'absolute', inset: 0, background: '#0c0c0f', fontFamily: SANS}}>
                    <Photo name={m.photo} style={{position: 'absolute', inset: 0, width: '100%', height: 360}} />
                    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 360, background: 'linear-gradient(180deg, rgba(0,0,0,0.35), rgba(12,12,15,1))'}} />
                    <div style={{position: 'absolute', top: 54, left: 20, fontWeight: 800, fontSize: 18, color: 'white'}}>{m.name}</div>
                    <div style={{position: 'absolute', top: 300, left: 20, right: 20, display: 'flex', flexDirection: 'column', gap: 12}}>
                      <div style={{fontFamily: SERIF, fontSize: 40, lineHeight: 1, color: 'white'}}>{m.head}</div>
                      {['Name', 'Phone'].map((x) => (
                        <div key={x} style={{height: 50, borderRadius: 10, border: '2px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.06)', color: '#d4d4d8', fontSize: 18, display: 'flex', alignItems: 'center', paddingLeft: 14}}>{x}</div>
                      ))}
                      <div style={{height: 62, borderRadius: 999, background: m.c, color: 'white', fontWeight: 800, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{m.btn} →</div>
                    </div>
                    <div style={{position: 'absolute', right: 12, bottom: 10, fontFamily: MONO, fontSize: 11, color: 'rgba(255,255,255,0.6)'}}>DEMO</div>
                  </div>
                </Phone>
                {/* enquiry notifications stacking */}
                {Array.from({length: notes}).map((_, i) => (
                  <div key={i} style={{position: 'absolute', left: -14, right: -14, top: 520 + i * 70, padding: '12px 16px', borderRadius: 18, background: 'rgba(255,255,255,0.95)', boxShadow: '0 12px 30px rgba(0,0,0,0.4)', fontFamily: SANS, fontWeight: 800, fontSize: 20, color: '#0c0c0f', display: 'flex', alignItems: 'center', gap: 10}}>
                    <span style={{width: 30, height: 30, borderRadius: 9, background: m.c, color: 'white', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✉</span>
                    New enquiry
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- 6. CTA + end ---------- */
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = (s: number) => at(s) - at(29.05);
  const word = 'WEBSITE';
  const typed = Math.floor(tween(f, L(30.92), 16, 0, word.length, Easing.linear));
  const sent = spring({frame: f - L(31.6), fps, config: {damping: 14, stiffness: 160}});
  return (
    <AbsoluteFill>
      <PhotoBg name="vet-room" dark={0.68} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 330}}>
        <Big size={110}>
          WANT US TO
          <br />
          <span style={{color: BLUE_LT}}>CHECK YOURS?</span>
        </Big>
        <div style={{marginTop: 80, width: 860, padding: 30, borderRadius: 40, background: 'rgba(10,12,18,0.85)', border: '1px solid rgba(255,255,255,0.14)', opacity: tween(f, L(30.7), 10, 0, 1)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 20, borderBottom: '1px solid rgba(255,255,255,0.1)'}}>
            <div style={{width: 70, height: 70, borderRadius: 35, background: '#0b0d12', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <ZSpin index={30} size={70} style={{filter: 'none'}} />
            </div>
            <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 32, color: 'white'}}>zyntriax</span>
          </div>
          <div style={{height: 120, display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end'}}>
            {f >= L(31.6) && (
              <div style={{padding: '18px 30px', borderRadius: 30, background: 'linear-gradient(135deg,#6d28d9,#2563eb)', color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 42, transform: `scale(${0.5 + sent * 0.5})`, transformOrigin: 'right bottom'}}>WEBSITE</div>
            )}
          </div>
          <div style={{marginTop: 18, height: 80, borderRadius: 40, border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', padding: '0 28px', fontFamily: SANS, fontSize: 32, color: 'white'}}>
            {f < L(31.6) ? (
              <>
                {word.slice(0, typed)}
                <span style={{color: BLUE_LT, opacity: Math.floor(f / 8) % 2 ? 0 : 1}}>|</span>
              </>
            ) : (
              <span style={{color: '#6b7280'}}>Message…</span>
            )}
          </div>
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
      <PhotoBg name="wedding-couple" dark={0.76} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 220}}>
        <AbsoluteFill style={{background: `radial-gradient(600px 600px at 50% 40%, rgba(37,99,235,${0.35 * s}), transparent 70%)`}} />
        <div style={{transform: `scale(${0.7 + s * 0.3})`, opacity: s}}>
          <ZSpin index={spin} size={500} />
        </div>
        <div style={{overflow: 'hidden', marginTop: -40}}>
          <div style={{fontFamily: SERIF, fontSize: 160, color: PAPER, lineHeight: 1, transform: `translateY(${(1 - name) * 105}%)`}}>Zyntriax</div>
        </div>
        <div style={{marginTop: 26, fontFamily: SANS, fontWeight: 800, fontSize: 48, color: 'white', opacity: tween(f, 14, 16, 0, 1)}}>
          Less typing. <span style={{color: GREEN}}>More enquiries.</span>
        </div>
        <div style={{marginTop: 22, opacity: tween(f, 22, 16, 0, 1)}}>
          <Mono style={{color: MUTED, fontSize: 30}}>@zyntriax</Mono>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- master ---------- */
export const Reel5: React.FC = () => {
  const f = useCurrentFrame();
  const hideCaps = f < at(3.2) || f >= at(32.2);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fade from={0} to={at(3.3)} inDur={1} outDur={8}>
        <Hook />
      </Fade>
      <Fade from={at(3.15)} to={at(12.7)}>
        <LongForm />
      </Fade>
      <Fade from={at(12.55)} to={at(19.85)}>
        <DeadEnd />
      </Fade>
      <Fade from={at(19.7)} to={at(27.05)} inDur={4}>
        <Fix />
      </Fade>
      <Fade from={at(26.9)} to={at(29.2)}>
        <LessTyping />
      </Fade>
      <Fade from={at(29.05)} to={at(32.4)}>
        <Cta />
      </Fade>
      <Sequence from={at(32.25)}>
        <FadeInner dur={REEL5_FRAMES} inDur={10} outDur={1}>
          <EndCard />
        </FadeInner>
      </Sequence>
      {!hideCaps && <Captions caps={CAPS} offset={OFFSET} top={1460} />}
      <Audio src={staticFile('music6.wav')} volume={0.2} />
      <Sequence from={Math.round(OFFSET * 30)}>
        <Audio src={staticFile('vo6.wav')} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const Reel5Cover: React.FC = () => (
  <AbsoluteFill>
    <PhotoBg name="wedding-couple" dark={0.6} />
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', top: 330}}>
        <ZSpin index={30} size={240} />
      </div>
      <div style={{textAlign: 'center', fontFamily: SANS, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.92, marginTop: 140, textShadow: '0 10px 50px rgba(0,0,0,0.5)'}}>
        <div style={{fontSize: 120, color: 'white'}}>IS YOUR</div>
        <div style={{fontSize: 170, color: RED}}>CONTACT FORM</div>
        <div style={{fontSize: 120, color: 'white'}}>SCARING PEOPLE OFF?</div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
