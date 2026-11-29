// cloud render helper for github actions. modes:
//   node .render/render.mjs frames <composition> <entry>          -> prints durationInFrames
//   node .render/render.mjs chunk <composition> <entry> <i> <n>    -> out-chunks/chunk-<i>.mp4 (muted)
//   node .render/render.mjs audio <composition> <entry>            -> out-chunks/audio.aac
import {bundle} from '@remotion/bundler';
import {selectComposition, renderMedia} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [mode, id, entry = 'src/index.ts', iStr = '0', nStr = '1'] = process.argv.slice(2);
fs.mkdirSync('out-chunks', {recursive: true});

const serveUrl = await bundle({entryPoint: path.resolve(entry), publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id});
const total = composition.durationInFrames;

if (mode === 'frames') {
  console.log(total);
  process.exit(0);
}

const log = (p) => process.stdout.write(`\r${mode} ${Math.round(p.progress * 100)}%`);

if (mode === 'audio') {
  await renderMedia({composition, serveUrl, codec: 'aac', outputLocation: 'out-chunks/audio.aac', onProgress: log});
} else if (mode === 'chunk') {
  const i = Number(iStr), n = Number(nStr);
  const size = Math.ceil(total / n);
  const start = i * size;
  const end = Math.min(total, start + size) - 1;
  if (start > end) { console.log('empty chunk'); process.exit(0); }
  console.log(`frames ${start}-${end} of ${total}`);
  await renderMedia({
    composition, serveUrl, codec: 'h264', muted: true, frameRange: [start, end],
    outputLocation: `out-chunks/chunk-${String(i).padStart(3, '0')}.mp4`, onProgress: log,
  });
}
console.log('\ndone');
