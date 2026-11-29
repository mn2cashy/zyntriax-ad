// Render many Still compositions in one go (bundles once, reuses one browser).
//   node scripts/render_stills.mjs <outDir> <Id>=<file.png> [<Id>=<file.png> ...]
// e.g. node scripts/render_stills.mjs "out/x" Post07-paper-Slide1="paper/slide 1.png"
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';

const [outDir, ...pairs] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome');
for (const pair of pairs) {
  const i = pair.indexOf('=');
  const id = pair.slice(0, i);
  const output = path.join(outDir, pair.slice(i + 1));
  fs.mkdirSync(path.dirname(output), {recursive: true});
  const t = Date.now();
  const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser});
  await renderStill({serveUrl, composition, output, puppeteerInstance: browser, timeoutInMilliseconds: 120000});
  console.log(id, '->', output, Date.now() - t, 'ms');
}
await browser.close({silent: true});
