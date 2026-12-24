#!/usr/bin/env python3
"""產生 SPEC.md 8.5 的物種清單表（<!-- species:start --> 到 <!-- species:end --> 之間）。用法：python3 tools/table.py
每一欄只有一個來源，要改就改來源再重跑，不要手改表：
  順序、中文名、金額、暫時不出現  ← src/species.ts、src/parked.ts
  學名、體型、深度、棲地、食物、群性、對人、其他習性、遊戲裡的規則  ← tools/info/info.json
  日夜  ← tools/diel/diel.json      睡覺方式、睡覺時間  ← tools/sleep/sleep.json
  顏色變化  ← research/looks/colors-*.json（重畫時逐種查的）"""
import json, re, glob
INFO = json.load(open('tools/info/info.json'))
DIEL = {x['key']: x for x in json.load(open('tools/diel/diel.json'))}
SLEEP = json.load(open('tools/sleep/sleep.json'))
PARKED = set(re.findall(r'"(\w+)"', open('src/parked.ts').read().split('new Set')[1]))
SP = re.findall(r"^\s*\{ key: '([^']+)',[^\n]*?name: '([^']+)',[^\n]*?fine: ([\d.]+)", open('src/species.ts').read(), re.M)

LOOKS = {x['key']: x for f in sorted(glob.glob('research/looks/colors-*.json')) for x in json.load(open(f))}
CHANGE = {'fast': '很快變色', 'daynight': '白天和晚上不同', 'age': '幼體和成體不同', 'sex': '雌雄不同', 'morphs': '有不同的體色型'}
CONF = {'high': '資料有寫', 'family': '照科的習性', 'low': '沒有資料'}
MODE = {'rest': '貼著礁石或海床', 'crevice': '鑽進洞或縫隙', 'cocoon': '包黏液繭', 'bury': '鑽進沙裡', 'swim': '不停下來，一直游', 'attached': '固著不動', 'unknown': '沒查到'}
TIME = {'night': '晚上', 'day': '白天', 'none': '不睡', 'unknown': '沒查到'}
LEVEL = {'species': '這一種', 'genus': '同屬', 'family': '同科'}

def diel(k):
    x = DIEL.get(k)
    if not x: return '沒有資料'
    a = x['act']
    t = '日夜都有（夜行性，白天看得到在休息）' if a == 'night' and x.get('day_visible') is True else '只在夜潛（夜行性）' if a == 'night' else '只在白天' if a == 'day' else '日夜都有'
    return t + '｜' + CONF.get(x.get('conf'), '')

def sleep(k):
    x = SLEEP.get(k)
    if not x: return '沒查到', '沒查到'
    how = MODE[x['mode']] + (f"：{x['where']}" if x.get('where') else '') + (f"（依據：{LEVEL[x['level']]}）" if x.get('level') in LEVEL else '（還沒逐種查證）' if x['mode'] != 'unknown' else '')
    return how, TIME.get(x.get('time'), '沒查到')

def looks(k):
    """會怎麼變｜查到的內容｜圖畫的是哪一個樣子。沒有任何一種變化的，照查到的內容寫（多半是「沒查到」，不寫成不會變）"""
    x = LOOKS.get(k)
    if not x: return '還沒查'
    kinds = '、'.join(CHANGE[c] for c in x['changes']) or '沒查到會變'
    return '｜'.join(v for v in [kinds, x.get('note'), '圖：' + x['drawn'] if x.get('drawn') else None] if v)

def cell(v): return (v or '—').replace('|', '／').replace('\n', ' ')

head = ['編號', '生物', '學名', '體型', '深度', '棲地', '食物', '群性', '對人', '日夜', '睡覺方式', '睡覺時間', '其他習性', '顏色變化', '遊戲裡的規則', '金額（萬）']
rows = ['| ' + ' | '.join(head) + ' |', '|' + '---|' * len(head)]
for n, (k, name, fine) in enumerate(SP, 1):
    i = INFO.get(k, {}); how, when = sleep(k)
    depth = cell(i.get('depth')) if not i.get('depth_usual') else (i['depth'] + '；' if i.get('depth') else '') + '通常 ' + i['depth_usual']
    other = '；'.join(x for x in [i.get('other') or i.get('raw'), 'IUCN：' + i['iucn'] if i.get('iucn') else None] if x)
    rows.append('| ' + ' | '.join([f'{n:03d}', name + ('（暫時不出現）' if k in PARKED else ''), cell(i.get('sci')), cell(i.get('size')), depth, cell(i.get('habitat')), cell(i.get('diet')), cell(i.get('social')), cell(i.get('human')), diel(k), how, when, cell(other), cell(looks(k)), cell(i.get('rules')), f'{float(fine) / 10:g}']) + ' |')
s = open('SPEC.md').read()
parked = sum(k in PARKED for k, _, _ in SP)
s = re.sub(r'## 8\. 生物（[^）]*）', f'## 8. 生物（{len(SP)} 種，其中 {parked} 種暫時不出現，圖鑑 {len(SP) - parked} 種；目標補到 1000 種）', s, count=1)
a, b = s.index('<!-- species:start -->'), s.index('<!-- species:end -->')
open('SPEC.md', 'w').write(s[:a] + '<!-- species:start -->\n' + '\n'.join(rows) + '\n' + s[b:])
print('table', len(SP), 'no info', [k for k, _, _ in SP if k not in INFO][:10])
