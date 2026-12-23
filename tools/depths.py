#!/usr/bin/env python3
"""把 tools/depths/*.json（每種生物常出現的深度）寫成 src/depths.ts，並更新 SPEC.md 的深度表。
用法：python3 tools/depths.py"""
import json, glob, re, subprocess, math
D = {}
for f in sorted(glob.glob('tools/depths/*.json')):
    for x in json.load(open(f)):
        if x.get('key'): D[x['key']] = x
names = dict(l.split('\t') for l in subprocess.check_output(['node', '-e', "import('./dist/js/species.js').then(m=>console.log(m.SPECIES.map(s=>s.key+'\\t'+s.name).join('\\n')))"]).decode().strip().split('\n'))
DEEP = 27   # 野外比遊戲的海（30 公尺）還深的：放在最深的這一段
out, rows, none, deep = {}, [], [], []
for k, n in names.items():
    x = D.get(k)
    if not x or not x.get('depth') or x['depth'][0] is None:
        none.append(n); continue
    lo, hi = x['depth'][0], x['depth'][1] if x['depth'][1] is not None else 999
    game_lo = lo
    if lo > DEEP: game_lo = DEEP; deep.append(n)
    peak = x.get('peak')   # 資料有寫通常在哪個深度、又不在範圍正中間的才填
    out[k] = [game_lo, hi] + ([peak] if peak is not None else [])
    h2 = min(hi, max(game_lo + 10, 40)); mu = peak if peak is not None else (game_lo + h2) / 2; best = min(30, max(0, mu))
    sd = lambda d, mu=mu, lo=game_lo, h2=h2: max(1.5, ((mu - lo) if d < mu else (h2 - mu)) / 2)
    fit = lambda d, mu=mu, sd=sd, best=best: min(1, math.exp(-0.5 * (((d - mu) / sd(d)) ** 2 - ((best - mu) / sd(best)) ** 2)))
    pc = lambda d: ('%d%%' % round(fit(d) * 100)) if fit(d) >= 0.005 else '0'
    rows.append('| %s | %s～%s | %s | %s | %s | %s | %s | %s | %s |' % (n, lo, '更深' if hi == 999 else hi, ('%g' % min(30, mu)), pc(2), pc(5), pc(10), pc(20), pc(30), (x.get('basis') or '').replace('|', '／').replace('\n', ' ')[:60]))
open('src/depths.ts', 'w').write('// 由 tools/depths.py 產生，不要手改。每種生物常出現的深度（公尺）。\nexport const DEPTHS: Record<string, [number, number, number?]> = ' + json.dumps(out, ensure_ascii=False) + ';\n')
s = open('SPEC.md').read()
tab = '<!-- depths:start -->\n有深度資料 %d 種；沒有資料、不設限制 %d 種。野外通常比 30 公尺深的 %d 種放在遊戲最深的 %d～30 公尺（不符合野外）：%s。\n\n沒有深度資料的：%s。\n\n| 生物 | 資料的深度（公尺） | 遊戲裡最常出現（公尺） | 2 公尺 | 5 公尺 | 10 公尺 | 20 公尺 | 30 公尺 | 依據 |\n|---|---|---|---|---|---|---|---|---|\n%s\n<!-- depths:end -->' % (len(out), len(none), len(deep), DEEP, '、'.join(deep) or '無', '、'.join(none) or '無', '\n'.join(rows))
if '<!-- depths:start -->' in s: s = re.sub(r'<!-- depths:start -->.*?<!-- depths:end -->', lambda m: tab, s, flags=re.S)
else: s = s.replace('（深度表在資料整理好之後補上。）', tab)
open('SPEC.md', 'w').write(s)
print('depths', len(out), 'none', len(none), 'deep', len(deep))
