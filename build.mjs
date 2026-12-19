// 把 src/ 裡的每個 .ts 轉成 js/ 裡同名的 .js（不合併），瀏覽器用 ES modules 直接載入
import { build } from 'esbuild';
import { readdirSync, statSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';

const walk = dir => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.ts') ? [p] : []; });
rmSync('js', { recursive: true, force: true });
mkdirSync('js', { recursive: true });
await build({ entryPoints: walk('src'), outdir: 'js', outbase: 'src', format: 'esm', target: 'es2020', bundle: false, sourcemap: true, logLevel: 'warning' });
copyFileSync('node_modules/peerjs/dist/peerjs.min.js', 'js/peerjs.min.js');
console.log('built js/');
