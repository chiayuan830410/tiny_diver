// 圖鑑點開後的詳細資料：build 時從物種表的同一份來源整理成 dist/js/dex.json，不另外存一份，物種表改了就跟著改。
import { readJson } from './format.ts';

type Text = string | null | undefined;
type Info = Partial<Record<'sci' | 'common' | 'size' | 'depth' | 'depth_usual' | 'habitat' | 'diet' | 'social' | 'human' | 'other' | 'iucn', Text>>;
type Diel = { key: string; act: string; conf?: string; day_visible?: boolean | null };
type Sleep = { mode: string; where?: Text; cocoon?: { who: string | string[]; text: string } };

const IUCN: Record<string, string> = { LC: '無危', NT: '近危', VU: '易危', EN: '瀕危', CR: '極危' };
const SLEEP: Record<string, string> = { rest: '貼著礁石或海床休息', crevice: '鑽進洞或縫隙', bury: '鑽進沙裡', swim: '不停下來，一直游', attached: '固著不動' };
// 物種表裡有寫給開發的人看的查證說明（哪個網站沒寫、舊學名），玩家不需要
const NOTE = /頁面|來源|原文|原本是|沒寫|沒查到|沒說明|遊戲|推測|推定|^按|論壇|單一|Base|TaiCOL|WoRMS|IUCN|資料庫|數位典藏/;

export function clean(v: Text): string {
  const parts = (v ?? '').replace(/[（(]([^（）()]*)[）)]/g, (all, inner: string) => NOTE.test(inner) ? '' : all);
  return parts.split('；').map(s => s.trim()).filter(s => s && !NOTE.test(s)).join('；');
}

function active(d: Diel | undefined): string {
  if (!d || d.conf === 'low') return '';   // low 是沒有資料、遊戲先當成日夜都有，不能寫成牠的習性
  if (d.act === 'day') return '白天';
  if (d.act === 'night') return d.day_visible ? '晚上（白天看得到牠在休息）' : '晚上';
  return '白天和晚上都會出現';
}

/** 每一種：學名，和有資料的欄位 [標題, 內容]。沒有資料的欄位不列 */
export function dexInfo(): Record<string, { sci: string; rows: [string, string][] }> {
  const info = readJson('tools/info/info.json') as Record<string, Info>, sleep = readJson('tools/sleep/sleep.json') as Record<string, Sleep>;
  const diel = new Map((readJson('tools/diel/diel.json') as Diel[]).map(d => [d.key, d]));
  return Object.fromEntries(Object.entries(info).map(([key, i]) => {
    const usual = clean(i.depth_usual), sl = sleep[key], where = clean(sl?.where);
    const cocoon = sl?.cocoon && (sl.cocoon.who === 'all' || Array.isArray(sl.cocoon.who)) ? '黏液繭：' + clean(sl.cocoon.text) : '';
    const rows: [string, string][] = [
      ['常見名稱', clean(i.common)],
      ['體型', clean(i.size)],
      ['深度', [clean(i.depth), usual && '通常 ' + usual].filter(Boolean).join('；')],
      ['住在', clean(i.habitat)],
      ['吃什麼', clean(i.diet)],
      ['群性', clean(i.social)],
      ['活動', active(diel.get(key))],
      ['睡覺', sl && SLEEP[sl.mode] ? [where || SLEEP[sl.mode], cocoon].filter(Boolean).join('；') : ''],
      ['對人', clean(i.human)],
      ['習性', clean(i.other)],
      ['保育', IUCN[i.iucn ?? ''] ? `${IUCN[i.iucn!]}（IUCN 紅色名錄）` : ''],
    ];
    return [key, { sci: i.sci ?? '', rows: rows.filter(r => r[1]) }];
  }));
}
