# 物種查證 survey-7（25 種）

2026-12-25。只列矛盾、缺口、沒查到依據的；一致的省略（完整在 survey-7.json）。
「沒查到」是查過沒找到，不等於沒有。網頁是經過擷取工具讀的，數字請看最後的「要人工核對」。
資料修正標「弱」的是維基百科、Animal Diversity Web、潛水圖鑑、水族或攝影網站；標「會改遊戲」的改了會影響畫面大小或出現時段。
體型的修正要重跑 `npm run sizes`；遊戲的深度讀的是 `tools/depths/`，只改 info.json 不會動到深度。

## 康氏躄魚 *Antennarius commerson*（frog）
- **缺口｜食物**：遊戲：撲向附近的三斑圓雀鯛、雷氏充金眼鯛、銀帶鯡。資料：主要吃魚，也吃小蝦和蟹；什麼魚沒有點名。遊戲只吃魚、不吃蝦蟹。[1](https://www.fishbase.se/summary/Antennarius-commerson.html) [2](https://biogeodb.stri.si.edu/sftep/en/thefishes/species/769)
- **缺口｜體型**：遊戲：最大 45 公分（全長）。資料：FishBase 45；澳洲魚類資料庫同一頁寫 38 和 33；維基 38；STRI 35；紅海圖鑑 40。45 是最大的說法，沒查到常見體長。[1](https://www.fishbase.se/summary/Antennarius-commerson.html) [2](https://fishesofaustralia.net.au/home/species/2846) [3](https://en.wikipedia.org/wiki/Commerson%27s_frogfish) [4](https://biogeodb.stri.si.edu/sftep/en/thefishes/species/769) [5](https://redseacreatures.com/taxon/fishes/bony-fishes/frogfishes/giant-frogfish)
- **資料修正**：`diel.json` basis → 本種：紅海生物圖鑑寫日夜都會不定時活動（圖鑑網站，不是研究）（弱）；`diel.json` source → https://redseacreatures.com/taxon/fishes/bony-fishes/frogfishes/giant-frogfish（弱）；`info.json` diet → 魚（主要）、蝦、蟹
- **規則建議（由 Ken 決定）**：獵物加上蝦或蟹。原因：兩個資料庫都寫也吃甲殼類。[1](https://www.fishbase.se/summary/Antennarius-commerson.html) [2](https://biogeodb.stri.si.edu/sftep/en/thefishes/species/769)

## 三棘帶鮋 *Taenianotus triacanthus*（leaf）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：Fishipedia 寫夜行、夜裡最活躍；FishBase、澳洲魚類資料庫沒寫。只有一個圖鑑網站。[1](https://www.fishi-pedia.com/fishes/taenianotus-triacanthus) [2](https://www.fishbase.se/summary/Taenianotus-triacanthus.html) [3](https://fishesofaustralia.net.au/home/species/3342)
- **缺口｜食物**：遊戲：沒有做捕食。資料：伏擊小魚和甲殼類，突然張口吸進去。[1](https://www.fishbase.se/summary/Taenianotus-triacanthus.html) [2](https://fishesofaustralia.net.au/home/species/3342) [3](https://en.wikipedia.org/wiki/Leaf_scorpionfish)
- **資料修正**：`diel.json` act → night（弱）；`diel.json` day_visible → true（弱）；`diel.json` basis → 本種：Fishipedia 寫夜行、夜裡最活躍；白天潛水員看得到牠停著不動（圖鑑網站，不是研究）（弱）；`diel.json` source → https://www.fishi-pedia.com/fishes/taenianotus-triacanthus（弱）
- **規則建議（由 Ken 決定）**：夜潛時會伏擊小魚。原因：吃小魚和甲殼類，遊戲完全沒做；時間的依據只有圖鑑網站。[1](https://www.fishbase.se/summary/Taenianotus-triacanthus.html) [2](https://www.fishi-pedia.com/fishes/taenianotus-triacanthus)

## 斑點真寄居蟹 *Dardanus megistos*（hermit）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沖繩美麗海水族館寫常在夜裡活動；其他來源沒寫。[1](https://churaumi.okinawa/en/fishbook/00000347/) [2](https://www.sealifebase.se/summary/Dardanus-megistos.html) [3](https://museum.wa.gov.au/online-collections/node/76267)
- **缺口｜食物**：遊戲：機會性雜食（吃海參）；遊戲沒做捕食。資料：也吃軟體動物和蠕蟲；西澳博物館只寫軟體動物。[1](https://www.sealifebase.se/summary/Dardanus-megistos.html) [2](https://museum.wa.gov.au/online-collections/node/76267) [3](https://en.wikipedia.org/wiki/Dardanus_megistos)
- **沒查到依據｜行為：縮進殼**：遊戲：被摸縮 4 秒。資料：沒查到本種的描述；多個來源只寫牠住在大的螺殼裡。寄居蟹縮殼是一般常識，不建議拿掉。[1](https://en.wikipedia.org/wiki/Dardanus_megistos)
- **沒查到依據｜行為：被章魚吃**：遊戲：的藍章（Octopus cyanea）會吃牠。資料（同屬）：只查到同屬：Ross 1971 的題目就是真寄居蟹靠海葵防章魚。沒查到藍章吃本種。[1](https://www.nature.com/articles/230401a0.pdf)
- **資料修正**：`info.json` diet → 機會性雜食：軟體動物、蠕蟲等小型無脊椎動物，也吃海參；`diel.json` act → night；`diel.json` day_visible → true；`diel.json` conf → high；`diel.json` basis → 本種：沖繩美麗海水族館寫常在夜裡活動；白天能不能常看到沒寫，先維持日夜都出現；`diel.json` source → https://churaumi.okinawa/en/fishbook/00000347/
- **規則建議（由 Ken 決定）**：夜潛比白天多。原因：夜裡較活躍，做法可以比照棘冠海星；沒有比例可用。[1](https://churaumi.okinawa/en/fishbook/00000347/)

## 許氏大羽花 *Comaster schlegelii*（crinoid）
- **缺口｜日夜活動**：遊戲：只在夜潛。資料：依據只有一個潛水圖鑑（白天捲起、夜裡張開）。SeaLifeBase 寫通常半隱蔽，維基寫常縮在縫裡但看得到腕。白天完全看不到這一點沒有來源支持。[1](https://www.whatsthatfish.com/fish/schlegels-feather-star/1163) [2](https://www.sealifebase.se/summary/Comaster-schlegelii.html) [3](https://en.wikipedia.org/wiki/Comaster_schlegelii)
- **缺口｜深度**：遊戲：0～278 公尺（曲線最常在 20）。資料：範圍 0～278 符合；維基寫最常見在礁頂到約 5 公尺，論文採集點約 12 公尺。遊戲偏深。[1](https://www.sealifebase.se/summary/Comaster-schlegelii.html) [2](https://en.wikipedia.org/wiki/Comaster_schlegelii) [3](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8820819/)
- **缺口｜體型**：遊戲：沒有資料。資料：潛水圖鑑寫最大 30 公分、腕可到 200 條；沒查到論文的數字。[1](https://www.whatsthatfish.com/fish/schlegels-feather-star/1163)
- **沒查到依據｜行為：被摸不動**：遊戲：stay。資料：沒查到被碰的反應。[1](https://www.sealifebase.se/summary/Comaster-schlegelii.html) [2](https://www.whatsthatfish.com/fish/schlegels-feather-star/1163)
- **缺口｜行為：共生的甲殼類**：遊戲：資料有寫，畫面沒有。資料：槍蝦、岩蝦、鎧甲蝦、吸口蟲都有紀錄；另有喉盤魚。[1](https://www.sealifebase.se/summary/Comaster-schlegelii.html) [2](https://www.whatsthatfish.com/fish/schlegels-feather-star/1163)
- **資料修正**：`info.json` size → 最大 30 公分（弱）（會改遊戲）；`info.json` depth_usual → 礁頂到約 5 公尺最常見（弱）
- **規則建議（由 Ken 決定）**：白天也放少數，畫成腕捲起來躲在縫邊。原因：SeaLifeBase 寫半隱蔽，不是完全看不到；只在夜潛的依據只有一個圖鑑。[1](https://www.sealifebase.se/summary/Comaster-schlegelii.html) [2](https://www.whatsthatfish.com/fish/schlegels-feather-star/1163)

## 康氏馬鞭魚 *Fistularia commersonii*（cornet）
- **缺口｜食物**：遊戲：沒有做捕食。資料：有論文：小的跟蹤礁魚（三鰭鳚、隆頭魚），大的也追鯡、鰺。單獨或跟別的魚一起獵。[1](https://link.springer.com/doi/10.1007/s10228-008-0059-9) [2](https://link.springer.com/article/10.1007/s102280200008)
- **缺口｜行為：夜間橫帶**：遊戲：資料有寫，畫面沒換。資料：夜裡變成寬橫帶。[1](https://www.fishbase.se/summary/Fistularia-commersonii.html) [2](https://fishesofaustralia.net.au/home/species/1507)
- **資料修正**：`info.json` diet → 小魚（體長 50 公分以下吃小礁魚，大的也吃鯡、鰺這類群游魚）、蝦、魷魚；`info.json` social → 通常單獨；有時小群或成群
- **規則建議（由 Ken 決定）**：加上捕食：跟蹤小型礁魚和銀帶鯡類的群游魚。原因：兩篇本種論文；遊戲要選哪幾種由 Ken 決定。[1](https://link.springer.com/doi/10.1007/s10228-008-0059-9) [2](https://link.springer.com/article/10.1007/s102280200008)
- **規則建議（由 Ken 決定）**：夜潛時換成寬橫帶的樣子。原因：兩個資料庫都寫。[1](https://www.fishbase.se/summary/Fistularia-commersonii.html) [2](https://fishesofaustralia.net.au/home/species/1507)

## 尾斑鈍鰕虎 *Amblygobius phalaena*（goby）
- **矛盾｜行為：跟槍蝦共用一個洞**：遊戲：每一隻旁邊都放一隻美麗槍蝦，一起躲。資料：沒查到。本種論文寫洞是雄魚自己挖的，兩篇都沒提到槍蝦；澳洲博物館列的共生鰕虎屬裡沒有鈍鰕虎屬（那頁只列出 15 屬裡的 7 屬）；槍蝦那一邊的論文和百科也沒列牠。**建議考慮拿掉。**[1](https://core.ac.uk/download/483759507.pdf) [2](https://link.springer.com/article/10.1023/A:1007651718465) [3](https://australian.museum/learn/animals/fishes/what-is-a-shrimpgoby/) [4](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0273055) [5](https://en.wikipedia.org/wiki/Tiger_pistol_shrimp)
- **矛盾｜行為：單獨或成對**：遊戲：固定 1 隻。資料：通常成對、一夫一妻，多數配偶會連續幾輪都在一起。[1](https://link.springer.com/article/10.1023/A:1007651718465) [2](https://www.fishbase.se/summary/Amblygobius-phalaena.html) [3](https://fishesofaustralia.net.au/home/species/75)
- **資料修正**：`info.json` social → 通常成對，一夫一妻；也有單獨的；`info.json` other → 產卵和半月週期同步；洞是雄魚自己挖和維護（L 形一個口或 U 形兩個口），一對有一到數個洞；雄魚護卵 3～4 天
- **規則建議（由 Ken 決定）**：把美麗槍蝦從牠旁邊拿掉，改放到真的跟槍蝦共生的鰕虎旁邊。原因：見美麗槍蝦那一段；現有測試 sim.test.ts 第 560 行也要換。[1](https://core.ac.uk/download/483759507.pdf) [2](https://australian.museum/learn/animals/fishes/what-is-a-shrimpgoby/)
- **規則建議（由 Ken 決定）**：改成多數成對、少數單獨。原因：本種論文：通常成對。[1](https://link.springer.com/article/10.1023/A:1007651718465)

## 美麗槍蝦 *Alpheus bellulus*（pshrimp）
- **矛盾｜日夜活動**：遊戲：日夜都有（沒有資料）；睡眠資料卻寫夜裡在洞裡。資料（同屬）：同屬：早上推沙、晚上跟鰕虎一起待在洞裡，洞口可能塌掉。本種的夥伴日本鈍鯊白天多半待在洞口。遊戲夜潛還看得到牠在洞口推沙，兩邊矛盾。[1](https://en.wikipedia.org/wiki/Steinitz%27_prawn_goby) [2](https://www.jstage.jst.go.jp/article/jji1950/28/4/28_4_401/_article)
- **缺口｜食物**：遊戲：沒有資料。資料：小型無脊椎動物為主，也吃碎屑、藻類、鰕虎帶來的食物和鰕虎的糞便（維基引論文）。[1](https://en.wikipedia.org/wiki/Tiger_pistol_shrimp)
- **缺口｜深度**：遊戲：沒有資料，遊戲不限深度。資料：維基寫到約 20 公尺。沒查到論文的數字。[1](https://en.wikipedia.org/wiki/Tiger_pistol_shrimp)
- **矛盾｜行為：夥伴鰕虎的種類**：遊戲：跟尾斑鈍鰕虎配對。資料：有論文點名的夥伴：日本鈍鯊（Amblyeleotris japonica）、A. diagonalis、Tomiyamichthys oni、Stonogobiops pentafasciata；維基另寫點紋鈍塘鱧、環帶猴鯊、S. yasha。沒有尾斑鈍鰕虎。**建議考慮拿掉。**[1](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0273055) [2](https://www.jstage.jst.go.jp/article/jji1950/28/4/28_4_401/_article) [3](https://en.wikipedia.org/wiki/Tiger_pistol_shrimp)
- **資料修正**：`info.json` habitat → 淺海的沙、小石、珊瑚碎屑和貝殼碎片混合的底；自己挖洞；`info.json` social → 和鰕虎共住一個洞：日本鈍鯊、Amblyeleotris diagonalis、Tomiyamichthys oni、Stonogobiops pentafasciata；`info.json` other → 野外的洞可深 70 公分；漏斗形的洞口連到地下的房間；`info.json` diet → 小型無脊椎動物，也吃碎屑、藻類和鰕虎的糞便（弱）；`info.json` depth → 約 20 公尺以淺（弱）；`diel.json` act → day（弱）（會改遊戲）；`diel.json` basis → 同屬：槍蝦早上推沙，夜裡和鰕虎一起待在洞裡；本種的夥伴日本鈍鯊白天多半待在洞口（弱）；`diel.json` source → https://en.wikipedia.org/wiki/Steinitz%27_prawn_goby（弱）
- **規則建議（由 Ken 決定）**：配對改成遊戲裡已有的點紋鈍塘鱧或環帶猴鯊。原因：這兩種跟本種配對的依據只有維基；依據最強的日本鈍鯊（兩篇來源、台灣名錄也有）遊戲還沒有，要加一種。[1](https://en.wikipedia.org/wiki/Tiger_pistol_shrimp) [2](https://www.jstage.jst.go.jp/article/jji1950/28/4/28_4_401/_article) [3](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0273055)

## 萊氏擬烏賊 *Sepioteuthis lessoniana*（squid）
- **缺口｜學名**：遊戲：Sepioteuthis lessoniana。資料：WoRMS 和台灣名錄都有效，但這個名字底下是好幾個還沒命名的隱蔽種。台灣的樣本有三群（sp. 1、sp. 2、sp. 2A），sp. 1 約七成。目前沒有別的學名可以換，先留著並註明。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Sepioteuthis%20lessoniana?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Sepioteuthis%20lessoniana) [3](https://scholars.ntou.edu.tw/handle/123456789/21863?locale=en) [4](https://doi.org/10.1007/S10750-013-1778-0)
- **缺口｜食物**：遊戲：沒有做捕食。資料：魚、蝦、軟體動物，夜裡在淺水獵食。[1](https://www.sealifebase.se/summary/Sepioteuthis-lessoniana.html) [2](https://animaldiversity.org/accounts/Sepioteuthis_lessoniana)
- **缺口｜體型**：遊戲：最大胴長 40.1 公分。資料：SeaLifeBase 40.1；ADW 雄 42.2、雌 38.2，常見 20～30。都是胴長，不含頭和腕，畫面用這個當全長會偏小。[1](https://www.sealifebase.se/summary/Sepioteuthis-lessoniana.html) [2](https://animaldiversity.org/accounts/Sepioteuthis_lessoniana)
- **矛盾｜行為：成群**：遊戲：一群 4～7 隻，日夜都一樣。資料：論文：沖繩珊瑚礁的群 8～100 多隻，遊戲偏小。SeaLifeBase 寫常單獨；ADW 寫繁殖期白天成群、夜裡分開覓食。[1](https://experts.umn.edu/en/publications/observations-of-schooling-behaviour-in-the-oval-squid-sepioteuthi/) [2](https://www.sealifebase.se/summary/Sepioteuthis-lessoniana.html) [3](https://animaldiversity.org/accounts/Sepioteuthis_lessoniana)
- **資料修正**：`info.json` size → 最大胴長 42.2 公分（雄）、38.2 公分（雌），通常胴長 20～30 公分（弱）（會改遊戲）；`info.json` social → 沖繩珊瑚礁的群 8～100 多隻；也常單獨；`info.json` other → 嚴格肉食，貪食，用觸腕捕活餌；主要夜間活動，夜間在淺水活動，白天移到較深處或待在漂流木、礁、岩石、海草旁。這個學名底下有好幾個隱蔽種，台灣有三群
- **規則建議（由 Ken 決定）**：一群改成 8 隻以上；夜潛散開成單獨或兩三隻。原因：群的下限是論文的數字；夜裡分開的依據是 ADW。[1](https://experts.umn.edu/en/publications/observations-of-schooling-behaviour-in-the-oval-squid-sepioteuthi/) [2](https://animaldiversity.org/accounts/Sepioteuthis_lessoniana)

## 蟬形齒指蝦蛄 *Odontodactylus scyllarus*（mantis）
- **缺口｜日夜活動**：遊戲：只在白天。資料：來源不一致：SeaLifeBase 寫白天活動，ADW 寫日夜都活動。先不改。[1](https://www.sealifebase.se/summary/Odontodactylus-scyllarus.html) [2](https://animaldiversity.org/accounts/Odontodactylus_scyllarus)
- **缺口｜食物**：遊戲：蟬蝦類等硬殼獵物；遊戲沒做捕食。資料：ADW 和維基：腹足類、甲殼類、雙殼貝，最愛吃蟹。SeaLifeBase 的蟬蝦範圍太窄。[1](https://www.sealifebase.se/summary/Odontodactylus-scyllarus.html) [2](https://animaldiversity.org/accounts/Odontodactylus_scyllarus) [3](https://en.wikipedia.org/wiki/Odontodactylus_scyllarus)
- **缺口｜深度**：遊戲：0～100 公尺。資料：SeaLifeBase 0～100；ADW 3～40、最常 10～30。[1](https://www.sealifebase.se/summary/Odontodactylus-scyllarus.html) [2](https://animaldiversity.org/accounts/Odontodactylus_scyllarus)
- **沒查到依據｜行為：打人**：遊戲：被摸六成被打，3 萬。資料（同科）：沒查到本種打傷人的紀錄，SeaLifeBase 寫無害。醫學論文記的是抓、踩、解網時被口足類弄傷，沒寫是哪一種；同篇只在參考文獻提到本種的打擊力。機率六成沒有來源。[1](https://www.sealifebase.se/summary/Odontodactylus-scyllarus.html) [2](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8083892/)
- **資料修正**：`info.json` diet → 腹足類、甲殼類（最愛蟹）、雙殼貝（弱）；`info.json` depth_usual → 10～30 公尺（弱）；`info.json` social → 交配以外單獨，有領域性（弱）
- **規則建議（由 Ken 決定）**：打人的機率調低，或在規格註明是遊戲設定。原因：受傷紀錄都是被抓、被踩，不是潛水員摸到；要不要保留由 Ken 決定。[1](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8083892/) [2](https://www.sealifebase.se/summary/Odontodactylus-scyllarus.html)

## 黑高身雀鯛 *Stegastes nigricans*（farmer）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Stegastes-nigricans.html) [2](https://fishesofaustralia.net.au/home/species/385) [3](https://en.wikipedia.org/wiki/Stegastes_nigricans) [4](https://scholars.lib.ntu.edu.tw/bitstreams/a1459553-3d43-4a45-b763-fa98b62bc6e8/download)
- **矛盾｜行為：單獨**：遊戲：每處 1 隻。資料：常成群落、密度高、地盤一個接一個；鄰居也會被咬。[1](https://www.fishbase.se/summary/Stegastes-nigricans.html) [2](https://scholars.lib.ntu.edu.tw/bitstreams/a1459553-3d43-4a45-b763-fa98b62bc6e8/download)
- **缺口｜行為：照顧藻田**：遊戲：只有文字，沒有畫藻田。資料：會拔掉不要的藻、趕走魚和海膽。[1](https://www.fishbase.se/summary/Stegastes-nigricans.html) [2](https://en.wikipedia.org/wiki/Stegastes_nigricans)
- **資料修正**：`info.json` social → 常成群落：各有各的藻田，地盤相鄰（台灣南部：攻擊同種入侵者的距離 55～280 公分）
- **規則建議（由 Ken 決定）**：一處放 2～4 隻，各守一小塊。原因：群落有據，幾隻是建議。[1](https://www.fishbase.se/summary/Stegastes-nigricans.html) [2](https://scholars.lib.ntu.edu.tw/bitstreams/a1459553-3d43-4a45-b763-fa98b62bc6e8/download)
- **規則建議（由 Ken 決定）**：趕走靠近藻田的其他魚。原因：目前只啄人。[1](https://www.fishbase.se/summary/Stegastes-nigricans.html) [2](https://scholars.lib.ntu.edu.tw/bitstreams/a1459553-3d43-4a45-b763-fa98b62bc6e8/download)

## 大藍環章魚 *Hapalochlaena lunulata*（bluering）
- **缺口｜學名**：遊戲：Hapalochlaena lunulata。資料：WoRMS 有效；西澳博物館寫成 cf. lunulata，認為可能是好幾種。台灣物種名錄沒有這個種。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Hapalochlaena%20lunulata?like=false&marine_only=false) [2](https://museum.wa.gov.au/online-collections/names/Hapalochlaena-cf.-lunulata) [3](https://api.taicol.tw/v2/taxon?scientific_name=Hapalochlaena%20lunulata)
- **矛盾｜棲所／位置**：遊戲：只放在礁石頂上。資料：博物館：潮間帶礁台的泥、沙、碎石上；DAN 記者在藍碧海峽的碎石、沙和長藻的斜坡看到。維基寫偏好碎石、礁、沙混合的底。只放礁石頂不合。[1](https://museum.wa.gov.au/online-collections/names/Hapalochlaena-cf.-lunulata) [2](https://dan.org/alert-diver/article/blue-ringed-daze/) [3](https://en.wikipedia.org/wiki/Greater_blue-ringed_octopus)
- **缺口｜食物**：遊戲：沒有資料、遊戲沒做。資料：魚和甲殼類；ADW 另寫貝類。[1](https://museum.wa.gov.au/online-collections/names/Hapalochlaena-cf.-lunulata) [2](https://animaldiversity.org/accounts/Hapalochlaena_lunulata)
- **缺口｜行為：偽裝**：遊戲：camo。資料：有據：平常隨環境變色，受威脅才亮出藍環。遊戲的圖一直亮著藍環。[1](https://en.wikipedia.org/wiki/Greater_blue-ringed_octopus) [2](https://dan.org/alert-diver/article/blue-ringed-daze/)
- **資料修正**：`info.json` diet → 魚和甲殼類（蟹、蝦），也吃貝類；`info.json` habitat → 淺的熱帶水域，常在潮間帶礁台的泥、沙、碎石上；`info.json` human → 會致命：唾液有河豚毒素，沒有解藥；有死亡紀錄，都是把牠拿起來的時候（弱）；`diel.json` basis → 來源不一致：西澳博物館寫常在夜裡覓食；飼養手冊寫白天獵食；`diel.json` source → https://museum.wa.gov.au/online-collections/names/Hapalochlaena-cf.-lunulata
- **規則建議（由 Ken 決定）**：改放在碎石、沙和礁交界，不要只放礁石頂。原因：三個來源都寫碎石和沙。[1](https://museum.wa.gov.au/online-collections/names/Hapalochlaena-cf.-lunulata) [2](https://dan.org/alert-diver/article/blue-ringed-daze/) [3](https://en.wikipedia.org/wiki/Greater_blue-ringed_octopus)
- **規則建議（由 Ken 決定）**：平常畫成褐黃的保護色，人靠近或被摸才亮出藍環。原因：藍環是警告用的。[1](https://en.wikipedia.org/wiki/Greater_blue-ringed_octopus) [2](https://dan.org/alert-diver/article/blue-ringed-daze/)

## 殺手芋螺 *Conus geographus*（cone）
- **缺口｜棲所／位置**：遊戲：沙地上（標 ※）。資料：有據：珊瑚頭底下或之間的沙底，也在潟湖小礁、洞穴、珊瑚碎石。遊戲放在開闊沙地，離礁遠了一點。[1](https://ummz-mollusks-conus.apps.gnosis.lsa.umich.edu/recordview/Conus_geographus_1197l1l_21111111.html)
- **缺口｜食物**：遊戲：飲食空白、遊戲沒做。資料：吃魚，偶爾吃軟體動物；8 公分多的個體吃過 13～14 公分的魚。[1](https://ummz-mollusks-conus.apps.gnosis.lsa.umich.edu/recordview/Conus_geographus_1197l1l_21111111.html) [2](https://animaldiversity.org/accounts/Conus_geographus/)
- **矛盾｜深度**：遊戲：6～17 公尺。資料：太窄：密西根大學芋螺資料庫寫潮間帶到約 20，潛水圖鑑 0～20，ADW 0～200、淺處最多。[1](https://ummz-mollusks-conus.apps.gnosis.lsa.umich.edu/recordview/Conus_geographus_1197l1l_21111111.html) [2](https://www.whatsthatfish.com/species/geographer-cone) [3](https://animaldiversity.org/accounts/Conus_geographus/)
- **資料修正**：`info.json` depth → 潮間帶～約 20 公尺；`info.json` diet → 魚，有時吃軟體動物；`info.json` habitat → 珊瑚礁，主要在珊瑚頭底下或之間的沙底；也在潟湖小礁、洞穴和珊瑚碎石；`info.json` human → 最危險的芋螺，毒性非常強，已造成 30 多人死亡；`diel.json` basis → 本種：ADW 寫夜裡獵食、白天不動並埋在沙裡；What's That Fish 也寫夜行（弱）；`diel.json` source → https://animaldiversity.org/accounts/Conus_geographus/（弱）；`diel.json` conf → high（弱）；`sleep.json` mode → bury（弱）；`sleep.json` time → day（弱）；`sleep.json` where → 白天埋在沙裡（弱）；`sleep.json` level → species（弱）；`sleep.json` source → https://animaldiversity.org/accounts/Conus_geographus/（弱）；`sleep.json` note → ADW：白天不活動、埋在沙裡，夜裡獵食；What's That Fish 也寫白天埋在沉積物裡（弱）
- **規則建議（由 Ken 決定）**：放寬深度、放到珊瑚或礁石旁的沙地。原因：tools/depths 現在是 6～17；要另外改那一份。[1](https://ummz-mollusks-conus.apps.gnosis.lsa.umich.edu/recordview/Conus_geographus_1197l1l_21111111.html)
- **規則建議（由 Ken 決定）**：夜潛捕食睡在底上的小魚。原因：吃魚的方式有詳細描述。[1](https://ummz-mollusks-conus.apps.gnosis.lsa.umich.edu/recordview/Conus_geographus_1197l1l_21111111.html) [2](https://animaldiversity.org/accounts/Conus_geographus/)

## 絲鰭擬花鮨 *Pseudanthias squamipinnis*（anthias）
- **缺口｜體型**：遊戲：雄 15、雌 7 公分。資料：FishBase 相同；另一個圖鑑寫約 12。遊戲用 15 公分畫，但圖是雌魚（多數、7 公分）。[1](https://www.fishbase.se/summary/Pseudanthias-squamipinnis.html) [2](https://www.surg.org.au/species/pseudanthias-squamipinnis-peters-1855/)
- **缺口｜行為：一雄多雌**：遊戲：圖全部是雌魚。資料：約 1 雄對 8 雌（CMFRI），維基 5～10 雌；一群裡應該有 2～3 隻紫紅色雄魚。[1](https://eprints.cmfri.org.in/14992/1/Pseudanthias%20squamipinnis.pdf) [2](https://en.wikipedia.org/wiki/Sea_goldie)
- **資料修正**：`diel.json` basis → 本種：CMFRI 寫白天在礁上活動、夜裡躲進岩縫；埃拉特的論文列為白天吃浮游動物的魚；`diel.json` conf → high；`diel.json` source → https://eprints.cmfri.org.in/14992/1/Pseudanthias%20squamipinnis.pdf；`sleep.json` level → species；`sleep.json` where → 夜裡躲進岩縫；`sleep.json` source → https://eprints.cmfri.org.in/14992/1/Pseudanthias%20squamipinnis.pdf；`sleep.json` note → 印度 CMFRI：本種白天在礁上活動，夜裡躲在岩縫裡；`info.json` social → 大群，由一雄多雌的小群組成（約 1 雄 8 雌）
- **規則建議（由 Ken 決定）**：每群混 2～3 隻雄魚；雌魚畫成 7 公分的大小。原因：雌雄大小差一倍，比例有來源。[1](https://www.fishbase.se/summary/Pseudanthias-squamipinnis.html) [2](https://eprints.cmfri.org.in/14992/1/Pseudanthias%20squamipinnis.pdf)

## 黃尾梅鯛 *Caesio cuning*（fusilier）
- **缺口｜行為：夜間體色**：遊戲：沒有。資料（同科）：夜裡常變成斑駁帶紅（整個科）。[1](https://www.fao.org/4/t0046e/T0046E02.pdf)
- **缺口｜行為：去清潔站**：遊戲：沒有。資料（同科）：FAO 寫烏尾鮗會去找清潔的隆頭魚，是整個科的描述。[1](https://www.fao.org/4/t0046e/T0046E02.pdf)
- **資料修正**：`diel.json` basis → FAO 烏尾鮗科圖鑑（整個科）：白天在中層成群游、吃浮游動物，夜裡安靜待在礁邊的縫裡；`diel.json` source → https://www.fao.org/4/t0046e/T0046E02.pdf；`sleep.json` source → https://www.fao.org/4/t0046e/T0046E02.pdf；`sleep.json` where → 貼近礁，常在縫隙裡和珊瑚頭底下；`sleep.json` note → FAO 烏尾鮗科圖鑑（整個科）：夜裡安靜待在礁邊，常在縫裡和珊瑚頭下，體色常變斑駁帶紅；沒有本種專門記錄

## 四線笛鯛 *Lutjanus kasmira*（snapper）
- **缺口｜食物**：遊戲：沒有做捕食。資料：底棲甲殼類（蟹、蝦、口足類）為主，也吃小魚；夜裡在沙地吃。[1](https://www.iucngisd.org/gisd/species.php?sc=1094) [2](https://dlnr.hawaii.gov/dar/files/2014/04/TaapeInteractions.pdf)
- **缺口｜深度**：遊戲：30～150 公尺；深度表算出來 20 公尺以淺出現機率是 0。資料：FishBase 通常 30～150，夏威夷水下機看到的多在 45～115；但兩個來源都寫 3 公尺起就有、成魚也在淺潟湖。遊戲等於只在最深處看得到。[1](https://www.fishbase.se/summary/Lutjanus-kasmira.html) [2](https://www.iucngisd.org/gisd/species.php?sc=1094) [3](https://dlnr.hawaii.gov/dar/files/2014/04/TaapeInteractions.pdf)
- **矛盾｜行為：夜裡成群**：遊戲：夜潛一樣是 10～16 隻停在礁石邊。資料：夜裡離礁到沙地上覓食，離礁沙交界可到 100 公尺；水下機夜裡也看過停在底上或岩棚下不動的。沒查到夜裡還成群停在礁邊。**建議考慮拿掉。**[1](https://www.iucngisd.org/gisd/species.php?sc=1094) [2](https://dlnr.hawaii.gov/dar/files/2014/04/TaapeInteractions.pdf)
- **資料修正**：`diel.json` basis → 本種：白天在礁緣成群，夜裡到沙地上覓食（GISD）；夏威夷漁獲集中在 16:00～02:00；`diel.json` source → https://www.iucngisd.org/gisd/species.php?sc=1094；`sleep.json` level → species；`sleep.json` where → 白天在礁緣、珊瑚、洞穴或沉船旁成群；`sleep.json` source → https://www.iucngisd.org/gisd/species.php?sc=1094；`sleep.json` note → GISD：本種白天在礁緣成群，夜裡離礁到沙地上覓食。Hobson 1974 的同屬 L. vaigiensis 也是白天成群不太動
- **規則建議（由 Ken 決定）**：淺處也給一點出現機率。原因：範圍從 3 公尺起，淺潟湖有成魚；現在 20 公尺以淺是 0。給多少沒有來源。[1](https://www.fishbase.se/summary/Lutjanus-kasmira.html) [2](https://www.iucngisd.org/gisd/species.php?sc=1094)
- **規則建議（由 Ken 決定）**：夜潛時不成群，散開貼著沙地單獨覓食。原因：本種夜裡離開礁到沙地上。[1](https://www.iucngisd.org/gisd/species.php?sc=1094) [2](https://dlnr.hawaii.gov/dar/files/2014/04/TaapeInteractions.pdf)

## 條斑胡椒鯛 *Plectorhinchus vittatus*（sweetlips）
- **缺口｜學名**：遊戲：條斑胡椒鯛 Plectorhinchus vittatus。資料：學名有效、台灣有紀錄。台灣物種名錄的中文名是「東方石鱸」，跟遊戲不同。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Plectorhinchus%20vittatus?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Plectorhinchus%20vittatus)
- **沒查到依據｜棲所／位置**：遊戲：礁棚、沉船的暗處（標 ※）。資料：沿岸礁、潟湖、向海礁；沒寫躲在暗處。[1](https://fishesofaustralia.net.au/home/species/459) [2](https://www.fishbase.se/summary/Plectorhinchus-vittatus.html)
- **缺口｜食物**：遊戲：飲食空白。資料：夜行肉食；吃什麼沒寫。[1](https://fishesofaustralia.net.au/home/species/459)
- **矛盾｜體型**：遊戲：最大 72 公分（標準體長）。資料：FishBase 72 標準體長；澳洲魚類資料庫 60 全長；Reef Life Survey 72（沒寫量法）。標準體長不會比全長還長，兩個一定有一個不對。[1](https://www.fishbase.se/summary/Plectorhinchus-vittatus.html) [2](https://fishesofaustralia.net.au/home/species/459) [3](https://reeflifesurvey.com/species/plectorhinchus-vittatus/)
- **缺口｜行為：成對**：遊戲：2 隻。資料：成對只在繁殖時（遊戲資料原有的 FishBase 說法）；平常單獨或小群休息。Reef Life Survey 有牠的樣線平均約 2 隻。[1](https://www.fishbase.se/summary/Plectorhinchus-vittatus.html) [2](https://fishesofaustralia.net.au/home/species/459) [3](https://reeflifesurvey.com/species/plectorhinchus-vittatus/)
- **資料修正**：`diel.json` basis → 本種：澳洲魚類資料庫寫夜行的肉食魚，白天單獨或小群停著休息；`diel.json` source → https://fishesofaustralia.net.au/home/species/459；`diel.json` conf → high；`sleep.json` level → species；`sleep.json` source → https://fishesofaustralia.net.au/home/species/459；`sleep.json` where → 白天在礁區單獨或小群停著休息；`sleep.json` note → 澳洲魚類資料庫：本種夜行，白天常單獨或小群休息；沒寫躲在什麼地方；`info.json` diet → 肉食，夜裡覓食（吃什麼沒寫）；`info.json` social → 幼魚單獨；成魚常單獨，或白天小群休息
- **規則建議（由 Ken 決定）**：中文名改用台灣物種名錄的「東方石鱸」。原因：Ken 說過以台灣的為優先；牠目前暫時不出現，不急。[1](https://api.taicol.tw/v2/taxon?scientific_name=Plectorhinchus%20vittatus)

## 絲鰭圓天竺鯛 *Sphaeramia nematoptera*（cardinal）
- **缺口｜棲所／位置**：遊戲：任何珊瑚旁。資料：論文：幾乎只在圓柱微孔珊瑚（Porites cylindrica）裡；FishBase 另有黑微孔珊瑚，都是分枝的。遊戲沒有分珊瑚種類。[1](https://int-res.com/abstracts/meps/v305/p163-175) [2](https://www.fishbase.se/summary/Sphaeramia-nematoptera.html)
- **缺口｜食物**：遊戲：飲食空白。資料：小型甲殼類（水族館頁面）；夜裡在靠近底部的地方吃。[1](https://aquarium.org/animals/pajama-cardinalfish/) [2](https://www.fishbase.se/summary/Sphaeramia-nematoptera.html)
- **矛盾｜行為：夜裡成群**：遊戲：夜潛一樣擠在珊瑚旁。資料：夜裡散開，到靠近底部的地方覓食。**建議考慮拿掉。**[1](https://www.fishbase.se/summary/Sphaeramia-nematoptera.html) [2](https://aquarium.org/animals/pajama-cardinalfish/)
- **沒查到依據｜行為：夜潛安全停留被飼料引來**：遊戲：6 隻從遠處游到 5 公尺的水層搶飼料。資料：沒查到。牠夜裡在底部附近吃；同科的天竺鯛對白天休息的地方很忠誠。從 14～21 公尺外游過開闊水層不合。**建議考慮拿掉。**[1](https://www.fishbase.se/summary/Sphaeramia-nematoptera.html) [2](https://int-res.com/abstracts/meps/v305/p163-175)
- **資料修正**：`info.json` diet → 小型甲殼類（蝦、蟹）（弱）；`info.json` social → 聚群，2～25 隻（弱）；`sleep.json` level → species；`sleep.json` where → 白天成群停在微孔珊瑚的枝間；`sleep.json` source → https://www.fishbase.se/summary/Sphaeramia-nematoptera.html；`sleep.json` note → FishBase：本種在黑微孔珊瑚和圓柱微孔珊瑚的枝間聚群，夜裡散開到靠近底部覓食
- **規則建議（由 Ken 決定）**：夜潛時散開貼近底部。原因：兩個本種來源。[1](https://www.fishbase.se/summary/Sphaeramia-nematoptera.html) [2](https://aquarium.org/animals/pajama-cardinalfish/)
- **規則建議（由 Ken 決定）**：夜潛安全停留的飼料魚換掉這一種。原因：開闊水層不是牠會去的地方；換成哪一種要另外查。[1](https://www.fishbase.se/summary/Sphaeramia-nematoptera.html) [2](https://int-res.com/abstracts/meps/v305/p163-175)

## 鱷形叉尾鶴鱵 *Tylosurus crocodilus*（needle）
- **缺口｜食物**：遊戲：沒有做捕食。資料：吃魚，在水面下方追小魚。[1](https://www.fishbase.se/summary/Tylosurus-crocodilus.html) [2](https://www.whatsthatfish.com/species/hound-needlefish)
- **缺口｜行為：刺傷人**：遊戲：不罰。資料：真的有人被刺：2000 年佛羅里達一名浮潛者頸部被刺，2010 年一名獨木舟客背部被刺、肺塌陷。都是牠跳起來撞到，規格已寫明不做的理由。[1](https://www.fishbase.se/summary/Tylosurus-crocodilus.html) [2](https://en.wikipedia.org/wiki/Houndfish)
- **資料修正**：`diel.json` basis → 本種：夜裡會被燈光吸引、跳出水面（FishBase），代表夜裡也在水面附近；白天的活動沒寫；`diel.json` source → https://www.fishbase.se/summary/Tylosurus-crocodilus.html
- **規則建議（由 Ken 決定）**：夜潛時潛水員的燈靠近水面，牠會被引來並跳。原因：FishBase 和圖鑑都寫。[1](https://www.fishbase.se/summary/Tylosurus-crocodilus.html) [2](https://www.whatsthatfish.com/species/hound-needlefish)

## 鏽鬚鯊 *Nebrius ferrugineus*（nurse）
- **矛盾｜棲所／位置**：遊戲：大地形的礁棚底下；另外每格海床也會隨機放一隻趴著，不管是不是開闊沙地。資料：白天在洞穴、大縫、岩棚底下休息。趴在開闊沙地上休息沒查到（只寫礁旁沙地會出現）。[1](https://fishesofaustralia.net.au/home/species/1974) [2](https://en.wikipedia.org/wiki/Tawny_nurse_shark) [3](https://www.fishbase.se/summary/Nebrius-ferrugineus.html)
- **缺口｜食物**：遊戲：沒有做捕食。資料：章魚等頭足類、甲殼類、海膽、小魚；把頭伸進洞裡用力吸出來。[1](https://www.fishbase.se/summary/Nebrius-ferrugineus.html) [2](https://en.wikipedia.org/wiki/Tawny_nurse_shark)
- **矛盾｜行為：夜裡趴著不動**：遊戲：夜潛一樣趴著。資料：夜裡主動游動獵食。**建議考慮拿掉。**[1](https://en.wikipedia.org/wiki/Tawny_nurse_shark) [2](https://www.fishbase.se/summary/Nebrius-ferrugineus.html)
- **缺口｜行為：單獨**：遊戲：1 隻。資料：白天常成小群休息，維基寫二十多隻疊在一起。[1](https://fishesofaustralia.net.au/home/species/1974) [2](https://en.wikipedia.org/wiki/Tawny_nurse_shark) [3](https://www.fishbase.se/summary/Nebrius-ferrugineus.html)
- **資料修正**：`info.json` size → 最大 320 公分（全長），常見 250 公分（全長）；`sleep.json` source → https://fishesofaustralia.net.au/home/species/1974；`sleep.json` note → 澳洲魚類資料庫：夜行，白天可能成小群待在洞穴和大縫裡；維基：可二十多隻疊在一起
- **規則建議（由 Ken 決定）**：夜潛時改成貼著底游動、找獵物。原因：夜行有三個來源。[1](https://en.wikipedia.org/wiki/Tawny_nurse_shark) [2](https://fishesofaustralia.net.au/home/species/1974)
- **規則建議（由 Ken 決定）**：白天只放在礁棚、岩拱、沉船底下，偶爾 2～4 隻。原因：隨機放在沙地沒有依據；幾隻是建議。[1](https://fishesofaustralia.net.au/home/species/1974) [2](https://en.wikipedia.org/wiki/Tawny_nurse_shark)

## 大翅鯨 *Megaptera novaeangliae*（humpback）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（一般說法）。資料：沒查到日夜差別。[1](https://www.sealifebase.se/summary/Megaptera-novaeangliae.html) [2](https://www.fisheries.noaa.gov/species/humpback-whale)
- **缺口｜行為：單獨**：遊戲：1 隻。資料：單獨成體是 SeaLifeBase 列的一種；另有母子對、兩隻成體、3～4 隻的求偶群。台灣那次看到的是小群。[1](https://www.sealifebase.se/summary/Megaptera-novaeangliae.html) [2](https://taipeitimes.com/News/taiwan/archives/2025/03/29/2003834263)
- **規則建議（由 Ken 決定）**：有時出現母子對。原因：熱帶是育幼的地方，母子對是列出的群型之一。[1](https://www.sealifebase.se/summary/Megaptera-novaeangliae.html) [2](https://www.fisheries.noaa.gov/species/humpback-whale)

## 抹香鯨 *Physeter macrocephalus*（sperm）
- **缺口｜深度**：遊戲：資料寫通常 500～500 公尺（疑似誤植）。資料：NOAA：例行下潛約 2,000 英尺（約 600 公尺），可到 45 分鐘。[1](https://www.sealifebase.se/summary/Physeter-macrocephalus.html) [2](https://www.fisheries.noaa.gov/species/sperm-whale)
- **矛盾｜體型**：遊戲：雄最大 2400、雌 1200 公分；畫面用 2400。資料：NOAA：雄約 52 英尺（約 16 公尺）、雌約 35～40 英尺（約 11～12 公尺）。用 24 公尺當畫面大小偏大很多。[1](https://www.sealifebase.se/summary/Physeter-macrocephalus.html) [2](https://www.fisheries.noaa.gov/species/sperm-whale)
- **矛盾｜行為：單獨**：遊戲：1 隻。資料：單獨的是最大的雄鯨，多半在高緯度，偶爾回熱帶交配。熱帶常見的是雌鯨和幼鯨的群（平均約 12 隻）；花蓮 2023 年看到 10 多隻、有母子對。[1](https://www.fisheries.noaa.gov/species/sperm-whale) [2](https://www.sealifebase.se/summary/Physeter-macrocephalus.html) [3](https://www.cna.com.tw/news/ahel/202306140309.aspx)
- **沒查到依據｜行為：躍身**：遊戲：每 45～90 秒。資料：這次開的頁面沒寫；前面的跳躍盤點有來源（eLife），沒重查。[1](https://www.fisheries.noaa.gov/species/sperm-whale)
- **缺口｜行為：直立休息**：遊戲：資料有寫，畫面沒有。資料：在水面下淺處直立漂著。[1](https://research-portal.st-andrews.ac.uk/en/publications/stereotypical-resting-behavior-of-the-sperm-whale/)
- **資料修正**：`info.json` size → 成體雄性約 1600 公分，雌性約 1100～1200 公分；紀錄最大 2400 公分（會改遊戲）；`info.json` depth_usual → 例行下潛約 600 公尺；`diel.json` basis → 本種：漂浮休息以 18:00～24:00 最多、6:00～12:00 最少，差別不大，日夜都看得到；`diel.json` source → https://research-portal.st-andrews.ac.uk/en/publications/stereotypical-resting-behavior-of-the-sperm-whale/
- **規則建議（由 Ken 決定）**：改成一小群（雌鯨和幼鯨），或維持單獨但註明是大雄鯨。原因：熱帶的常態是雌鯨群。[1](https://www.fisheries.noaa.gov/species/sperm-whale) [2](https://www.cna.com.tw/news/ahel/202306140309.aspx)
- **規則建議（由 Ken 決定）**：休息時直立漂浮。原因：有論文，畫面很有辨識度。[1](https://research-portal.st-andrews.ac.uk/en/publications/stereotypical-resting-behavior-of-the-sperm-whale/)

## 虎鯨 *Orcinus orca*（orca）
- **矛盾｜行為：群的大小**：遊戲：2～4 隻。資料：熱帶中太平洋 23 次目擊：1～12 隻，中位數 5、平均 5.4。遊戲偏小。[1](https://cascadiaresearch.org/files/Hill_etal_2026.pdf) [2](https://www.fisheries.noaa.gov/species/killer-whale)
- **沒查到依據｜行為：被摸游走**：遊戲：有。資料：沒查到。[1](https://www.sealifebase.se/summary/Orcinus-orca.html) [2](https://www.fisheries.noaa.gov/species/killer-whale)
- **資料修正**：`info.json` social → 大型社會群，社會連結強；熱帶中太平洋一次看到 1～12 隻，平均約 5 隻
- **規則建議（由 Ken 決定）**：一群改成 3～8 隻。原因：平均 5.4、標準差 2.5。[1](https://cascadiaresearch.org/files/Hill_etal_2026.pdf)

## 單角鼻魚 *Naso unicornis*（unicorn）
- **矛盾｜棲所／位置**：遊戲：礁石外緣；夜裡散停在岩石珊瑚之間（同屬）。資料：有本種的依據：夜裡躲進固定的洞。有的黃昏移動幾百公尺回洞，有的白天也用洞。[1](https://link.springer.com/doi/10.1007/s10641-005-0559-7) [2](https://www.fishbase.se/summary/Naso-unicornis.html)
- **缺口｜深度**：遊戲：0～180 公尺。資料：範圍相符。維基寫成魚多在約 12 公尺以淺；關島追蹤的多數在淺礁台，只有最大的三隻到外坡。遊戲最常在 20 公尺，偏深。[1](https://www.fishbase.se/summary/Naso-unicornis.html) [2](https://en.wikipedia.org/wiki/Bluespine_unicornfish) [3](https://link.springer.com/doi/10.1007/s00338-011-0770-2)
- **缺口｜體型**：遊戲：最大 70、常見 50 公分。資料：相符，但量法不同：70 是叉長、50 是全長。[1](https://www.fishbase.se/summary/Naso-unicornis.html)
- **缺口｜行為：尾柄骨板**：遊戲：被摸只會游走。資料：這些頁面只寫雪卡毒，沒寫會割人。同屬的黑背鼻魚遊戲有罰（兩成、1 萬），兩種不一致。[1](https://www.fishbase.se/summary/Naso-unicornis.html) [2](https://en.wikipedia.org/wiki/Bluespine_unicornfish)
- **資料修正**：`info.json` size → 最大 70 公分（叉長），常見 50 公分（全長）；`info.json` depth_usual → 約 12 公尺以淺（弱）；`sleep.json` mode → crevice；`sleep.json` where → 躲進礁上固定的洞；`sleep.json` level → species；`sleep.json` source → https://link.springer.com/doi/10.1007/s10641-005-0559-7；`sleep.json` note → Meyer & Holland 2005（夏威夷追蹤）：夜裡用躲藏的洞，有的黃昏移動幾百公尺回洞；其中兩隻夜裡也活動
- **規則建議（由 Ken 決定）**：尾柄骨板要不要罰，跟黑背鼻魚統一。原因：同屬、構造相近，但本種沒查到傷人的紀錄。[1](https://www.fishbase.se/summary/Naso-unicornis.html)

## 黑指紋海兔 *Aplysia argus*（seahare）
- **矛盾｜學名**：遊戲：Aplysia argus。資料：台灣名錄有效、台灣有紀錄。2013 年起 A. dactylomela 只指大西洋的，印度太平洋的是 A. argus。遊戲學名已經改對，但體型、深度、棲地、食物還是抄 A. dactylomela 的頁面，diel.json 也還是舊學名。[1](https://api.taicol.tw/v2/taxon?scientific_name=Aplysia%20argus) [2](https://seaslugsofhawaii.com/species/Aplysia-argus-a.html) [3](https://www.sealifebase.se/summary/Aplysia-dactylomela.html) [4](https://www.sealifebase.se/summary/Aplysia-argus.html)
- **缺口｜食物**：遊戲：綠藻。資料（同屬）：那是 A. dactylomela 的頁面。ADW（舊的合併概念，寫全世界都有）寫紅藻和綠藻。A. argus 專門的沒查到。[1](https://www.sealifebase.se/summary/Aplysia-dactylomela.html) [2](https://animaldiversity.org/accounts/Aplysia_dactylomela/) [3](https://www.sealifebase.se/summary/Aplysia-argus.html)
- **矛盾｜深度**：遊戲：0～20 公尺（最常在 10）。資料：本種通常 1～2 公尺以淺，少數到 10。遊戲太深；0～20 是別種的。[1](https://seaslugsofhawaii.com/species/Aplysia-argus-a.html) [2](https://en.wikipedia.org/wiki/Aplysia_argus)
- **矛盾｜體型**：遊戲：最大 41 公分。資料：41 是 A. dactylomela 的。本種約 30，有人估 30～36；維基 20。[1](https://seaslugsofhawaii.com/species/Aplysia-argus-a.html) [2](https://www.sealifebase.se/summary/Aplysia-dactylomela.html) [3](https://en.wikipedia.org/wiki/Aplysia_argus)
- **缺口｜行為：單獨**：遊戲：1 隻。資料：白天常成對待在卵團旁；遊戲只在夜裡出現，夜裡幾隻沒寫。[1](https://seaslugsofhawaii.com/species/Aplysia-argus-a.html)
- **資料修正**：`info.json` size → 最大 30 公分（弱）（會改遊戲）；`info.json` depth → 0～10 公尺（弱）；`info.json` depth_usual → 1～2 公尺以淺（弱）；`info.json` habitat → 潮池和淺的岩石區（弱）；`info.json` diet → 紅藻、綠藻（依據是還沒和大西洋種分開時的資料）（弱）；`info.json` other → 夜行，白天躲在石頭下；受擾時噴出亮紫色黏液（弱）；`diel.json` sci → Aplysia argus；`diel.json` basis → 本種：夏威夷海蛞蝓圖鑑寫夜行，白天躲在石頭下（弱）；`diel.json` source → https://seaslugsofhawaii.com/species/Aplysia-argus-a.html（弱）
- **規則建議（由 Ken 決定）**：深度改成 0～10、最常 1～2 公尺，只剩岸潛遇得到。原因：tools/depths 要另外改；船潛會看不到，由 Ken 決定。[1](https://seaslugsofhawaii.com/species/Aplysia-argus-a.html)

## 扁蟲 *Pseudobiceros bedfordi*（flatworm）
- **缺口｜學名**：遊戲：中文名只寫「扁蟲」。資料：WoRMS 有效；維基的分布有帛琉、菲律賓，沒列台灣，台灣名錄也沒有這個種。其他扁蟲都有種名，這一種還是泛稱。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Pseudobiceros%20bedfordi?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Pseudobiceros%20bedfordi) [3](https://en.wikipedia.org/wiki/Pseudobiceros_bedfordi)
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：ADW：多半夜行，遇到亮光會躲進縫裡。白天在碎石下找得到。[1](https://animaldiversity.org/accounts/Pseudobiceros_bedfordi)
- **矛盾｜棲所／位置**：遊戲：礁石頂上（標 ※）。資料：礁頂或礁坡的碎石底下、岩縫、岩棚；Reef Life Survey 只寫硬底。露在礁石頂上不合。[1](https://animaldiversity.org/accounts/Pseudobiceros_bedfordi) [2](https://en.wikipedia.org/wiki/Pseudobiceros_bedfordi) [3](https://reeflifesurvey.com/species/pseudobiceros-bedfordi/)
- **缺口｜食物**：遊戲：飲食空白。資料：海鞘和小型甲殼類。[1](https://animaldiversity.org/accounts/Pseudobiceros_bedfordi) [2](https://en.wikipedia.org/wiki/Pseudobiceros_bedfordi)
- **缺口｜深度**：遊戲：沒有資料，遊戲不限。資料：只有 ADW 一個平均值 11 公尺。[1](https://animaldiversity.org/accounts/Pseudobiceros_bedfordi)
- **缺口｜體型**：遊戲：沒有資料。資料：Reef Life Survey 最大 10；維基 8～10；ADW 同一頁寫 8～10 和 2～6。[1](https://reeflifesurvey.com/species/pseudobiceros-bedfordi/) [2](https://en.wikipedia.org/wiki/Pseudobiceros_bedfordi) [3](https://animaldiversity.org/accounts/Pseudobiceros_bedfordi)
- **沒查到依據｜行為：被摸不動**：遊戲：stay。資料：沒查到；ADW 只寫遇到亮光會躲開。[1](https://animaldiversity.org/accounts/Pseudobiceros_bedfordi)
- **缺口｜行為：會游泳**：遊戲：沒有。資料：擺動身體邊緣游泳，水層裡也看得到。[1](https://animaldiversity.org/accounts/Pseudobiceros_bedfordi) [2](https://en.wikipedia.org/wiki/Pseudobiceros_bedfordi)
- **資料修正**：`info.json` size → 最大 10 公分（會改遊戲）；`info.json` diet → 海鞘、小型甲殼類（弱）；`info.json` habitat → 礁頂和礁坡的碎石底下、岩縫和岩棚（弱）；`info.json` depth → 平均約 11 公尺（範圍沒查到）（弱）；`info.json` social → 單獨；`diel.json` act → night（弱）；`diel.json` day_visible → true（弱）；`diel.json` basis → 本種：ADW 寫多半夜行，遇到亮光會躲進縫裡；白天在碎石下找得到（弱）；`diel.json` source → https://animaldiversity.org/accounts/Pseudobiceros_bedfordi（弱）
- **規則建議（由 Ken 決定）**：被摸或被燈照就擺動身體游走。原因：游泳有兩個來源；被摸會游走是推測。[1](https://animaldiversity.org/accounts/Pseudobiceros_bedfordi) [2](https://en.wikipedia.org/wiki/Pseudobiceros_bedfordi)
- **規則建議（由 Ken 決定）**：放在礁石腳下的碎石旁。原因：不是礁石頂。[1](https://animaldiversity.org/accounts/Pseudobiceros_bedfordi) [2](https://en.wikipedia.org/wiki/Pseudobiceros_bedfordi)

## 總表

| 生物 | 矛盾 | 沒查到依據 | 建議考慮拿掉 | 缺口 | 資料修正（強／弱） | 規則建議 |
|---|---|---|---|---|---|---|
| 康氏躄魚 | 0 | 0 | 0 | 2 | 1／2 | 1 |
| 三棘帶鮋 | 0 | 0 | 0 | 2 | 0／4 | 1 |
| 斑點真寄居蟹 | 0 | 2 | 0 | 2 | 6／0 | 1 |
| 許氏大羽花 | 0 | 1 | 0 | 4 | 0／2 | 1 |
| 康氏馬鞭魚 | 0 | 0 | 0 | 2 | 2／0 | 2 |
| 尾斑鈍鰕虎 | 2 | 0 | 1 | 0 | 2／0 | 2 |
| 美麗槍蝦 | 2 | 0 | 1 | 2 | 3／5 | 1 |
| 萊氏擬烏賊 | 1 | 0 | 0 | 3 | 2／1 | 1 |
| 蟬形齒指蝦蛄 | 0 | 1 | 0 | 3 | 0／3 | 1 |
| 黑高身雀鯛 | 1 | 1 | 0 | 1 | 1／0 | 2 |
| 大藍環章魚 | 1 | 0 | 0 | 3 | 4／1 | 2 |
| 殺手芋螺 | 1 | 0 | 0 | 2 | 4／9 | 2 |
| 絲鰭擬花鮨 | 0 | 0 | 0 | 2 | 8／0 | 1 |
| 黃尾梅鯛 | 0 | 0 | 0 | 2 | 5／0 | 0 |
| 四線笛鯛 | 1 | 0 | 1 | 2 | 6／0 | 2 |
| 條斑胡椒鯛 | 1 | 1 | 0 | 3 | 9／0 | 1 |
| 絲鰭圓天竺鯛 | 1 | 1 | 2 | 2 | 4／2 | 2 |
| 鱷形叉尾鶴鱵 | 0 | 0 | 0 | 2 | 2／0 | 1 |
| 鏽鬚鯊 | 2 | 0 | 1 | 2 | 3／0 | 2 |
| 大翅鯨 | 0 | 1 | 0 | 1 | 0／0 | 1 |
| 抹香鯨 | 2 | 1 | 0 | 2 | 4／0 | 2 |
| 虎鯨 | 1 | 1 | 0 | 0 | 1／0 | 1 |
| 單角鼻魚 | 1 | 0 | 0 | 3 | 6／1 | 1 |
| 黑指紋海兔 | 3 | 0 | 0 | 2 | 1／8 | 1 |
| 扁蟲 | 1 | 1 | 0 | 6 | 2／7 | 2 |
| **合計** | 21 | 11 | 6 | 55 | 76／45 | 34 |

## 最重要的發現

1. **尾斑鈍鰕虎跟槍蝦共用一個洞：沒有依據，建議拿掉。** 本種論文寫洞是雄魚自己挖、自己維護，沒提到槍蝦；美麗槍蝦那邊的論文點名的夥伴也沒有牠。
2. **美麗槍蝦換夥伴。** 依據最強的是日本鈍鯊（*Amblyeleotris japonica*，遊戲還沒有）。遊戲已有的點紋鈍塘鱧、環帶猴鯊只有維基寫。
3. **黑指紋海兔用了別種的資料。** 41 公分、0～20 公尺、吃綠藻都是大西洋 *Aplysia dactylomela* 的頁面。本種約 30 公分，通常在 1～2 公尺以淺；照實改的話船潛就遇不到了。
4. **夜行的魚在夜潛裡沒有夜裡的行為。** 四線笛鯛、絲鰭圓天竺鯛夜裡會散開覓食，遊戲照樣成群停在原地；鏽鬚鯊夜裡會游動獵食，遊戲照樣趴著。
5. **夜潛安全停留的飼料引來 6 隻絲鰭圓天竺鯛：沒有依據。** 牠夜裡在靠近底部的地方吃，白天待在微孔珊瑚的枝間。
6. **抹香鯨畫得太大。** 遊戲用 24 公尺，NOAA 寫成年雄鯨約 16 公尺、雌鯨約 11～12。熱帶常見的是雌鯨和幼鯨的群，花蓮看到的也是 10 多隻。
7. **四線笛鯛 20 公尺以淺出現機率是 0。** FishBase 寫通常 30～150 公尺，但也寫 3 公尺起、淺潟湖有成魚。
8. **虎鯨和萊氏擬烏賊的群太小。** 熱帶太平洋的虎鯨一次平均 5.4 隻（遊戲 2～4）；沖繩的軟絲群 8～100 多隻（遊戲 4～7）。萊氏擬烏賊在台灣其實是三個還沒命名的種。
9. **位置不對的三種。** 大藍環章魚多在碎石和沙，遊戲只放礁石頂；鏽鬚鯊白天在洞裡，遊戲會隨機放在開闊沙地；扁蟲多在碎石底下，遊戲放礁石頂。
10. **殺手芋螺的深度太窄。** 遊戲 6～17 公尺，芋螺資料庫是潮間帶到約 20；夜行、白天埋沙現在有本種的依據。

可以拿掉「Claude 訂的 ※」的：康氏躄魚用餌引魚、三棘帶鮋左右搖、蟬形齒指蝦蛄住洞口、黑高身雀鯛的藻田、絲鰭擬花鮨在礁石上方、四線笛鯛停在礁邊、絲鰭圓天竺鯛 6～10 隻、鱷形叉尾鶴鱵貼著水面。

台灣物種名錄沒有的：許氏大羽花、美麗槍蝦、大藍環章魚、扁蟲（*Pseudobiceros bedfordi*）。名錄沒有不等於台灣沒有，但遊戲如果標明是台灣海域就要留意。（25 種裡只查了 11 種。）

## 沒辦法確認的

- 日夜活動沒有本種來源：黑高身雀鯛、大翅鯨、虎鯨（野外）。尾斑鈍鰕虎只有白天的觀察，黃尾梅鯛只到科，康氏馬鞭魚只到同屬，美麗槍蝦只到同屬。
- 許氏大羽花白天是不是完全躲起來：最直接的論文（Vail 1987，蜥蜴島海百合的日夜出沒）打不開，只剩一個潛水圖鑑。
- 蟬形齒指蝦蛄打人的六成機率、鏽鬚鯊咬人的兩成機率：都沒有來源。
- 「最常見深度」：這批有寫的是康氏躄魚、三棘帶鮋、尾斑鈍鰕虎、絲鰭擬花鮨、黃尾梅鯛、四線笛鯛、鏽鬚鯊（遊戲都有了），另外找到蟬形齒指蝦蛄 10～30、黑指紋海兔 1～2 以淺、單角鼻魚約 12 以淺、許氏大羽花約 5 以淺（後面這四個都是弱來源）。其他沒查到。
- Hobson 1974 的「Fistularia petimba」是不是康氏馬鞭魚：是依顏色和棲地的推測，沒找到明說認錯的文章。
- Hobson 的論文只讀到前面約四分之一；GISD 引用的笛鯛報告也沒讀完。沒提到的不代表整篇都沒有。
- 只讀到摘要的：單角鼻魚兩篇追蹤、康氏馬鞭魚兩篇、沖繩軟絲群、日本鈍鯊、天竺鯛棲地、抹香鯨休息。
- IUCN 狀態跟 FishBase／SeaLifeBase 頁面一致，沒有直接開紅皮書。
- 大翅鯨的舉尾和噴氣、抹香鯨的躍身：前面的盤點已有來源，這次沒有重查。

## 要人工核對

- 條斑胡椒鯛：72 公分標準體長（FishBase）或 60 公分全長（澳洲魚類資料庫）。
- 康氏躄魚：45、40、38、35、33 公分，各來源都不同；STRI 寫通常 20 公尺以深，FishBase 寫 20 以淺。
- 抹香鯨：SeaLifeBase 的 24 公尺和 NOAA 的 16 公尺。
- 虎鯨 23 次目擊的隻數；沖繩軟絲群 8～100 多隻。
- 扁蟲：ADW 同一頁寫 8～10 和 2～6 公分。
- 斑點真寄居蟹：20（全長）、30、頭胸甲 4～6 公分，量的部位不同。
- 殺手芋螺的深度：0～20 或 0～200 公尺。
