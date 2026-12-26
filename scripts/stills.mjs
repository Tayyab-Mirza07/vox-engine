// Contact-sheet helper: node scripts/stills.mjs <Composition> <outDir> <frame> [frame…] — bundles once, renders JPEG stills.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [id, out, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.tsx')});
const browserExecutable = '/opt/pw-browsers/chromium';
const composition = await selectComposition({serveUrl, id, browserExecutable});
for (const fr of frames) {
  await renderStill({serveUrl, composition, frame: Number(fr), output: path.join(out, `${id}-${String(fr).padStart(5, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 70, scale: 0.4, browserExecutable});
  console.log('still', fr);
}
