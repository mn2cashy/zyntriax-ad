# Zyntriax carousel template (image posts)

Approved house style for Instagram / X image posts. Square 1080x1080, 4 slides per post.

## Look
- Ink background `#07080c` with soft blue glow and a faint 60px grid
- Top left: sharp 3D Z (Fusion 360 render, `public/zspin/z030.png`) + "Zyntriax" in Instrument Serif
- Top right: `01 / 04` counter in JetBrains Mono
- Headlines: Instrument Serif, white lead + *italic blue tail* (`Title` component)
- Body: Hanken Grotesk, muted grey with white bold emphasis (`Body`, `Em`)
- Small pill labels in mono caps (`Label`), green tick / red cross badges (`Mark`)
- Bottom: one blue progress line that runs across every slide and joins up on swipe.
  Each slide shows only its own marks at fixed x positions (e.g. 1s/2s at x=300/780).
- Footer: `@ZYNTRIAX` left, `SWIPE ->` right (last slide: `SAVE THIS` or `COMMENT YOURS`)
- Colours: blue `#2563eb`, light blue `#60a5fa`, red `#ff4d5e`, green `#22c55e`
- Demo sites use the fictional Brightwell Plumbing with a small DEMO tag. No invented reviews.

## Files
- `src/carousel/kit.tsx`: the template (Frame, Title, Body, Em, Label, Mark, colours)
- `src/carousel/post04-homepage-5-seconds.tsx`: example post (stopwatch)
- `src/carousel/post05-build-an-outcome.tsx`: example post (goal cards with mini sites)
- `src/Root.tsx`: registers each slide as a Still, ids `PostNN-SlideN`

## Making a new post
1. Copy a post file to `src/carousel/postNN-topic.tsx`. Set its `MARKS` (progress labels per slide) and write 4 slides inside `<F i={n}>`.
2. Register it in `src/Root.tsx` like the others.
3. Render:
   ```
   npx remotion still src/index.ts PostNN-Slide1 "out/Post NN - Carousel - Topic/slide 1.png"
   ```
   (repeat for slides 2-4)
4. Add `caption.txt` to the post folder: Instagram caption + hashtags (5-10, topic-specific), first comment, alt text per slide, and an X version under 280 characters with 2 hashtags.

Source scripts: `Downloads/Zyntriax 10-Reel Content Series.docx` (Reels 1-3 used so far).
