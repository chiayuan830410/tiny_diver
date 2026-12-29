// 產生 SPEC.md 8.5 的物種清單表（<!-- species:start --> 到 <!-- species:end --> 之間）。執行：npm run table
// 每一欄只有一個來源，要改就改來源再重跑，不要手改表：
//   順序、中文名、金額、暫時不出現  ← src/species.ts、src/parked.ts
//   常見名稱、學名、體型、深度、棲地、食物、群性、對人、其他習性、遊戲裡的規則  ← tools/info/info.json
//   日夜  ← tools/diel/diel.json      睡覺方式、黏液繭、睡覺時間  ← tools/sleep/sleep.json
//   有海流的時候  ← tools/flow/flow.json
//   顏色變化  ← research/looks/colors-*.json（重畫時逐種查的）
//   分組  ← tools/scope/keep.json（遊戲裡的 200 種和分組）
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { lookup, num, readJson, keepGroups } from './format.ts';

type Text = string | null | undefined;
type Info = Partial<Record<'sci' | 'common' | 'size' | 'depth' | 'depth_usual' | 'habitat' | 'diet' | 'social' | 'human' | 'other' | 'raw' | 'iucn' | 'rules', string | null>>;
type Diel = { key: string; act: string; conf?: string; day_visible?: boolean | null };
type Sleep = { mode: string; time?: Text; where?: Text; level?: Text; cocoon?: { text: string; level: string } };
type Flow = { key: string; act: string; share?: number; level: string | null; of?: string; basis: string };
type Look = { key: string; changes: string[]; note?: Text; drawn?: Text };
const byKey = <T extends { key: string }>(list: T[]) => new Map(list.map(x => [x.key, x]));

const INFO = readJson('tools/info/info.json') as Record<string, Info>;
const DIEL = byKey(readJson('tools/diel/diel.json') as Diel[]);
const SLEEP = readJson('tools/sleep/sleep.json') as Record<string, Sleep>;
const FLOW = byKey(readJson('tools/flow/flow.json') as Flow[]);
const LOOKS = byKey(readdirSync('research/looks').filter(f => /^colors-.*\.json$/.test(f)).sort().flatMap(f => readJson('research/looks/' + f) as Look[]));
const PARKED = new Set([...readFileSync('src/parked.ts', 'utf8').split('new Set')[1].matchAll(/"(\w+)"/g)].map(m => m[1]));
const SP = [...readFileSync('src/species.ts', 'utf8').matchAll(/^\s*\{ key: '([^']+)',[^\n]*?name: '([^']+)',[^\n]*?fine: ([\d.]+)/gm)].map(([, key, name, fine]) => ({ key, name, fine: +fine }));

const CHANGE = { fast: '很快變色', daynight: '白天和晚上不同', age: '幼體和成體不同', sex: '雌雄不同', morphs: '有不同的體色型' };
const CONF: Record<string, string> = { high: '資料有寫', family: '照科的習性', low: '沒有資料' };
const MODE = { rest: '貼著礁石或海床', crevice: '鑽進洞或縫隙', bury: '鑽進沙裡', swim: '不停下來，一直游', attached: '固著不動', unknown: '沒查到' };
const TIME: Record<string, string> = { night: '晚上', day: '白天', none: '不睡', unknown: '沒查到' };
const LEVEL: Record<string, string> = { species: '這一種', genus: '同屬', family: '同科' };
const ACT = { feed: '到迎流那一側吃，面向水流', face: '待在原地，面向水流', against: '頂著流游', lee: '躲到流慢的地方', drift: '跟著水漂', none: '不變' };

function diel(key: string): string {
  const x = DIEL.get(key);
  if (!x) return '沒有資料';
  const when = x.act === 'night' ? (x.day_visible === true ? '日夜都有（夜行性，白天看得到在休息）' : '只在夜潛（夜行性）') : x.act === 'day' ? '只在白天' : '日夜都有';
  return when + '｜' + (CONF[x.conf ?? ''] ?? '');
}

function sleep(key: string): [string, string, string] {
  const x = SLEEP[key];
  if (!x) return ['沒查到', '沒查到', '沒查到'];
  const level = LEVEL[x.level ?? ''];
  const basis = level ? `（依據：${level}）` : x.mode !== 'unknown' ? '（還沒逐種查證）' : '';
  return [lookup(MODE, x.mode) + (x.where ? '：' + x.where : '') + basis, x.cocoon ? `${x.cocoon.text}（依據：${lookup(LEVEL, x.cocoon.level)}）` : '沒查到', TIME[x.time ?? ''] ?? '沒查到'];
}

// 會怎樣（幾成的個體）｜查到的內容｜資料是哪一種的
function flow(key: string): string {
  const x = lookup(Object.fromEntries(FLOW), key), who = x.level === 'species' ? '這一種' : x.of && `借${x.of}`;
  return [lookup(ACT, x.act) + (x.share ? `（${num(x.share * 100)}% 的個體）` : ''), x.basis, who && `依據：${who}`].filter(Boolean).join('｜');
}

// 會怎麼變｜查到的內容｜圖畫的是哪一個樣子。沒有任何一種變化的，照查到的內容寫（多半是「沒查到」，不寫成不會變）
function looks(key: string): string {
  const x = LOOKS.get(key);
  if (!x) return '還沒查';
  const kinds = x.changes.map(c => lookup(CHANGE, c)).join('、') || '沒查到會變';
  return [kinds, x.note, x.drawn && '圖：' + x.drawn].filter(Boolean).join('｜');
}

const cell = (v: Text) => (v || '—').replace(/\|/g, '／').replace(/\n/g, ' ');

// 遊戲裡只有 200 種（2026-12-25 Ken）：名單和分組在 tools/scope/keep.json
const KEEP = keepGroups();
const HEAD = ['編號', '分組', '生物', '常見名稱', '學名', '體型', '深度', '棲地', '食物', '群性', '對人', '日夜', '睡覺方式', '黏液繭', '睡覺時間', '其他習性', '有海流的時候', '顏色變化', '遊戲裡的規則', '金額（萬）'];
const rows = SP.map(({ key, name, fine }, n) => {
  const i = INFO[key] ?? {};
  const depth = i.depth_usual ? (i.depth ? i.depth + '；' : '') + '通常 ' + i.depth_usual : cell(i.depth);
  const other = [i.other || i.raw, i.iucn && 'IUCN：' + i.iucn].filter(Boolean).join('；');
  return [String(n + 1).padStart(3, '0'), KEEP.get(key) ?? '—', name + (PARKED.has(key) ? '（暫時不出現）' : ''), cell(i.common), cell(i.sci), cell(i.size), depth, cell(i.habitat), cell(i.diet), cell(i.social), cell(i.human),
    diel(key), ...sleep(key), cell(other), cell(flow(key)), cell(looks(key)), cell(i.rules), num(fine / 10)];
});
const table = [`| ${HEAD.join(' | ')} |`, '|' + '---|'.repeat(HEAD.length), ...rows.map(r => `| ${r.join(' | ')} |`)].join('\n');

const parked = SP.filter(s => PARKED.has(s.key)).length;
const spec = readFileSync('SPEC.md', 'utf8')
  .replace(/## 8\. 生物（[^）]*）/, `## 8. 生物（${SP.length} 種${parked ? `，其中 ${parked} 種暫時不出現，圖鑑 ${SP.length - parked} 種` : '，全部會出現'}）`);
const START = '<!-- species:start -->', a = spec.indexOf(START), b = spec.indexOf('<!-- species:end -->');
if (a < 0 || b < 0) throw new Error('SPEC.md 裡找不到 species 標記');
writeFileSync('SPEC.md', spec.slice(0, a) + START + '\n' + table + '\n' + spec.slice(b));
console.log('table', SP.length, 'no info', SP.filter(s => !INFO[s.key]).map(s => s.key).slice(0, 10));
