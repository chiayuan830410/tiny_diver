#!/usr/bin/env python3
"""把一批查證過的生物加進遊戲的資料。用法：python3 tools/add_species.py 批次.py extras.json [要跳過的 key ...]
批次檔：Python 字典，species 每筆是 (key, 中文名, 學名, 罰金萬, 野外的習性, 遊戲裡的規則, TS 欄位, rows, pal)。
extras：JSON 陣列，每筆 key、depth、depth_basis、act、act_conf、act_basis、day_visible、source，
  加上拆好欄的習性（size、depth_text、depth_usual、habitat、diet、social、human、other）和睡法（sleep_mode、sleep_time、sleep_where、sleep_level、sleep_source）。
寫進：src/species.ts（圖和行為）、tools/info/info.json、tools/sleep/sleep.json、tools/depths/、tools/diel/diel.json。
之後要跑：tools/depths.py、tools/diel.py、tools/sleep.py、tools/table.py。"""
import sys, re, ast, json, os
batch, extras, skip = sys.argv[1], sys.argv[2], set(sys.argv[3:])
B = ast.literal_eval(open(batch, encoding='utf8').read()); X = {x['key']: x for x in json.load(open(extras))}
lit = lambda v: ast.literal_eval(v) if isinstance(v, str) else v
sp = open('src/species.ts', encoding='utf8').read(); keys = set(re.findall(r"key: '(\w+)'", sp))
NORM = ['size', 'depth_usual', 'habitat', 'diet', 'social', 'human', 'other']
sleep = json.load(open('tools/sleep/sleep.json')); info = json.load(open('tools/info/info.json')); diel = json.load(open('tools/diel/diel.json')); depths, add = [], ''
for key, name, sci, fine, habits, rules, ts, rows, pal in B['species']:
    if key in skip: continue
    assert key not in keys, 'duplicate key ' + key; keys.add(key)
    rows, pal, x = lit(rows), lit(pal), X[key]; W = max(map(len, rows)); rows = [r.ljust(W, '.') for r in rows]
    assert all(ch == '.' or ch in pal for r in rows for ch in r), ('no colour', key)
    ts = re.sub(r",?\s*(minY|maxY): \d+", '', ts)   # 深度一律用深度表
    add += f"  {{ key: '{key}', name: '{name}', fine: {float(fine) * 10:g}, hw: {W / 2:g}, hh: {len(rows) / 2:g}, left: true, {ts},\n    rows: {json.dumps(rows).replace(chr(34), chr(39))}, pal: {{ " + ', '.join(f"{k}: '{v}'" for k, v in pal.items()) + " } },\n"
    info[key] = {'sci': sci, 'rules': rules, 'source': x.get('source'), 'depth': x.get('depth_text'), **{f: x.get(f) for f in NORM}}
    if not any(info[key].get(f) for f in NORM): info[key]['raw'] = habits   # 舊格式的批次：習性還沒拆欄
    if x.get('sleep_mode'): sleep[key] = {'mode': x['sleep_mode'], 'time': x.get('sleep_time', 'unknown'), 'where': x.get('sleep_where'), 'level': x.get('sleep_level'), 'source': x.get('sleep_source'), 'note': None}
    if x.get('depth'): depths.append({'key': key, 'depth': x['depth'], 'basis': x.get('depth_basis')})
    diel.append({'key': key, 'name': name, 'sci': sci, 'act': x.get('act', 'both'), 'conf': x.get('act_conf', 'low'), 'basis': x.get('act_basis'), 'source': x.get('source'), 'day_visible': x.get('day_visible')})
i = sp.rindex('];\n\nexport const SP'); open('src/species.ts', 'w', encoding='utf8').write(sp[:i] + add + sp[i:])
dump = lambda o, p: json.dump(o, open(p, 'w'), ensure_ascii=False, indent=1)
dump(sleep, 'tools/sleep/sleep.json'); dump(info, 'tools/info/info.json'); dump(diel, 'tools/diel/diel.json'); dump(depths, 'tools/depths/' + os.path.basename(batch).replace('.py', '.json'))
print('added', add.count("{ key: '"), 'total', len(keys))
