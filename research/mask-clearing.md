# 面鏡進水之後排水要多久（2026-12-29 查）

用在規格 3a「面鏡進水」。網頁內容是透過摘要工具讀的，沒有逐字核對原文。

## 結論
1. **沒有查到有人拿碼錶量整個排水要幾秒。** 查到的是一口氣吐多久、要幾口氣。
2. 真的排水：停下來、吸一口氣、按住鏡框上緣、從鼻子慢慢吐 **3～4 秒**；熟練的人整個面鏡都是水也是**一口氣**就排完。沒排乾淨就再一次。
3. 遊戲用 **3 秒**，沒有乘除 `TIME_SCALE`（原因在下面「換成遊戲」）。

## 查到的
| 說法 | 來源 |
|---|---|
| 一口氣像慢慢嘆氣，3～4 秒；一口長的比三口短的有效；排完先呼吸兩口再動。排的時候不要踢水，踢了深度和姿勢會變。進滿水時什麼都看不到，沒排好會像隔著起霧的窗 | Seabreeze https://www.seabreeze.com.au/Articles/Diving/The-Mask-Clear-Stay-Down-After-the-Flood |
| 只要幾秒；面鏡全滿通常也是一口氣就能排完。要用一隻手的手掌、或兩隻手的食指按著鏡框上緣 | Dive Training 雜誌 https://dtmag.com/thelibrary/mask-clearing-skill |
| 先停下來不要游，不方便停至少也要慢下來；可能要試幾次才排得乾淨 | Scuba Diving 雜誌 https://www.scubadiving.com/how-clear-flooded-mask-while-scuba-diving |

- 「停著不動」「排水時不能摸」有根據：要停下來，而且至少一隻手按著面鏡。
- 沒有秒數的：Divevolk 的教學（https://www.divevolkdiving.com/blogs/diving-knowledge/scuba-mask-clearing-open-water-skill ）。
- 沒讀的：PADI 部落格的面鏡排水文章（搜尋有找到，沒有打開）。

## 換成遊戲
遊戲 1 秒代表真實 12 秒（`TIME_SCALE`，掉的蛙鞋、配重帶沉多快都照它換）。照同一個換算，3～4 秒的一口氣只剩 **0.25～0.33 秒**，連前後各呼吸一兩口（假設整套約 10 秒 ※）也只有 0.8 秒：放開搖桿的瞬間就好了，等於沒有這件事。
所以照真實的秒數直接用，不換算。遊戲裡人的手部動作本來就沒有換算（蓄力 1 秒、伸手 0.4 秒），這一項算同一類；3 秒也落在 Ken 說的「幾秒」裡。
