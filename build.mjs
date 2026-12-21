// 把 src/ 裡的每個 .ts 轉成 js/ 裡同名的 .js（不合併），瀏覽器用 ES modules 直接載入
import { build } from 'esbuild';
import { readdirSync, statSync, rmSync, mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

// 版本（v1.0.0 這種）：原始碼有改動就把最後一個數字加 1，記在 version.json，寫成 src/version.ts 給畫面右下角的浮水印用
import { existsSync } from 'node:fs';
{
  const files = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : p.endsWith('.ts') && !p.endsWith('version.ts') ? [p] : []; });
  const h = createHash('sha1'); h.update(readFileSync('index.html', 'utf8').replace(/js\/main\.js(\?v=\w+)?/, 'js/main.js')); for (const p of files('src').sort()) h.update(readFileSync(p));
  const sum = h.digest('hex'), V = existsSync('version.json') ? JSON.parse(readFileSync('version.json', 'utf8')) : { version: '1.0.0', hash: '' };
  if (V.hash && V.hash !== sum) { const n = V.version.split('.').map(Number); n[2]++; V.version = n.join('.'); }
  V.hash = sum; writeFileSync('version.json', JSON.stringify(V) + '\n');
  writeFileSync('src/version.ts', `// 由 build.mjs 產生，不要手改（要改版本去改 version.json）\nexport const VERSION = '${V.version}';\n`);
  console.log('version v' + V.version);
}
const walk = dir => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.ts') ? [p] : []; });
rmSync('js', { recursive: true, force: true });
mkdirSync('js', { recursive: true });
await build({ entryPoints: walk('src'), outdir: 'js', outbase: 'src', format: 'esm', target: 'es2020', bundle: false, sourcemap: true, logLevel: 'warning' });
copyFileSync('node_modules/peerjs/dist/peerjs.min.js', 'js/peerjs.min.js');

// 版本號：原始碼一改就變。寫進每個 import 的網址和 index.html，瀏覽器就不會把新舊檔案混在一起用
const jsFiles = dir => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? jsFiles(p) : p.endsWith('.js') && !p.endsWith('.min.js') ? [p] : []; });
const html = readFileSync('index.html', 'utf8').replace(/js\/main\.js(\?v=\w+)?/, 'js/main.js');
const h = createHash('sha1'); h.update(html); for (const p of walk('src').sort()) h.update(readFileSync(p));
const ver = h.digest('hex').slice(0, 10);
for (const p of jsFiles('js')) writeFileSync(p, readFileSync(p, 'utf8').replace(/(from\s*"\.{1,2}\/[^"?]+\.js)"/g, `$1?v=${ver}"`).replace(/(import\s*"\.{1,2}\/[^"?]+\.js)"/g, `$1?v=${ver}"`));
writeFileSync('index.html', html.replace('js/main.js', `js/main.js?v=${ver}`));
console.log('built js/  v=' + ver);
