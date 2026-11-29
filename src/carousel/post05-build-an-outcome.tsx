import React from 'react';
import {Frame, Label, Title, Body, Em, RED, SANS, MONO, SERIF, BLUE, BLUE_LT, PAPER, MUTED, MarkDef} from './kit';

// Post 05: "Don't build a website. Build an outcome." (from Reel 03 of the series doc), 4 slides.
// Mock sites are the fictional Brightwell Plumbing with placeholder content, no real reviews.
const MARKS: MarkDef[][] = [
  [{label: 'START', x: 110}],
  [{label: 'LEADS', x: 300}, {label: 'BOOKINGS', x: 780}],
  [{label: 'SALES', x: 300}, {label: 'TRUST', x: 780}],
  [{label: 'OUTCOME', x: 540}],
];
const T = 4;
const F: React.FC<{i: number; lastCta?: string; children: React.ReactNode}> = ({i, lastCta, children}) => (
  <Frame i={i} total={T} marks={MARKS} lastCta={lastCta}>
    {children}
  </Frame>
);

/* ---------- mini website mockups: same page, only the key element changes ---------- */
const Glow: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{borderRadius: 14, boxShadow: `0 0 0 4px ${BLUE}, 0 0 26px rgba(37,99,235,0.7)`, ...style}}>{children}</div>
);
const Line: React.FC<{w: string; h?: number}> = ({w, h = 9}) => <div style={{width: w, height: h, borderRadius: h / 2, background: '#e2e8f0'}} />;

const MiniSite: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'relative', height: 250, borderRadius: 18, background: '#f8fafc', overflow: 'hidden', padding: '14px 16px', boxSizing: 'border-box', fontFamily: SANS}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12}}>
      <span style={{fontWeight: 800, fontSize: 17, color: '#0c0c0f'}}>
        Brightwell<span style={{color: BLUE}}>.</span>
      </span>
      <span style={{width: 50, height: 8, borderRadius: 4, background: '#e2e8f0'}} />
    </div>
    {children}
    <div style={{position: 'absolute', right: 8, bottom: 6, fontFamily: MONO, fontSize: 9, letterSpacing: '0.1em', color: '#94a3b8'}}>DEMO</div>
  </div>
);

const LeadsMock = () => (
  <MiniSite>
    <Line w="70%" h={12} />
    <div style={{height: 8}} />
    <Glow style={{padding: 10, background: 'white'}}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 7}}>
        {['Name', 'Phone'].map((p) => (
          <div key={p} style={{height: 26, borderRadius: 7, border: '1.5px solid #e2e8f0', fontSize: 13, color: '#94a3b8', display: 'flex', alignItems: 'center', paddingLeft: 8}}>{p}</div>
        ))}
        <div style={{display: 'flex', gap: 7}}>
          <div style={{flex: 1, height: 30, borderRadius: 999, background: BLUE, color: 'white', fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Send enquiry</div>
          <div style={{width: 74, height: 30, borderRadius: 999, background: '#dcfce7', color: '#166534', fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>☎ Call</div>
        </div>
      </div>
    </Glow>
  </MiniSite>
);

const BookingsMock = () => (
  <MiniSite>
    <Line w="60%" h={12} />
    <div style={{height: 8}} />
    <Glow style={{padding: 10, background: 'white'}}>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 8}}>
        {Array.from({length: 14}).map((_, k) => (
          <div key={k} style={{height: 18, borderRadius: 5, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: k === 9 ? BLUE : '#f1f5f9', color: k === 9 ? 'white' : '#64748b', fontWeight: 700}}>{k + 10}</div>
        ))}
      </div>
      <div style={{display: 'flex', gap: 5}}>
        {['9:00', '11:30', '14:00'].map((t, k) => (
          <div key={t} style={{flex: 1, height: 24, borderRadius: 999, fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', background: k === 1 ? BLUE : 'white', color: k === 1 ? 'white' : '#334155', border: k === 1 ? 'none' : '1.5px solid #e2e8f0'}}>{t}</div>
        ))}
      </div>
    </Glow>
  </MiniSite>
);

const SalesMock = () => (
  <MiniSite>
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8}}>
      {[0, 1].map((k) => (
        <div key={k} style={{borderRadius: 10, background: 'white', padding: 7, boxShadow: '0 2px 8px rgba(15,23,42,0.06)'}}>
          <div style={{height: 54, borderRadius: 7, background: k ? 'linear-gradient(135deg,#e0e7ff,#c7d2fe)' : 'linear-gradient(135deg,#dbeafe,#93c5fd)'}} />
          <div style={{fontSize: 11, fontWeight: 700, color: '#0c0c0f', marginTop: 5}}>{k ? 'Service plan' : 'Boiler check'}</div>
          <div style={{fontSize: 12, fontWeight: 800, color: BLUE}}>£{k ? '12/mo' : '79'}</div>
        </div>
      ))}
    </div>
    <div style={{height: 10}} />
    <Glow style={{height: 36, borderRadius: 999, background: BLUE, color: 'white', fontWeight: 800, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Checkout · 2 items →</Glow>
  </MiniSite>
);

const TrustMock = () => (
  <MiniSite>
    <Glow style={{padding: 9, background: 'white'}}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
        {[0, 1].map((k) => (
          <div key={k} style={{display: 'flex', gap: 8, alignItems: 'center'}}>
            <div style={{width: 26, height: 26, borderRadius: 13, background: '#e2e8f0', flexShrink: 0}} />
            <div style={{flex: 1}}>
              <div style={{color: '#f59e0b', fontSize: 11, lineHeight: 1}}>★★★★★</div>
              <div style={{height: 6}} />
              <Line w={k ? '70%' : '90%'} h={7} />
            </div>
          </div>
        ))}
      </div>
    </Glow>
    <div style={{height: 9}} />
    <div style={{display: 'flex', gap: 6}}>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{flex: 1, height: 52, borderRadius: 8, background: ['#cbd5e1', '#bfdbfe', '#c7d2fe'][k]}} />
      ))}
    </div>
    <div style={{fontSize: 10, color: '#64748b', marginTop: 5, fontWeight: 700}}>Our recent work · Gas Safe registered</div>
  </MiniSite>
);

const GoalCard: React.FC<{goal: string; mock: React.ReactNode; needs: string[]; watch: string}> = ({goal, mock, needs, watch}) => (
  <div style={{flex: 1, padding: 22, borderRadius: 28, background: 'rgba(15,18,28,0.85)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', gap: 16}}>
    <div style={{fontFamily: MONO, fontSize: 18, letterSpacing: '0.16em', color: MUTED}}>I NEED MORE</div>
    <div style={{fontFamily: SERIF, fontSize: 64, lineHeight: 0.9, color: PAPER, marginTop: -8}}>
      <i style={{color: BLUE_LT}}>{goal}</i>
    </div>
    {mock}
    <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
      {needs.map((n) => (
        <div key={n} style={{fontFamily: SANS, fontSize: 23, color: PAPER, display: 'flex', gap: 10}}>
          <span style={{color: BLUE_LT}}>→</span>
          {n}
        </div>
      ))}
    </div>
    <div style={{marginTop: 'auto', fontFamily: MONO, fontSize: 16, letterSpacing: '0.08em', color: MUTED}}>
      WATCH: <span style={{color: BLUE_LT}}>{watch}</span>
    </div>
  </div>
);

/* ---------- slides ---------- */
const Slide1: React.FC = () => (
  <F i={0}>
    <div style={{position: 'absolute', left: 72, right: 72, top: 190}}>
      <Label>WEBSITE STRATEGY</Label>
      <div style={{position: 'relative', display: 'inline-block', marginTop: 40}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 80, letterSpacing: '-0.04em', color: 'rgba(255,255,255,0.55)', lineHeight: 1}}>"I just need a website."</div>
        <div style={{position: 'absolute', left: -14, right: -14, top: '50%', height: 12, marginTop: -6, borderRadius: 6, background: RED, transform: 'rotate(-3deg)', boxShadow: `0 6px 24px ${RED}88`}} />
      </div>
      <Title lead="Don't build a website." accent="" size={96} style={{marginTop: 60}} />
      <Title lead="Build an" accent="outcome." size={128} style={{marginTop: 6, lineHeight: 0.95, whiteSpace: 'nowrap'}} />
      <Body style={{marginTop: 34, width: 820}}>
        Before you pay anyone to build anything, <Em>decide what it's for.</Em>
      </Body>
    </div>
  </F>
);

const Slide2: React.FC = () => (
  <F i={1}>
    <div style={{position: 'absolute', left: 72, right: 72, top: 176}}>
      <Title lead="What should it" accent="do?" size={84} />
      <div style={{display: 'flex', gap: 26, marginTop: 30, height: 620}}>
        <GoalCard goal="Leads" mock={<LeadsMock />} needs={['A short enquiry form', 'A click-to-call button', 'Your offer on screen one']} watch="ENQUIRIES SENT" />
        <GoalCard goal="Bookings" mock={<BookingsMock />} needs={['A calendar, two taps max', 'Free times visible', 'A clear confirmation']} watch="BOOKINGS MADE" />
      </div>
    </div>
  </F>
);

const Slide3: React.FC = () => (
  <F i={2}>
    <div style={{position: 'absolute', left: 72, right: 72, top: 176}}>
      <Title lead="Same site," accent="different job." size={84} />
      <div style={{display: 'flex', gap: 26, marginTop: 30, height: 620}}>
        <GoalCard goal="Sales" mock={<SalesMock />} needs={['Clear product pages', 'A fast checkout', 'Delivery + returns info']} watch="ORDERS COMPLETED" />
        <GoalCard goal="Trust" mock={<TrustMock />} needs={['Reviews near the top', 'Real photos of your work', 'Contact details visible']} watch="CONTACT PAGE VISITS" />
      </div>
    </div>
  </F>
);

const Slide4: React.FC = () => (
  <F i={3} lastCta="COMMENT YOURS ↓">
    <div style={{position: 'absolute', left: 72, right: 72, top: 190}}>
      <Label>YOUR BRIEF</Label>
      <Title lead="Your goal decides" accent="your design." size={96} style={{marginTop: 30}} />
      <Body style={{marginTop: 26, width: 900}}>
        Without one, a website is just a <Em>very expensive brochure.</Em>
      </Body>
      <div style={{marginTop: 46, padding: '38px 40px', borderRadius: 30, background: 'white', boxShadow: '0 40px 90px rgba(0,0,0,0.5)'}}>
        <div style={{fontFamily: MONO, fontSize: 18, letterSpacing: '0.16em', color: '#64748b'}}>FINISH THIS SENTENCE</div>
        <div style={{fontFamily: SERIF, fontSize: 62, lineHeight: 1.08, color: '#0c0c0f', marginTop: 12}}>
          After someone visits my website, I want them to{' '}
          <span style={{display: 'inline-block', width: 230, borderBottom: `6px solid ${BLUE}`, transform: 'translateY(-8px)'}} />.
        </div>
        <div style={{display: 'flex', gap: 12, marginTop: 26}}>
          {['Call', 'Book', 'Buy', 'Trust you'].map((c) => (
            <div key={c} style={{padding: '10px 22px', borderRadius: 999, background: '#eff6ff', color: BLUE, fontFamily: SANS, fontWeight: 800, fontSize: 26}}>{c}</div>
          ))}
        </div>
      </div>
    </div>
  </F>
);

export const OutcomeSlide: React.FC<{n: number}> = ({n}) => [<Slide1 key={1} />, <Slide2 key={2} />, <Slide3 key={3} />, <Slide4 key={4} />][n];
