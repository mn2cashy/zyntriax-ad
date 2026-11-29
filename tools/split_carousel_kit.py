"""One-off refactor: split src/Carousel.tsx into a reusable kit + the Post 04 slides."""
import os

ROOT = os.path.join(os.path.dirname(__file__), '..')
P = lambda *a: os.path.join(ROOT, *a)

src = open(P('src', 'Carousel.tsx'), encoding='utf-8').read()
b = src.index('/* ---------- stopwatch ---------- */')
kit = open(P('tools', 'kit_template.tsx'), encoding='utf-8').read()
os.makedirs(P('src', 'carousel'), exist_ok=True)
open(P('src', 'carousel', 'kit.tsx'), 'w', encoding='utf-8').write(kit)

head = """import React from 'react';
import {Frame, Label, Mark, S, RED, GREEN, SERIF, SANS, MONO, BLUE, BLUE_LT, PAPER, MUTED, MarkDef} from './kit';

// Post 04: "Your homepage has 5 seconds" (4 slides)
const MARKS: MarkDef[][] = [
  [{label: '0s', x: 90}],
  [{label: '1s', x: 300}, {label: '2s', x: 780}],
  [{label: '3s', x: 300}, {label: '4s', x: 780}],
  [{label: '5s', x: 540}],
];
const T = 4;
const F: React.FC<{i: number; children: React.ReactNode}> = ({i, children}) => (
  <Frame i={i} total={T} marks={MARKS}>
    {children}
  </Frame>
);

"""
post = src[b:]
for i, tl in enumerate(['[0, 0]', '[0, 2]', '[2, 4]', '[4, 5]']):
    post = post.replace('<Frame i={%d} tl={%s}>' % (i, tl), '<F i={%d}>' % i)
post = post.replace('</Frame>', '</F>')
post = post.replace('export const CarouselSlide: React.FC<{n: number}>', 'export const HomepageSlide: React.FC<{n: number}>')
open(P('src', 'carousel', 'post04-homepage-5-seconds.tsx'), 'w', encoding='utf-8').write(head + post)
os.remove(P('src', 'Carousel.tsx'))

r = open(P('src', 'Root.tsx'), encoding='utf-8').read()
r = r.replace("import {CarouselSlide} from './Carousel';",
              "import {HomepageSlide} from './carousel/post04-homepage-5-seconds';\nimport {OutcomeSlide} from './carousel/post05-build-an-outcome';")
r = r.replace("""    {[0, 1, 2, 3].map((n) => (
      <Still key={n} id={`Slide${n + 1}`} component={CarouselSlide} defaultProps={{n}} width={1080} height={1080} />
    ))}""", """    {[0, 1, 2, 3].map((n) => (
      <Still key={`h${n}`} id={`Post04-Slide${n + 1}`} component={HomepageSlide} defaultProps={{n}} width={1080} height={1080} />
    ))}
    {[0, 1, 2, 3].map((n) => (
      <Still key={`o${n}`} id={`Post05-Slide${n + 1}`} component={OutcomeSlide} defaultProps={{n}} width={1080} height={1080} />
    ))}""")
open(P('src', 'Root.tsx'), 'w', encoding='utf-8').write(r)
print('ok')
