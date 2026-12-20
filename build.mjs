// 把 src/ 裡的每個 .ts 轉成 js/ 裡同名的 .js（不合併），瀏覽器用 ES modules 直接載入
import { build } from 'esbuild';
import { readdirSync, statSync, rmSync, mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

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
