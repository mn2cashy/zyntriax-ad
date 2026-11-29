// COMP=<CompositionId> node scripts/stills.mjs out/_working/sheet 30 120 450 ...   (frames; SCALE=0.4 default)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path';
const [dir, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {chromiumOptions: {gl: 'angle'}});
const composition = await selectComposition({serveUrl, id: process.env.COMP, puppeteerInstance: browser, chromiumOptions: {gl: 'angle'}});
for (const f of frames) {
  const t = Date.now();
  await renderStill({serveUrl, composition, frame: Number(f), output: `${dir}/f${String(f).padStart(5, '0')}.png`, scale: Number(process.env.SCALE || 0.4), puppeteerInstance: browser, chromiumOptions: {gl: 'angle'}, timeoutInMilliseconds: 120000});
  console.log(f, Date.now() - t, 'ms');
}
await browser.close({silent: true});
