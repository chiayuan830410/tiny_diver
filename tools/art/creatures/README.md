# final：200 種生物的像素圖

- 一種一個檔 `<key>.json`，共 200 種、407 個樣子。`manifest.json` 是目錄（不是物種檔），`all.png` 是總覽圖。
- 樣子可以帶 `cellPx`：1 格是幾個遊戲像素，沒寫就是 3。gamePx = cells × cellPx，hw／hh 是 gamePx 的一半。
  目前只有六種大型動物（n42_oceanicmanta、orca、whale、sperm、humpback、bluewhale）的每個樣子都寫 21，其他沒有這個欄位。
  讀檔的程式要用 `cellPx ?? 3`，不要把 3 寫死。`manifest.json` 裡這六種也有 `cellPx`。
- 長邊格數：cellPx 3 是 max(8, 四捨五入(lengthCm × 1.25 ÷ 3))；cellPx 21 是 四捨五入(lengthCm × 1.25 ÷ 21)。
- `render_all.py` 重畫 `all.png`。六種大型動物的 3 像素舊版在 `../final-3px-backup/`。
- 出現比例和規則以 `looks-table.json` 為準；裡面的 `mainLook` 是代表圖的 id（等於這裡的第一個樣子），`commonLook` 是自然界最常見的樣子的 id（沒寫就是代表圖）；`share` 欄位（樣子層級）只有部分有填。
- 2026-12-25 裝了四批修正（體長改過重畫、補樣子），裝之前的 51 種在 `../final-backup-2/`。
- 所有圖都朝右，`left` 都是 false；樣子層級沒有 `left`。往左游由程式翻轉。
- 直立或放射對稱的動物沒有左右之分，也照 false 處理。
- 說明文字（changed、note、unsure、depth.wording 等）是各批的原文，裡面的「左／右」或舊格數可能是舊圖的，讀檔不要依賴。

## 物種層級

| 欄位 | 有幾個檔 | 型別 | 說明 |
|---|---|---|---|
| key | 200 | string |  |
| name | 200 | string |  |
| sci | 200 | string |  |
| lengthCm | 200 | number | 公分；等於主樣子的 lengthCm |
| lengthKind | 200 | string | 體長怎麼來的（文字） |
| targetLong | 200 | number | 主樣子長邊的格數。有 15 種是舊值，不要拿來用，看 cells |
| left | 200 | boolean | 一律 false（圖都朝右） |
| depth | 200 | object | 體高÷體長的資料，見下 |
| looks | 200 | array | 樣子的陣列，第一個一定是 kind=main，就是代表圖（挑漂亮、好認的，不一定最常見）。看順序，不要看 id |
| sources | 200 | array |  |
| changed | 200 | string | 重畫說明，部分是舊圖的描述 |
| unsure | 200 | string |  |
| targetUnit | 122 | string |  |
| skipped | 200 | array |  |
| proportions | 6 | array | 只有 b9 有 |
| drawnBody | 67 | array / object | 畫出來的身體尺寸；b2 是物件 {height,length,ratio}，b6/b7/r5 是陣列，型別不統一 |
| sizeTableCm | 26 | number |  |
| repoSources | 52 | array |  |
| redraw | 26 | object | 只有 r3 有 |
| lengthStated | 26 | number |  |
| view | 52 | string |  |
| lengthSource | 26 | string |  |
| lengthNote | 26 | string |  |

### depth 裡的欄位

| 欄位 | 有幾個檔 | 型別 |
|---|---|---|
| ratio | 200 | null / number |
| wording | 200 | string |
| measuredAt | 200 | string |
| lengthMeasure | 200 | string |
| level | 200 | string |
| source | 200 | string |
| atAnus | 3 | object |
| targetCells | 26 | null / number |
| drawnCells | 26 | number |
| drawnBodyCells | 24 | number |

### redraw 裡的欄位

| 欄位 | 有幾個檔 | 型別 |
|---|---|---|
| minCells | 26 | number |
| depthTargetCells | 26 | null / number |
| depthDrawnCells | 26 | number |
| changed | 26 | string |
| remark | 26 | string |

## 樣子層級（looks[]）

| 欄位 | 有幾個檔 | 有幾個樣子 | 型別 | 說明 |
|---|---|---|---|---|
| id | 200 | 407 | string |  |
| name | 200 | 407 | string |  |
| kind | 200 | 407 | string | main / morphs / age / sex / night / alarm |
| lengthCm | 200 | 407 | number |  |
| rows | 200 | 407 | array | 字串陣列，一字元一格，'.' 透明 |
| pal | 200 | 407 | object | 字元 → #rrggbb |
| share | 200 | 407 | null / number | 出現比例，多數是 null |
| shareBasis | 200 | 407 | string |  |
| region | 200 | 407 | string |  |
| note | 200 | 407 | string |  |
| carapaceCm | 2 | 11 | number | 背甲長；只有兩種海龜 |
| cells | 200 | 407 | array | [寬, 高]（格） |
| gamePx | 200 | 407 | array | cells × cellPx（沒寫就是 3） |
| hw | 200 | 407 | number | gamePx 寬 ÷ 2 |
| hh | 200 | 407 | number | gamePx 高 ÷ 2 |
| floored | 200 | 407 | boolean | 照體長算不到 8 格、被拉到 8 格 |
| frames | 2 | 11 | object | 只有 turtle、hawksbill：{A,B,C}，見下 |
| depthDrawn | 5 | 10 | number | 只有 orca、whale、sperm、humpback、bluewhale |
| source | 24 | 40 | string | 只有 b8；來源網址或說明文字 |
| mouth | 5 | 8 | array | [x, y]（格，左上角為 0,0），已是朝右的座標；只有鯙有 |
| cellPx | 6 | 12 | number | 1 格是幾個遊戲像素；沒寫就是 3 |

## 海龜的動作格（frames.A / B / C）

樣子最外層的 rows／pal／cells 跟 A 相同，不支援動作時可以直接用。B、C 的高度跟 A 不同，要靠 body 對齊。

| 欄位 | 有幾格 | 型別 |
|---|---|---|
| rows | 33 | array |
| pal | 33 | object |
| cells | 33 | array |
| gamePx | 33 | array |
| hw | 33 | number |
| hh | 33 | number |
| body | 33 | array |
| bob | 33 | number |

- `body`：[x, y]（格）。身體座標 = 圖上座標 − body；三格用同一個身體座標疊，身體就不會跳。
- `bob`：整數，按 turtle3 的資料原樣保留。

## 讀檔最少需要

key、looks[].id、kind、rows、pal、cells、hw、hh、cellPx（沒寫就是 3）；鯙加 mouth；海龜加 frames。
