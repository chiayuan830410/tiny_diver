# 掉了的配重帶沉多快、掉的人浮多快（2026-12-29 查）

用在規格 3a「跨步入水時有人的配重帶掉了」。網頁內容是透過摘要工具讀的，沒有逐字核對原文。

## 結論
1. **兩個速度都沒有查到有人量過。** 事故報告只寫掉了之後「控制不住地浮上去」，沒有秒數（DAN 的案例：約 6 公尺深、穿乾衣，扣環鬆脫）。
2. 所以用查到的重量、大小、阻力係數**算**：人每秒往上浮約 0.30 公尺（每分鐘約 18 公尺），配重帶每秒沉約 1.0 公尺。

## 查到的數字
| 是什麼 | 數字 | 來源 |
|---|---|---|
| 一塊 2 公斤的鉛塊 | 13.5 × 9 × 3 公分，穿織帶的縫 5.2 × 1 公分 | Decathlon https://www.decathlon.co.uk/p/uncoated-diving-weight-2-kg-for-diving-spearfishing-freediving/_/R-p-1924 |
| 另一牌的鉛塊 | 10.5 × 10.5 × 3 公分 | Northern Diver https://www.nauticexpo.com/prod/northern-diver-international/product-33351-593769.html |
| 織帶 | 長 147 公分（58 吋，看商品名稱）、寬 5 公分 | Blue Reef https://www.scuba.com/p-aquwbss/blue-reef-58-1473cm-weight-belt-with-stainless-steel-buckle |
| 要帶多少鉛 | 5 毫米防寒衣：體重的 10%（70 公斤的人約 7 公斤）；3 毫米：5% | Scuba Diving 雜誌 https://www.scubadiving.com/training/basic-skills/buoyancy-calculator-how-figure-out-how-much-lead-you-need |
| 鉛的比重 | 11.34 | https://en.wikipedia.org/wiki/Diving_weighting_system |
| 滿的氣瓶裡的空氣多重 | 11 公升、207 bar 約 2.7 公斤 | 同上 |
| 防寒衣變深少多少浮力 | 6 毫米的在水面約 6 公斤，前 10 公尺少約 3 公斤 | 同上 |
| 趴著的人迎著水流的阻力係數、面積 | 1.0、0.70 平方公尺 | OpenStax 課本 5.2（跳傘的人趴著）https://openstax.org/books/college-physics-ap-courses-2e/pages/5-2-drag-forces |
| 掉了配重帶的事故 | 約 6 公尺深掉的，控制不住浮上去；沒寫重量和速度 | DAN https://dan.org/safety-prevention/diver-safety/case-summaries/unexpected-weight-loss/ |

往前游的潛水員阻力小很多（正面 0.195 平方公尺、係數 0.39，Passmore 與 Rickers 2002，https://core.ac.uk/download/288388512.pdf ），那是頭朝前的；往上浮是整個背迎著水，所以用趴著的。

## 怎麼算
跟蛙鞋（`fin-sinking.md`）同一個平衡式：水裡的重量（或浮力）= ½ × 水的密度 × 阻力係數 × 面積 × 速度²，海水 1025 公斤/立方公尺。

**人往上浮**：配重取 6 公斤（三塊 2 公斤，常見的 4～8 公斤的中間）。
- 6 公斤的鉛在水裡重 6 × (1 − 1.025 ÷ 11.34) = 5.46 公斤。
- 配重是照氣瓶快用完時算的，剛下水時氣瓶多了約 157 bar 的空氣（207 用到 50）：2.7 × 157 ÷ 207 = 2.05 公斤，所以剛掉的時候只多 5.46 − 2.05 = 3.4 公斤的浮力（BCD 的氣已經放光）。
- √(2 × 3.4 × 9.81 ÷ (1025 × 1.0 × 0.70)) = **0.30 公尺/秒**。
- 4 公斤的配重是 0.21、8 公斤是 0.38 公尺/秒。

**配重帶往下沉**：攤平著掉（最慢的情況），三塊鉛 3 × 0.135 × 0.09 = 0.036、露出來的織帶約 1.2 × 0.05 = 0.060，共 0.096 平方公尺，係數取 1（跟蛙鞋一樣）。
- √(2 × 5.46 × 9.81 ÷ (1025 × 1 × 0.096)) = **1.04 公尺/秒**，取 1.0。
- 鉛在前、織帶拖在後面的話只剩鉛的面積，約 1.7 公尺/秒。

**不確定的地方**：防寒衣變深會縮，浮力變小；氣瓶越用越輕，浮力變大。兩個方向相反，遊戲裡從頭到尾用同一個數字。人的阻力借的是跳傘的，沒有背氣瓶、也不是在水裡量的。

## 換成遊戲
跟蛙鞋同一個換算（× 12 × 58.8）：人每秒往上浮 212 像素，是平常游速（288）的 74%；配重帶每秒沉 706 像素，到海底約 2.5 秒。
