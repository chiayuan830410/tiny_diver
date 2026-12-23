// 把 src/ 裡的每個 .ts 轉成 js/ 裡同名的 .js（不合併），瀏覽器用 ES modules 直接載入
import { build } from 'esbuild';
import { readdirSync, statSync, rmSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';

// 版本（v1.0.231 這種）：前兩個數字寫在 package.json 的 release，由人決定什麼時候進位；
// 最後一個數字是 git 的 commit 數，不用記在檔案裡，所以兩個人同時開發也不會互相衝突（規格 12「版本號」）。
// 這個版本寫進每個 import 的網址和 index.html（瀏覽器就不會把新舊檔案混在一起用），畫面右下角的浮水印也顯示它
const VER = `${JSON.parse(readFileSync('package.json', 'utf8')).release}.${execSync('git rev-list --count HEAD', { encoding: 'utf8' }).trim()}`;
if (!/^\d+\.\d+\.\d+$/.test(VER)) throw new Error(`版本號算不出來：${VER}（package.json 要有 release，而且要在完整的 git 目錄裡 build）`);
const walk = (dir: string): string[] => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.ts') ? [p] : []; });
rmSync('js', { recursive: true, force: true });
mkdirSync('js', { recursive: true });
writeFileSync('js/version.json', JSON.stringify({ version: VER }) + '\n');   // 測試和工具從這裡讀現在是哪一版
await build({ entryPoints: walk('src'), outdir: 'js', outbase: 'src', format: 'esm', target: 'es2020', bundle: false, sourcemap: true, logLevel: 'warning' });
{   // PeerJS 的 reliable:false 只有「不照順序」，還是會重傳；補上 maxRetransmits:0 才是掉了就算了（規格 1「兩條通道」）
  const src = readFileSync('node_modules/peerjs/dist/peerjs.min.js', 'utf8'), from = 'r={ordered:!!e.reliable}', to = 'r=e.reliable?{ordered:!0}:{ordered:!1,maxRetransmits:0}';
  if (!src.includes(from)) throw new Error('peerjs.min.js 的寫法變了，補不上 maxRetransmits');
  writeFileSync('js/peerjs.min.js', src.replace(from, to));
}

const jsFiles = (dir: string): string[] => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? jsFiles(p) : p.endsWith('.js') && !p.endsWith('.min.js') ? [p] : []; });
const html = readFileSync('index.html', 'utf8').replace(/js\/main\.js(\?v=[\w.]+)?/, 'js/main.js');
const ver = VER;
for (const p of jsFiles('js')) writeFileSync(p, readFileSync(p, 'utf8').replace(/(from\s*"\.{1,2}\/[^"?]+\.js)"/g, `$1?v=${ver}"`).replace(/(import\s*"\.{1,2}\/[^"?]+\.js)"/g, `$1?v=${ver}"`));
writeFileSync('index.html', html.replace('js/main.js', `js/main.js?v=${ver}`));
console.log('built js/  v' + ver);
