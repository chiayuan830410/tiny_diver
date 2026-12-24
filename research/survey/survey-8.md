# 物種查證 survey-8（25 種）

2026-12-25。只列矛盾、缺口、沒查到依據的；一致的省略（完整在 survey-8.json）。
「沒查到」是查過沒找到，不等於沒有。網頁是經過擷取工具讀的，數字請看最後的「要人工核對」。
資料修正標「弱」的是維基百科、潛水圖鑑、水族館網站；標「會改遊戲」的改了會影響畫面大小或行為。
體型的修正要重跑 `npm run sizes`，日夜重跑 `npm run diel`，睡法重跑 `npm run sleep`；遊戲的深度讀的是 `tools/depths/`，只改 info.json 不會動到深度。

## 血紅六鰓海牛 *Hexabranchus sanguineus*（dancer）
- **缺口｜學名**：遊戲：Hexabranchus sanguineus。資料：WoRMS 有效。但 2023 年的修訂發現這個名字底下至少有五個種：西太平洋同時有 H. sanguineus（日本）、H. lacer（日本、菲律賓、印尼；帛琉是它一個同物異名的模式產地）和新種 H. giganteus。只說「西班牙舞孃」分不出是哪一種。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Hexabranchus%20sanguineus?like=false&marine_only=false) [2](https://www.marinespecies.org/rest/AphiaRecordsByName/Hexabranchus%20lacer?like=false&marine_only=false) [3](https://link.springer.com/content/pdf/10.1007/s13127-023-00611-0.pdf)
- **缺口｜行為：身上住著蝦**：遊戲：沒有。資料：象鼻岩蝦（Periclimenes imperator，遊戲裡已有這種蝦）常住在牠身上。[1](https://en.wikipedia.org/wiki/Spanish_dancer)
- **資料修正**：`info.json` habitat → 岩礁和珊瑚礁，海綿多的地方；白天躲在礁縫（弱）
- **規則建議（由 Ken 決定）**：讓象鼻岩蝦有機率出現在牠身上。原因：本種有紀錄；目前只有維基百科一個來源，要做之前再補來源。[1](https://en.wikipedia.org/wiki/Spanish_dancer)

## 黑星寶螺 *Cypraea tigris*（cowrie）
- **矛盾｜日夜活動**：遊戲：只在夜潛出現（夜行；What’s That Fish）。資料：來源互相衝突：SeaLifeBase 寫白天活動；拉羅謝爾水族館寫白天晚上都看得到；What’s That Fish 寫夜行；所羅門的潛水圖鑑寫夜裡看到牠吃海綿。沒有一個來源說白天看不到。[1](https://www.sealifebase.se/summary/Cypraea-tigris.html) [2](https://www.aquarium-larochelle.com/en/species-encyclopedia/tiger-cowrie/) [3](https://www.whatsthatfish.com/fish/tiger-cowrie/351) [4](https://underwaterkwaj.com/shell/cowry-misc/Cypraea-tigris.htm)
- **矛盾｜行為：圖**：遊戲：露出殼、外套膜縮著（夜潛才看得到牠）。資料：外套膜通常白天縮著（夏威夷亞種）。遊戲只在夜裡出現卻畫白天的樣子。[1](https://marinelifephotography.com/marine/mollusks/gastropods/cowries/cypraea-tigris-schilderiana.htm)
- **資料修正**：`diel.json` day_visible → 是（弱）（會改遊戲）；`diel.json` basis → 來源衝突：SeaLifeBase 寫白天活動；拉羅謝爾水族館寫日夜都看得到；What’s That Fish 寫夜行、夜裡覓食（弱）；`info.json` other → 日夜活動來源不一致（SeaLifeBase 寫白天活動、What’s That Fish 寫夜行、拉羅謝爾水族館寫日夜都看得到）；常被採集食用與做貝殼工藝，局部地區可能因過度採集近乎消失（弱）
- **規則建議（由 Ken 決定）**：白天也出現（殼露在外面、不動），夜潛時換成外套膜包住殼的圖。原因：沒有來源說白天看不到；外套膜白天縮著。[1](https://www.aquarium-larochelle.com/en/species-encyclopedia/tiger-cowrie/) [2](https://marinelifephotography.com/marine/mollusks/gastropods/cowries/cypraea-tigris-schilderiana.htm)

## 紫偽翼手參 *Pseudocolochirus violaceus*（seaapple）
- **缺口｜日夜活動**：遊戲：日夜都有（依據：同科固著）。資料（同屬）：維基（整個屬）寫通常夜裡濾食；沒寫白天看不到。本種沒查到。[1](https://en.wikipedia.org/wiki/Sea_apple)
- **缺口｜食物**：遊戲：飲食空白。資料：用分枝的觸手濾食懸浮的有機物和浮游動物。[1](https://nausicaa.fr/en/my-visit/animals/sea-apple) [2](https://biodiversity.org.au/afd/taxa/Colochirus_axiologus)
- **缺口｜深度**：遊戲：沒有資料、不限深度。資料：0～13 公尺（澳洲名錄；同一頁另提到 200 公尺的紀錄）。沒寫通常在幾公尺。[1](https://biodiversity.org.au/afd/taxa/Colochirus_axiologus)
- **缺口｜體型**：遊戲：沒有資料。資料：身體長 10～18 公分（水族館）；屬的頁面寫到約 20，不含觸手。[1](https://nausicaa.fr/en/my-visit/animals/sea-apple) [2](https://en.wikipedia.org/wiki/Sea_apple)
- **矛盾｜行為：被摸不動**：遊戲：react=stay。資料（同屬）：屬的頁面：受威脅會吸水脹到將近兩倍、讓水流帶走，也會排出內臟和毒素。水族館頁寫射出居維氏管，兩者說法不同。[1](https://en.wikipedia.org/wiki/Sea_apple) [2](https://nausicaa.fr/en/my-visit/animals/sea-apple)
- **資料修正**：`info.json` depth → 0～13 公尺（澳洲名錄；同一頁另有 200 公尺的紀錄）；`info.json` size → 最大 18 公分（身體長，不含觸手）（弱）（會改遊戲）；`info.json` diet → 用分枝的觸手濾食懸浮的有機物、藻類碎片和浮游動物（弱）；`info.json` habitat → 底棲；用管足吸在岩石上，也在近岸沙地（弱）
- **規則建議（由 Ken 決定）**：深度表補 0～13 公尺。原因：現在不限深度，30 公尺也會出現；兩個數字差很多（13 和 200），要人決定。[1](https://biodiversity.org.au/afd/taxa/Colochirus_axiologus)
- **規則建議（由 Ken 決定）**：被摸時脹大（可用現有的 puff）。原因：只有屬層級、來源是維基百科；要不要採用由人決定。[1](https://en.wikipedia.org/wiki/Sea_apple)

## 強壯仙人掌海鰓 *Cavernularia obesa*（seapen）
- **矛盾｜日夜活動**：遊戲：日夜都伸展在沙上（依據：同科固著）。資料：石川縣紅皮書：白天縮起來、多半埋在沙泥裡。維基：白天縮進底質，夜裡脹大伸出來。搜尋找到京都大學幾篇疑似相關的論文，打不開。[1](https://www.pref.ishikawa.lg.jp/sizen/reddata/rdb_2009/4_ato/kennsaku2/documents/6-14umisaboten.pdf) [2](https://en.wikipedia.org/wiki/Cavernularia_obesa)
- **缺口｜食物**：遊戲：飲食空白。資料：小型浮游生物。[1](https://en.wikipedia.org/wiki/Cavernularia_obesa) [2](https://www.whatsthatfish.com/fish/obese-sea-pen/1970)
- **缺口｜體型**：遊戲：沒有資料。資料：伸展時可到約 50 公分（石川縣）；圖鑑和佐渡的照片約 10 公分。會伸縮，差很多。[1](https://www.pref.ishikawa.lg.jp/sizen/reddata/rdb_2009/4_ato/kennsaku2/documents/6-14umisaboten.pdf) [2](https://www.whatsthatfish.com/fish/obese-sea-pen/1970) [3](https://www.sc.niigata-u.ac.jp/sc/sadomarine/marinelife/umisaboten.html)
- **缺口｜行為：發光**：遊戲：沒有。資料：受刺激會發強光。[1](https://www.pref.ishikawa.lg.jp/sizen/reddata/rdb_2009/4_ato/kennsaku2/documents/6-14umisaboten.pdf)
- **資料修正**：`diel.json` act → night（會改遊戲）；`diel.json` conf → high；`diel.json` day_visible → 否（會改遊戲）；`diel.json` basis → 石川縣紅皮書：本種白天縮起來、多半埋在沙泥裡；維基：夜裡脹大伸出來；`diel.json` source → https://www.pref.ishikawa.lg.jp/sizen/reddata/rdb_2009/4_ato/kennsaku2/documents/6-14umisaboten.pdf；`info.json` size → 最大 50 公分（伸展時；沒受打擾常見的樣子沒查到）；`info.json` habitat → 平靜內灣的沙泥底，下半身埋在底質裡；`info.json` diet → 小型浮游生物（弱）；`sleep.json` time → day；`sleep.json` where → 白天縮起來、多半埋在沙泥裡，夜裡伸展；`sleep.json` source → https://www.pref.ishikawa.lg.jp/sizen/reddata/rdb_2009/4_ato/kennsaku2/documents/6-14umisaboten.pdf；`sleep.json` note → 石川縣紅皮書：白天縮起來、多半埋在沙泥裡；維基：夜裡脹大伸出來。受威脅時也會縮進底質
- **規則建議（由 Ken 決定）**：只在夜潛伸展；白天不出現，或只露出一小截。原因：本種白天多半埋著。[1](https://www.pref.ishikawa.lg.jp/sizen/reddata/rdb_2009/4_ato/kennsaku2/documents/6-14umisaboten.pdf) [2](https://en.wikipedia.org/wiki/Cavernularia_obesa)
- **規則建議（由 Ken 決定）**：夜潛被摸時閃一下光再縮回。原因：受刺激會發光，有本種紀錄。[1](https://www.pref.ishikawa.lg.jp/sizen/reddata/rdb_2009/4_ato/kennsaku2/documents/6-14umisaboten.pdf)

## 白吻雙帶立旗鯛 *Heniochus acuminatus*（banner）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Heniochus-acuminatus.html) [2](https://en.wikipedia.org/wiki/Pennant_coralfish)
- **矛盾｜行為：成群**：遊戲：8～14 隻一群（Ken 指定）。資料：成魚成對、幼魚單獨；維基直接寫牠成對、不成群，成大群的是很像的多棘立旗鯛（H. diphreutes）。有牠的樣線平均約 3 隻。遊戲已經另外有多棘立旗鯛。**建議考慮拿掉。**[1](https://www.fishbase.se/summary/Heniochus-acuminatus.html) [2](https://en.wikipedia.org/wiki/Pennant_coralfish) [3](https://reeflifesurvey.com/species/heniochus-acuminatus/) [4](https://fishesofaustralia.net.au/home/species/2412)
- **缺口｜行為：幼魚當清潔魚**：遊戲：文字有寫，遊戲沒做。資料：幼魚會啄別的魚身上的寄生蟲。[1](https://www.fishbase.se/summary/Heniochus-acuminatus.html) [2](https://reeflifesurvey.com/species/heniochus-acuminatus/)
- **規則建議（由 Ken 決定）**：從成群改成 1～2 隻（成魚成對、幼魚單獨），成大群的交給多棘立旗鯛。原因：三個來源都不支持牠成群。這是 Ken 指定的，要由他決定。[1](https://www.fishbase.se/summary/Heniochus-acuminatus.html) [2](https://en.wikipedia.org/wiki/Pennant_coralfish) [3](https://fishesofaustralia.net.au/home/species/2412)

## 雙棘甲尻魚 *Pygoplites diacanthus*（regal）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：沒查到本種日夜活動的記載；維基只寫黃昏或夜裡產卵。[1](https://www.fishbase.se/summary/Pygoplites-diacanthus.html) [2](https://fishesofaustralia.net.au/home/species/658) [3](https://en.wikipedia.org/wiki/Royal_angelfish)
- **缺口｜體型**：遊戲：最大 25 公分（標準體長）。資料：FishBase 25 是 SL、澳洲魚類資料庫 25 是 TL，同一個數字、量法不同。[1](https://www.fishbase.se/summary/Pygoplites-diacanthus.html) [2](https://fishesofaustralia.net.au/home/species/658)
- **沒查到依據｜行為：害羞**：遊戲：規則文字寫害羞（※），程式裡沒有。資料：只有幼魚隱密的記載，成魚沒查到。**建議考慮拿掉。**[1](https://fishesofaustralia.net.au/home/species/658)
- **規則建議（由 Ken 決定）**：規則文字拿掉「害羞」。原因：成魚沒有來源，程式也沒做這個行為。[1](https://fishesofaustralia.net.au/home/species/658)

## 三斑棘蝶魚 *Apolemichthys trimaculatus*（threespot）
- **缺口｜行為：單獨**：遊戲：1 隻（※）。資料：成魚多半是鬆散的小群，1 雄帶 2～7 雌（維基）；澳洲魚類資料庫寫單獨、成對或小群；有牠的樣線平均約 2 隻。[1](https://www.fishbase.se/summary/Apolemichthys-trimaculatus.html) [2](https://en.wikipedia.org/wiki/Apolemichthys_trimaculatus) [3](https://fishesofaustralia.net.au/home/species/637) [4](https://reeflifesurvey.com/species/apolemichthys-trimaculatus/)
- **資料修正**：`diel.json` conf → medium（弱）；`diel.json` basis → 本種：白天活動（維基百科）（弱）；`diel.json` source → https://en.wikipedia.org/wiki/Apolemichthys_trimaculatus（弱）
- **規則建議（由 Ken 決定）**：改成 1～3 隻鬆散地在同一片珊瑚。原因：來源多寫小群，樣線平均約 2 隻。[1](https://www.fishbase.se/summary/Apolemichthys-trimaculatus.html) [2](https://reeflifesurvey.com/species/apolemichthys-trimaculatus/)

## 巴拉金梭魚 *Sphyraena barracuda*（bcuda）
- **矛盾｜日夜活動**：遊戲：只在白天活動。資料：FishBase 和佛州博物館寫白天活動；但標記追蹤（加速度）沒有看到日夜差別，深度也沒有。[1](https://www.fishbase.se/summary/Sphyraena-barracuda.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/great-barracuda/) [3](https://www.publish.csiro.au/mf/MF10046)
- **矛盾｜行為：睡法**：遊戲：沒查到，夜潛當成趴在海底睡。資料：標記追蹤：活動量和深度日夜沒有差別，不支持夜裡趴到海底。**建議考慮拿掉。**[1](https://www.publish.csiro.au/mf/MF10046)
- **缺口｜體型**：遊戲：最大約 2 公尺，沒有常見長度。資料：最大 200、常見 140（TL）。[1](https://www.fishbase.se/summary/Sphyraena-barracuda.html)
- **缺口｜行為：被摸就咬**：遊戲：五成機率、罰 8 萬。資料：攻擊少見，多在有人叉魚或戴反光物時，通常一口、會撕裂傷；有研究者認為比以為的多。沒有來源支持「被摸就咬」或五成。[1](https://www.fishbase.se/summary/Sphyraena-barracuda.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/great-barracuda/) [3](https://www.globalcoral.org/_oldgcra/BARRACUDA%20ATTACK.pdf)
- **資料修正**：`info.json` size → 最大 200 公分（全長），常見 140 公分（全長）（會改遊戲）；`info.json` depth → 0～100 公尺；`info.json` depth_usual → 3～30 公尺；`info.json` iucn → LC；`info.json` diet → 魚類、頭足類，偶爾蝦；`info.json` human → 好奇，會跟著潛水員；攻擊少見，多半跟叉魚或反光物有關，通常咬一口；吃了可能中雪卡毒；`diel.json` basis → 本種：白天活動（FishBase、佛羅里達博物館）；但標記追蹤沒看到日夜活動量的差別；`diel.json` source → https://www.fishbase.se/summary/Sphyraena-barracuda.html；`sleep.json` mode → swim（會改遊戲）；`sleep.json` source → https://www.publish.csiro.au/mf/MF10046；`sleep.json` where → 水層，不到海底睡；`sleep.json` note → 標記追蹤（加速度與深度）：日夜沒有差別，只有中午會到較深的陸棚。沒查到夜裡趴在海底的紀錄
- **規則建議（由 Ken 決定）**：夜潛時照常在水層巡游，不趴在海底。原因：追蹤研究日夜的活動量和深度沒有差別。[1](https://www.publish.csiro.au/mf/MF10046)
- **規則建議（由 Ken 決定）**：降低被摸就咬的機率，或改成只在特定情況。原因：來源都寫攻擊少見；五成沒有依據。實際機率查不到，由 Ken 決定。[1](https://www.fishbase.se/summary/Sphyraena-barracuda.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/great-barracuda/)

## 斑條金梭魚 *Sphyraena jello*（pcuda）
- **沒查到依據｜行為：睡法**：遊戲：沒查到，夜潛當成趴在海底睡。資料：沒查到夜裡在哪。[1](https://www.fishbase.se/summary/Sphyraena-jello.html)
- **缺口｜食物**：遊戲：飲食空白、不捕食。資料：主要吃魚，也吃魷魚。[1](https://www.fishbase.se/summary/Sphyraena-jello.html)
- **缺口｜體型**：遊戲：最大 1.5 公尺，沒有常見長度。資料：最大 150、常見 120（TL）。[1](https://www.fishbase.se/summary/Sphyraena-jello.html)
- **缺口｜行為：小群**：遊戲：3～8 隻（取中間）。資料：FishBase：成魚單獨、幼魚成群；澳洲博物館：成群的魚。來源不一致。[1](https://www.fishbase.se/summary/Sphyraena-jello.html) [2](https://australian.museum/learn/animals/fishes/pickhandle-barracuda-sphyraena-jello/)
- **資料修正**：`info.json` size → 最大 150 公分（全長），常見 120 公分（全長）（會改遊戲）；`info.json` depth → 20～200 公尺；`info.json` depth_usual → 60 公尺以淺；`info.json` diet → 主要是魚，也吃魷魚；`info.json` iucn → LC；`info.json` human → 有雪卡毒的報告（FishBase 註明還要確認）；`diel.json` source → https://www.fishbase.se/summary/Sphyraena-jello.html
- **規則建議（由 Ken 決定）**：給牠獵物（小魚群）。原因：來源寫主要吃魚、白天活動，遊戲裡牠不捕食；沒有來源點名哪些種。[1](https://www.fishbase.se/summary/Sphyraena-jello.html)

## 黃尾金梭魚 *Sphyraena flavicauda*（ycuda）
- **缺口｜食物**：遊戲：飲食空白、白天不獵食。資料：魚和大型無脊椎動物（維基，推測夜裡獵食）。[1](https://en.wikipedia.org/wiki/Yellowtail_barracuda)
- **矛盾｜體型**：遊戲：文字寫「一般 35～40、最大 60」，程式只抓到最大 60。資料：最大 60、常見 40（TL）；澳洲魚類資料庫最大約 40。畫面大小用錯成最大值。[1](https://www.fishbase.se/summary/Sphyraena-flavicauda.html) [2](https://fishesofaustralia.net.au/home/species/5563)
- **沒查到依據｜行為：很怕人**：遊戲：警戒距離將近其他梭魚的兩倍。資料：這次打開的頁面都沒寫牠特別怕人。**建議考慮拿掉。**[1](https://www.fishbase.se/summary/Sphyraena-flavicauda.html) [2](https://en.wikipedia.org/wiki/Yellowtail_barracuda) [3](https://fishesofaustralia.net.au/home/species/5563) [4](https://reeflifesurvey.com/species/sphyraena-flavicauda/)
- **資料修正**：`info.json` size → 最大 60 公分（全長），常見 40 公分（全長）（會改遊戲）；`info.json` depth → 2～25 公尺；`info.json` iucn → LC；`info.json` diet → 魚和大型無脊椎動物（弱）；`info.json` habitat → 潟湖、受遮蔽的外礁、海灣；`diel.json` conf → medium（弱）
- **規則建議（由 Ken 決定）**：警戒距離改成跟其他梭魚一樣。原因：沒查到牠特別怕人的來源。[1](https://www.fishbase.se/summary/Sphyraena-flavicauda.html) [2](https://reeflifesurvey.com/species/sphyraena-flavicauda/)

## 大眼金梭魚 *Sphyraena forsteri*（ecuda）
- **缺口｜食物**：遊戲：飲食空白、白天不獵食；夜裡也沒做。資料：主要吃魚，也吃對蝦和魷魚。[1](https://www.fishbase.se/summary/Sphyraena-forsteri.html)
- **矛盾｜體型**：遊戲：65～75 公分，程式當成最大 75。資料：最大 92.3（FL）、常見 50（TL）；澳洲博物館寫到 65。[1](https://www.fishbase.se/summary/Sphyraena-forsteri.html) [2](https://australian.museum/learn/animals/fishes/bigeye-barracuda-sphyraena-forsteri-cuvier-1829/)
- **資料修正**：`info.json` size → 最大 92.3 公分（叉長），常見 50 公分（全長）（會改遊戲）；`info.json` depth → 6～300 公尺；`info.json` diet → 主要是魚，也吃對蝦和魷魚；`info.json` iucn → LC；`info.json` human → 有雪卡毒的報告（FishBase 註明還要確認）；`diel.json` source → https://www.fishbase.se/summary/Sphyraena-forsteri.html
- **規則建議（由 Ken 決定）**：夜潛時散開獵食小魚（prey 加 night）。原因：本種夜裡活動、主要吃魚；沒有來源寫夜裡會不會散群，也沒點名獵物。[1](https://www.fishbase.se/summary/Sphyraena-forsteri.html)

## 無齒鰺 *Gnathanodon speciosus*（golden）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（依據：同科）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Gnathanodon-speciosus.html) [2](https://fishesofaustralia.net.au/home/species/4274)
- **缺口｜體型**：遊戲：常見 75 公分。資料：最大 120（TL）、常見 75（FL）。[1](https://www.fishbase.se/summary/Gnathanodon-speciosus.html)
- **缺口｜行為：成群**：遊戲：4～10 隻。資料：大群；有牠的樣線平均約 13 隻，遊戲偏小。[1](https://reeflifesurvey.com/species/gnathanodon-speciosus/) [2](https://www.fishbase.se/summary/Gnathanodon-speciosus.html)
- **矛盾｜行為：貼著大型生物和潛水員游**：遊戲：成魚圖、貼在最近的大型生物「下方」，什麼大型生物都跟。資料：專門的研究（52 張照片）只看到幼魚和亞成魚，沒有成魚；位置在嘴邊、頭前。FishBase 和澳洲魚類資料庫寫成魚也常在鯊魚旁成群。來源衝突，但沒有一個寫下方，也不是什麼都跟。[1](https://publish.csiro.au/pc/fulltext/PC23004) [2](https://www.fishbase.se/summary/Gnathanodon-speciosus.html) [3](https://fishesofaustralia.net.au/home/species/4274) [4](https://reeflifesurvey.com/species/gnathanodon-speciosus/)
- **資料修正**：`info.json` size → 最大 120 公分（全長），常見 75 公分（叉長）；`info.json` depth → 0～80 公尺；`info.json` iucn → LC；`info.json` human → 無害；`info.json` diet → 沙裡的甲殼類和穴居無脊椎動物，也吃小魚；`info.json` habitat → 深潟湖和外礁，在沙地上翻找食物
- **規則建議（由 Ken 決定）**：跟隨行為改給幼魚（黃色帶黑帶的圖），位置改在頭前；宿主改成名單。原因：直接紀錄的都是幼魚，宿主有鯨鯊、海龜、鯊魚、大魚等。主工作階段已另外查過宿主名單（work/escort/escort.md），這裡不重複。[1](https://publish.csiro.au/pc/fulltext/PC23004) [2](https://reeflifesurvey.com/species/gnathanodon-speciosus/)
- **規則建議（由 Ken 決定）**：成魚的群加大到 13 隻左右。原因：樣線平均約 13 隻。[1](https://reeflifesurvey.com/species/gnathanodon-speciosus/)

## 雙帶鰺 *Elagatis bipinnulata*（runner）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（依據：同科）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Elagatis-bipinnulata.html) [2](https://en.wikipedia.org/wiki/Rainbow_runner)
- **缺口｜食物**：遊戲：不捕食；飲食只寫大型浮游動物。資料：浮游甲殼類和小魚；維基另有頭足類。[1](https://www.fishbase.se/summary/Elagatis-bipinnulata.html) [2](https://en.wikipedia.org/wiki/Rainbow_runner)
- **缺口｜體型**：遊戲：常見 90 公分。資料：最大 180、常見 90（TL）；維基說多數來源最大只到 107～120。[1](https://www.fishbase.se/summary/Elagatis-bipinnulata.html) [2](https://en.wikipedia.org/wiki/Rainbow_runner)
- **缺口｜行為：在鯊魚身上磨擦**：遊戲：沒有。資料：會成群圍在鯊魚後半身，輪流衝過去磨身體；紀錄到的鯊魚是 blue shark（Prionace glauca）。[1](https://www.doi.org/10.1371/journal.pone.0275458)
- **資料修正**：`info.json` size → 最大 180 公分（全長），常見 90 公分（全長）；`info.json` depth → 0～150 公尺；`info.json` diet → 較大的浮游甲殼類和小魚；`info.json` iucn → LC；`info.json` human → 有雪卡毒紀錄；`info.json` habitat → 外海和近岸的水面附近、礁的上方，也在漂流物旁
- **規則建議（由 Ken 決定）**：在鯊魚後半身磨擦身體。原因：有論文，但紀錄到的只有 blue shark（Prionace glauca）；套到別種鯊魚沒有依據。[1](https://www.doi.org/10.1371/journal.pone.0275458)

## 南方龍紋鱝 *Rhynchobatus australiae*（wedge）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：夜行：2024 年寧格魯的標記研究，夜裡活動較多，夏天最明顯；整天活動的時間夏天約 65%、冬天 44%。只標了成年母魚。[1](https://link.springer.com/article/10.1007/s00227-024-04500-8)
- **資料修正**：`diel.json` act → night；`diel.json` day_visible → 是；`diel.json` conf → high；`diel.json` basis → 本種標記研究（寧格魯，成年母魚）：夜行，夏天最明顯；常看到停在沙底休息；`diel.json` source → https://link.springer.com/article/10.1007/s00227-024-04500-8；`sleep.json` time → day；`sleep.json` note → 標記研究（Lear 等 2024）：夜裡較活動，活動和休息都是一段一段的短時間；Save Our Seas：常看到停在沙底休息；`info.json` size → 最大 300 公分（雌魚，全長）；雄魚 124 公分；`info.json` iucn → CR；`info.json` human → 無害
- **規則建議（由 Ken 決定）**：夜潛時貼著沙地慢慢巡游，白天才趴著。原因：本種夜裡較活動。[1](https://link.springer.com/article/10.1007/s00227-024-04500-8)

## 月斑蝴蝶魚 *Chaetodon lunula*（raccoon）
- **缺口｜行為：夜裡散開覓食**：遊戲：夜潛跟白天一樣停著。資料：夜裡在礁上散開找底棲動物。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **資料修正**：`info.json` depth → 0～170 公尺；`info.json` habitat → 潟湖和外礁的淺礁台，到 30 公尺以深；`info.json` diet → 海蛞蝓、管蟲觸手和其他底棲無脊椎動物，也吃藻和珊瑚蟲；`info.json` iucn → LC；`info.json` human → 無害；`diel.json` basis → 本種（夏威夷）：白天成群懸著不吃東西，夜裡散開覓食（Hobson 1974）；FishBase 也寫夜行；`diel.json` source → https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf
- **規則建議（由 Ken 決定）**：夜潛時離開珊瑚、單獨在礁面上移動。原因：本種夜裡散開覓食。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)

## 黃鑷口魚 *Forcipiger flavissimus*（longnose）
- **缺口｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：本種白天覓食：白天抓的 16 隻胃都是滿的，夜裡和清晨抓的 11 隻有 9 隻是空的。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **資料修正**：`diel.json` conf → high；`diel.json` basis → 本種：白天覓食、夜裡貼著遮蔽處不活動（Hobson 1974，胃內容）；`diel.json` source → https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf；`info.json` depth → 0～145 公尺；`info.json` habitat → 開放的外礁常見，潟湖礁也有；`info.json` diet → 水螅、魚卵、小型甲殼類；偏好棘皮動物的管足、海膽的叉棘、多毛類的觸手；`info.json` iucn → LC；`info.json` human → 無害

## 疊波蓋刺魚 *Pomacanthus semicirculatus*（koran）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Pomacanthus-semicirculatus.html) [2](https://fishesofaustralia.net.au/home/species/655) [3](https://en.wikipedia.org/wiki/Pomacanthus_semicirculatus)
- **缺口｜體型**：遊戲：最大 40 公分（沒寫量法）。資料：40 是標準體長（FishBase、澳洲魚類資料庫）。[1](https://www.fishbase.se/summary/Pomacanthus-semicirculatus.html) [2](https://fishesofaustralia.net.au/home/species/655)
- **資料修正**：`info.json` size → 最大 40 公分（標準體長）；`info.json` depth → 1～40 公尺；`info.json` iucn → LC；`info.json` human → 無害

## 駝背鱸 *Cromileptes altivelis*（mousegr）
- **缺口｜日夜活動**：遊戲：日夜都有（依據：同科）。資料：維基：清晨或黃昏覓食最多；其他來源沒寫。[1](https://en.wikipedia.org/wiki/Humpback_grouper)
- **資料修正**：`info.json` depth → 2～40 公尺；`info.json` iucn → DD；`info.json` human → 無害；`diel.json` conf → medium（弱）；`diel.json` basis → 本種：清晨或黃昏覓食最多（維基百科）；白天晚上都看不看得到沒寫（弱）；`diel.json` source → https://en.wikipedia.org/wiki/Humpback_grouper（弱）

## 花斑刺鰓鮨 *Plectropomus leopardus*（coraltrout）
- **缺口｜食物**：遊戲：追絲鰭擬花鮨、六線豆娘魚、絲鰭圓天竺鯛。資料（同科）：成魚 99% 吃魚，雀鯛科最多，其次隆頭魚、梅鯛、鸚哥魚；豆娘魚（雀鯛科）合。花鱸和天竺鯛在摘要裡沒列為主食，吃到 37 科。[1](https://researchonline.jcu.edu.au/24127/)
- **缺口｜行為：獵食頻率**：遊戲：每 8～14 秒吃一次。資料：平均一天約吃一隻。遊戲為了節奏訂的，不是習性。[1](https://researchonline.jcu.edu.au/24127/)
- **資料修正**：`diel.json` source → https://int-res.com/abstracts/meps/v154/p65-77；`diel.json` basis → 本種追蹤：白天活動，夜裡幾乎不移動（Zeller 1997）；FishBase：夜裡躲在岩棚下；`info.json` depth → 3～100 公尺；`info.json` habitat → 珊瑚茂盛的潟湖礁和中陸棚礁；`info.json` iucn → LC；`info.json` human → 有雪卡毒紀錄
- **規則建議（由 Ken 決定）**：獵物加梅鯛（黃尾梅鯛），或把花鱸、天竺鯛換掉。原因：胃內容的主食是雀鯛、隆頭魚、梅鯛、鸚哥魚；種層級沒查到。[1](https://researchonline.jcu.edu.au/24127/)
- **規則建議（由 Ken 決定）**：拉長兩次獵食的間隔（所有石斑一起看）。原因：本種一天約一隻；現在幾秒一次。[1](https://researchonline.jcu.edu.au/24127/)

## 青星九刺鮨 *Cephalopholis miniata*（hind）
- **矛盾｜日夜活動**：遊戲：日夜都有（依據：同科），夜潛照樣獵食。資料：FAO 石斑手冊：主要在清晨和下午中段覓食，都是白天。沒查到夜裡的觀察。[1](https://fao.org/docrep/pdf/009/t0540e/t0540e08.pdf)
- **缺口｜體型**：遊戲：最大 50 公分。資料：50（TL，FishBase）；FAO 寫約 40。[1](https://www.fishbase.se/summary/Cephalopholis-miniata.html) [2](https://fao.org/docrep/pdf/009/t0540e/t0540e08.pdf)
- **缺口｜行為：一小群守地盤**：遊戲：3～5 隻同在一塊礁石，相隔約 0.85 公尺。資料：一雄帶 2～12 雌有據；但地盤到 475 平方公尺，裡面每隻雌魚各守一塊，不會擠在一起。[1](https://cris.haifa.ac.il/en/publications/territoriality-and-associated-behaviour-in-three-species-of-the-g/) [2](https://www.fishbase.se/summary/Cephalopholis-miniata.html)
- **缺口｜行為：跟著鯙和章魚獵食**：遊戲：沒有。資料（同科）：紅海的石斑會跟著鯙或章魚，撿牠們趕出來的獵物；摘要沒點名是哪幾種。[1](https://link.springer.com/article/10.1007/BF00002584)
- **資料修正**：`diel.json` act → day（會改遊戲）；`diel.json` conf → high；`diel.json` basis → 本種：主要在清晨和下午中段覓食（FAO 石斑手冊）；`diel.json` source → https://fao.org/docrep/pdf/009/t0540e/t0540e08.pdf；`info.json` depth → 2～150 公尺；`info.json` habitat → 水清的珊瑚礁，開放處比受遮蔽處多；常在洞裡和岩棚下；`info.json` iucn → LC；`info.json` human → 無害
- **規則建議（由 Ken 決定）**：幾隻之間的距離拉大，各守一塊。原因：雌魚各有自己的地盤。[1](https://cris.haifa.ac.il/en/publications/territoriality-and-associated-behaviour-in-three-species-of-the-g/)

## 黑背羽鰓笛鯛 *Macolor niger*（macolor）
- **沒查到依據｜日夜活動**：遊戲：日夜都看得到；夜裡覓食（依據：同科）。資料：沒查到本種日夜活動的記載，也沒查到同屬的。[1](https://www.fishbase.se/summary/Macolor-niger.html) [2](https://en.wikipedia.org/wiki/Black_and_white_snapper)
- **缺口｜行為：成群**：遊戲：10～25 隻。資料：FishBase：大群；但有牠的樣線平均只有約 3 隻，常跟同屬的 Macolor macularis 混在一起。[1](https://www.fishbase.se/summary/Macolor-niger.html) [2](https://reeflifesurvey.com/species/macolor-niger/)
- **缺口｜行為：圖**：遊戲：全黑、眼睛暗黃。資料：深色有據；眼睛：Reef Life Survey 寫虹膜暗淡、不是金色，維基寫黑色。[1](https://reeflifesurvey.com/species/macolor-niger/) [2](https://en.wikipedia.org/wiki/Black_and_white_snapper)
- **資料修正**：`info.json` depth → 2～90 公尺；`info.json` iucn → LC；`info.json` human → 無害

## 藍頭綠鸚哥魚 *Chlorurus sordidus*（bullethead）
- **矛盾｜學名**：遊戲：Chlorurus sordidus。資料：WoRMS 兩個名字都有效，但現在 C. sordidus 只指紅海和印度洋的；太平洋的（加羅林群島是模式產地、日本南部到昆士蘭、夏威夷）是 C. spilurus。遊戲的海域該用 C. spilurus。台灣名錄還沒改（查 spilurus 是 0 筆）。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Chlorurus%20sordidus?like=false&marine_only=false) [2](https://www.marinespecies.org/rest/AphiaRecordsByName/Chlorurus%20spilurus?like=false&marine_only=false) [3](https://biodiversity.org.au/afd/taxa/Scarus_spilurus) [4](https://fishesofaustralia.net.au/home/species/5300) [5](https://fishbase.net.br/summary/66478) [6](https://www.fishbase.se/summary/Chlorurus-sordidus.html) [7](https://api.taicol.tw/v2/taxon?scientific_name=Chlorurus%20sordidus) [8](https://api.taicol.tw/v2/taxon?scientific_name=Chlorurus%20spilurus)
- **缺口｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：本種白天活動（Hobson 在夏威夷以 Scarus sordidus 記錄，照現在的分法是 C. spilurus）。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **缺口｜體型**：遊戲：最大 40 公分。資料：C. sordidus 40（TL）；C. spilurus 48.6（FL，FishBase）或 37（TL，澳洲魚類資料庫），兩邊不一致。[1](https://www.fishbase.se/summary/Chlorurus-sordidus.html) [2](https://fishbase.net.br/summary/66478) [3](https://fishesofaustralia.net.au/home/species/5300)
- **矛盾｜行為：成群**：遊戲：6～14 隻，全部畫成終期相雄魚。資料：成大群的是幼魚和初期相（褐色的雌魚樣子）；整群綠色雄魚沒有根據。[1](https://www.fishbase.se/summary/Chlorurus-sordidus.html) [2](https://fishesofaustralia.net.au/home/species/5300) [3](https://en.wikipedia.org/wiki/Chlorurus_sordidus)
- **資料修正**：`info.json` sci → Chlorurus spilurus；`diel.json` sci → Chlorurus spilurus；`diel.json` conf → high；`diel.json` basis → 本種（夏威夷，當時寫 Scarus sordidus）：白天活動、夜裡單獨在礁縫（Hobson 1974）；`diel.json` source → https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf；`info.json` depth → 0～50 公尺；`info.json` habitat → 淺礁台、潟湖和外礁的珊瑚與開闊底面；`info.json` iucn → LC；`info.json` human → 無害
- **規則建議（由 Ken 決定）**：群裡多數畫成初期相（紅褐色、尾柄白塊黑點），最多夾一隻綠色雄魚。原因：成大群的是幼魚和初期相；「最多一隻」是建議，沒有來源給比例。[1](https://www.fishbase.se/summary/Chlorurus-sordidus.html) [2](https://fishesofaustralia.net.au/home/species/5300)

## 斑點鯨鸚哥魚 *Cetoscarus ocellatus*（bicolor）
- **缺口｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：夜裡看到牠在礁坡上睡（潛水圖鑑），間接支持白天活動；沒有直接寫的來源。[1](https://underwaterkwaj.com/uw-misc/parrot/Cetoscarus-ocellatus.htm)
- **缺口｜體型**：遊戲：最大 80 公分（沒寫量法）。資料：80 是標準體長（FishBase）；澳洲魚類資料庫 70 多、Reef Life Survey 85。[1](https://fishbase.se/summary/66097) [2](https://fishesofaustralia.net.au/home/species/390) [3](https://reeflifesurvey.com/species/cetoscarus-ocellatus/)
- **矛盾｜行為：一雄多雌**：遊戲：3 隻一起，全部畫成綠色雄魚。資料：一隻雄魚帶幾隻雌魚，雄魚守大地盤；三隻雄魚在一起跟來源相反。雌魚紫褐色、背上淡黃。[1](https://fishbase.se/summary/66097) [2](https://fishesofaustralia.net.au/home/species/390) [3](https://underwaterkwaj.com/uw-misc/parrot/Cetoscarus-ocellatus.htm)
- **資料修正**：`info.json` size → 最大 80 公分（標準體長）；`info.json` depth → 0～30 公尺；`info.json` habitat → 外礁和清澈的潟湖；小幼魚在茂密的珊瑚和藻類間；`info.json` iucn → LC；`info.json` human → 無害
- **規則建議（由 Ken 決定）**：三隻改成一雄兩雌（雌魚另畫：紫褐色、背上一大片淡黃）。原因：來源一致寫一雄多雌。[1](https://fishbase.se/summary/66097) [2](https://fishesofaustralia.net.au/home/species/390)

## 新月錦魚 *Thalassoma lunare*（moonwrasse）
- **缺口｜體型**：遊戲：最大 45 公分。資料：FishBase 45（TL）；澳洲魚類資料庫 32、澳洲博物館約 30、Reef Life Survey 25。45 明顯比其他來源大。[1](https://www.fishbase.se/summary/Thalassoma-lunare.html) [2](https://fishesofaustralia.net.au/home/species/286) [3](https://australian.museum/learn/animals/fishes/moon-wrasse-thalassoma-lunare/) [4](https://reeflifesurvey.com/species/thalassoma-lunare/)
- **缺口｜行為：單獨或小群**：遊戲：1～3 隻。資料：單獨或成群；一隻雄魚帶約十來隻（維基）；有牠的樣線平均約 13 隻，遊戲偏少。[1](https://www.fishbase.se/summary/Thalassoma-lunare.html) [2](https://en.wikipedia.org/wiki/Moon_wrasse) [3](https://reeflifesurvey.com/species/thalassoma-lunare/)
- **資料修正**：`diel.json` conf → medium（弱）；`diel.json` basis → 本種：白天活動，夜裡在石頭下的凹處休息（維基百科）（弱）；`diel.json` source → https://en.wikipedia.org/wiki/Moon_wrasse（弱）；`info.json` iucn → LC；`info.json` human → 無害
- **規則建議（由 Ken 決定）**：數量加多（例如 3～8 隻）。原因：樣線平均約 13 隻；8 是建議的數字。[1](https://reeflifesurvey.com/species/thalassoma-lunare/)

## 蓋氏盔魚 *Coris gaimard*（coris）
- **缺口｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：本種白天活動，夜裡看不到（夏威夷）。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **缺口｜行為：翻石頭**：遊戲：沒有。資料：用吻翻開小石頭，吃露出來的動物。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **資料修正**：`diel.json` conf → high；`diel.json` basis → 本種（夏威夷）：白天覓食，夜裡看不到（Hobson 1974）；`diel.json` source → https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf；`info.json` depth → 0～50 公尺；`info.json` iucn → LC；`info.json` human → 有雪卡毒紀錄

## 總表

| 物種 | 矛盾 | 沒查到依據 | 建議考慮拿掉 | 缺口 | 資料修正 強／弱 | 規則建議 |
|---|---|---|---|---|---|---|
| 血紅六鰓海牛 | 0 | 0 | 0 | 2 | 0／1 | 1 |
| 黑星寶螺 | 2 | 0 | 0 | 0 | 0／3 | 1 |
| 紫偽翼手參 | 1 | 0 | 0 | 4 | 1／3 | 2 |
| 強壯仙人掌海鰓 | 1 | 0 | 0 | 3 | 11／1 | 2 |
| 白吻雙帶立旗鯛 | 1 | 1 | 1 | 1 | 0／0 | 1 |
| 雙棘甲尻魚 | 0 | 2 | 1 | 1 | 0／0 | 1 |
| 三斑棘蝶魚 | 0 | 0 | 0 | 1 | 0／3 | 1 |
| 巴拉金梭魚 | 2 | 0 | 1 | 2 | 12／0 | 2 |
| 斑條金梭魚 | 0 | 1 | 0 | 3 | 7／0 | 1 |
| 黃尾金梭魚 | 1 | 1 | 1 | 1 | 4／2 | 1 |
| 大眼金梭魚 | 1 | 0 | 0 | 1 | 6／0 | 1 |
| 無齒鰺 | 1 | 1 | 0 | 2 | 6／0 | 2 |
| 雙帶鰺 | 0 | 1 | 0 | 3 | 6／0 | 1 |
| 南方龍紋鱝 | 0 | 0 | 0 | 1 | 10／0 | 1 |
| 月斑蝴蝶魚 | 0 | 0 | 0 | 1 | 7／0 | 1 |
| 黃鑷口魚 | 0 | 0 | 0 | 1 | 8／0 | 0 |
| 疊波蓋刺魚 | 0 | 1 | 0 | 1 | 4／0 | 0 |
| 駝背鱸 | 0 | 0 | 0 | 1 | 3／3 | 0 |
| 花斑刺鰓鮨 | 0 | 0 | 0 | 2 | 6／0 | 2 |
| 青星九刺鮨 | 1 | 0 | 0 | 3 | 8／0 | 1 |
| 黑背羽鰓笛鯛 | 0 | 1 | 0 | 2 | 3／0 | 0 |
| 藍頭綠鸚哥魚 | 2 | 0 | 0 | 2 | 9／0 | 1 |
| 斑點鯨鸚哥魚 | 1 | 0 | 0 | 2 | 5／0 | 1 |
| 新月錦魚 | 0 | 0 | 0 | 2 | 2／3 | 1 |
| 蓋氏盔魚 | 0 | 0 | 0 | 2 | 6／0 | 0 |
| **合計** | 14 | 9 | 4 | 44 | 124／19 | 25 |

## 最重要的發現

1. **藍頭綠鸚哥魚的學名不對**：太平洋的是 *Chlorurus spilurus*；*C. sordidus* 現在只指紅海和印度洋的。台灣名錄還沒改，中文名可以先不動。
2. **白吻雙帶立旗鯛不成群**：來源寫成魚成對、幼魚單獨；成大群的是多棘立旗鯛，遊戲已經有了。8～14 隻一群是 Ken 指定的，要由他決定。
3. **強壯仙人掌海鰓白天多半埋在沙裡**：遊戲白天晚上都讓牠伸展在外面。
4. **兩種鸚哥魚的群都畫成雄魚**：斑點鯨鸚哥魚應該是一雄帶幾雌，遊戲放三隻雄魚；藍頭綠鸚哥魚成大群的是幼魚和初期相，不是綠色雄魚。
5. **巴拉金梭魚夜裡趴在海底睡沒有根據**：標記追蹤看到的活動量和深度，白天晚上沒有差別。被摸五成咬人也沒有依據，來源都寫攻擊少見。
6. **無齒鰺跟著大型生物的是幼魚**：專門的研究沒看到成魚跟著宿主，位置在嘴邊和頭前，不是下方；FishBase 則說成魚也會。
7. **黑星寶螺白天不出現沒有根據**：四個來源對日夜的說法不同，沒有一個說白天看不到。
8. **三種金梭魚的畫面大小用錯數字**：黃尾金梭魚寫「一般 35～40」，程式只認「常見」，所以用了最大的 60；大眼金梭魚常見是 50，遊戲當成 75；斑條金梭魚缺常見的 120。
9. **青星九刺鮨是白天覓食**（清晨和下午），遊戲讓牠夜潛也獵食。牠的獵物絲鰭擬花鮨則完全對上來源。
10. **南方龍紋鱝查到日夜了**：2024 年的標記研究說牠夜裡比較活動，原本寫沒有資料。

另外，月斑蝴蝶魚夜行（SPEC 寫「先照資料」的那一條）這次讀到 Hobson 原文：白天從沒看到牠吃東西，夜裡抓的胃是滿的、食物新鮮。可以確定。

## 沒辦法確認的

- 沒查到本種日夜活動：白吻雙帶立旗鯛、雙棘甲尻魚、疊波蓋刺魚、無齒鰺、雙帶鰺、黑背羽鰓笛鯛。斑點鯨鸚哥魚只有間接的。
- 搜尋強壯仙人掌海鰓日夜節律時找到京都大學典藏的幾篇論文，都打不開（只回到首頁），內容沒確認；用石川縣紅皮書和維基代替。
- 有搜尋結果的標題說黃鑷口魚會替別的魚清潔（Craig），論文打不開，沒有寫進資料。
- 馬達加斯加圖利亞拉（Tuléar）的石斑胃內容論文只讀到摘要，沒寫哪一種在什麼時候吃。
- 血紅六鰓海牛的修訂論文分兩段讀，外觀怎麼分種只讀到一部分；遊戲的圖比較像哪一種，沒有判斷。
- 花斑刺鰓鮨的食性來自博士論文的摘要，沒有種層級的獵物。Nanami 2024 這次讀到的文字沒有寫出底質名稱，睡在桌形珊瑚下沒有重新確認。
- 「最常見深度」：FishBase／SeaLifeBase 有寫「通常」的，遊戲都已經有了。新查到的只有駝背鱸另有「通常 10 公尺以淺」（維基，跟 FishBase 的 5～25 不同）。
- IUCN 狀態是從 FishBase／SeaLifeBase 頁面抄的，沒有直接開紅皮書。中文名只查了紫偽翼手參、血紅六鰓海牛、藍頭綠鸚哥魚。

## 要人工核對

- 紫偽翼手參的深度：0～13 或到 200 公尺。
- 強壯仙人掌海鰓的長度：伸展約 50 公分，照片和圖鑑只有 10 公分。
- 新月錦魚的最大體長：45（FishBase）、32、30 或 25。
- 藍頭綠鸚哥魚（*C. spilurus*）的最大體長：48.6（叉長）或 37（全長）。
- 雙棘甲尻魚的 25 公分是標準體長還是全長；雙帶鰺最大 180 或 107～120。
- 青星九刺鮨的覓食時間（FAO 手冊）和南方龍紋鱝的活動百分比。
- 月斑蝴蝶魚和黃鑷口魚的胃內容隻數（Hobson 1974）。
