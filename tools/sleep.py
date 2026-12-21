#!/usr/bin/env python3
"""把 tools/sleep/sleep.json（每種生物怎麼睡）寫成 src/sleep.ts。用法：python3 tools/sleep.py
sleep.json：{ key: { mode, time, where, level, source, note } }；mode 的列舉值見 src/species.ts 的 SleepMode。沒列的生物是 unknown。"""
import json
MODES = ['rest', 'crevice', 'cocoon', 'bury', 'swim', 'attached', 'unknown']
D = json.load(open('tools/sleep/sleep.json'))
for k, v in D.items(): assert v['mode'] in MODES, (k, v['mode'])
out = {k: v['mode'] for k, v in sorted(D.items()) if v['mode'] != 'unknown'}
open('src/sleep.ts', 'w').write("// 由 tools/sleep.py 產生，不要手改。每種生物怎麼睡；沒列的是 'unknown'。\nimport type { SleepMode } from './species.js';\nexport const SLEEP: Record<string, SleepMode> = " + json.dumps(out, ensure_ascii=False) + ";\n")
print('sleep', len(out))
