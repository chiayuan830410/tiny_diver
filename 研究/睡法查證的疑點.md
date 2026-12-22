# 日夜資料的複查（2026-12-22）

## 更正：之前說「約 40 種日夜資料跟來源相反」是錯的

原因是 Claude 給查睡法的代理的輸入檔，「日夜」那一欄錯位了：合併 42 種重複物種之後，舊的工具還照合併前的編號把日夜寫回 8.5 的表，從第一筆被合併的生物之後整欄往後錯開。代理拿錯位的日夜去比來源，所以回報了一大堆「相反」。遊戲用的資料（`tools/diel/diel.json` → `src/diel.ts`）沒有錯位，遊戲沒受影響；8.5 的表從 v1.0.28 起改成程式照 key 產生，也已經是對的。

重新逐筆對過之後：原本列的疑點裡 32 種的日夜本來就跟來源一致（含三種硨磲蛤、布氏金梭魚），不用改。

**還要注意：** 睡法資料裡的「睡覺時間」欄，有一部分可能是代理照錯位的日夜填的（例如夜行的填白天睡）。遊戲不用這一欄（只用睡覺方式和日夜），但表上的「睡覺時間」要再對一次，還沒做。

## 真的要改、已經照來源改的（15 筆，來源都是講這一種）

| 生物 | 改動（day 白天／night 夜行／both 都有） | 來源怎麼說 |
|---|---|---|
| 寶螺 | day → night | What's That Fish 本種頁：夜行、夜裡覓食；沒寫白天躲在哪 |
| 翼䱵（暫時不出現） | day → night（白天看不到） | Hobson 1974：本種白天躲在遮蔽物下、晚上多在外露處；維基也寫夜行性 |
| 考氏鰭天竺鯛 | night → day | 維基：本種是天竺鯛科裡唯一日行性的 |
| 河豚 | day → both（白天看得到） | Hobson 1974：本種白天懸停或慢游，入夜後仍在礁旁活躍游動 |
| 黑身管鼻鯙 | both → day | 維基：本種白天活動，從沙地的洞裡探出頭 |
| 花斑連鰭䲗 | both → day | ADW：本種日行性，白天在珊瑚枝間活動 |
| 雙指鬼鮋 | both → night（白天看得到） | 維基：本種夜行性，白天半埋在海床或趴在珊瑚頭上、用沙和碎屑偽裝（在外面，不是躲洞） |
| 花紋愛潔蟹 | both → night | 維基：本種大多夜行；沒寫白天躲在哪 |
| 溝紋纖毛寄居蟹 | both → night | 維基：本種夜行；沒寫白天躲在哪 |
| 紅棘龍占魚 | both → night（白天看得到） | 維基：白天可能在洞穴或岩棚邊休息、大眼睛適合在暗處覓食；FishBase：白天單獨待在岩棚或洞穴附近 |
| 紋二齒魨 | night → night（白天看不到） | FishBase：本種夜間覓食，白天躲在洞穴、岩棚或桌形珊瑚下 |
| 珍珠麗七夕魚 | night → night（白天看不到） | Fishes of Australia 與維基：本種夜行，白天躲在洞穴、縫隙、岩棚下 |
| 斑紋花蛇鰻 | night → night（白天看不到） | 維基：本種主要夜行，白天多半埋在沙裡（偶爾也在沙地游） |
| 背帶帆鰭鮋 | night → night（白天看得到） | 維基：本種夜行，白天停在海底不動、像枯葉（在外面看得到） |

改完的影響：黑星寶螺、花紋愛潔蟹、溝紋纖毛寄居蟹之後只在夜潛出現；考氏鰭天竺鯛、黑身管鼻鯙、花斑連鰭䲗只在白天出現（夜潛是睡著的）；紋腹叉鼻魨日夜都醒著。

## 代理的完整報告（不改的理由、不確定的 9 筆、範圍外另外找到的 29 筆）

# 日夜資料照來源改：修改清單（2026-12-22）

## 先看這個：大部分「相反」是輸入檔錯位，不是資料錯
昨晚查睡法用的輸入檔 `work/sleep/in_2.json` 後段到 `in_5.json`，`act` 欄對錯了行：從紋二齒魨（blotchedporc）附近起，每一種拿到的是別種生物的日夜，錯開 4 行、之後越差越多到 39 行以上。例：華麗蝴蝶魚在輸入檔寫「夜行性」，但 diel.json 一直是 day。
同事是拿錯位的輸入跟來源比，所以疑點摘要裡列的有 32 種其實現在的 diel.json 就跟來源一致。`src/diel.ts`、`js/diel.js` 也跟 diel.json 完全一致（490 筆逐筆比過），遊戲沒有受影響。
**不要照疑點摘要的方向反過來改，會把對的改成錯的。**

## 改的（15 筆，`diel_patch.json`）
| key | 名字 | 原本 | 改成 | 遊戲裡的出現 | 依據 |
|---|---|---|---|---|---|
| cowrie | 寶螺 | day/high | night/high 白天看不看得到沒寫 | 只在白天 → 只在夜潛 | What's That Fish 本種頁：夜行、夜裡覓食；沒寫白天躲在哪 |
| i2_tigercowrie | 黑星寶螺 | day/high | night/high 白天看不看得到沒寫 | 只在白天 → 只在夜潛 | 跟 cowrie 同一種（Cypraea tigris）：What's That Fish 本種頁寫夜行、夜裡覓食 |
| stockyhawk | 翼䱵（暫時不出現） | day/family | night/high 白天看不到 | 只在白天 → 只在夜潛 | Hobson 1974：本種白天躲在遮蔽物下、晚上多在外露處；維基也寫夜行性 |
| banggai | 考氏鰭天竺鯛 | night/family | day/high  | 日夜都出現 → 只在白天 | 維基：本種是天竺鯛科裡唯一日行性的 |
| puffer | 河豚 | day/family | both/high  | 只在白天 → 日夜都出現 | Hobson 1974：本種白天懸停或慢游，入夜後仍在礁旁活躍游動 |
| ribbon | 黑身管鼻鯙 | both/low | day/high  | 日夜都出現 → 只在白天 | 維基：本種白天活動，從沙地的洞裡探出頭 |
| mandarin | 花斑連鰭䲗 | both/low | day/high  | 日夜都出現 → 只在白天 | ADW：本種日行性，白天在珊瑚枝間活動 |
| devilfish | 雙指鬼鮋 | both/low | night/high 白天看得到 | 日夜都出現（不變） | 維基：本種夜行性，白天半埋在海床或趴在珊瑚頭上、用沙和碎屑偽裝（在外面，不是躲洞） |
| n33_atergatis | 花紋愛潔蟹 | both/low | night/high 白天看不看得到沒寫 | 日夜都出現 → 只在夜潛 | 維基：本種大多夜行；沒寫白天躲在哪 |
| n33_ciliopagurus | 溝紋纖毛寄居蟹 | both/low | night/high 白天看不看得到沒寫 | 日夜都出現 → 只在夜潛 | 維基：本種夜行；沒寫白天躲在哪 |
| n34_orangefinemp | 紅棘龍占魚 | both/low | night/high 白天看得到 | 日夜都出現（不變） | 維基：白天可能在洞穴或岩棚邊休息、大眼睛適合在暗處覓食；FishBase：白天單獨待在岩棚或洞穴附近 |
| blotchedporc | 紋二齒魨 | night/high | night/high 白天看不到 | 只在夜潛（不變） | FishBase：本種夜間覓食，白天躲在洞穴、岩棚或桌形珊瑚下 |
| comet | 珍珠麗七夕魚 | night/high | night/high 白天看不到 | 只在夜潛（不變） | Fishes of Australia 與維基：本種夜行，白天躲在洞穴、縫隙、岩棚下 |
| spottedsnakeeel | 斑紋花蛇鰻 | night/high | night/high 白天看不到 | 只在夜潛（不變） | 維基：本種主要夜行，白天多半埋在沙裡（偶爾也在沙地游） |
| waspfish | 背帶帆鰭鮋 | night/high | night/high 白天看得到 | 只在夜潛 → 日夜都出現 | 維基：本種夜行，白天停在海底不動、像枯葉（在外面看得到） |

其中紋二齒魨、珍珠麗七夕魚、斑紋花蛇鰻、背帶帆鰭鮋四筆 act 本來就對，只補 day_visible。
要注意：黑星寶螺（cowrie、i2_tigercowrie 是同一種的兩個 key，後者已經不在 src/species.ts，只是 diel.json 的殘留，一起改保持一致）原本是 high，表裡寫「白天活動」但沒有網址；來源是 What's That Fish 的本種頁，照「照來源改」改成夜行。SPEC 第 302 行原本就記著這筆可疑，改完那行要一起更新。

## 不改的和理由
### 現在就跟來源一致（28 種，疑點是輸入檔錯位造成的）
- 五線巨齒天竺鯛（fivelinecard）：現在 night；輸入檔誤寫「只在白天」
- 尖吻棘鱗魚（sabre）：現在 night；輸入檔誤寫「只在白天」
- 細刺鸚天竺鯛（f2_threadfincard）：現在 night；輸入檔誤寫「只在白天」
- 紫紅鋸鱗魚（f2_violetsoldier）：現在 night；輸入檔誤寫「只在白天」
- 脂眼凹肩鰺（f4_selar）：現在 night；輸入檔誤寫「只在白天」
- 多帶海緋鯉（manybar）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 條紋豆娘魚（sergeant）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 鞍斑蝴蝶魚（saddlebfly）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 華麗蝴蝶魚（ornate）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 尖吻䱵（longnosehawk）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 米點箱魨（spottedbox）：現在 day；輸入檔誤寫「只在夜潛（夜行性，白天看不到）」
- 尖吻魨（harlequinfile）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 黃藍背烏尾鮗（yellowback）：現在 day；輸入檔誤寫「只在夜潛（夜行性，白天看不到）」
- 一點蝴蝶魚（teardrop）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 鏡斑蝴蝶魚（mirror）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 鰓斑盔魚（clowncoris）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 黑紋頰刺魚（swallowtail）：現在 day；輸入檔誤寫「只在夜潛（夜行性，白天看不到）」
- 金斑少女魚（orangebanded）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 紅尾蝴蝶魚（crosshatch）：現在 day；輸入檔誤寫「只在夜潛（夜行性，白天看不到）」
- 金邊黃鱗魨（goldtrigger）：現在 day；輸入檔誤寫「只在夜潛（夜行性，白天看不到）」
- 七帶豆娘魚（f2_sevenbar）：現在 day；輸入檔誤寫「只在夜潛（夜行性，白天看不到）」
- 塔氏刻齒雀鯛（f2_talbot）：現在 day；輸入檔誤寫「只在夜潛（夜行性，白天看不到）」
- 褐梅鯛（f2_scissortailfus）：現在 day；輸入檔誤寫「只在夜潛（夜行性，白天看不到）」
- 寬身花鱸（f5_sunsetbasslet）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 笨氏尖鼻魨（f5_bennettstoby）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 白斑尖鼻魨（f5_spotfintoby）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 印度角鱗魨（f5_indiantrigger）：現在 day；輸入檔誤寫「日夜都有（夜行性，白天看得到在休息）」
- 巨硨磲蛤（i2_giantclam）：現在 both；輸入檔誤寫「只在夜潛（夜行性，白天看不到）」
- 其中尖吻䱵（longnosehawk）沒有本種的來源，只是「夜行」也沒有根據，維持照科填的 day
- 長硨磲蛤（clam、i2_maxima）、鱗硨磲蛤（i2_squamosa）：現在就是 both，正確
- 布氏金梭魚（n42_sawtoothcuda）：現在是 night、白天看得到，遊戲裡日夜都出現，跟 FishBase 一致

夜行而且 day_visible 已經是 true 的（尖吻棘鱗魚、五線巨齒天竺鯛、細刺鸚天竺鯛、紫紅鋸鱗魚）沒有改成 false：來源只說待在岩棚下、珊瑚間，沒說看不到，SPEC 也把「躲在洞口的金鱗魚」算白天看得到。

### 只有同科或同屬推論，不蓋過原本的資料
- 網紋短刺魨（f5_spotburrfish）：原本 day/high（表寫白天活動、晚上撐在底上睡），查到的只是二齒魨科夜行，所以不改
- 網紋石斑魚（merra）：原本 both（石斑日夜都看得到），查到的是同屬另一種夜裡躲岩棚；其他石斑也都是 both，不單獨改

## 不確定的
- 黃邊鰭裸胸鯙（yellowedge，現在 both/low）：Hobson 只說牠待在礁縫，夜行是從整科推的；同屬的白口裸胸鯙白天反而常露面。先不改
- 藍斑魟（ray）：FishBase 寫跟潮汐走，維基寫主要夜間覓食，兩邊說法不同
- 黃唇海蛇（snake，名字欄是「海蛇」）：ADW 寫多在夜間或黃昏，但明說不是嚴格夜行
- 白底輻肛參（n33_mauritiana）：SeaLifeBase 寫日夜都活動，維基寫白天較活躍
- 墨魚（cuttle）、火焰烏賊（i1_flamboyant）：note 提到白天活動（ADW、維基），但 source 欄是另一種烏賊的論文，沒有本種網址
- 豹紋魟（leopardray）、圓犁頭鰩（f4_bowmouth）、黃唇龍占魚（n34_yellowlipemp）：來源只講一半（白天不動但沒寫夜間活動／夜間較活躍但沒寫白天／只有同科）

## 另外找到、不在這次範圍的（29 筆，`diel_patch_extra.json`，沒有併進主清單）
前 25 筆現在是 both/low（當時沒資料），睡法那次剛好查到了來源；最後 4 筆現在是 day，來源說日夜沒差別。同事沒有標成不一致，要不要一起改請決定。格式跟主清單一樣，可以直接套。
注意：改成夜行又看不到或沒寫的，會從白天的潛水消失。
| key | 名字 | 原本 | 改成 | 遊戲裡的出現 | 依據 |
|---|---|---|---|---|---|
| crinoid | 海百合 | both/low | night/high 白天看不到 | 日夜都出現 → 只在夜潛 | What's That Fish：本種夜行，白天捲起來躲在縫裡，夜裡張開腕 |
| dancer | 西班牙舞孃 | both/low | night/high 白天看不到 | 日夜都出現 → 只在夜潛 | 維基：本種夜行，白天躲在縫隙，深夜才出來 |
| honeycomb | 大斑裸胸鯙 | both/low | night/high 白天看得到 | 日夜都出現（不變） | 維基：本種夜行、夜間沿礁覓食，白天在縫隙裡休息 |
| blotchedray | 邁氏擬條尾魟 | both/low | night/high 白天看得到 | 日夜都出現（不變） | 維基：本種主要夜行，白天停著不動，常在垂直結構旁、洞裡或岩棚下 |
| i1_bobtail | 目斗仔 | both/low | night/high 白天看不到 | 日夜都出現 → 只在夜潛 | 維基：本種夜行，白天通常埋在沙裡 |
| i1_boxcrab | 饅頭蟹 | both/low | night/high 白天看不看得到沒寫 | 日夜都出現 → 只在夜潛 | 維基：本種夜間活動；沒寫白天在哪休息 |
| i1_marbled | 花斑掃帚蝦 | both/low | night/high 白天看不看得到沒寫 | 日夜都出現 → 只在夜潛 | 維基：本種夜行，夜裡變紅色覓食；沒寫白天躲在哪 |
| i2_bandurchin | 環刺棘海膽 | both/low | night/high 白天看不到 | 日夜都出現 → 只在夜潛 | 維基：本種夜間活動，白天躲在縫隙或石頭下 |
| i2_pinkfish | 紅腹海參 | both/low | night/high 白天看不到 | 日夜都出現 → 只在夜潛 | 維基：本種主要夜行，白天躲在石頭或珊瑚塊下 |
| n33_echinometra | 梅氏長海膽 | both/low | night/high 白天看不看得到沒寫 | 日夜都出現 → 只在夜潛 | 維基：本種住在自己鑽的岩洞，夜裡出來啃藻 |
| n33_pharaonis | 虎斑烏賊 | both/low | night/high 白天看得到 | 日夜都出現（不變） | 維基：本種主要夜行，白天停在泥底 |
| n34_bandedhound | 皺唇鯊 | both/low | night/high 白天看得到 | 日夜都出現（不變） | 維基：本種夜行，可見數隻一起在洞裡休息 |
| n34_dorysnap | 火斑笛鯛 | both/low | night/family 白天看得到 | 日夜都出現（不變） | Hobson 1974 同屬 Lutjanus vaigiensis：白天組成不活動的魚群、夜裡散開 |
| n34_zebramoray | 斑馬裸鯙 | both/low | night/high 白天看得到 | 日夜都出現（不變） | 維基：本種夜行、夜裡主動獵食 |
| n34_leopardmoray | 豹紋勾吻鯙 | both/low | night/high 白天看得到 | 日夜都出現（不變） | 維基：本種主要夜行，白天藏在礁縫 |
| n34_yellowspotscorp | 黃斑鱗頭鮋 | both/low | night/high 白天看不到 | 日夜都出現 → 只在夜潛 | 維基：本種夜行，白天多半藏在珊瑚枝叢裡 |
| n34_plaintaillion | 勒氏簑鮋 | both/low | night/family 白天看得到 | 日夜都出現（不變） | Hobson 1974 同屬 Pterois sphex：白天停在礁上不動、主要天黑後活動 |
| i2_prickly | 梅花參 | both/low | day/high  | 日夜都出現 → 只在白天 | 維基：本種白天活動 |
| i2_graeffei | 格皮氏海參 | both/low | day/high  | 日夜都出現 → 只在白天 | 維基：本種天亮開始活動到日落後半小時，夜裡靜止 |
| i3_chironex | 澳洲箱形水母 | both/family | day/high  | 日夜都出現 → 只在白天 | 維基：本種白天獵食，夜裡可見停在海床休息 |
| n34_schultzpipe | 史氏冠海龍 | both/low | day/high  | 日夜都出現 → 只在白天 | 維基：本種會找安全的地方過夜 |
| n34_guineafowlpuffer | 白點叉鼻魨 | both/low | day/high  | 日夜都出現 → 只在白天 | Hobson 1974：本種夜裡看似不活動，總在岩棚下或縫隙裡 |
| n34_bridledtrigger | 黃紋鼓氣鱗魨 | both/low | day/family  | 日夜都出現 → 只在白天 | Hobson 1974 同屬 Sufflamen bursa：夜裡在礁上遮蔽下側躺休息 |
| n34_spottedtoby | 索氏尖鼻魨 | both/low | day/family  | 日夜都出現 → 只在白天 | Hobson 1974 同屬 Canthigaster jactator：天黑後多在礁縫休息 |
| n34_broomfile | 美單棘魨 | both/low | day/family  | 日夜都出現 → 只在白天 | Hobson 1974 同科 Cantherhines dumerili：黃昏鑽進礁洞，整夜不動 |
| trumpet | 管口魚 | day/family | both/high  | 只在白天 → 日夜都出現 | Hobson 1974：本種日夜行為看不出差別，各時段都在慢游埋伏 |
| cornet | 馬鞭魚 | day/family | both/family  | 只在白天 → 日夜都出現 | Hobson 1974 同屬 Fistularia petimba：日夜行為看不出差別 |
| lizardfish | 花斑狗母魚 | day/family | both/high  | 只在白天 → 日夜都出現 | Hobson 1974：本種日夜都停在海床上 |
| f1_sandlizard | 革狗母魚 | day/family | both/family  | 只在白天 → 日夜都出現 | Hobson 1974 同屬 Synodus variegatus：日夜都停在海床上 |

裸胸鯙和皺唇鯊填「白天看得到」是我照 diel.json 現有做法（花鰭裸胸鯙、波紋裸胸鯙、白鰭礁鯊都是 true）填的，來源沒直接講。
