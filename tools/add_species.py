#!/usr/bin/env python3
"""把一批查證過的生物加進遊戲：先寫 SPEC.md 的表，再寫 src/species.ts，最後更新測試裡的種數。
用法：python3 tools/add_species.py tools/batches/bN.py
批次檔是一個 Python 字典：title、intro、notes（清單）、species（每筆：key, 中文名, 學名, 罰金萬, 野外特性, 遊戲規則, TS 欄位, rows, pal）。"""
import sys, re, ast, json
B = ast.literal_eval(open(sys.argv[1], encoding='utf8').read())
sp = open('src/species.ts', encoding='utf8').read()
n0 = len(re.findall(r"\n  \{ key: '", sp)); D = B['species']; n1 = n0 + len(D)
keys = set(re.findall(r"key: '(\w+)'", sp))
for d in D:
    assert d[0] not in keys, 'duplicate key ' + d[0]; keys.add(d[0])
    W = max(len(r) for r in d[7]); d[7][:] = [r.ljust(W, '.') for r in d[7]]   # 每一列補到一樣寬
    for r in d[7]:
        for ch in r: assert ch == '.' or ch in d[8], ('no colour', d[0], ch)
# 1. SPEC
s = open('SPEC.md', encoding='utf8').read()
s = re.sub(r"## 8\. 生物（\d+ 種）", f"## 8. 生物（{n1} 種）", s, count=1)
tbl = "\n".join(f"| {n0+i} | {d[1]} {d[2]} | {d[4]} | {d[5]} | {d[3]:g} |" for i, d in enumerate(D))
notes = "\n".join("- " + x for x in B.get('notes', []))
sec = f"### {B['title']}（{n0}～{n1-1}）\n\n{B['intro']}\n\n| 編號 | 生物 | 查到的野外特性 | 遊戲裡的規則 | 萬 |\n|---|---|---|---|---|\n{tbl}\n\n{notes}\n\n"
a = s.index("### 第三批生物（69～102）"); s = s[:a] + sec + s[a:]
open('SPEC.md', 'w', encoding='utf8').write(s)
# 2. species.ts
add = f"  // ---- {B['title']}（習性查證見 SPEC） ----\n"
for d in D:
    pal = "{ " + ", ".join(f"{k}: '{v}'" for k, v in d[8].items()) + " }"
    rows = "[" + ", ".join("'" + r + "'" for r in d[7]) + "]"
    add += f"  {{ key: '{d[0]}', name: '{d[1]}', fine: {d[3]*10:g}, hw: {len(d[7][0])/2:g}, hh: {len(d[7])/2:g}, left: true, {d[6]},\n    rows: {rows}, pal: {pal} }},\n"
i = sp.rindex("];"); open('src/species.ts', 'w', encoding='utf8').write(sp[:i] + add + sp[i:])
# 3. 測試裡的種數
for f in ['test/sim.test.mjs', 'test/e2e.mjs']:
    t = open(f, encoding='utf8').read(); t = t.replace(f"{n0} 種", f"{n1} 種").replace(f"length, {n0})", f"length, {n1})").replace(f"size, {n0})", f"size, {n1})").replace(f"1／{n0}", f"1／{n1}")
    open(f, 'w', encoding='utf8').write(t)
print(n0, '->', n1)
