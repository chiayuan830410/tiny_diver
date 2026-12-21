#!/usr/bin/env python3
"""把 tools/diel/diel.json（每種生物白天活動還是夜行）寫成 src/diel.ts（SPEC 8.5 表的「日夜」欄由 tools/table.py 產生）。
用法：python3 tools/diel.py
遊戲裡的分法：
  day   白天活動 → 只在白天的潛水出現
  night 夜行性、白天看不到（或不確定看不看得到）→ 只在夜潛出現
  both  日夜都看得到 → 都出現。夜行性但白天看得到在休息的（躲在洞口的金鱗魚、白天成群的笛鯛…）也算這一類"""
import json, re
D = json.load(open('tools/diel/diel.json'))
out = {}
CONF = {'high': '資料有寫', 'family': '照這一科普遍的習性', 'low': '沒有資料'}
for x in D:
    a = x['act']
    if a == 'night' and x.get('day_visible') is True: g, t = 'both', '日夜都有（夜行性，白天看得到在休息）'
    elif a == 'night': g, t = 'night', '只在夜潛（夜行性，白天看不到）'
    elif a == 'day': g, t = 'day', '只在白天'
    else: g, t = 'both', '日夜都有'
    if g != 'both': out[x['key']] = g
open('src/diel.ts', 'w').write("// 由 tools/diel.py 產生，不要手改。每種生物的日夜活動：'day' 只在白天的潛水出現、'night' 只在夜潛出現；沒列的日夜都出現。\nexport const DIEL: Record<string, 'day' | 'night' | 'both'> = " + json.dumps(out, ensure_ascii=False) + ";\n")
from collections import Counter
print('diel', Counter(out.values()), 'both', len(D) - len(out))
