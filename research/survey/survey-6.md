# 物種查證 survey-6（25 種）

2026-12-24。只列矛盾、缺口、沒查到依據的；一致的省略（完整在 survey-6.json）。
「沒查到」是查過沒找到，不等於沒有。網頁是經過擷取工具讀的，數字請看最後的「要人工核對」。
資料修正標「弱」的是維基百科、攝影圖鑑、雜誌轉述或跟別的來源衝突的；標「會改遊戲」的改了會影響畫面大小或行為。
體型的修正要重跑 `npm run sizes`，日夜要重跑 `npm run diel`；遊戲的深度讀的是 `tools/depths/`，只改 info.json 不會動到深度。

## 眼斑雙鋸魚 *Amphiprion ocellaris*（clown）
- **缺口｜行為：睡法**：遊戲：待在觸手間搧水（依據：同屬的紅海種）。資料：同一篇論文的討論提到，夜裡海葵會合起來，魚躲在裡面；搧水沒有本種的紀錄。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7990958)
- **缺口｜食物**：遊戲：飲食空白。資料：雜食：藻類、橈足類等浮游動物（維基百科；FishBase 頁沒有寫食物）。[1](https://en.wikipedia.org/wiki/Ocellaris_clownfish) [2](https://www.fishbase.se/summary/Amphiprion-ocellaris.html)
- **矛盾｜行為：成對**：遊戲：60% 的海葵 1 隻、40% 有 2 隻。資料：配對後一夫一妻；一個海葵裡有一隻雌魚、一隻雄魚，再加幾隻不繁殖的小魚，隻數跟海葵大小有關。單獨 1 隻占多數沒有依據。[1](https://www.fishbase.se/summary/Amphiprion-ocellaris.html) [2](https://en.wikipedia.org/wiki/Ocellaris_clownfish)
- **矛盾｜行為：咬人**：遊戲：程式已不咬人；info.json 的規則文字還寫一半機率咬人。資料：FishBase：對人無害。文字過期。[1](https://www.fishbase.se/summary/Amphiprion-ocellaris.html)
- **資料修正**：`info.json` diet → 藻類、橈足類等浮游動物（弱）；`info.json` rules → 棲地與行為：在海葵上方繞；被摸：游進海葵躲 3 秒，不咬人；`diel.json` conf → high；`diel.json` basis → 本種實驗（2021）：仔魚夜行，成魚只在白天活動；`diel.json` source → https://pmc.ncbi.nlm.nih.gov/articles/PMC7990958；`sleep.json` level → species；`sleep.json` where → 夜裡海葵合起來，躲在裡面；`sleep.json` source → https://pmc.ncbi.nlm.nih.gov/articles/PMC7990958；`sleep.json` note → 本種的日夜節律論文提到夜裡海葵合起來、魚躲在裡面；搧水換氣是同屬紅海種的觀察，本種沒查到
- **規則建議（由 Ken 決定）**：每個海葵固定一對，大的海葵再加 1～2 隻小魚。原因：本種一夫一妻、照體型排位，現在多數海葵只有 1 隻。[1](https://www.fishbase.se/summary/Amphiprion-ocellaris.html) [2](https://en.wikipedia.org/wiki/Ocellaris_clownfish)

## 紋腹叉鼻魨 *Arothron hispidus*（puffer）
- **缺口｜行為：鼓起來**：遊戲：被摸就鼓起來漂走。資料（同科）：本種的頁面沒有寫；整個四齒魨科受追趕時會吸水脹成球，頁面也列了這一屬。[1](https://www.fishbase.se/summary/Arothron-hispidus.html) [2](https://en.wikipedia.org/wiki/Tetraodontidae)
- **缺口｜行為：領域性**：遊戲：只寫在資料欄，遊戲沒有做。資料：單獨、有領域性（FishBase）；維基說會變得有點兇；沒查到攻擊潛水員的紀錄。[1](https://www.fishbase.se/summary/Arothron-hispidus.html) [2](https://en.wikipedia.org/wiki/White-spotted_puffer)
- **缺口｜行為：被清潔**：遊戲：沒有。資料：2026 年的裂唇魚類修訂有一張照片：清潔魚幼魚在本種的鰓腔裡。[1](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/2026/05/RBZ-2026-0027.pdf)
- **資料修正**：`info.json` depth_usual → 沿岸海灣的族群多在約 20 公尺以淺
- **規則建議（由 Ken 決定）**：加成清潔魚的客人。原因：有本種被清潔的照片；遊戲的客人規則只給巡游的魚，懸停的要另外想。[1](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/2026/05/RBZ-2026-0027.pdf)

## 六線豆娘魚 *Abudefduf sexfasciatus*（sgt）
- **矛盾｜行為：成群**：遊戲：一群 6～9 隻。資料：常成大群；有牠的樣線上平均 22 隻。遊戲的群偏小。[1](https://reeflifesurvey.com/species/abudefduf-sexfasciatus/) [2](https://fishbase.se/summary/Abudefduf-sexfasciatus.html)
- **資料修正**：`diel.json` conf → high；`diel.json` basis → 本種（Reef Life Survey）：白天在礁上方吃浮游生物，夜裡退進縫隙；`diel.json` source → https://reeflifesurvey.com/species/abudefduf-sexfasciatus/；`sleep.json` level → species；`sleep.json` source → https://reeflifesurvey.com/species/abudefduf-sexfasciatus/；`sleep.json` note → Reef Life Survey：本種夜裡退進縫隙。Hobson 1974 的同屬兩種也是夜裡待在遮蔽下
- **規則建議（由 Ken 決定）**：一群加大到約 10～30 隻（中間值約 20）。原因：有牠的樣線平均 22 隻，來源寫常成大群。[1](https://reeflifesurvey.com/species/abudefduf-sexfasciatus/)

## 哈氏異糯鰻 *Heteroconger hassi*（geel）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：科的一般說法）。資料（同科）：沒查到本種夜裡的紀錄；同亞科的紅海花園鰻（Gorgasia sillneri）論文寫白天探出來吃、夜裡縮回洞。[1](https://www.frontiersin.org/articles/10.3389/fmars.2024.1330379/full)
- **缺口｜體型**：遊戲：最大 45 公分。資料：FishBase 45（TL）；維基 40。身體約三分之一露在洞外，畫面上露出的不該是整個身長。[1](https://www.fishbase.se/summary/Heteroconger-hassi.html) [2](https://en.wikipedia.org/wiki/Spotted_garden_eel)
- **矛盾｜行為：成群**：遊戲：一處 3～4 隻。資料：群落可到數百隻。遊戲的明顯太少。[1](https://www.fishbase.se/summary/Heteroconger-hassi.html) [2](https://en.wikipedia.org/wiki/Spotted_garden_eel)
- **缺口｜行為：水流強時縮低**：遊戲：沒有。資料：沖繩科學技術大學院大學的研究：流速越快縮得越低，每秒 0.25 公尺時整隻縮回、不吃東西。[1](https://www.oist.jp/node/37688)
- **規則建議（由 Ken 決定）**：一處加到 10～30 隻（數量由人決定）。原因：真實的群落可到數百隻。[1](https://www.fishbase.se/summary/Heteroconger-hassi.html) [2](https://en.wikipedia.org/wiki/Spotted_garden_eel)
- **規則建議（由 Ken 決定）**：水流強的那幾局，身體露出來的部分變短，很強時整隻縮回。原因：本種的實驗結果，遊戲本來就有水流。[1](https://www.oist.jp/node/37688)

## 藍斑條尾魟 *Taeniura lymma*（ray）
- **缺口｜日夜活動**：遊戲：日夜都有（跟潮汐走）。資料：FishBase 寫跟著潮汐進出；維基寫主要夜裡覓食、白天單獨躲著。都看得到，設定可以保留，但白天應該是躲著的。[1](https://www.fishbase.se/summary/Taeniura-lymma.html) [2](https://en.wikipedia.org/wiki/Bluespotted_ribbontail_ray)
- **矛盾｜棲所／位置**：遊戲：白天趴在開闊的沙地上。資料：白天躲在洞裡、珊瑚岩棚或殘骸下，常只露出尾巴；很少埋進沙裡。[1](https://en.wikipedia.org/wiki/Bluespotted_ribbontail_ray) [2](https://www.fishbase.se/summary/Taeniura-lymma.html)
- **缺口｜行為：尾刺**：遊戲：用手摸一定被刺（3 萬）。資料：有毒刺，傷口很痛；但個性膽小，通常先逃而不是攻擊。「一定」沒有依據。[1](https://www.fishbase.se/summary/Taeniura-lymma.html) [2](https://en.wikipedia.org/wiki/Bluespotted_ribbontail_ray)
- **缺口｜行為：漲潮成群**：遊戲：單獨 1 隻。資料：漲潮時小群游上淺沙地，退潮時散開躲回礁下。[1](https://www.fishbase.se/summary/Taeniura-lymma.html) [2](https://en.wikipedia.org/wiki/Bluespotted_ribbontail_ray)
- **缺口｜行為：被清潔**：遊戲：沒有。資料：會把體盤邊緣抬起來讓裂唇魚清潔（維基百科）。[1](https://en.wikipedia.org/wiki/Bluespotted_ribbontail_ray)
- **缺口｜行為：羊魚跟著撿食**：遊戲：沒有。資料：羊魚常跟在牠後面吃漏掉的（維基百科，沒寫是哪一種羊魚）。[1](https://en.wikipedia.org/wiki/Bluespotted_ribbontail_ray)
- **資料修正**：`info.json` depth → 0～20 公尺（FishBase）；到約 30 公尺（維基百科）（弱）；`info.json` rules → 棲地與行為：趴在沙地；被摸：被尾刺刺到（醫藥費 3萬），沿海床逃走，找新地方趴；`diel.json` basis → 本種：主要夜裡覓食、白天躲在洞和岩棚下（維基百科）；也跟潮汐走，漲潮上淺沙地、退潮躲回礁下（FishBase）（弱）
- **規則建議（由 Ken 決定）**：白天放在平石、礁棚、岩拱底下，只露出一部分；夜潛才到沙地上。原因：兩個來源都寫躲在礁下，遊戲白天卻趴在空曠的沙地。[1](https://www.fishbase.se/summary/Taeniura-lymma.html) [2](https://en.wikipedia.org/wiki/Bluespotted_ribbontail_ray)

## 黑海參 *Holothuria atra*（cuke）
- **缺口｜食物**：遊戲：仙掌藻。資料：SeaLifeBase 只寫仙掌藻；密克羅尼西亞的論文寫牠一直吞沙（每 5～10 分鐘約 1 公克），維基寫吃沉積物裡的碎屑和有機物。只寫仙掌藻不完整。[1](https://www.sealifebase.se/summary/Holothuria-atra.html) [2](https://www.micronesica.org/sites/default/files/2_-_clouseocr.pdf) [3](https://en.wikipedia.org/wiki/Holothuria_atra)
- **缺口｜行為：單獨**：遊戲：一次 1 隻。資料：平均每平方公尺約 0.5 隻、可超過 4 隻，論文還引過每平方公尺 30 隻以上。遊戲偏少。[1](https://www.sealifebase.se/summary/Holothuria-atra.html) [2](https://www.micronesica.org/sites/default/files/2_-_clouseocr.pdf)
- **缺口｜行為：被摸沒反應**：遊戲：被摸不動、沒事。資料：用力搓會流出紅色有毒液體；被攻擊會把內臟排出來。游泳的人摸一下會怎樣沒查到。[1](https://www.sealifebase.se/summary/Holothuria-atra.html) [2](https://en.wikipedia.org/wiki/Holothuria_atra)
- **缺口｜行為：身上的共生動物**：遊戲：沒有。資料：體表常有一種黑色鱗沙蠶，也有小螃蟹 Lissocarcinus orbicularis 共棲（維基百科）。[1](https://en.wikipedia.org/wiki/Holothuria_atra)
- **資料修正**：`info.json` diet → 沉積物裡的有機碎屑（邊走邊吞沙）、仙掌藻（弱）；`diel.json` conf → high；`diel.json` basis → 本種（大堡礁蒼鷺島）：進食和腸道排空沒有日夜差別；`diel.json` source → https://figshare.utas.edu.au/articles/chapter/Spatial_and_temporal_distribution_of_feeding_of_Aspidochirotida_Holothuroidea_on_Heron_Island_Great_Barrier_Reef/23249303；`sleep.json` time → none；`sleep.json` note → 大堡礁研究：進食沒有日夜差別。波納佩研究：不鑽沙。身上的沙是沾上去的
- **規則建議（由 Ken 決定）**：淺水處一次放 2～4 隻。原因：真實密度高，淺處更密。[1](https://www.sealifebase.se/summary/Holothuria-atra.html) [2](https://www.micronesica.org/sites/default/files/2_-_clouseocr.pdf)

## 無斑擬羊魚 *Mulloidichthys vanicolensis*（goat）
- **缺口｜學名／中文名**：遊戲：Mulloidichthys vanicolensis。資料：WoRMS 列為有效名；台灣名錄的主要中文名是「金帶擬鬚鯛」，「無斑擬羊魚」是別名。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Mulloidichthys%20vanicolensis?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Mulloidichthys%20vanicolensis)
- **矛盾｜棲所／位置**：遊戲：白天 2～3 隻貼著沙地找吃的。資料：白天成大群懸停在礁上方，每天回同一個地方；夜裡才散到沙地找食物。遊戲把夜裡的樣子放到白天。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf) [2](https://www.fishbase.se/summary/Mulloidichthys-vanicolensis.html)
- **缺口｜體型**：遊戲：最大 39.8（叉長）、常見 25。資料：數字一致；常見 25 是全長，量法不同。[1](https://www.fishbase.se/summary/Mulloidichthys-vanicolensis.html)
- **矛盾｜行為：成群**：遊戲：2～3 隻。資料：白天大群不太動，夜裡單獨或小群。[1](https://www.fishbase.se/summary/Mulloidichthys-vanicolensis.html) [2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **沒查到依據｜行為：被清潔**：遊戲：客人名單有牠（清潔魚和清潔蝦）。資料（同屬）：沒查到本種被清潔的紀錄；同屬的 M. flavolineatus 在夏威夷有被夏威夷裂唇魚清潔的照片。**建議考慮拿掉。**[1](https://beta.eol.org/media/19593315)
- **沒查到依據｜行為：給中國管口魚當掩護**：遊戲：管口魚會貼著牠。資料：沒查到；澳洲博物館點名的是青星九刺鮨和一種籃子魚。survey-2 也沒查到。**建議考慮拿掉。**[1](https://australian.museum/trumpetfish-aulostomus-chinensis-linnaeus-1766)
- **缺口｜行為：混在四線笛鯛群裡**：遊戲：沒有。資料：有時混進藍帶笛鯛（Lutjanus kasmira）群裡，還會變出藍線。[1](https://www.fishbase.se/summary/Mulloidichthys-vanicolensis.html)
- **資料修正**：`info.json` size → 最大 39.8 公分（叉長），常見 25 公分（全長）；`diel.json` source → https://www.fishbase.se/summary/Mulloidichthys-vanicolensis.html；`diel.json` basis → 本種：白天聚成不太動的大群，夜裡散到沙地覓食（FishBase；Hobson 1974 用舊名 M. auriflamma）；`sleep.json` level → species；`sleep.json` where → 白天成群在礁上方固定位置懸停，偶爾在岩棚下；每天回同一個地方；`sleep.json` note → Hobson 1974 的 M. auriflamma 就是本種的舊名（夏威夷圖鑑網站註明）：白天成群懸停，夜裡單獨或小群到沙地覓食
- **規則建議（由 Ken 決定）**：白天改成一大群懸停在礁石上方，夜潛才散成單獨、小群貼沙覓食。原因：遊戲白天的樣子跟兩個本種來源相反。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf) [2](https://www.fishbase.se/summary/Mulloidichthys-vanicolensis.html)
- **規則建議（由 Ken 決定）**：從清潔站客人和中國管口魚的宿主名單拿掉。原因：兩者都沒查到本種紀錄。[1](https://beta.eol.org/media/19593315) [2](https://australian.museum/trumpetfish-aulostomus-chinensis-linnaeus-1766)

## 暗鰭金梭魚 *Sphyraena qenie*（cuda）
- **缺口｜日夜活動**：遊戲：日夜都有（依據：科）。資料：本種：白天大群半靜止，傍晚離開礁區去獵食，夜裡大概散開。[1](https://www.fishbase.se/summary/Sphyraena-qenie.html) [2](https://en.wikipedia.org/wiki/Sphyraena_qenie)
- **矛盾｜食物**：遊戲：隨時追鏽眼銀帶鯡、六線豆娘魚、三線磯鱸。資料：吃魚有據；獵食在傍晚到夜裡。沒查到點名這三種獵物。[1](https://www.fishbase.se/summary/Sphyraena-qenie.html) [2](https://en.wikipedia.org/wiki/Sphyraena_qenie)
- **缺口｜深度**：遊戲：資料空白；程式用 0～100。資料：0～100；維基寫多在約 50 公尺以淺。沒寫最常見的深度。[1](https://www.fishbase.se/summary/Sphyraena-qenie.html) [2](https://en.wikipedia.org/wiki/Sphyraena_qenie)
- **矛盾｜行為：夜裡的群**：遊戲：夜潛照樣是上百隻的大群。資料：FishBase 推測夜裡散開覓食。[1](https://www.fishbase.se/summary/Sphyraena-qenie.html)
- **資料修正**：`info.json` depth → 0～100 公尺；`info.json` habitat → 水流強的潟湖和外礁旁；`info.json` diet → 魚；`info.json` human → 有吃了引起熱帶魚毒（ciguatera）的紀錄；`info.json` iucn → LC；`diel.json` conf → high；`diel.json` basis → 本種：白天大群半靜止，大概夜裡散開覓食（FishBase）；`diel.json` source → https://www.fishbase.se/summary/Sphyraena-qenie.html
- **規則建議（由 Ken 決定）**：白天不獵食，傍晚或夜潛才獵食；夜潛時散成少數幾隻。原因：本種來源寫白天停著、夜裡覓食；夜裡散開是 FishBase 的推測。[1](https://www.fishbase.se/summary/Sphyraena-qenie.html) [2](https://en.wikipedia.org/wiki/Sphyraena_qenie)

## 六帶鰺 *Caranx sexfasciatus*（jack）
- **缺口｜食物**：遊戲：魚、魷魚、甲殼類；遊戲沒有做捕食。資料：名單一致；成魚幾乎只吃魚，黃昏到夜裡獵食。[1](https://www.fishbase.se/summary/Caranx-sexfasciatus.html) [2](https://en.wikipedia.org/wiki/Bigeye_trevally)
- **矛盾｜行為：夜裡的群**：遊戲：夜潛照樣是上百隻的球。資料：夜裡單獨或小群覓食。跟遊戲相反。[1](https://www.fishbase.se/summary/Caranx-sexfasciatus.html) [2](https://en.wikipedia.org/wiki/Bigeye_trevally)
- **資料修正**：`info.json` size → 最大 120 公分（全長），常見 60 公分（叉長）；`diel.json` source → https://www.fishbase.se/summary/Caranx-sexfasciatus.html；`sleep.json` level → species；`sleep.json` time → day；`sleep.json` where → 白天成大群在水道或礁外原地打轉、慢游；`sleep.json` source → https://www.fishbase.se/summary/Caranx-sexfasciatus.html；`sleep.json` note → FishBase：本種白天成大群停著或慢游，夜裡單獨覓食；沒有睡眠研究
- **規則建議（由 Ken 決定）**：夜潛時不出現魚球，改成單獨或 2～3 隻在巡游獵食。原因：兩個來源都寫夜裡散開。[1](https://www.fishbase.se/summary/Caranx-sexfasciatus.html) [2](https://en.wikipedia.org/wiki/Bigeye_trevally)

## 雜色龍蝦 *Panulirus versicolor*（lobster）
- **矛盾｜深度**：遊戲：0～900；程式用 0～15。資料：兩個來源的內文都寫潮下帶到約 15 公尺。900 是 SeaLifeBase 欄位的數字，跟它自己的內文矛盾。[1](https://www.sealifebase.se/summary/Panulirus-versicolor.html) [2](https://marine-lobsters.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=27999)
- **缺口｜行為：單獨**：遊戲：一次 1 隻。資料：兩個資料庫寫不群居；大堡礁論文看到一隻雄的跟幾隻雌的同住一洞，也有單獨的，兩隻雄的不會同住。[1](https://www.sealifebase.se/summary/Panulirus-versicolor.html) [2](https://researchonline.jcu.edu.au/2128/8/JCU_2128_Frisch_2007_thesis.pdf)
- **缺口｜行為：夜裡離開洞**：遊戲：夜潛仍待在縫裡。資料：夜裡會在附近的洞之間移動，一天最遠約 459 公尺；多數個體留在原本那一帶。[1](https://researchonline.jcu.edu.au/2128/8/JCU_2128_Frisch_2007_thesis.pdf)
- **資料修正**：`info.json` depth → 潮下帶到約 15 公尺；`info.json` social → 單獨或一雄多雌同住一洞；兩隻雄的不同住（大堡礁）
- **規則建議（由 Ken 決定）**：夜潛時爬出洞，在礁上走動、換到附近的洞。原因：本種夜裡會離開洞移動。[1](https://researchonline.jcu.edu.au/2128/8/JCU_2128_Frisch_2007_thesis.pdf) [2](https://www.sealifebase.se/summary/Panulirus-versicolor.html)

## 尖翅燕魚 *Platax teira*（bat）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：科）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Platax-teira.html) [2](https://reeflifesurvey.com/species/platax-teira/) [3](https://en.wikipedia.org/wiki/Platax_teira)
- **缺口｜食物**：遊戲：飲食空白。資料：雜食：浮游生物、固著和小型無脊椎動物、藻類（只有維基百科）。[1](https://en.wikipedia.org/wiki/Platax_teira) [2](https://www.fishbase.se/summary/Platax-teira.html)
- **缺口｜行為：對人好奇**：遊戲：被摸就逃開；平常不理人。資料：Reef Life Survey 說牠好奇，常主動游近潛水員。[1](https://reeflifesurvey.com/species/platax-teira/)
- **資料修正**：`info.json` diet → 浮游生物、固著和小型無脊椎動物、藻類（弱）
- **規則建議（由 Ken 決定）**：加上好奇：潛水員靠近時游過來看。原因：有本種的描述；遊戲已有這個機制（目前給浪人鰺）。[1](https://reeflifesurvey.com/species/platax-teira/)

## 紅斑瓢蟹 *Carpilius maculatus*（crab）
- **矛盾｜棲所／位置**：遊戲：沙地上、珊瑚旁。資料：來源寫的是珊瑚礁和岩礁，沒有提到開闊的沙地；夜裡在底上爬著找食物。遊戲大多放在空沙地。[1](https://www.sealifebase.se/summary/Carpilius-maculatus.html) [2](https://en.wikipedia.org/wiki/Carpilius_maculatus) [3](https://www.underwaterkwaj.com/uw-misc/crab/Carpilius-maculatus.htm)
- **缺口｜行為：白天躲哪裡**：遊戲：沒查到。資料：白天躲在柱礁和外礁裡（瓜加林的潛水攝影網站）。[1](https://www.underwaterkwaj.com/uw-misc/crab/Carpilius-maculatus.htm)
- **缺口｜行為：毒性**：遊戲：低度毒性、不可食用。資料：SeaLifeBase：吃了有毒、測到少量；維基引的檢驗沒有測到麻痺性貝毒。兩邊不一致，跟摸牠無關。[1](https://www.sealifebase.se/summary/Carpilius-maculatus.html) [2](https://en.wikipedia.org/wiki/Carpilius_maculatus)
- **資料修正**：`sleep.json` where → 白天躲在礁裡（柱礁和外礁）（弱）；`sleep.json` source → https://www.underwaterkwaj.com/uw-misc/crab/Carpilius-maculatus.htm（弱）；`sleep.json` note → 瓜加林潛水攝影網站：多半夜裡出來覓食，白天躲在柱礁和外礁裡（弱）
- **規則建議（由 Ken 決定）**：出現位置從空沙地移到礁石腳、珊瑚旁。原因：所有來源都寫在礁區。[1](https://www.sealifebase.se/summary/Carpilius-maculatus.html) [2](https://en.wikipedia.org/wiki/Carpilius_maculatus)

## 藍鯨 *Balaenoptera musculus*（bluewhale）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（依據：鯨豚的一般說法）。資料：標識研究記錄了長時間的遷移潛水，但沒有日夜比較；沒查到本種日夜活動的描述。[1](https://animalbiotelemetry.biomedcentral.com/track/pdf/10.1186/s40317-016-0109-4)
- **矛盾｜深度**：遊戲：80～500；程式用 0～100。資料：SeaLifeBase 的 80 公尺下限不合理（牠要換氣）。標識：大部分時間在 24 公尺以淺，最深 506。[1](https://www.sealifebase.se/summary/Balaenoptera-musculus.html) [2](https://animalbiotelemetry.biomedcentral.com/track/pdf/10.1186/s40317-016-0109-4)
- **沒查到依據｜行為：被長印魚吸附**：遊戲：長印魚會吸在牠身上。資料：沒查到長印魚在藍鯨身上的紀錄。藍鯨身上的是另一種短印魚（Remora australis），那一種只附在鯨和海豚上。佛州博物館只籠統寫長印魚會附在鯨身上。**建議考慮拿掉。**[1](https://www.fishbase.se/summary/3545) [2](https://en.wikipedia.org/wiki/Whalesucker) [3](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/echeneis-naucrates)
- **沒查到依據｜行為：被摸不理人**：遊戲：沒有反應。資料：沒查到。[1](https://www.sealifebase.se/summary/Balaenoptera-musculus.html) [2](https://en.wikipedia.org/wiki/Blue_whale)
- **資料修正**：`info.json` depth → 0～506 公尺（標識紀錄的最深）；`info.json` depth_usual → 遷移時 94% 的時間在 24 公尺以淺（侏儒藍鯨一隻）；覓食通常淺於 100 公尺；`info.json` social → 通常單獨或兩隻一起（弱）
- **規則建議（由 Ken 決定）**：把藍鯨從長印魚的宿主名單拿掉。原因：藍鯨身上是另一種鮣；survey-2 也是這個結論。[1](https://www.fishbase.se/summary/3545) [2](https://en.wikipedia.org/wiki/Whalesucker)

## 雨傘旗魚 *Istiophorus platypterus*（sail）
- **缺口｜食物**：遊戲：鏽眼銀帶鯡、大頭飛魚。資料：馬來西亞 170 個胃：最多的是圓腹鯡類（Amblygaster）、槍烏賊類（Uroteuthis）、小公魚類（Encrasicholina）；巴拿馬拍到追小型鮪。沒查到吃這兩種的紀錄；吃沙丁魚類有據。[1](https://li01.tci-thaijo.org/index.php/JFE/article/view/259279) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC9883507) [3](https://pmc.ncbi.nlm.nih.gov/articles/PMC5124094)
- **矛盾｜深度**：遊戲：0～200，通常 30 公尺以內。資料：FishBase 的「通常」那一欄是「30 到問號」，不是 30 以內。台灣標識：88% 的時間在 50 公尺以淺，最深約 214。[1](https://www.fishbase.se/summary/Istiophorus-platypterus.html) [2](https://www.soest.hawaii.edu/pfrp/reprints/Chiang%20et%20al.%202011%20JEMB%20SAilfish%20PSAT.pdf)
- **缺口｜體型**：遊戲：最大 348、常見 270 公分（都標叉長）。資料：數字一致；常見 270 是全長。台灣標識的個體 180～225（叉長）。[1](https://www.fishbase.se/summary/Istiophorus-platypterus.html) [2](https://www.soest.hawaii.edu/pfrp/reprints/Chiang%20et%20al.%202011%20JEMB%20SAilfish%20PSAT.pdf)
- **缺口｜行為：單獨**：遊戲：單獨 1 隻。資料：平常單獨；圍捕魚群時 6～40 隻一起（墨西哥灣外海觀察）。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC9883507) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC5124094)
- **矛盾｜行為：跳出水面**：遊戲：每 20～40 秒跳一次。資料：會自己跳，但釣魚媒體寫只在一年的某些時候。遊戲太頻繁。[1](https://www.marlinmag.com/?p=39754)
- **資料修正**：`info.json` size → 最大 348 公分（叉長），常見 270 公分（全長）；`info.json` depth_usual → 88% 的時間在 50 公尺以淺，10 公尺以淺占 36～76%（台灣東部標識三隻）；`info.json` social → 平常單獨；圍捕魚群時 6～40 隻一起；`diel.json` conf → high；`diel.json` basis → 本種（台灣東部標識）：日夜都在上層游動，夜裡潛得更頻繁；`diel.json` source → https://www.soest.hawaii.edu/pfrp/reprints/Chiang%20et%20al.%202011%20JEMB%20SAilfish%20PSAT.pdf
- **規則建議（由 Ken 決定）**：附近有大群小魚時，改成一小群旗魚輪流衝。原因：本種圍捕沙丁魚的觀察是 6～40 隻。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5124094)
- **規則建議（由 Ken 決定）**：跳躍改成少見（一局大約不到一次）。原因：來源寫只在某些季節；而且是釣魚媒體。[1](https://www.marlinmag.com/?p=39754)

## 黃鰭鮪 *Thunnus albacares*（tuna）
- **缺口｜食物**：遊戲：鏽眼銀帶鯡、大頭飛魚，任何時間。資料：吃魚、甲殼類、頭足類；飛魚頁面寫鮪會吃牠。銀帶鯡沒查到。覓食主要在白天。[1](https://www.fishbase.se/summary/Thunnus-albacares.html) [2](https://www.fishbase.se/summary/Exocoetus-volitans.html) [3](https://www.fao.org/4/T1817E/T1817E05.htm)
- **缺口｜行為：成群**：遊戲：3～6 隻。資料：照體型成群；沒查到隻數。釣魚媒體的影片是上百隻。[1](https://www.fishbase.se/summary/Thunnus-albacares.html) [2](https://www.sportfishingmag.com/?p=45587)
- **矛盾｜行為：跳出水面**：遊戲：每 20～40 秒跳一次。資料：追小魚時會衝出水面（釣魚媒體影片）；定時跳沒有依據。[1](https://www.sportfishingmag.com/?p=45587)
- **資料修正**：`info.json` depth_usual → 1～250 公尺；夜裡多在 50 公尺以淺，白天較深（南大西洋標識）；`diel.json` conf → high；`diel.json` basis → 本種標識：白天較深、夜裡較淺，捕食集中在日出日落，夜裡最少；`diel.json` source → https://www.frontiersin.org/articles/10.3389/fmars.2021.664593/pdf
- **規則建議（由 Ken 決定）**：只在追小魚的時候跳出水面，拿掉定時跳；夜潛不捕食。原因：來源寫的是追餌魚時跳，夜裡捕食最少。[1](https://www.sportfishingmag.com/?p=45587) [2](https://www.frontiersin.org/articles/10.3389/fmars.2021.664593/pdf)

## 大頭飛魚 *Exocoetus volitans*（flying）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（依據：大洋魚的一般說法）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Exocoetus-volitans.html) [2](https://en.wikipedia.org/wiki/Exocoetus_volitans)
- **缺口｜行為：天敵**：遊戲：被旗魚、鮪、海豚吃。資料：鮪、鬼頭刀、紡錘鰤、劍旗魚有寫；雨傘旗魚和海豚沒有點名。[1](https://www.fishbase.se/summary/Exocoetus-volitans.html) [2](https://en.wikipedia.org/wiki/Exocoetus_volitans)

## 凹吻鮃 *Bothus mancus*（flounder）
- **缺口｜學名／中文名**：遊戲：Bothus mancus。資料：WoRMS 列為有效名；台灣名錄的主要中文名是「蒙鮃」，「凹吻鮃」是別名。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Bothus%20mancus?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Bothus%20mancus)
- **缺口｜食物**：遊戲：資料欄寫魚、蟹、蝦；遊戲沒有做捕食。資料：一致：趴著不動等小魚。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf) [2](https://www.fishbase.se/summary/bothus-mancus)
- **矛盾｜深度**：遊戲：3～150；程式以約 21 公尺為中心。資料：來源寫一般在淺水、沒有數字；澳洲魚類資料庫從 0 開始。遊戲放得偏深。[1](https://www.fishbase.se/summary/bothus-mancus) [2](https://en.wikipedia.org/wiki/Peacock_flounder) [3](https://fishesofaustralia.net.au/home/species/4686)
- **缺口｜體型**：遊戲：最大 51 公分（沒標量法）。資料：51（澳洲魚類資料庫標 TL）；維基 45。[1](https://fishesofaustralia.net.au/home/species/4686) [2](https://www.fishbase.se/summary/bothus-mancus) [3](https://en.wikipedia.org/wiki/Peacock_flounder)
- **缺口｜行為：埋進沙裡**：遊戲：只有資料欄寫。資料：常埋在沙裡只露出眼睛；遊戲沒有畫。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf) [2](https://en.wikipedia.org/wiki/Peacock_flounder)
- **資料修正**：`info.json` size → 最大 51 公分（全長）；`info.json` depth → 0～150 公尺（澳洲魚類資料庫）；3～150 公尺（FishBase）；`diel.json` source → https://www.fishbase.se/summary/bothus-mancus；`diel.json` basis → 本種：多半夜裡獵食、白天也活動（FishBase）；Hobson 1974 看不出日夜差別，獵物多半是白天吃的
- **規則建議（由 Ken 決定）**：最常見深度往淺處移（例如 10 公尺以淺，數字由人決定）。原因：來源寫一般在淺水；150 公尺是最深紀錄。[1](https://www.fishbase.se/summary/bothus-mancus) [2](https://en.wikipedia.org/wiki/Peacock_flounder)
- **規則建議（由 Ken 決定）**：被嚇到時改成埋進沙裡、只露出眼睛。原因：兩個本種來源都有寫。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf) [2](https://en.wikipedia.org/wiki/Peacock_flounder)

## 線紋鰻鯰 *Plotosus lineatus*（catfish）
- **矛盾｜日夜活動**：遊戲：夜行（依據：成魚白天躲在岩棚下）。資料：遊戲放的是幼魚的鯰球，而幼魚是白天活動、夜裡休息；夜行的是成魚。這是 Clark 等 2011 年的研究，水族雜誌轉述，原文沒打開。[1](https://www.practicalfishkeeping.co.uk/fishkeeping-news/new-study-into-swarms-of-marine-catfish/) [2](https://www.fishbase.se/summary/Plotosus-lineatus.html)
- **矛盾｜行為：睡法**：遊戲：白天躲岩棚下（成魚）。資料：幼魚夜裡擠在礁棚之類的遮蔽下休息。[1](https://www.practicalfishkeeping.co.uk/fishkeeping-news/new-study-into-swarms-of-marine-catfish/)
- **缺口｜體型**：遊戲：最大 35.2、常見 25 公分。資料：一致（TL），但那是成魚；鯰球裡的是幼魚，遊戲用 25 公分算大小會太大。幼魚的體長沒查到。[1](https://www.fishbase.se/summary/Plotosus-lineatus.html)
- **矛盾｜行為：鯰球**：遊戲：20～30 隻。資料：幼魚的球約 100 隻（FishBase），最多紀錄 2,700 隻。遊戲偏少。[1](https://www.fishbase.se/summary/Plotosus-lineatus.html) [2](https://www.practicalfishkeeping.co.uk/fishkeeping-news/new-study-into-swarms-of-marine-catfish/)
- **缺口｜行為：翻滾覓食**：遊戲：整群貼著沙地慢慢游。資料：覓食時前排擠在一起用鬚探沙，後排加速從上面越過去，像壓路機一樣往前滾。[1](https://www.practicalfishkeeping.co.uk/fishkeeping-news/new-study-into-swarms-of-marine-catfish/)
- **資料修正**：`diel.json` act → day（弱）（會改遊戲）；`diel.json` basis → 遊戲放的是幼魚：幼魚白天活動，成魚夜行（Clark 等 2011，水族雜誌轉述）（弱）；`diel.json` source → https://www.practicalfishkeeping.co.uk/fishkeeping-news/new-study-into-swarms-of-marine-catfish/（弱）；`sleep.json` time → night（弱）；`sleep.json` where → 幼魚夜裡在礁棚等遮蔽下休息；成魚相反，白天躲在岩棚下（弱）；`sleep.json` source → https://www.practicalfishkeeping.co.uk/fishkeeping-news/new-study-into-swarms-of-marine-catfish/（弱）
- **規則建議（由 Ken 決定）**：鯰球加大到約 50～100 隻，並做出「後排越過前排」的滾動。原因：幼魚群約 100 隻；滾動是本種最有名的樣子。[1](https://www.fishbase.se/summary/Plotosus-lineatus.html) [2](https://www.practicalfishkeeping.co.uk/fishkeeping-news/new-study-into-swarms-of-marine-catfish/)

## 鋸尾鯛 *Prionurus scalprum*（tang）
- **缺口｜學名／中文名**：遊戲：Prionurus scalprum。資料：WoRMS 列為有效名；分布只有日本到台灣和韓國南部，是亞熱帶種。場景在台灣或日本就對，在帛琉這類熱帶島嶼就不會有。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Prionurus%20scalprum?like=false&marine_only=false) [2](https://fishbase.se/summary/9231) [3](https://ja.wikipedia.org/wiki/%E3%83%8B%E3%82%B6%E3%83%80%E3%82%A4) [4](https://api.taicol.tw/v2/taxon?scientific_name=Prionurus%20scalprum)
- **缺口｜食物**：遊戲：飲食空白；規則寫啃藻類（標 ※）。資料：長崎縣的水產資料：愛吃石灰藻，也會一起吃到小甲殼類和多毛類。可以拿掉 ※。[1](https://www.pref.nagasaki.jp/shared/uploads/2018/12/1545898352.pdf) [2](https://ja.wikipedia.org/wiki/%E3%83%8B%E3%82%B6%E3%83%80%E3%82%A4)
- **矛盾｜行為：成群**：遊戲：6～10 隻。資料：長崎縣：幾十到幾百隻一群。遊戲明顯太少。[1](https://www.pref.nagasaki.jp/shared/uploads/2018/12/1545898352.pdf)
- **資料修正**：`info.json` diet → 石灰藻為主；也吃到小型甲殼類和多毛類；`info.json` depth → 紀錄 2～30 公尺；`info.json` social → 成魚在 10～30 公尺處成幾十到幾百隻的群；`info.json` size → 最大 50 公分（全長），成體約 40 公分（弱）（會改遊戲）；`diel.json` conf → high（弱）；`diel.json` basis → 日文維基百科：本種白天活動、夜裡休息（弱）；`diel.json` source → https://ja.wikipedia.org/wiki/ニザダイ（弱）
- **規則建議（由 Ken 決定）**：一群加大到幾十隻。原因：縣政府水產資料寫幾十到幾百隻。[1](https://www.pref.nagasaki.jp/shared/uploads/2018/12/1545898352.pdf)

## 密斑二齒魨 *Diodon hystrix*（porc）
- **缺口｜行為：單獨**：遊戲：1 隻。資料：平常單獨；白天休息時常幾隻待在一起。[1](https://www.fishbase.se/summary/Diodon-hystrix.html) [2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **矛盾｜行為：規則文字**：遊戲：info.json 還寫「鼓著時再摸被刺 1萬」。資料：FishBase 只寫吃了有毒；程式已經拿掉刺傷，文字過期。[1](https://www.fishbase.se/summary/Diodon-hystrix.html)
- **資料修正**：`info.json` rules → 棲地與行為：平石、沉船邊懸停；淡灰褐色、全身和鰭滿是小黑點、白肚子；被摸：鼓成刺球 6 秒，不刺人；`info.json` social → 單獨；白天休息時常幾隻待在一起（Hobson 1974）；`diel.json` source → https://www.fishbase.se/summary/Diodon-hystrix.html
- **規則建議（由 Ken 決定）**：白天偶爾 2～4 隻一起懸在礁石上方較高處不動。原因：Hobson 在夏威夷看到的白天樣子。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)

## 金唇海鞘 *Polycarpa aurata*（squirt）
- **缺口｜學名／中文名**：遊戲：Polycarpa aurata。資料：WoRMS 列為有效名；台灣名錄查不到這個種；分布寫菲律賓、印尼、巴布亞紐幾內亞、索羅門、澳洲北部。場景在台灣就要注意。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Polycarpa%20aurata?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Polycarpa%20aurata) [3](https://reefguide.org/polycarpaaurata.html) [4](https://en.wikipedia.org/wiki/Polycarpa_aurata)
- **缺口｜體型**：遊戲：沒有資料。資料：高 5～15 公分（維基百科）；潛水圖鑑寫最大約 10。[1](https://en.wikipedia.org/wiki/Polycarpa_aurata) [2](https://reefguide.org/polycarpaaurata.html)
- **矛盾｜行為：被摸沒反應**：遊戲：被摸不動。資料（同屬）：同屬的 P. mytiligera 受刺激會很快收縮、關上水管；本種沒有直接的紀錄。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5381747)
- **缺口｜行為：天敵**：遊戲：沒有。資料：多角海蛞蝓 Nembrotha lineolata 會吃牠。[1](https://en.wikipedia.org/wiki/Polycarpa_aurata)
- **資料修正**：`info.json` size → 最大 15 公分（高，一般 5～15 公分）（弱）（會改遊戲）；`info.json` depth → 3～20 公尺（SeaLifeBase）；5～50 公尺（維基百科）（弱）
- **規則建議（由 Ken 決定）**：被摸時身體縮小一點、兩個水管閉起來，幾秒後再張開。原因：同屬的論文有寫；要不要套用由人決定。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5381747)

## 大尾虎鯊 *Stegostoma tigrinum*（zebra）
- **矛盾｜食物**：遊戲：軟體動物為主；遊戲沒有做捕食，夜裡也趴著。資料：夜裡在洞和縫裡吸食螺貝。夜潛的樣子跟白天一樣，不對。[1](https://fishesofaustralia.net.au/home/species/1978) [2](https://en.wikipedia.org/wiki/Zebra_shark)
- **矛盾｜體型**：遊戲：最大 354 公分。資料：FishBase、澳洲魚類資料庫 354；論文和維基寫最大約 250，維基說 350 那筆沒有證實。354 可疑。[1](https://www.fishbase.se/summary/Stegostoma-tigrinum.html) [2](https://fishesofaustralia.net.au/home/species/1978) [3](https://link.springer.com/article/10.1007/s10641-018-0734-2) [4](https://en.wikipedia.org/wiki/Zebra_shark)
- **矛盾｜行為：咬人**：遊戲：被摸兩成機率咬（3 萬）；規則文字寫「不攻擊」。資料：被激怒才可能咬，紀錄多是被拉尾巴或騎。文字和程式不一致，要統一。[1](https://www.fishbase.se/summary/Stegostoma-tigrinum.html) [2](https://fishesofaustralia.net.au/home/species/1978) [3](https://en.wikipedia.org/wiki/Zebra_shark)
- **資料修正**：`info.json` size → 最大 250 公分（論文、維基百科；FishBase 寫 354 公分，沒有證實）（弱）（會改遊戲）；`info.json` rules → 棲地與行為：白天趴在沙地上休息，很溫和；被摸：兩成機率回頭咬（醫藥費 3萬），不然就慢慢游開、找新地方趴；不主動攻擊；捕食／備註：IUCN 瀕危；台灣是否列保育類沒查到，先比照礁鯊 10萬；`diel.json` source → https://fishesofaustralia.net.au/home/species/1978；`diel.json` basis → 本種：多半夜裡覓食（澳洲魚類資料庫）；白天遲緩，可能夜行（FishBase）
- **規則建議（由 Ken 決定）**：夜潛時起來慢慢游、沿著礁縫找螺貝。原因：三個來源都寫夜裡覓食。[1](https://fishesofaustralia.net.au/home/species/1978) [2](https://en.wikipedia.org/wiki/Zebra_shark)

## 路易氏雙髻鯊 *Sphyrna lewini*（hammer）
- **矛盾｜日夜活動**：遊戲：日夜都有（依據：科）。資料：加拉巴哥的追蹤：白天聚在島邊，傍晚離開到外海獵食，清晨回來。維基也寫夜裡到較外海獵食。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3873083) [2](https://en.wikipedia.org/wiki/Scalloped_hammerhead)
- **矛盾｜棲所／位置**：遊戲：水面下約 3～8 公尺成群游過。資料：與那國島的群多在 20～50 公尺；加拉巴哥多在 50 公尺以淺，一隻偏好 24～36。遊戲放得太淺。[1](https://sharkrayareas.org/wp-content/uploads/isra-factsheets/09Asia/Yonaguni-Island-09Asia.pdf) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC3873083)
- **缺口｜體型**：遊戲：最大 430、常見 360 公分。資料：FishBase 一致（TL）；與那國島的群 200～400；維基寫成熟雄魚 150～180、雌魚約 250。360 當一般大小偏大。[1](https://www.fishbase.se/summary/Sphyrna-lewini.html) [2](https://sharkrayareas.org/wp-content/uploads/isra-factsheets/09Asia/Yonaguni-Island-09Asia.pdf) [3](https://en.wikipedia.org/wiki/Scalloped_hammerhead)
- **矛盾｜行為：成群**：遊戲：5～8 隻。資料：與那國島最多約 200 隻，十二月到三月；維基也寫有上百隻的群。遊戲偏少。[1](https://sharkrayareas.org/wp-content/uploads/isra-factsheets/09Asia/Yonaguni-Island-09Asia.pdf) [2](https://en.wikipedia.org/wiki/Scalloped_hammerhead)
- **沒查到依據｜行為：怕人**：遊戲：6 公尺外就避開（標 ※）。資料：沒查到距離；FishBase 只寫潛水員靠近時通常不兇。[1](https://www.fishbase.se/summary/Sphyrna-lewini.html)
- **資料修正**：`info.json` social → 成魚單獨、成對或成群；白天可聚成上百隻（與那國島最多約 200 隻），夜裡散到外海；`diel.json` conf → high；`diel.json` basis → 本種（加拉巴哥追蹤）：白天聚在島邊，傍晚離開到外海，清晨回來；`diel.json` source → https://pmc.ncbi.nlm.nih.gov/articles/PMC3873083
- **規則建議（由 Ken 決定）**：白天的群加大到約 20～50 隻，位置移到 20 公尺以深；夜潛不出現成群的。原因：與那國島和加拉巴哥都是這樣。[1](https://sharkrayareas.org/wp-content/uploads/isra-factsheets/09Asia/Yonaguni-Island-09Asia.pdf) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC3873083)

## 翻車魨 *Mola mola*（mola）
- **矛盾｜學名／中文名**：遊戲：Mola mola。資料：WoRMS 列為有效名；但印尼峇里島礁坡上潛水看到、找魚清潔的那一種，已用基因和外形確認是拉氏翻車魨 Mola alexandrini，以前都誤認成 M. mola。台灣兩種都有。遊戲畫的「礁區清潔站」場景，對應的是 M. alexandrini。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Mola%20mola?like=false&marine_only=false) [2](https://core.ac.uk/download/160292607.pdf) [3](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.1179467/pdf) [4](https://link.springer.com/10.1038/s41598-021-01110-y) [5](https://api.taicol.tw/v2/taxon?scientific_name=Mola%20mola) [6](https://en.wikipedia.org/wiki/Mola_ramsayi) [7](https://wikiwand.com/zh-sg/%E6%8B%89%E6%B0%8F%E7%BF%BB%E8%BB%8A%E9%AD%A8)
- **缺口｜日夜活動**：遊戲：日夜都有（依據：大洋魚的一般說法）。資料：本種標識研究：白天活動，下潛到 100～200 公尺找管水母，中間回水面暖身體。夜裡沒寫。遊戲夜潛也會出現。[1](https://datadryad.org/dataset/doi:10.5061/dryad.84393)
- **缺口｜體型**：遊戲：最大 333 公分。資料：一致（TL）；一般成魚約 180。用 333 會畫太大。[1](https://www.fishbase.se/summary/Mola-mola.html) [2](https://en.wikipedia.org/wiki/Ocean_sunfish)
- **沒查到依據｜行為：被長印魚吸附**：遊戲：長印魚會吸在牠身上，生成時一半機率帶一隻。資料：沒查到本種帶長印魚的紀錄。survey-2 也沒查到。**建議考慮拿掉。**[1](https://australian.museum/learn/animals/fishes/slender-suckerfish-echeneis-naucrates-linnaeus-1758/) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/echeneis-naucrates) [3](https://en.wikipedia.org/wiki/Ocean_sunfish)
- **缺口｜行為：躍出水面**：遊戲：每 30～60 秒一次。資料：會跳出水面，約 3 公尺高，可能是甩寄生蟲；沒寫多常。這麼密沒有依據。[1](https://en.wikipedia.org/wiki/Ocean_sunfish)
- **缺口｜行為：側躺曬太陽**：遊戲：沒有做。資料：常側躺在水面；深潛後用來回溫。[1](https://www.fishbase.se/summary/Mola-mola.html) [2](https://datadryad.org/dataset/doi:10.5061/dryad.84393)
- **缺口｜行為：變色**：遊戲：只有一種顏色。資料（同屬）：拉氏翻車魨被潛水員打擾時花紋對比會變強（2023 年論文）；M. mola 的沒查到。[1](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.1179467/pdf)
- **資料修正**：`info.json` size → 最大 333 公分（全長），常見 180 公分（維基百科的成體平均）（弱）（會改遊戲）；`info.json` social → 通常單獨，偶爾兩隻；幼魚成群（弱）；`diel.json` basis → 本種標識研究：白天活動，下潛到 100～200 公尺覓食後回水面暖身體；夜裡沒寫；`diel.json` source → https://datadryad.org/dataset/doi:10.5061/dryad.84393
- **規則建議（由 Ken 決定）**：改成 Mola alexandrini（要重畫：頭和下巴有隆起、尾緣圓），或保留 M. mola 但不放在礁區清潔站，由 Ken 決定。原因：這一帶礁區看到的翻車魨是另一種。[1](https://core.ac.uk/download/160292607.pdf) [2](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.1179467/pdf) [3](https://en.wikipedia.org/wiki/Mola_ramsayi)
- **規則建議（由 Ken 決定）**：從長印魚的宿主名單拿掉；清潔的主人只留魚。原因：沒查到長印魚紀錄；查到的清潔者都是魚。[1](https://researchonline.jcu.edu.au/34301/)
- **規則建議（由 Ken 決定）**：跳躍改成少見，加上側躺在水面。原因：兩件事都有來源，頻率沒有。[1](https://en.wikipedia.org/wiki/Ocean_sunfish) [2](https://www.fishbase.se/summary/Mola-mola.html)

## 庫氏蝠鱝 *Mobula kuhlii*（mobula）
- **缺口｜學名／中文名**：遊戲：Mobula kuhlii。資料：WoRMS 列為有效名；FishBase、澳洲魚類資料庫也是有效種。台灣名錄把這個名字併到印度蝠鱝 M. thurstoni，等於台灣沒有真正的本種；確認的分布是印度洋到菲律賓、印尼、索羅門、澳洲北部。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Mobula%20kuhlii?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Mobula%20kuhlii) [3](https://www.fishbase.se/summary/Mobula-kuhlii.html) [4](https://fishesofaustralia.net.au/home/species/5778)
- **沒查到依據｜日夜活動**：遊戲：日夜都有（依據：鬼蝠魟的一般說法）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Mobula-kuhlii.html) [2](https://www.frontiersin.org/articles/10.3389/fmars.2023.1148234/pdf)
- **矛盾｜行為：成群**：遊戲：4～7 隻（標 ※）。資料：馬來西亞沙巴的小島：每群約 20～100 隻。遊戲偏少。[1](https://connectsci.au/pc/article/28/6/532/38067/The-shortfin-devilray-Mobula-kuhlii-aggregates-at) [2](https://www.frontiersin.org/articles/10.3389/fmars.2023.1148234/pdf)
- **缺口｜行為：被清潔**：遊戲：沒有。資料：2023 年的回顧寫有本種聚在清潔站的紀錄。[1](https://www.frontiersin.org/articles/10.3389/fmars.2023.1148234/pdf)
- **資料修正**：`info.json` social → 成群，沙巴紀錄每群約 20～100 隻；`info.json` habitat → 沿岸和大洋的水層，多在近岸
- **規則建議（由 Ken 決定）**：一群加大到 10～30 隻左右。原因：本種的聚集紀錄是 20～100 隻。[1](https://connectsci.au/pc/article/28/6/532/38067/The-shortfin-devilray-Mobula-kuhlii-aggregates-at)
- **規則建議（由 Ken 決定）**：加成清潔魚的客人。原因：回顧論文引了本種在清潔站聚集的紀錄。[1](https://www.frontiersin.org/articles/10.3389/fmars.2023.1148234/pdf)

## 總表

| 生物 | 矛盾 | 沒查到依據 | 建議考慮拿掉 | 缺口 | 資料修正（強／弱） | 規則建議 |
|---|---|---|---|---|---|---|
| 眼斑雙鋸魚 | 2 | 0 | 0 | 2 | 8／1 | 1 |
| 紋腹叉鼻魨 | 0 | 0 | 0 | 3 | 1／0 | 1 |
| 六線豆娘魚 | 1 | 0 | 0 | 0 | 6／0 | 1 |
| 哈氏異糯鰻 | 1 | 1 | 0 | 2 | 0／0 | 2 |
| 藍斑條尾魟 | 1 | 0 | 0 | 5 | 1／2 | 1 |
| 黑海參 | 0 | 0 | 0 | 4 | 5／1 | 1 |
| 無斑擬羊魚 | 2 | 2 | 2 | 3 | 6／0 | 2 |
| 暗鰭金梭魚 | 2 | 0 | 0 | 2 | 8／0 | 1 |
| 六帶鰺 | 1 | 0 | 0 | 1 | 7／0 | 1 |
| 雜色龍蝦 | 1 | 0 | 0 | 2 | 2／0 | 1 |
| 尖翅燕魚 | 0 | 1 | 0 | 2 | 0／1 | 1 |
| 紅斑瓢蟹 | 1 | 0 | 0 | 2 | 0／3 | 1 |
| 藍鯨 | 1 | 3 | 1 | 0 | 2／1 | 1 |
| 雨傘旗魚 | 2 | 0 | 0 | 3 | 6／0 | 2 |
| 黃鰭鮪 | 1 | 0 | 0 | 2 | 4／0 | 1 |
| 大頭飛魚 | 0 | 1 | 0 | 1 | 0／0 | 0 |
| 凹吻鮃 | 1 | 0 | 0 | 4 | 4／0 | 2 |
| 線紋鰻鯰 | 3 | 0 | 0 | 2 | 0／6 | 1 |
| 鋸尾鯛 | 1 | 0 | 0 | 2 | 3／4 | 1 |
| 密斑二齒魨 | 1 | 0 | 0 | 1 | 3／0 | 1 |
| 金唇海鞘 | 1 | 0 | 0 | 3 | 0／2 | 1 |
| 大尾虎鯊 | 3 | 0 | 0 | 0 | 3／1 | 1 |
| 路易氏雙髻鯊 | 3 | 1 | 0 | 1 | 4／0 | 1 |
| 翻車魨 | 1 | 1 | 1 | 5 | 2／2 | 3 |
| 庫氏蝠鱝 | 1 | 1 | 0 | 2 | 2／0 | 2 |
| **合計** | 31 | 11 | 4 | 54 | 77／24 | 31 |

## 最重要的發現

1. **翻車魨可能放錯種**：在印尼峇里島礁坡上找魚清潔、潛水員看得到的那一種，已經確認是拉氏翻車魨 *Mola alexandrini*，以前都誤認成 *Mola mola*。兩種在台灣都有紀錄。要換種、還是保留原種但移出礁區清潔站，由 Ken 決定。
2. **線紋鰻鯰的日夜相反**：遊戲畫的是幼魚的鯰球，日夜資料卻抄成魚的。幼魚白天活動、夜裡躲在礁棚下（Clark 等 2011，水族雜誌轉述，原文沒打開）。
3. **無斑擬羊魚白天的樣子錯了**：遊戲白天讓 2～3 隻貼沙找食物；本種白天是一大群懸停在礁上方，夜裡才散到沙地。
4. **夜潛不該有魚球**：六帶鰺、暗鰭金梭魚、路易氏雙髻鯊都是白天成大群、夜裡散開或離開去獵食，遊戲夜潛照樣成群。金梭魚夜裡散開是 FishBase 的推測。
5. **路易氏雙髻鯊太淺、太少**：與那國島的群最多約 200 隻、多在 20～50 公尺；遊戲是 5～8 隻、水面下 3～8 公尺。
6. **藍斑條尾魟白天該躲在礁棚或洞裡**，遊戲卻趴在空曠沙地上。紅斑瓢蟹也多半被放在空沙地，來源寫的是礁區。
7. **好幾種的群太小**：哈氏異糯鰻 3～4 隻（真實到數百）、鋸尾鯛 6～10（幾十到幾百）、庫氏蝠鱝 4～7（約 20～100）、六線豆娘魚 6～9（平均 22）、鰻鯰球 20～30（約 100）；眼斑雙鋸魚多數海葵只有 1 隻，應該成對。
8. **四個關係沒查到依據，建議考慮拿掉**：長印魚吸藍鯨（藍鯨身上是另一種 *Remora australis*）、長印魚吸翻車魨、羊魚去清潔站、中國管口魚貼著羊魚。前兩個和最後一個 survey-2 也是同樣結論。大尾虎鯊帶長印魚則有博物館照片。
9. **大尾虎鯊的 354 公分可疑**：論文和維基寫最大約 250 公分。另外牠夜裡該起來找螺貝，遊戲夜潛還是趴著。
10. **定時跳水面沒有依據**：黃鰭鮪是追小魚時才跳，雨傘旗魚只在某些季節跳（兩個都只有釣魚媒體的說法）。庫氏蝠鱝的躍出則從同屬升到本種（FishBase）。

另外：
- 四種的 `info.json` 規則文字過期或漏寫：眼斑雙鋸魚（還寫會咬人）、密斑二齒魨（還寫會刺人）、大尾虎鯊（寫不攻擊，程式有兩成會咬）、藍斑條尾魟（沒寫會刺人）。
- 可以拿掉「Claude 訂的 ※」：凹吻鮃的偽裝、鋸尾鯛啃藻、密斑二齒魨懸停在沉船和平石旁。
- 日夜依據可以從科升到種：眼斑雙鋸魚、六線豆娘魚、黑海參、暗鰭金梭魚、雨傘旗魚、黃鰭鮪、路易氏雙髻鯊、鋸尾鯛（弱）。

## 學名、分布、中文名要決定的

| 生物 | 問題 |
|---|---|
| 翻車魨 | 礁區看到的多半是 *Mola alexandrini*；中文維基叫拉氏翻車魨，台灣名錄查不到這個學名 |
| 庫氏蝠鱝 | 學名有效，但台灣名錄併到印度蝠鱝 *Mobula thurstoni*；確認的分布到菲律賓、印尼、索羅門、澳洲北部 |
| 鋸尾鯛 | 只分布在日本、韓國南部、台灣，熱帶島嶼（例如帛琉）沒有 |
| 金唇海鞘 | 台灣名錄查不到 |
| 無斑擬羊魚、凹吻鮃 | 台灣名錄的主要中文名是「金帶擬鬚鯛」「蒙鮃」，遊戲用的是別名 |
| 大尾虎鯊 | 台灣名錄還用舊學名 *S. fasciatum*，同一種，不用改 |

## 給「最常見深度」欄位用的

| 生物 | 來源寫的 |
|---|---|
| 眼斑雙鋸魚 | 3～15 公尺（FishBase） |
| 紋腹叉鼻魨 | 沿岸海灣的族群多在約 20 公尺以淺（FishBase） |
| 哈氏異糯鰻 | 常在 15 公尺以下的沙坡（FishBase） |
| 黑海參 | 很少在 20 公尺以下（SeaLifeBase） |
| 六帶鰺 | 1～96 公尺（FishBase 的水層深度，太寬） |
| 雜色龍蝦 | 15 公尺以淺 |
| 藍鯨 | 遷移時 94% 在 24 公尺以淺（侏儒藍鯨一隻） |
| 雨傘旗魚 | 台灣東部標識：88% 在 50 公尺以淺 |
| 黃鰭鮪 | 1～250；夜裡多在 50 公尺以淺 |
| 凹吻鮃 | 一般在淺水（沒有數字） |
| 鋸尾鯛 | 2～20（FishBase）；成群 10～30（長崎縣） |
| 密斑二齒魨 | 3～20 公尺（FishBase、ADW） |
| 大尾虎鯊 | 5～30 公尺（FishBase） |
| 路易氏雙髻鯊 | 0～25（FishBase）；成群的 20～50（與那國島） |
| 翻車魨 | 30～70 公尺（FishBase） |
| 其他 10 種 | 沒查到，只有範圍 |

## 沒辦法確認的

- 日夜活動沒有本種來源：哈氏異糯鰻（只有同亞科）、尖翅燕魚、藍鯨、大頭飛魚、庫氏蝠鱝。
- 線紋鰻鯰：Clark 等 2011 的論文沒打開，只讀到水族雜誌的轉述；幼魚的體長也沒查到。
- 雙髻鯊的清潔站、金梭魚繞圈和隻數、旗魚和鮪吃鏽眼銀帶鯡：都沒查到。Klimley 1981 的雙髻鯊論文打開是空白的。
- 庫氏蝠鱝的沙巴論文只讀到摘要；深度在付費全文裡。
- 論文和報告很長的（Hobson 1974、龍蝦論文、翻車魨論文、裂唇魚修訂）只讀了一部分；沒有提到的不代表整篇都沒有。
- IUCN 狀態抄自 FishBase／SeaLifeBase，沒有直接開紅皮書。
- 每一個「幾成機率」和秒數都沒有來源，本來就是訂的。

## 要人工核對

- 大尾虎鯊最大體長：354（FishBase、澳洲魚類資料庫）或約 250（論文、維基百科）。
- 眼斑雙鋸魚論文裡「夜裡海葵合起來、魚躲在裡面」那一句。
- 雨傘旗魚的「通常深度」：FishBase 頁面顯示「30 到問號」，請看原頁。
- 台灣旗魚標識的百分比（36、68、76、88%）；與那國島雙髻鯊的 200 隻、20～50 公尺。
- 金唇海鞘的高度：10 或 15 公分。
- 無斑擬羊魚的舊名 *M. auriflamma*：依據是夏威夷圖鑑網站，不是分類論文。
