# 中文名改名複查（台灣物種名錄 TaiCOL）

複查日期：2026-12-22。範圍：SPEC.md 第 8.5 節備註的兩張表——「原中文名核對結果」（44 筆，含第一行頸帶鼓氣鱗魨）和「中文名第二次核對」（80 筆），共 124 筆。已經改回的 2 筆（*Siganus vulpinus*、*Canthigaster papua*）不再查，實際複查 **122 筆**。

查法：用 WebFetch 讀 `https://api.taicol.tw/v2/taxon?scientific_name=<學名>`（6 個屬改用 `taxon_group=<屬>&rank=Species` 一次列出整屬：*Amphiprion*、*Canthigaster*、*Tridacna*、*Carcharhinus*、*Echidna*、*Nembrotha*、*Hypselodoris*）。每一筆都比對了兩件事：API 回傳那一筆的 `simple_name` 是不是就是這個學名，`common_name_c` 是不是表裡改成的名字。途中 API 回過幾次伺服器錯誤，隔一下改用單一學名查詢重試後都有拿到結果。WebFetch 回傳的內容是小模型整理過的摘要，不是原始 JSON；其中 *Periclimenes imperator*、*Diagramma pictum* 兩筆讀到的是快取（2026-10）。

## (1) 確認沒問題：121 筆（全部 122 筆裡只有太平洋擬鱸有問題）

每一筆 API 回傳的 `simple_name` 都等於表裡的學名、狀態是 accepted，`common_name_c` 也等於表裡改成的名字：

- 第一張表（42 筆）：頸帶鼓氣鱗魨、波紋鈎鱗魨、紋二齒魨、雲斑海豬魚、紅紫鸚哥魚、黑身立旗鯛、二色無鬚鳚、黑帶稀棘鳚、縱帶盾齒鳚、細紋唇齒鳚、靜擬花鮨、五線巨齒天竺鯛、福氏副䱵、尖吻䱵、星帶蝮鯙、邁氏擬條尾魟、鏽眼銀帶鯡、烏伊蘭擬金眼鯛、單帶海緋鯉、逆鈎鰺、低鰭真鯊、副䱵、黑紋頰刺魚、金斑少女魚、卡羅鸚鯉、毒吻棘魨、豹紋九棘鮨、紅尾蝴蝶魚、多環蝮鯙、白邊鰭真鯊、鼬鯊、南方龍紋鱝、斑點鯨鸚哥魚、黃顱蓋刺魚、克氏／白條／粉紅／鞍斑／白背雙鋸魚、黑新刻齒雀鯛、漣紋櫛齒刺尾鯛。
- 第二張表（80 筆）：全部相符，包括海蛞蝓 12 種、無脊椎動物 33 種、魚 34 種（只有太平洋擬鱸例外，見下面）。
- 小提醒（不必改）：「副䱵」是 *Paracirrhites arcatus* 的正式名，但同時也被名錄列成 *P. forsteri*（福氏副䱵）的別名。遊戲裡兩個名字都有用到，不會撞名。

## (2) 有問題的：1 筆

| 原本的名字 | 現在的名字 | 學名（遊戲） | API 回傳的學名／中文名 | 判斷 | 建議 |
|---|---|---|---|---|---|
| 六睛擬鱸 | 太平洋擬鱸 | *Parapercis hexophtalma* | *Parapercis pacifica*／太平洋擬鱸（t0052424）；名錄把 *P. hexophtalma*、*P. hexophthalma* 列為它的同物異名 | 用學名查被轉到另一個學名，跟狐籃子魚、巴布亞尖鼻魨是同一類情況，但這次是名錄自己的分類看法：名錄認為台灣的紀錄其實是 *P. pacifica*。FishBase 則認為 *P. hexophtalma* 和 *P. pacifica*（Imamura & Yoshino 2007 分出來的）是兩個有效種。所以「太平洋擬鱸」嚴格說是 *P. pacifica* 的名字，不是 *P. hexophtalma* 的。 | 兩個做法由 Ken 決定：(a) 名字留太平洋擬鱸，學名改成 *Parapercis pacifica*（生活在西太平洋，符合遊戲場景；要另外確認外觀和習性的資料是不是還對得上）；(b) 學名留 *P. hexophtalma*，名字改回六睛擬鱸。目前遊戲裡沒有另外一隻 *P. pacifica*，所以兩個做法都不會撞名。 |

### 撞名檢查（對照 existing.txt）

拿每個改成的名字去對 existing.txt 裡學名不同的那幾行，結果如下：

- **不算撞名，同一種只是學名寫法不同（4 筆）**：existing.txt 用的學名跟 SPEC 表不一樣，但指的是同一個物種：
  - 崔恩多彩海牛：表裡是 *Hypselodoris tryoni*，existing 寫 *Risbecia tryoni*（舊屬名）
  - 寬腕烏賊：表裡是 *Sepia latimanus*，existing 寫 *Ascarosepion latimanus*（新屬名）
  - 許氏大羽花：表裡是 *Comanthina schlegeli*，existing 寫 *Comaster schlegelii*（同物異名）
  - 星點寬尾鱗魨：表裡是 *Abalistes stellaris*，existing 寫 *Abalistes stellatus*（名錄把 *A. stellatus* 列為 *A. stellaris* 的同物異名；SPEC 第 1971 行也提到這一筆還沒改）
  
  建議：SPEC 和資料統一用同一個學名就好，名字不用改。
- **existing.txt 本身還是舊資料**：existing.txt 裡 foxface 還叫「單斑臭肚魚」、papuantoby 還叫「索氏尖鼻魨」，papuantoby 也還跟 n34_spottedtoby（*C. solandri*）撞名。不過 `src/species.ts` 已經是「狐籃子魚」「巴布亞尖鼻魨」，而且 *S. unimaculatus*（n43_unimaculatus）和 *C. solandri* 各自另有一隻。`src/species.ts` 裡的 1000 個 key 沒有任何兩隻同名。看起來 existing.txt 是改回之前的快照，建議重新產生一份。
- 除了上面這些，沒有別的撞名。

## (3) 沒查到的

無。122 筆都有拿到 API 回傳（波紋鈎鱗魨一開始漏掉，後來補查了，結果相符）。
