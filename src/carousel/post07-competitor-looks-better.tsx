import React from 'react';
import {Img, staticFile} from 'remotion';
import {Frame, Label, Mark, Title, Body, Em, Panel, ThemeProvider, useTheme, ThemeName, RED, GREEN, SANS, MONO, SERIF, BLUE, MarkDef} from './kit';

// Post 07: "Your competitor isn't better. They look better online." (from Reel 04 of the series doc).
// Every part uses a DIFFERENT made-up business with real Unsplash photos (public/photos, free licence):
// cover = florist, headline = cafe, proof = barber, button = dentist, mobile = gym.
// Business A is always the weak site, B the strong one. No real business names or reviews; DEMO tag on all.
const MARKS: MarkDef[][] = [
  [{label: 'A VS B', x: 110}],
  [{label: 'HEADLINE', x: 300}, {label: 'PROOF', x: 780}],
  [{label: 'BUTTON', x: 300}, {label: 'MOBILE', x: 780}],
  [{label: 'VERDICT', x: 540}],
];
const T = 4;
const F: React.FC<{i: number; lastCta?: string; children: React.ReactNode}> = ({i, lastCta, children}) => (
  <Frame i={i} total={T} marks={MARKS} lastCta={lastCta}>
    {children}
  </Frame>
);

const OLD = '#efe9dc';
const OLD_INK = '#2b4c7e';
const Photo: React.FC<{name: string; style?: React.CSSProperties; pos?: string}> = ({name, style, pos = 'center'}) => (
  <Img src={staticFile(`photos/${name}.jpg`)} style={{objectFit: 'cover', objectPosition: pos, display: 'block', ...style}} />
);
const Line: React.FC<{w: string; h?: number; c?: string}> = ({w, h = 10, c = '#e2e8f0'}) => <div style={{width: w, height: h, borderRadius: h / 2, background: c}} />;
const Demo: React.FC<{dark?: boolean}> = ({dark}) => (
  <div style={{position: 'absolute', right: 10, bottom: 8, padding: '2px 6px', borderRadius: 5, background: dark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.45)', fontFamily: MONO, fontSize: 11, letterSpacing: '0.1em', color: dark ? '#6d6759' : 'white'}}>DEMO</div>
);
/* the weak site's look: old nav bar in Times, underlined links */
const OldNav: React.FC<{name: string}> = ({name}) => (
  <div style={{background: OLD_INK, padding: '7px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Times New Roman, serif'}}>
    <span style={{color: 'white', fontSize: 15, fontWeight: 700}}>{name}</span>
    <span style={{color: '#c7d2e4', fontSize: 11, textDecoration: 'underline', display: 'flex', gap: 7}}>
      <span>Home</span><span>About</span><span>Links</span><span>Contact</span>
    </span>
  </div>
);

/* comparison row: word on top, A (weak) left, B (strong) right */
const Row: React.FC<{word: string; biz: string; a: React.ReactNode; b: React.ReactNode; aNote: string; bNote: string}> = ({word, biz, a, b, aNote, bNote}) => {
  const t = useTheme();
  return (
  <div>
    <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12}}>
      <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: '-0.03em', color: t.fg}}>{word}</span>
      <span style={{fontFamily: MONO, fontSize: 17, letterSpacing: '0.14em', color: t.muted}}>{biz}</span>
    </div>
    <div style={{display: 'flex', gap: 22}}>
      {[
        {node: a, ok: false, note: aNote},
        {node: b, ok: true, note: bNote},
      ].map(({node, ok, note}, k) => (
        <div key={k} style={{flex: 1}}>
          <div style={{position: 'relative', height: 200, borderRadius: 20, overflow: 'hidden', background: ok ? '#f8fafc' : OLD, boxShadow: '0 16px 40px rgba(0,0,0,0.4)'}}>
            {node}
            <Demo dark={!ok} />
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 12}}>
            <Mark ok={ok} size={36} />
            <span style={{fontFamily: SANS, fontSize: 23, color: ok ? t.fg : t.muted, fontWeight: ok ? 700 : 400}}>{note}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
  );
};

/* ---------- HEADLINE: cafe ---------- */
const CafeA = () => (
  <div style={{fontFamily: 'Times New Roman, serif'}}>
    <OldNav name="Bramble Cafe" />
    <div style={{display: 'flex', gap: 12, padding: 12}}>
      <Photo name="cafe-brunch" style={{width: 120, height: 110, filter: 'saturate(0.55) contrast(0.85) blur(0.6px)', border: '3px ridge #999'}} />
      <div>
        <div style={{fontSize: 27, fontWeight: 700, color: OLD_INK, lineHeight: 1.05}}>Welcome to our website!</div>
        <div style={{fontSize: 13, color: '#6d6759', marginTop: 8}}>Please have a look around and get in touch.</div>
      </div>
    </div>
  </div>
);
const CafeB = () => (
  <div style={{position: 'relative', height: '100%'}}>
    <Photo name="cafe-latte" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} pos="center 40%" />
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(10,10,12,0.82) 0%, rgba(10,10,12,0.35) 70%, transparent)'}} />
    <div style={{position: 'absolute', left: 18, top: 16, right: 18, fontFamily: SANS}}>
      <div style={{fontWeight: 800, fontSize: 15, color: 'white', opacity: 0.9}}>Bramble Café</div>
      <div style={{fontFamily: SERIF, fontSize: 40, lineHeight: 1, color: 'white', marginTop: 14, width: 270}}>
        Brunch & good coffee, <i style={{color: '#fcd34d'}}>8 till 4.</i>
      </div>
      <div style={{display: 'inline-block', marginTop: 12, padding: '7px 14px', borderRadius: 999, background: 'white', color: '#0c0c0f', fontWeight: 800, fontSize: 14}}>See the menu →</div>
    </div>
  </div>
);

/* ---------- PROOF: barber ---------- */
const BarberA = () => (
  <div style={{fontFamily: 'Times New Roman, serif'}}>
    <OldNav name="Kestrel Barbers" />
    <div style={{display: 'flex', gap: 12, padding: 12}}>
      <div style={{position: 'relative', width: 170, height: 118}}>
        <Photo name="stock-handshake" style={{width: '100%', height: '100%'}} />
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 20, letterSpacing: '0.15em', color: 'rgba(255,255,255,0.8)', transform: 'rotate(-18deg)'}}>STOCK</div>
      </div>
      <div style={{paddingTop: 6}}>
        <div style={{fontSize: 17, color: '#6d6759'}}>Testimonials</div>
        <div style={{fontSize: 14, color: '#9b9586', marginTop: 8, fontStyle: 'italic'}}>No reviews yet.</div>
      </div>
    </div>
  </div>
);
const BarberB = () => (
  <div style={{display: 'flex', height: '100%', fontFamily: SANS}}>
    <div style={{flex: 1, padding: '14px 14px', display: 'flex', flexDirection: 'column', gap: 8}}>
      <div style={{fontWeight: 800, fontSize: 15, color: '#0c0c0f'}}>Kestrel Barbers</div>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{display: 'flex', alignItems: 'center', gap: 8}}>
          <span style={{color: '#f59e0b', fontSize: 15}}>★★★★★</span>
          <Line w={['55%', '45%', '50%'][k]} h={8} />
        </div>
      ))}
      <div style={{marginTop: 'auto', fontSize: 13, fontWeight: 800, color: BLUE}}>Book a cut →</div>
    </div>
    <div style={{width: 210, display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 4, padding: 4}}>
      <Photo name="barber-razor" style={{gridRow: '1 / 3', width: '100%', height: '100%', borderRadius: 10}} pos="center 30%" />
      <Photo name="barber-scissors" style={{width: '100%', height: '100%', borderRadius: 10}} pos="center 30%" />
      <Photo name="barber-chair" style={{width: '100%', height: '100%', borderRadius: 10}} />
    </div>
  </div>
);

/* ---------- BUTTON: dentist ---------- */
const DentistA = () => (
  <div style={{position: 'relative', height: '100%', fontFamily: 'Times New Roman, serif'}}>
    <OldNav name="Larkfield Dental" />
    <div style={{padding: 12, display: 'flex', flexDirection: 'column', gap: 8}}>
      <div style={{fontSize: 17, color: OLD_INK, fontWeight: 700}}>About our practice</div>
      {[92, 80, 88, 60].map((w, k) => (
        <Line key={k} w={`${w}%`} h={8} c="#d8d2c4" />
      ))}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, background: OLD_INK, padding: '7px 12px', fontSize: 10, color: '#c7d2e4'}}>© 2013 · Tel: 0113 000 0000 · Privacy · Sitemap</div>
  </div>
);
const DentistB = () => (
  <div style={{position: 'relative', height: '100%'}}>
    <Photo name="dentist-room" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.15), rgba(255,255,255,0.88) 62%)'}} />
    <div style={{position: 'absolute', left: 14, right: 14, top: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: SANS}}>
      <span style={{fontWeight: 800, fontSize: 15, color: '#0c0c0f', background: 'rgba(255,255,255,0.85)', padding: '3px 8px', borderRadius: 6}}>Larkfield Dental</span>
      <span style={{padding: '6px 12px', borderRadius: 999, background: '#dcfce7', color: '#166534', fontWeight: 800, fontSize: 14}}>☎ Call</span>
    </div>
    <div style={{position: 'absolute', left: 16, right: 16, bottom: 18, height: 58, borderRadius: 999, background: BLUE, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 6px rgba(37,99,235,0.25), 0 12px 30px rgba(37,99,235,0.45)'}}>
      Book a check-up →
    </div>
  </div>
);

/* ---------- MOBILE: gym ---------- */
const GymA = () => (
  <div style={{height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18}}>
    <div style={{width: 112, height: 178, borderRadius: 18, background: '#1f2937', padding: 6, boxSizing: 'border-box'}}>
      <div style={{width: '100%', height: '100%', borderRadius: 12, background: '#fffbe6', overflow: 'hidden', fontFamily: 'Times New Roman, serif'}}>
        <div style={{height: 11, background: OLD_INK}} />
        <div style={{display: 'flex', gap: 3, padding: 3}}>
          <Photo name="gym-barbell" style={{width: 34, height: 26, filter: 'saturate(0.5)'}} />
          <div style={{fontSize: 6, color: OLD_INK, fontWeight: 700, lineHeight: 1.1}}>Welcome to Ironvale Gym website</div>
        </div>
        {[1, 2, 3, 4, 5, 6].map((k) => (
          <div key={k} style={{height: 3, width: `${55 + ((k * 13) % 35)}%`, background: '#d8d2c4', margin: '4px 3px 0'}} />
        ))}
      </div>
    </div>
    <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 28, color: '#b45309', lineHeight: 1.1}}>
      Pinch
      <br />+ zoom?
    </span>
  </div>
);
const GymB = () => (
  <div style={{height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18}}>
    <div style={{width: 112, height: 178, borderRadius: 18, background: '#0b0d12', padding: 6, boxSizing: 'border-box'}}>
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 12, overflow: 'hidden', fontFamily: SANS}}>
        <Photo name="gym-barbell" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} pos="40% center" />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.1), rgba(0,0,0,0.75))'}} />
        <div style={{position: 'absolute', left: 7, right: 7, bottom: 8}}>
          <div style={{fontWeight: 800, fontSize: 13, color: 'white', lineHeight: 1.05}}>Get strong. No contract.</div>
          <div style={{marginTop: 6, height: 20, borderRadius: 999, background: '#facc15', fontWeight: 800, fontSize: 8, color: '#0c0c0f', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Start free trial</div>
        </div>
      </div>
    </div>
    <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 28, color: GREEN, lineHeight: 1.1}}>
      Built
      <br />
      for thumbs
    </span>
  </div>
);

/* ---------- COVER: florist ---------- */
const FloristA = () => (
  <div style={{fontFamily: 'Times New Roman, serif'}}>
    <OldNav name="Wren & Willow Flowers" />
    <div style={{display: 'flex', gap: 12, padding: 12}}>
      <Photo name="florist-bucket" style={{width: 120, height: 104, filter: 'saturate(0.5) contrast(0.85) blur(0.6px)', border: '3px ridge #999'}} />
      <div>
        <div style={{fontSize: 26, fontWeight: 700, color: OLD_INK, lineHeight: 1.05}}>Welcome to our website</div>
        <div style={{fontSize: 13, color: '#6d6759', marginTop: 8}}>Quality service at competitive prices.</div>
      </div>
    </div>
  </div>
);
const FloristB = () => (
  <div style={{position: 'relative', height: '100%'}}>
    <Photo name="florist-bouquet" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} pos="center 35%" />
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.6) 55%, transparent)'}} />
    <div style={{position: 'absolute', left: 18, top: 16, fontFamily: SANS}}>
      <div style={{fontWeight: 800, fontSize: 15, color: '#0c0c0f'}}>Wren & Willow</div>
      <div style={{fontFamily: SERIF, fontSize: 38, lineHeight: 1, color: '#0c0c0f', marginTop: 14, width: 260}}>
        Same-day flowers, <i style={{color: '#be185d'}}>delivered.</i>
      </div>
      <div style={{display: 'inline-block', marginTop: 12, padding: '7px 14px', borderRadius: 999, background: '#be185d', color: 'white', fontWeight: 800, fontSize: 14}}>Order by 2pm →</div>
    </div>
  </div>
);

/* ---------- slides ---------- */
const Slide1: React.FC = () => {
  const t = useTheme();
  return (
  <F i={0}>
    <div style={{position: 'absolute', left: 72, right: 72, top: 190}}>
      <Label>BRANDING</Label>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: '-0.045em', lineHeight: 0.95, color: t.fg, marginTop: 34}}>
        YOUR COMPETITOR
        <br />
        ISN'T <span style={{color: t.bad}}>BETTER.</span>
      </div>
      <Title lead="They just look better" accent="online." size={88} style={{marginTop: 30}} />
      <div style={{display: 'flex', gap: 22, marginTop: 44}}>
        {[
          {tag: 'FLORIST A', ok: false, node: <FloristA />},
          {tag: 'FLORIST B', ok: true, node: <FloristB />},
        ].map(({tag, ok, node}) => (
          <div key={tag} style={{flex: 1}}>
            <div style={{fontFamily: MONO, fontSize: 18, letterSpacing: '0.16em', color: ok ? t.good : t.bad, marginBottom: 10}}>{tag}</div>
            <div style={{position: 'relative', height: 190, borderRadius: 20, overflow: 'hidden', background: ok ? '#f8fafc' : OLD, boxShadow: '0 16px 40px rgba(0,0,0,0.4)'}}>
              {node}
              <Demo dark={!ok} />
            </div>
          </div>
        ))}
      </div>
    </div>
  </F>
  );
};

const Slide2: React.FC = () => (
  <F i={1}>
    <div style={{position: 'absolute', left: 72, right: 72, top: 172, display: 'flex', flexDirection: 'column', gap: 34}}>
      <Row word="HEADLINE." biz="CAFÉ" a={<CafeA />} b={<CafeB />} aNote='"Welcome!" says nothing' bNote="What, and when, instantly" />
      <Row word="PROOF." biz="BARBER" a={<BarberA />} b={<BarberB />} aNote="Stock photo, no reviews" bNote="Reviews + real cuts" />
    </div>
  </F>
);

const Slide3: React.FC = () => (
  <F i={2}>
    <div style={{position: 'absolute', left: 72, right: 72, top: 172, display: 'flex', flexDirection: 'column', gap: 34}}>
      <Row word="BUTTON." biz="DENTIST" a={<DentistA />} b={<DentistB />} aNote="Phone number lost in footer" bNote="One clear button + call" />
      <Row word="MOBILE." biz="GYM" a={<GymA />} b={<GymB />} aNote="Desktop squeezed onto a phone" bNote="Easy with one thumb" />
    </div>
  </F>
);

const Slide4: React.FC = () => {
  const t = useTheme();
  return (
  <F i={3} lastCta='DM "WEBSITE" ↓'>
    <div style={{position: 'absolute', left: 72, right: 72, top: 190}}>
      <Label>THE VERDICT</Label>
      <Title lead="They chose on" accent="looks." size={112} style={{marginTop: 28}} />
      <Body style={{marginTop: 24, width: 900}}>
        Florist, café, barber, dentist, gym. Same story every time. <Em>The customer never calls to find out who's actually better.</Em>
      </Body>
      <Panel style={{display: 'flex', alignItems: 'center', gap: 30, marginTop: 40, padding: '28px 32px'}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: '-0.05em', color: t.accent, lineHeight: 1}}>46%</div>
        <div style={{fontFamily: SANS, fontSize: 25, lineHeight: 1.35, color: t.muted}}>
          of people in a Stanford study mentioned a site's <Em>design or look</Em> when judging if it was credible.
        </div>
      </Panel>
      <div style={{marginTop: 26, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 30px', borderRadius: 26, background: 'white'}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 32, color: '#0c0c0f', lineHeight: 1.15}}>
          Better business than
          <br />
          your website looks?
        </div>
        <div style={{padding: '16px 26px', borderRadius: 16, background: BLUE, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 28}}>DM "WEBSITE"</div>
      </div>
    </div>
  </F>
  );
};

// blurred background photo per slide for the 'photo' theme
const BG_PHOTOS = ['florist-bouquet', 'cafe-latte', 'dentist-room', 'barber-chair'];
export const CompetitorSlide: React.FC<{n: number; theme?: ThemeName}> = ({n, theme = 'ink'}) => (
  <ThemeProvider theme={theme} photos={BG_PHOTOS}>
    {[<Slide1 key={1} />, <Slide2 key={2} />, <Slide3 key={3} />, <Slide4 key={4} />][n]}
  </ThemeProvider>
);
