// 產生整個網站到 dist/（不進 repo）：src/ 的每個 .ts 轉成 dist/js/ 裡同名的 .js（不合併，瀏覽器用 ES modules 直接載入），
// 再把 index.html 和圖、字型這些靜態檔複製過去。repo 裡的檔案 build 完不會被改到，兩個人同時開發才不會在成品上衝突
import { build } from 'esbuild';
import { readdirSync, statSync, rmSync, mkdirSync, readFileSync, writeFileSync, cpSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { dexInfo } from './tools/dex.ts';

// 版本（v2.0.7 這種）：前兩個數字寫在 package.json 的 release，由人決定什麼時候進位；
// 最後一個數字是「release 那一行上次被改之後」有幾個 commit，所以一進位就從頭數，也不用記在檔案裡（規格 12「版本號」）。
// 這個版本寫進每個 import 的網址和 index.html（瀏覽器就不會把新舊檔案混在一起用），畫面右下角的浮水印也顯示它
const git = (cmd: string) => execSync('git ' + cmd, { encoding: 'utf8' }).trim();
const RELEASE: string = JSON.parse(readFileSync('package.json', 'utf8')).release;
const since = git(`log -1 --format=%H -S"\\"release\\": \\"${RELEASE}\\"" -- package.json`);   // 把 release 改成現在這個值的那個 commit；還沒 commit 就是空的
const VER = `${RELEASE}.${since ? git(`rev-list --count ${since}..HEAD`) : '0'}`;
if (!/^\d+\.\d+\.\d+$/.test(VER)) throw new Error(`版本號算不出來：${VER}（package.json 要有 release，而且要在完整的 git 目錄裡 build）`);
const walk = (dir: string): string[] => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.ts') ? [p] : []; });
const OUT = 'dist';
const STATIC = ['manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'assets'];   // 網站用到的靜態檔；多了新的檔案或資料夾要加在這裡
rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${OUT}/js`, { recursive: true });
writeFileSync(`${OUT}/js/version.json`, JSON.stringify({ version: VER }) + '\n');   // 測試和工具從這裡讀現在是哪一版
writeFileSync(`${OUT}/js/dex.json`, JSON.stringify(dexInfo()));
await build({ entryPoints: walk('src'), outdir: `${OUT}/js`, outbase: 'src', format: 'esm', target: 'es2020', bundle: false, sourcemap: true, logLevel: 'warning' });
{   // PeerJS 的 reliable:false 只有「不照順序」，還是會重傳；補上 maxRetransmits:0 才是掉了就算了（規格 1「兩條通道」）
  const src = readFileSync('node_modules/peerjs/dist/peerjs.min.js', 'utf8'), from = 'r={ordered:!!e.reliable}', to = 'r=e.reliable?{ordered:!0}:{ordered:!1,maxRetransmits:0}';
  if (!src.includes(from)) throw new Error('peerjs.min.js 的寫法變了，補不上 maxRetransmits');
  writeFileSync(`${OUT}/js/peerjs.min.js`, src.replace(from, to));
}

const jsFiles = (dir: string): string[] => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? jsFiles(p) : p.endsWith('.js') && !p.endsWith('.min.js') ? [p] : []; });
for (const p of jsFiles(`${OUT}/js`)) writeFileSync(p, readFileSync(p, 'utf8').replace(/(from\s*"\.{1,2}\/[^"?]+\.js)"/g, `$1?v=${VER}"`).replace(/(import\s*"\.{1,2}\/[^"?]+\.js)"/g, `$1?v=${VER}"`));
const html = readFileSync('index.html', 'utf8');
if (!html.includes('src="js/main.js"')) throw new Error('index.html 裡找不到 src="js/main.js"，版本號寫不進去');
writeFileSync(`${OUT}/index.html`, html.replace('src="js/main.js"', `src="js/main.js?v=${VER}"`));
for (const f of STATIC) cpSync(f, `${OUT}/${f}`, { recursive: true });
console.log(`built ${OUT}/  v${VER}`);
