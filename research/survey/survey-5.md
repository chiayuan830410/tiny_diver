# 物種查證 survey-5（25 種）

2026-12-24。只列矛盾、缺口、沒查到依據的；一致的省略（完整在 survey-5.json）。
「沒查到」是查過沒找到，不等於沒有。網頁是經過擷取工具讀的，數字請看最後的「要人工核對」。
資料修正標「弱」的是維基百科、論壇、圖鑑站；標「會改遊戲」的改了會影響畫面大小或行為。
體型的修正要重跑 `npm run sizes`；遊戲的深度讀的是 `tools/depths/`，只改 info.json 不會動到深度，要動的寫在規則建議裡。

## 黑帶橫口鳚 *Plagiotremus tapeinosoma*（n36_pianofang）
- **缺口｜食物**：遊戲：只有文字寫吃別的魚的皮膚、黏液、鱗片；遊戲裡牠從來不攻擊別的魚。資料：主要就是從背後撲向別的魚，咬走皮膚、黏液、有時是鱗片。[1](https://www.fishbase.se/summary/Plagiotremus-tapeinosoma.html) [2](https://fishesofaustralia.net.au/home/species/4758)
- **矛盾｜行為：啄潛水員**：遊戲：被摸才有三成機率啄人，還罰 0.5 萬醫藥費。資料：有據的是牠自己靠過來「攻擊」潛水員，不是被摸之後的反擊；FishBase 和澳洲魚類資料庫都寫這種攻擊無害。三成沒有來源。[1](https://www.fishbase.se/summary/Plagiotremus-tapeinosoma.html) [2](https://fishesofaustralia.net.au/home/species/4758) [3](https://repository.si.edu/server/api/core/bitstreams/efa628ee-f4b8-4e62-9605-e862ab7d9da4/content)
- **缺口｜行為：混在別種魚群裡**：遊戲：只寫在說明裡，遊戲沒做。資料：有據：混在外形相近的別種魚群裡（澳洲的例子是 eastern hulafish），推測是侵略性擬態。[1](https://fishesofaustralia.net.au/home/species/4758) [2](https://reeflifesurvey.com/species/plagiotremus-tapeinosoma/)
- **資料修正**：`info.json` iucn → LC；`info.json` depth → 0～45 公尺（FishBase）；1～30 公尺（澳洲魚類資料庫）；`diel.json` basis → 同屬 P. goslinei 白天活動，夜裡待在空的貝管或蟲管裡（Hobson 1974）；本種頁面沒寫日夜
- **規則建議（由 Ken 決定）**：改成牠自己從背後靠近潛水員啄一口，再鑽回礁石；拿掉被摸反擊和 0.5 萬醫藥費。原因：來源寫的是主動攻擊、而且無害；現在是被摸才咬、還要付醫藥費。[1](https://www.fishbase.se/summary/Plagiotremus-tapeinosoma.html) [2](https://fishesofaustralia.net.au/home/species/4758)
- **規則建議（由 Ken 決定）**：讓牠去啄附近經過的魚（被啄的魚躲開一下）。原因：這是牠主要的覓食方式，遊戲完全沒有。[1](https://www.fishbase.se/summary/Plagiotremus-tapeinosoma.html) [2](https://fishesofaustralia.net.au/home/species/4758)

## 同雙星珊瑚 *Diploastrea heliopora*（n45_diploastrea）
- **缺口｜行為：夜裡伸出觸手**：遊戲：只寫在說明裡，夜潛時看起來跟白天一樣。資料：只在夜裡伸出觸手。[1](https://en.wikipedia.org/wiki/Diploastrea_heliopora)
- **資料修正**：`info.json` iucn → LC
- **規則建議（由 Ken 決定）**：夜潛時畫成伸出觸手的樣子（表面變毛）。原因：只在夜裡伸觸手；和卷曲氣泡珊瑚可以共用一個「夜間圖」的做法。[1](https://en.wikipedia.org/wiki/Diploastrea_heliopora) [2](https://en.wikipedia.org/wiki/Plerogyra_sinuosa)

## 突丘葉海牛 *Phyllidiella pustulosa*（i3_pustulosa）
- **缺口｜學名**：遊戲：Phyllidiella pustulosa。資料：WoRMS 有效，但分子研究顯示這是一群很像的種：2020 年的研究至少分出 7 個還沒命名的分支，後來的研究把名字給了其中一支，姊妹群叫 P. cf. pustulosa。泰國的調查也只寫 cf.。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Phyllidiella%20pustulosa?like=false&marine_only=false) [2](https://link.springer.com/article/10.1007/s13127-021-00535-7) [3](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966)
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：昆士蘭博物館：白天看得到牠在爬。夜裡沒查到。[1](https://collections.qm.qld.gov.au/topics/337/pustulose-phyllidiid)
- **缺口｜食物**：遊戲：飲食空白。資料：吃海綿：印尼哈馬黑拉幾乎只吃 Axinyssa aff. variabilis，把咽球伸進海綿裡，挖的洞可達身長一半；海南的化學研究推測也吃 Acanthella cavernosa。[1](https://link.springer.com/article/10.1007/s00338-010-0698-y) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6356796/) [3](https://collections.qm.qld.gov.au/topics/337/pustulose-phyllidiid)
- **矛盾｜深度**：遊戲：6～38 公尺；程式又規定 6 公尺以淺不出現。資料：SeaLifeBase 的 6～38 太窄（同一頁又寫潮間帶也有）：昆士蘭博物館 低潮帶～30、Reef Life Survey 0～12、泰國 3～30。[1](https://www.sealifebase.se/summary/Phyllidiella-pustulosa.html) [2](https://collections.qm.qld.gov.au/topics/337/pustulose-phyllidiid) [3](https://reeflifesurvey.com/species/phyllidiella-pustulosa) [4](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966)
- **缺口｜行為：完全不動**：遊戲：整局停在同一點。資料：白天看得到在爬。[1](https://collections.qm.qld.gov.au/topics/337/pustulose-phyllidiid)
- **資料修正**：`info.json` iucn → NE；`info.json` human → 無害；`info.json` diet → 海綿（印尼的觀察幾乎只吃 Axinyssa aff. variabilis）；`info.json` depth → 低潮帶～38 公尺（SeaLifeBase 6～38；昆士蘭博物館 低潮帶～30；泰國 3～30）；`diel.json` basis → 昆士蘭博物館：本種白天看得到在爬；夜裡沒查到；`diel.json` source → https://collections.qm.qld.gov.au/topics/337/pustulose-phyllidiid；`info.json` rules → 單獨趴在礁石上不動，只出現在 6 公尺以深；黑色身體上一團團粉紅色的疣、外套膜邊緣一圈淡粉紅、黑色觸角
- **規則建議（由 Ken 決定）**：深度表改成 0～38 公尺，拿掉「6 公尺以淺不出現」（minY: 56）。原因：三個本種來源都比 6 公尺淺。[1](https://collections.qm.qld.gov.au/topics/337/pustulose-phyllidiid) [2](https://reeflifesurvey.com/species/phyllidiella-pustulosa) [3](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966)

## 鱗硨磲蛤 *Tridacna squamosa*（i2_squamosa）
- **矛盾｜深度**：遊戲：0～42 公尺，最常出現在中間（約 20 公尺）。資料：範圍對；但帛琉海倫礁寫通常在 15 公尺以淺，NOAA 的評估說 42 公尺是不尋常的紀錄。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/MFR/mfr422/mfr4222.pdf) [2](https://www.fisheries.noaa.gov/s3/2024-07/StatusReview-GiantClams-508.pdf) [3](https://www.sealifebase.se/summary/Tridacna-squamosa.html)
- **缺口｜體型**：遊戲：只寫殼長最大 45 公分。資料：最大 45、常見 30（SeaLifeBase，單位寫 SHL）；Reef Life Survey 最大 41。[1](https://www.sealifebase.se/summary/Tridacna-squamosa.html) [2](https://reeflifesurvey.com/species/tridacna-squamosa)
- **矛盾｜行為：被摸沒反應**：遊戲：完全不動。資料：有影子、東西靠近或被碰到，會很快縮起外套膜、關殼，碰觸的反應比影子快；幼體還會噴水。**建議考慮拿掉。**[1](https://link.springer.com/article/10.1007/s00227-014-2545-0)
- **資料修正**：`info.json` iucn → LC；`info.json` size → 殼長最大 45 公分，常見 30 公分（會改遊戲）；`info.json` depth_usual → 多在 15 公尺以淺（帛琉海倫礁）；`info.json` other → 成體用弱的足絲固定在珊瑚之間，不會嵌進去；影子或碰觸會讓牠很快縮起外套膜、關殼；`diel.json` conf → high（弱）；`diel.json` basis → 固著不動；本種白天攤開外套膜曬光（維基百科）（弱）；`diel.json` source → https://en.wikipedia.org/wiki/Tridacna_squamosa（弱）
- **規則建議（由 Ken 決定）**：人靠近或被摸就縮起外套膜、殼合起來，過幾秒再打開。原因：本種有論文；可以沿用現有的 shy 機制，但要多一張「合起來」的圖（牠不會消失）。[1](https://link.springer.com/article/10.1007/s00227-014-2545-0)
- **規則建議（由 Ken 決定）**：最常出現的深度改淺（例如 10 公尺）。原因：帛琉的調查寫通常在 15 公尺以淺；10 這個數字是建議。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/MFR/mfr422/mfr4222.pdf) [2](https://www.fisheries.noaa.gov/s3/2024-07/StatusReview-GiantClams-508.pdf)

## 高鰭白眼鮫 *Carcharhinus plumbeus*（f4_sandbar）
- **缺口｜學名**：遊戲：Carcharhinus plumbeus。資料：WoRMS 有效；台灣名錄有收（中文名現在用「鉛灰真鯊」，「高鰭白眼鮫」是別名）。GBIF 帛琉只有 1 筆、台灣 0 筆。[1](https://www.marinespecies.org/rest/AphiaRecordsByNames?scientificnames[]=Carcharhinus%20plumbeus&scientificnames[]=Thalassoma%20lutescens&scientificnames[]=Tripneustes%20gratilla&scientificnames[]=Echinaster%20luzonicus) [2](https://api.taicol.tw/v2/taxon?scientific_name=Carcharhinus%20plumbeus) [3](https://api.gbif.org/v1/occurrence/search?country=PW&limit=3&scientificName=Carcharhinus%20plumbeus) [4](https://api.gbif.org/v1/occurrence/search?country=TW&limit=3&scientificName=Carcharhinus%20plumbeus)
- **矛盾｜棲所／位置**：遊戲：在礁區的中層水巡游。資料：避開珊瑚礁和粗糙的海底，也避開水面和碎浪區；待在大陸棚的泥沙平底、海灣、河口。但西澳寧格魯有在礁湖裡抓到、游出礁外的個體，夏威夷也有外海的。[1](https://www.fishbase.se/summary/Carcharhinus-plumbeus.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/sandbar-shark/) [3](https://www.frontiersin.org/articles/10.3389/fmars.2018.00483/full)
- **缺口｜食物**：遊戲：獵食小魚（鏽眼銀帶鯡）、藍斑條尾魟、萊氏擬烏賊。資料：硬骨魚為主，也吃魟、頭足類、小鯊、蝦、螺，類別都對；沒查到點名這三種。牠是在底層找食。[1](https://www.fishbase.se/summary/Carcharhinus-plumbeus.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/sandbar-shark/)
- **缺口｜體型**：遊戲：只寫最大 300 公分。資料：最大 300、常見 200（都是全長）；佛羅里達博物館平均約 1.8 公尺。[1](https://www.fishbase.se/summary/Carcharhinus-plumbeus.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/sandbar-shark/)
- **資料修正**：`info.json` iucn → EN；`info.json` human → 無害（FishBase）；很少攻擊人，體型大所以有潛在危險（佛羅里達博物館）；`info.json` size → 最大 300 公分（全長），常見 200 公分（全長）（會改遊戲）；`info.json` habitat → 大陸棚近岸和外海的泥沙平底、海灣、河口；避開珊瑚礁、粗糙海底、碎浪區和水面；`diel.json` conf → high；`diel.json` basis → 本種整天都會覓食，夜裡更活躍（佛羅里達博物館）；`diel.json` source → https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/sandbar-shark/
- **規則建議（由 Ken 決定）**：要不要留在礁區由 Ken 決定：可以改成只在 20 公尺以深、沒有礁石的沙地上方出現，或等以後有不同海域時放到外海沙地。原因：兩個本種來源都寫牠避開珊瑚礁；遊戲的樣本是帛琉的礁。[1](https://www.fishbase.se/summary/Carcharhinus-plumbeus.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/sandbar-shark/)
- **規則建議（由 Ken 決定）**：如果留著，改成貼近海底巡游。原因：牠是底層覓食，避開水面。[1](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/sandbar-shark/) [2](https://www.frontiersin.org/articles/10.3389/fmars.2018.00483/full)

## 胸斑錦魚 *Thalassoma lutescens*（n32_sunsetwrasse）
- **資料修正**：`info.json` iucn → LC；`diel.json` basis → 同屬 T. duperrey、T. fuscus 白天活動、夜裡躲礁縫（Hobson 1974）；本種頁面沒寫日夜

## 白棘三列海膽 *Tripneustes gratilla*（n33_tripneustes）
- **缺口｜棲所／位置**：遊戲：只在礁石上。資料：海草床、碎石、珊瑚礁都有，海草床是主要棲地之一。[1](https://www.sealifebase.se/summary/Tripneustes-gratilla.html) [2](https://www.vliz.be/imisdocs/publications/ocrd/280041.pdf)
- **缺口｜深度**：遊戲：0～75 公尺，最常出現在中間（約 20 公尺）。資料：範圍對；但 SeaLifeBase 寫通常在 1～30 公尺的淺海草床，維基百科 2～30。[1](https://www.sealifebase.se/summary/Tripneustes-gratilla.html) [2](https://en.wikipedia.org/wiki/Collector_urchin)
- **缺口｜體型**：遊戲：最大殼徑 10 公分。資料：SeaLifeBase 10、Reef Life Survey 15、維基百科 10～15；野外量到的多是 6.5～8.5 公分（殼徑）。[1](https://www.sealifebase.se/summary/Tripneustes-gratilla.html) [2](https://reeflifesurvey.com/species/tripneustes-gratilla/) [3](https://pmc.ncbi.nlm.nih.gov/articles/PMC4830529/) [4](https://www.vliz.be/imisdocs/publications/ocrd/280041.pdf)
- **矛盾｜行為：單獨**：遊戲：1 隻（標 ※）。資料：常常很多隻：馬達加斯加的海草床每平方公尺 2～3 隻；Reef Life Survey 有牠的樣線平均 14 隻。**建議考慮拿掉。**[1](https://www.vliz.be/imisdocs/publications/ocrd/280041.pdf) [2](https://reeflifesurvey.com/species/tripneustes-gratilla/)
- **缺口｜行為：頂著碎片**：遊戲：只寫在睡眠說明裡，圖沒畫。資料：會用管足把藻、碎珊瑚、貝殼蓋在身上：野外平均蓋住約兩成，亮的地方蓋得比較多。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC4830529/) [2](https://reeflifesurvey.com/species/tripneustes-gratilla/)
- **資料修正**：`info.json` iucn → NE；`info.json` depth_usual → 1～30 公尺（淺海草床）；`info.json` social → 常常很多隻在一起；馬達加斯加的海草床每平方公尺 2～3 隻；`info.json` other → 底棲；用管足把海藻、碎珊瑚、貝殼蓋在身上，亮的地方蓋得比較多；`diel.json` conf → high；`diel.json` basis → 本種日夜都會進食；馬達加斯加測到高峰在清晨和黃昏（冬）、剛天黑後（夏）；`diel.json` source → https://www.vliz.be/imisdocs/publications/ocrd/280041.pdf
- **規則建議（由 Ken 決定）**：一次放 2～4 隻；以後有海草床就放那裡。原因：野外密度高；2～4 這個數字是建議。[1](https://www.vliz.be/imisdocs/publications/ocrd/280041.pdf) [2](https://reeflifesurvey.com/species/tripneustes-gratilla/)
- **規則建議（由 Ken 決定）**：圖上加幾片碎珊瑚或海藻頂在身上。原因：這是牠最有名的行為，名字「收集者海膽」就是這樣來的。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC4830529/) [2](https://en.wikipedia.org/wiki/Collector_urchin)

## 呂宋棘海星 *Echinaster luzonicus*（n33_echinaster）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到本種日夜活動的記載。[1](https://www.sealifebase.se/summary/Echinaster-luzonicus.html) [2](https://en.wikipedia.org/wiki/Echinaster_luzonicus)
- **矛盾｜深度**：遊戲：深度表用 0～73，最常出現在約 20 公尺。資料：礁區在 2～15 公尺；龜山島常見在 5～8 公尺。遊戲放得太深。[1](https://www.sealifebase.se/summary/Echinaster-luzonicus.html) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC9710757/)
- **缺口｜體型**：遊戲：沒有資料。資料：龜山島腕長 5～8 公分；帛琉標本腕半徑 1.4～10.7 公分、印度 3.2～12 公分；澳洲索利特里群島水下研究社的圖鑑寫可到 25 公分。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC9710757/) [2](https://micronesica.org/sites/default/files/coral_reef_asteroids_of_palau_caroline_islands.-micronesica_vol._13_no._2_dec._1977o.pdf) [3](https://zsi.gov.in/public/PDFVolumes/records/075/01-04/0343-0352.pdf) [4](https://www.surg.org.au/species/echinaster-luzonicus-gray-1840/)
- **缺口｜行為：單獨**：遊戲：1 隻（標 ※）。資料：龜山島一段 150 公尺的礁一次數到 116 和 138 隻，密集時很多；沒寫聚成一團。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC9710757/)
- **缺口｜行為：斷腕**：遊戲：圖上腕長短不一，沒有別的表現。資料：會自己斷腕，斷掉的一隻腕能長成新的一隻（彗星形）。[1](https://en.wikipedia.org/wiki/Echinaster_luzonicus) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC9710757/)
- **資料修正**：`info.json` iucn → NE；`info.json` depth_usual → 2～15 公尺；`info.json` size → 最大約 25 公分（直徑）；台灣龜山島的腕長多為 5～8 公分（弱）（會改遊戲）；`info.json` other → 露在開闊底質上；會斷腕，斷掉的腕能長成新的一隻，有的是一長腕帶幾隻小腕的彗星形
- **規則建議（由 Ken 決定）**：深度表改成 0～73、最常出現在 8 公尺左右。原因：SeaLifeBase 礁區 2～15、台灣 5～8 公尺。[1](https://www.sealifebase.se/summary/Echinaster-luzonicus.html) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC9710757/)
- **規則建議（由 Ken 決定）**：偶爾畫一隻「彗星形」（一隻長腕、幾隻小腕）。原因：台灣就有紀錄，一眼看得懂。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC9710757/)

## 雙吻前口蝠鱝 *Mobula birostris*（n42_oceanicmanta）
- **缺口｜深度**：遊戲：0～1000 公尺。資料：FishBase 0～1000；2025 年的論文最深 1246 公尺（紐西蘭）。印尼一隻約一半時間在 50 公尺以淺，各隻平均約 6～74 公尺。[1](https://www.fishbase.se/summary/Mobula-birostris.html) [2](https://www.frontiersin.org/articles/10.3389/fmars.2025.1630451/full)
- **矛盾｜體型**：遊戲：只寫最大寬 910 公分。資料：最大 910、常見 450（都是盤寬）；拉賈安帕量到平均 400、範圍 320～550。遊戲用 910 公分折算，比野外常見的大。[1](https://www.fishbase.se/summary/Mobula-birostris.html) [2](https://frontiersin.org/articles/10.3389/frish.2024.1432244/full) [3](https://www.frontiersin.org/articles/10.3389/fmars.2025.1630451/full)
- **缺口｜行為：跳出水面**：遊戲：每 30～60 秒跳一次。資料：會跳，主要在春天和秋天，可能和求偶有關；巴西的河口在夏天到初秋。沒查到多久跳一次的來源，30～60 秒太頻繁。[1](https://www.fishbase.se/summary/Mobula-birostris.html) [2](https://int-res.com/abstracts/meps/v674/p203-219)
- **沒查到依據｜行為：被摸游開**：遊戲：游開。資料：只查到 FishBase 寫很容易接近；沒查到被碰之後的反應。[1](https://www.fishbase.se/summary/Mobula-birostris.html)
- **缺口｜行為：清潔站**：遊戲：沒有（遊戲的客人只有阿氏前口蝠鱝）。資料：會到淺礁的清潔站，平均停約 48 分鐘；點名的清潔魚有裂唇魚、雙色裂唇魚、新月錦魚、克氏蝴蝶魚。[1](https://frontiersin.org/articles/10.3389/frish.2024.1432244/full)
- **資料修正**：`info.json` iucn → EN；`info.json` size → 盤寬最大 910 公分，常見 450 公分（會改遊戲）；`info.json` depth → 0～1000 公尺（FishBase）；最深紀錄 1246 公尺（紐西蘭）；`diel.json` conf → high；`diel.json` basis → 本種在拉賈安帕清潔站約 94% 的偵測在白天、正午最多；推測夜裡到較深處覓食；`diel.json` source → https://frontiersin.org/articles/10.3389/frish.2024.1432244/full
- **規則建議（由 Ken 決定）**：加進清潔站的客人（client: 'fish'）。原因：本種有論文點名遊戲已有的裂唇魚。[1](https://frontiersin.org/articles/10.3389/frish.2024.1432244/full)
- **規則建議（由 Ken 決定）**：跳出水面的間隔拉長很多。原因：來源只說有季節性，沒有任何來源支持每分鐘跳一次；要多長由 Ken 決定。[1](https://www.fishbase.se/summary/Mobula-birostris.html)

## 腎形盤珊瑚 *Turbinaria reniformis*（n45_turbinaria）
- **缺口｜食物**：遊戲：飲食空白。資料：靠共生藻的光合作用（維基百科）。[1](https://en.wikipedia.org/wiki/Turbinaria_reniformis)
- **缺口｜深度**：遊戲：0～40 公尺，最常出現在約 20 公尺。資料：SeaLifeBase 0～40；EDGE 和 EOL 都寫 2～15 公尺。[1](https://www.sealifebase.se/summary/Turbinaria-reniformis.html) [2](https://www.edgeofexistence.org/species/turbinaria-reniformis/) [3](https://media.eol.org/pages/45275716/articles)
- **缺口｜體型**：遊戲：沒有資料。資料：板狀群體直徑可超過 1 公尺（整叢，不是單一個體）。[1](https://www.edgeofexistence.org/species/turbinaria-reniformis/) [2](https://media.eol.org/pages/45275716/articles)
- **資料修正**：`info.json` iucn → LC；`info.json` size → 群體直徑可超過 1 公尺（弱）；`info.json` depth_usual → 2～15 公尺（弱）；`info.json` diet → 靠共生藻的光合作用（弱）；`info.json` habitat → 近岸裙礁；淺而亮的地方，混濁的水裡會長成一大片（弱）
- **規則建議（由 Ken 決定）**：最常出現的深度改淺（例如 8 公尺）。原因：兩個來源都寫 2～15 公尺，現在的中間值約 20 公尺。[1](https://www.edgeofexistence.org/species/turbinaria-reniformis/) [2](https://media.eol.org/pages/45275716/articles)

## 桌形軸孔珊瑚 *Acropora hyacinthus*（n45_acropora）
- **矛盾｜學名**：遊戲：Acropora hyacinthus。資料：WoRMS 和台灣名錄都有效。但 2025 年的分類修訂把牠限定在西南太平洋（斐濟、東加、庫克群島、新喀里多尼亞、大堡礁）；帛琉的標本改名 A. tersa（桌形）和 A. uogi（不是桌形），沖繩是 A. nyinggulu、A. bifurcata，台灣的 A. sinensis 還沒釐清。遊戲以帛琉為樣本，學名對不上。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Acropora%20hyacinthus?like=false&marine_only=false) [2](https://www.publish.csiro.au/IS/fulltext/IS24049) [3](https://api.taicol.tw/v2/taxon?scientific_name=Acropora%20hyacinthus) [4](https://www.marinespecies.org/rest/AphiaRecordsByName/Acropora%20tersa?like=false&marine_only=false)
- **沒查到依據｜食物**：遊戲：飲食空白。資料：沒查到本種食性。[1](https://www.sealifebase.se/summary/Acropora-hyacinthus.html) [2](https://en.wikipedia.org/wiki/Acropora_hyacinthus)
- **缺口｜深度**：遊戲：0～52 公尺，最常出現在約 20 公尺。資料：SeaLifeBase 0～52、淺到中等深度常見；維基百科 1～25、淺礁的上坡。遊戲偏深；這些深度是修訂之前的舊概念。[1](https://www.sealifebase.se/summary/Acropora-hyacinthus.html) [2](https://en.wikipedia.org/wiki/Acropora_hyacinthus)
- **資料修正**：`info.json` iucn → EN
- **規則建議（由 Ken 決定）**：換成 Acropora tersa（帛琉的桌形種），中文名要另外訂。原因：2025 年修訂後帛琉的桌形標本是這一種，WoRMS 已收錄；換種要連圖鑑、深度、資料一起重查。[1](https://www.publish.csiro.au/IS/fulltext/IS24049) [2](https://www.marinespecies.org/rest/AphiaRecordsByName/Acropora%20tersa?like=false&marine_only=false)
- **規則建議（由 Ken 決定）**：最常出現的深度改淺。原因：上礁坡、外礁台的種。[1](https://www.sealifebase.se/summary/Acropora-hyacinthus.html) [2](https://en.wikipedia.org/wiki/Acropora_hyacinthus)

## 天空葉海牛 *Phyllidia coelestis*（n38_coelestis）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：維基百科寫白天活動、白天爬著覓食；沒查到論文層級的來源。[1](https://en.wikipedia.org/wiki/Phyllidia_coelestis)
- **缺口｜食物**：遊戲：飲食空白。資料：吃海綿；海南的化學研究推測其中有 Acanthella cavernosa（不是看到牠在吃）。[1](https://en.wikipedia.org/wiki/Phyllidia_coelestis) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6356796/)
- **缺口｜深度**：遊戲：沒有資料，遊戲沒有深度限制。資料：泰國調查 3～30 公尺；維基百科到約 30；海南採集 15～20。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966) [2](https://en.wikipedia.org/wiki/Phyllidia_coelestis) [3](https://pmc.ncbi.nlm.nih.gov/articles/PMC6356796/)
- **缺口｜行為：完全不動**：遊戲：整局停在同一點。資料：白天會爬著覓食。[1](https://en.wikipedia.org/wiki/Phyllidia_coelestis)
- **資料修正**：`info.json` iucn → NE；`info.json` depth → 3～30 公尺（泰國調查）；`info.json` diet → 海綿（弱）；`diel.json` basis → 維基百科：本種白天活動、爬著覓食；沒有論文層級的來源（弱）；`diel.json` source → https://en.wikipedia.org/wiki/Phyllidia_coelestis（弱）；`info.json` rules → 單獨趴在礁石上不動；被摸不會躲；藍灰色身體、背上黑色縱線、中央一排黃頂的疣、黃色觸角
- **規則建議（由 Ken 決定）**：深度表加上 3～30 公尺。原因：現在任何深度都會出現；有調查數字。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966)

## 卷曲氣泡珊瑚 *Plerogyra sinuosa*（n45_plerogyra）
- **缺口｜行為：夜裡的樣子**：遊戲：夜潛時看起來跟白天一樣，還是滿滿的氣泡。資料：夜裡氣泡縮小、觸手伸出來。[1](https://en.wikipedia.org/wiki/Plerogyra_sinuosa)
- **資料修正**：`info.json` iucn → LC
- **規則建議（由 Ken 決定）**：夜潛時換一張圖：氣泡縮小、露出觸手。原因：日夜外觀差很多，info.json 已經寫了、畫面沒做。[1](https://en.wikipedia.org/wiki/Plerogyra_sinuosa)

## 綠蛛蛇尾 *Ophiarachnella gorgonia*（n45_ophiarachnella）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到本種日夜活動的記載。[1](https://www.sealifebase.se/summary/Ophiarachnella-gorgonia.html) [2](https://www.reeflex.net/tiere/15579_Ophiarachnella_gorgonia.htm)
- **矛盾｜棲所／位置**：遊戲：畫在礁石頂上，整隻看得見。資料：躲在縫隙裡；沖繩的標本在洞口或洞坡的石頭、碎珊瑚底下；馬紹爾群島的（近似種）也在石頭底下。[1](https://www.sealifebase.se/summary/Ophiarachnella-gorgonia.html) [2](https://zenodo.org/records/5924585) [3](https://2fwww.underwaterkwaj.com/uw-misc/brittle/Ophiarachnella-cf-gorgonia.htm)
- **沒查到依據｜食物**：遊戲：飲食空白。資料：沒查到。[1](https://www.sealifebase.se/summary/Ophiarachnella-gorgonia.html) [2](https://www.reeflex.net/tiere/15579_Ophiarachnella_gorgonia.htm)
- **矛盾｜體型**：遊戲：盤徑最大 1.5 公分，畫面大小用這個數字算。資料：1.5 公分只是中間圓盤；腕長可到 7.5 公分，整隻大得多。[1](https://www.sealifebase.se/summary/Ophiarachnella-gorgonia.html) [2](https://www.reeflex.net/tiere/15579_Ophiarachnella_gorgonia.htm)
- **沒查到依據｜行為：單獨**：遊戲：1 隻（標 ※）。資料：沒查到。[1](https://www.sealifebase.se/summary/Ophiarachnella-gorgonia.html) [2](https://zenodo.org/records/5924585)
- **沒查到依據｜行為：圖（綠色）**：遊戲：綠色，照中文名訂的（標 ※）。資料：查了 5 個有這一種的頁面，沒有一個用文字寫牠的顏色；有照片的頁面這次讀不到圖。中文名不能當依據。**建議考慮拿掉。**[1](https://www.sealifebase.se/summary/Ophiarachnella-gorgonia.html) [2](https://zenodo.org/records/5924585) [3](https://www.reeflex.net/tiere/15579_Ophiarachnella_gorgonia.htm) [4](https://2fwww.underwaterkwaj.com/uw-misc/brittle/Ophiarachnella-cf-gorgonia.htm)
- **資料修正**：`info.json` iucn → NE；`info.json` size → 腕長最大 7.5 公分；盤徑最大 1.5 公分（弱）（會改遊戲）；`info.json` habitat → 岩石、珊瑚的縫隙，石頭和碎珊瑚底下，也在海底洞穴；養殖區附著生物群
- **規則建議（由 Ken 決定）**：只露出幾隻腕在石縫外，不要整隻攤在礁石頂上。原因：每個寫到位置的來源都說在縫裡或石頭底下。[1](https://www.sealifebase.se/summary/Ophiarachnella-gorgonia.html) [2](https://zenodo.org/records/5924585)
- **規則建議（由 Ken 決定）**：顏色等人看過照片再定。原因：照中文名的「綠」畫的，沒有觀察依據。[1](https://singapore.biodiversity.online/species/A-Echi-Ophiuroidea-000114) [2](https://2fwww.underwaterkwaj.com/uw-misc/brittle/Ophiarachnella-cf-gorgonia.htm)

## 華麗多彩海牛 *Chromodoris magnifica*（n33_magnifica）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到。[1](https://www.seaslugforum.net/showall/chrmag) [2](https://www.sealifebase.se/summary/Chromodoris-magnifica.html)
- **缺口｜食物**：遊戲：飲食空白。資料：吃海綿；Rudman 認為可靠的紀錄都是紅色或橘色的 Negombata。[1](https://www.seaslugforum.net/showall/chrmag) [2](https://en.wikipedia.org/wiki/Chromodoris_magnifica)
- **缺口｜深度**：遊戲：沒有資料，遊戲沒有深度限制。資料：論壇紀錄約 5～25 公尺，多數 8～25。[1](https://www.seaslugforum.net/showall/chrmag)
- **缺口｜體型**：遊戲：沒有資料。資料：多數紀錄 3～4 公分；最大的說法不一：論壇 5、維基百科 6、Reef Life Survey 和世界海蛞蝓圖鑑 9。[1](https://www.seaslugforum.net/showall/chrmag) [2](https://en.wikipedia.org/wiki/Chromodoris_magnifica) [3](https://reeflifesurvey.com/species/chromodoris-magnifica/) [4](https://en.seaslug.world/species/chromodoris_magnifica)
- **資料修正**：`info.json` iucn → NE；`info.json` size → 最大 9 公分（Reef Life Survey），多數紀錄 3～4 公分（弱）（會改遊戲）；`info.json` diet → 海綿（可靠的紀錄都是紅色或橘色的 Negombata）（弱）；`info.json` depth → 紀錄 5～25 公尺（弱）；`info.json` habitat → 礁壁、珊瑚頭、礁和沙交界、碎石底（弱）；`info.json` rules → 單獨趴在礁石上不動；被摸不動；背中央藍白色、有黑色縱線，外圍一圈橘色帶、最外緣白色，橘色的觸角和鰓
- **規則建議（由 Ken 決定）**：深度表加上約 5～25 公尺。原因：現在任何深度都會出現；依據是論壇紀錄，偏弱。[1](https://www.seaslugforum.net/showall/chrmag)

## 昆氏多彩海牛 *Goniobranchus kuniei*（n38_kuniei）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：只有一筆夜裡在珊瑚頭底下產卵的紀錄，不足以判斷。[1](https://www.seaslugforum.net/showall/chrokuni)
- **缺口｜食物**：遊戲：飲食空白。資料：吃海綿；論壇有人推測是 Chelonaplysilla violacea。[1](https://www.seaslugforum.net/showall/chrokuni)
- **缺口｜深度**：遊戲：沒有資料，遊戲沒有深度限制。資料：論壇紀錄 10～45 公尺，多數 10～25；維基百科 5～40。[1](https://www.seaslugforum.net/showall/chrokuni) [2](https://en.wikipedia.org/wiki/Goniobranchus_kuniei)
- **缺口｜體型**：遊戲：最大 5 公分。資料：SeaLifeBase 5、維基百科 4、論壇有 6、世界海蛞蝓圖鑑（引原始描述）7.5。[1](https://www.sealifebase.se/summary/Goniobranchus-kuniei.html) [2](https://en.wikipedia.org/wiki/Goniobranchus_kuniei) [3](https://www.seaslugforum.net/showall/chrokuni) [4](https://en.seaslug.world/species/goniobranchus_kuniei)
- **缺口｜行為：掀動裙邊**：遊戲：沒有。資料：爬行時整圈外套膜邊緣會有節奏地一起掀起、放下。[1](https://www.seaslugforum.net/showall/chrokuni)
- **資料修正**：`info.json` iucn → NE；`info.json` depth → 紀錄 5～45 公尺，多數 10～25 公尺（弱）；`info.json` diet → 海綿（弱）；`info.json` rules → 單獨趴在礁石上不動；被摸不會躲；奶油黃褐色身體上散布深藍紫色圓斑、一圈紫色寬邊
- **規則建議（由 Ken 決定）**：做兩格動畫：外套膜邊緣一起掀起、放下。原因：這是牠最好認的動作。[1](https://www.seaslugforum.net/showall/chrokuni)
- **規則建議（由 Ken 決定）**：深度表加上約 5～45、最常 18 公尺左右。原因：現在任何深度都會出現；18 是照多數紀錄 10～25 的建議。[1](https://www.seaslugforum.net/showall/chrokuni) [2](https://en.wikipedia.org/wiki/Goniobranchus_kuniei)

## 碎毛盤海牛 *Jorunna parva*（n38_parva）
- **缺口｜學名**：遊戲：Jorunna parva。資料：WoRMS 有效；但海蛞蝓論壇和維基百科都懷疑不同顏色的可能不是同一種。原始描述產地在日本紀伊，灰黃色帶黑斑。[1](https://www.marinespecies.org/rest/AphiaRecordsByNames?scientificnames[]=Jorunna%20parva&scientificnames[]=Hypselodoris%20maculosa&scientificnames[]=Gymnodoris%20ceylonica&scientificnames[]=Phyllidiopsis%20krempfi) [2](https://www.seaslugforum.net/showall/joruparv) [3](https://en.wikipedia.org/wiki/Jorunna_parva)
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到。[1](https://www.sealifebase.se/summary/Jorunna-parva.html) [2](https://www.seaslugforum.net/showall/joruparv)
- **缺口｜棲所／位置**：遊戲：礁石上。資料：紀錄有粗沙地（科莫多）、死珊瑚底下（塞班）、日本的岩礁和沙地；都是零星紀錄。[1](https://www.seaslugforum.net/showall/joruparv)
- **缺口｜食物**：遊戲：飲食空白。資料：吃指海綿科（Chalinidae）的海綿，並留下海綿的毒素自衛。[1](https://en.wikipedia.org/wiki/Jorunna_parva) [2](https://en.seaslug.world/species/jorunna_parva)
- **矛盾｜深度**：遊戲：規則寫「淺處」，但程式沒有深度限制。資料：論壇紀錄 1～20 公尺；分類論文有一隻沖繩標本採自 61 公尺。[1](https://www.seaslugforum.net/showall/joruparv) [2](https://archimer.ifremer.fr/doc/00466/57807/60085.pdf)
- **沒查到依據｜行為：單獨**：遊戲：1 隻（標 ※）。資料：沒查到。[1](https://www.sealifebase.se/summary/Jorunna-parva.html) [2](https://www.seaslugforum.net/showall/joruparv)
- **資料修正**：`info.json` iucn → NE；`info.json` depth → 紀錄 1～20 公尺，最深一筆 61 公尺（沖繩）（弱）；`info.json` diet → 海綿（指海綿科 Chalinidae）（弱）
- **規則建議（由 Ken 決定）**：深度表加上約 1～20 公尺。原因：規則文字說淺處，程式卻沒有限制；依據是零星紀錄。[1](https://www.seaslugforum.net/showall/joruparv)

## 斑紋多彩海牛 *Hypselodoris maculosa*（n38_maculosa）
- **缺口｜學名**：遊戲：Hypselodoris maculosa。資料：WoRMS 有效；但 2018 年的分子研究把原本歸在這個名字下的許多花色拆成別的種（H. yarae、H. paradisa、H. juniperae、H. decorata）。模式產地是大溪地；2017 年的論文把帛琉、關島、日本列進分布，是拆分之前的舊概念。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Hypselodoris%20maculosa?like=false&marine_only=false) [2](https://en.wikipedia.org/wiki/Hypselodoris_maculosa) [3](https://en.wikipedia.org/wiki/Hypselodoris_decorata) [4](https://zenodo.org/records/6025871)
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到。[1](https://www.sealifebase.se/summary/Hypselodoris-maculosa.html) [2](https://en.wikipedia.org/wiki/Hypselodoris_maculosa)
- **缺口｜食物**：遊戲：飲食空白。資料：看過牠吃灰色的 Euryspongia 屬海綿。[1](https://en.wikipedia.org/wiki/Hypselodoris_maculosa)
- **沒查到依據｜深度**：遊戲：沒有資料，遊戲沒有深度限制。資料：莫三比克的標本清單有約 0.3～43 公尺的數字，但原文沒標明那是深度；沖繩一筆 5 公尺。沒有可用的範圍。[1](https://zenodo.org/records/6025871) [2](https://en.seaslug.world/species/hypselodoris_maculosa)
- **缺口｜行為：圖**：遊戲：奶油色底、白縱線、紫斑、淡紫色邊、觸角有橘環。資料：底色、白線、紫斑、橘色鰓尖一致。邊緣各來源不同：維基百科寫褐色邊，莫三比克有紫藍邊、橘邊等三型，正好是可能不同種的特徵。[1](https://en.wikipedia.org/wiki/Hypselodoris_maculosa) [2](https://zenodo.org/records/6025871)
- **資料修正**：`info.json` iucn → NE；`info.json` diet → 海綿（看過吃灰色的 Euryspongia 屬）（弱）；`info.json` rules → 單獨躲在礁石上的海綿和藻叢間不動；被摸不會躲；奶油色身體、白色縱線、深紫色斑點、淡紫色邊緣、帶橘色環的觸角和橘色尖端的鰓
- **規則建議（由 Ken 決定）**：請人對著照片確認遊戲畫的花色是不是 2018 年拆分後的 H. maculosa。原因：拆出來的近似種靠邊緣顏色和觸角的環數分，觸角兩環的是 maculosa、三環的是 decorata。[1](https://en.wikipedia.org/wiki/Hypselodoris_maculosa)

## 錫蘭多角海牛 *Gymnodoris ceylonica*（n38_ceylonica）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到。[1](https://www.sealifebase.se/summary/Gymnodoris-ceylonica.html) [2](https://www.seaslugforum.net/find/1289)
- **矛盾｜棲所／位置**：遊戲：放在礁石上。資料：在沙地和海草床：泰國的調查只在礁外的軟底找到；莫三比克寫海草床；埃內韋塔克在潟湖的沙坡。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966) [2](https://zenodo.org/records/6026143) [3](https://www.seaslugforum.net/find/1289)
- **缺口｜食物**：遊戲：只有文字寫吃後鰓類，遊戲不獵食。資料：吃別的海蛞蝓；埃內韋塔克看到一群在吃柱唇海兔屬（Stylocheilus）。[1](https://www.sealifebase.se/summary/Gymnodoris-ceylonica.html) [2](https://www.seaslugforum.net/find/1289)
- **缺口｜深度**：遊戲：沒有資料，遊戲沒有深度限制。資料：埃內韋塔克 6～25 公尺、到 2～4 公尺產卵；泰國 14 公尺。[1](https://www.seaslugforum.net/find/1289) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966)
- **矛盾｜行為：單獨**：遊戲：1 隻（標 ※）。資料：埃內韋塔克第一次看到 6 隻，三天後游 10 分鐘數到 80 隻，正在產卵。**建議考慮拿掉。**[1](https://www.seaslugforum.net/find/1289)
- **缺口｜行為：慢慢爬**：遊戲：規則寫「慢慢爬」，程式是整局停在同一點（move: still）。資料：文字和程式不一致；來源只寫到覓食和產卵的移動。[1](https://www.seaslugforum.net/find/1289)
- **資料修正**：`info.json` iucn → NE；`info.json` habitat → 海草床、潟湖沙坡、礁外的軟底；`info.json` depth → 紀錄 2～25 公尺（弱）；`info.json` diet → 後鰓類（含其他裸海牛）；看過一群在吃柱唇海兔屬 Stylocheilus（弱）；`info.json` social → 產卵時可聚集很多隻（埃內韋塔克 10 分鐘數到 80 隻）（弱）
- **規則建議（由 Ken 決定）**：出現位置從礁石改到沙地。原因：三個來源都在沙地、海草床或軟底。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966) [2](https://zenodo.org/records/6026143) [3](https://www.seaslugforum.net/find/1289)
- **規則建議（由 Ken 決定）**：和柱唇海兔放在一起、會去吃牠（遊戲已有 n38_stylocheilus）。原因：有野外看到牠在吃 Stylocheilus；紀錄只到屬，遊戲的是 S. striatus。[1](https://www.seaslugforum.net/find/1289)
- **規則建議（由 Ken 決定）**：偶爾一小群。原因：有聚集產卵的紀錄；幾隻由 Ken 決定。[1](https://www.seaslugforum.net/find/1289)

## 克蘭夫葉海蛞蝓 *Phyllidiopsis krempfi*（n38_krempfi）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到。[1](https://www.sealifebase.se/summary/Phyllidiopsis-krempfi.html) [2](https://www.seaslugforum.net/showall/phylkrem)
- **缺口｜食物**：遊戲：飲食空白。資料：吃海綿（維基百科，沒寫哪種）；論壇的觀察沒有確認在吃。[1](https://en.wikipedia.org/wiki/Phyllidiopsis_krempfi) [2](https://www.seaslugforum.net/showall/phylkrem)
- **缺口｜深度**：遊戲：沒有資料，遊戲沒有深度限制。資料：論壇紀錄約 3～26 公尺，多數 10～21。[1](https://www.seaslugforum.net/showall/phylkrem)
- **沒查到依據｜行為：單獨**：遊戲：1 隻（標 ※）。資料：沒查到。[1](https://www.sealifebase.se/summary/Phyllidiopsis-krempfi.html) [2](https://www.seaslugforum.net/showall/phylkrem)
- **缺口｜行為：圖**：遊戲：粉紅底、淡色疣頂、兩條黑縱線。資料：顏色一致。但兩條直線是 P. pipeki 型的特徵；典型 krempfi 的黑線比較不規則、在疣之間彎來彎去。[1](https://link.springer.com/article/10.1007/s13127-021-00535-7) [2](https://www.seaslugforum.net/showall/phylkrem)
- **資料修正**：`info.json` iucn → NE；`info.json` depth → 紀錄 3～26 公尺，多數 10～21 公尺（弱）；`info.json` diet → 海綿（沒寫哪一種）（弱）
- **規則建議（由 Ken 決定）**：黑線改成不規則、斷續彎曲。原因：論文和論壇都這樣描述典型型。[1](https://link.springer.com/article/10.1007/s13127-021-00535-7) [2](https://www.seaslugforum.net/showall/phylkrem)
- **規則建議（由 Ken 決定）**：深度表加上約 3～26 公尺。原因：現在任何深度都會出現；依據是論壇紀錄，偏弱。[1](https://www.seaslugforum.net/showall/phylkrem)

## 柯氏偽角扁蟲 *Pseudoceros goslineri*（n38_goslineri）
- **缺口｜棲所／位置**：遊戲：白天整隻趴在礁石上。資料：兩邊不一致：維基百科寫有警戒色、不怕被看到地爬；新加坡的扁蟲論文寫在礁冠的大石頭底下找到。[1](https://en.wikipedia.org/wiki/Pseudoceros_goslineri) [2](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/app/uploads/2017/06/46rbz293-323.pdf)
- **缺口｜深度**：遊戲：沒有資料，遊戲沒有深度限制。資料：蜥蜴島兩筆：4 公尺和 6 公尺；沒有完整範圍。[1](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/app/uploads/2017/06/46rbz293-323.pdf)
- **沒查到依據｜行為：單獨**：遊戲：1 隻（標 ※）。資料：沒直接寫；論文說在大堡礁南部和馬當都很少見。[1](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/app/uploads/2017/06/46rbz293-323.pdf)
- **缺口｜行為：慢慢爬**：遊戲：規則寫「慢慢爬」，程式是整局停在同一點（move: still）。資料：爬行有據；文字和程式不一致。[1](https://en.wikipedia.org/wiki/Pseudoceros_goslineri)
- **資料修正**：`info.json` depth → 紀錄 4～6 公尺（大堡礁蜥蜴島兩筆）；`diel.json` basis → 只有英文維基百科寫本種白天活動；論文有一筆在大石頭底下找到；`diel.json` conf → low（弱）
- **規則建議（由 Ken 決定）**：先決定要不要讓趴著的海蛞蝓、扁蟲真的慢慢爬。原因：遊戲的 move: still 完全不動；這一批至少 4 種來源寫會爬。[1](https://en.wikipedia.org/wiki/Pseudoceros_goslineri) [2](https://collections.qm.qld.gov.au/topics/337/pustulose-phyllidiid) [3](https://en.wikipedia.org/wiki/Phyllidia_coelestis)

## 沙氏冠海膽 *Diadema savignyi*（n41_savignyi）
- **矛盾｜棲所／位置**：遊戲：白天 3～8 隻一起在礁石表面。資料：白天多半躲在縫隙、大石頭或珊瑚頭底下；沖繩的調查也多在縫裡。偶爾幾隻擠在開闊處。[1](https://animaldiversity.org/accounts/Diadema_savignyi) [2](https://en.wikipedia.org/wiki/Diadema_savignyi) [3](https://peerj.com/articles/15511)
- **矛盾｜深度**：遊戲：0～70 公尺，最常出現在約 20 公尺。資料：範圍 0～70；ADW 寫 1～10 公尺、SeaLifeBase 寫淺水。遊戲放得太深。[1](https://www.sealifebase.se/summary/Diadema-savignyi.html) [2](https://animaldiversity.org/accounts/Diadema_savignyi) [3](https://en.wikipedia.org/wiki/Diadema_savignyi)
- **缺口｜行為：和刺冠海膽混群、棘間有小魚蝦**：遊戲：只有文字，遊戲沒做。資料：常和刺冠海膽混在一起；天竺鯛、蝦、扁蟲會躲在棘間。[1](https://en.wikipedia.org/wiki/Diadema_savignyi)
- **資料修正**：`info.json` iucn → NE；`info.json` human → SeaLifeBase 寫無害；長棘會刺進皮膚，斷在裡面可能感染（ADW）；`info.json` depth_usual → 1～10 公尺；`diel.json` basis → ADW：本種白天躲藏、夜裡出來吃藻；維基百科寫白天偶爾幾隻擠在開闊處；`diel.json` source → https://animaldiversity.org/accounts/Diadema_savignyi；`sleep.json` source → https://animaldiversity.org/accounts/Diadema_savignyi ; https://en.wikipedia.org/wiki/Diadema_savignyi
- **規則建議（由 Ken 決定）**：白天塞在石頭腳邊或縫旁，夜潛時才出現在開闊處。原因：本種多個來源一致。[1](https://animaldiversity.org/accounts/Diadema_savignyi) [2](https://en.wikipedia.org/wiki/Diadema_savignyi)
- **規則建議（由 Ken 決定）**：最常出現的深度改淺（1～10 公尺）。原因：ADW 的本種深度；現在的中間值約 20 公尺。[1](https://animaldiversity.org/accounts/Diadema_savignyi)

## 多孔單篩海星 *Fromia milleporella*（n41_milleporella）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：只有法文圖鑑站 Fishipedia 寫主要夜行、天黑後離開藏身處。[1](https://www.fishipedia.fr/en/echinoderms/fromia-milleporella)
- **矛盾｜棲所／位置**：遊戲：白天趴在礁石表面。資料：帛琉的標本採自死珊瑚叢底下；Fishipedia 寫白天有藏身處。[1](https://micronesica.org/sites/default/files/coral_reef_asteroids_of_palau_caroline_islands.-micronesica_vol._13_no._2_dec._1977o.pdf) [2](https://www.fishipedia.fr/en/echinoderms/fromia-milleporella)
- **缺口｜體型**：遊戲：沒有資料，大小是 Claude 訂的 ※。資料：帛琉腕半徑 2.8～3 公分；澳洲博物館蜥蜴島圖鑑半徑小於 5；Reef Life Survey 直徑 6。維基百科的 15 公分出自水族商，不可靠。[1](https://micronesica.org/sites/default/files/coral_reef_asteroids_of_palau_caroline_islands.-micronesica_vol._13_no._2_dec._1977o.pdf) [2](https://lifg.australian.museum/Group.html?groupId=woYlBEaZ) [3](https://reeflifesurvey.com/species/fromia-milleporella/) [4](https://en.wikipedia.org/wiki/Fromia_milleporella)
- **資料修正**：`info.json` iucn → NE；`info.json` size → 最大 6 公分（直徑）（會改遊戲）；`info.json` habitat → 珊瑚礁；帛琉的標本在死珊瑚叢底下；`info.json` other → 外觀：紅到深紅褐色，五隻短胖的腕，骨板之間有明顯的孔，看起來像黑點；`diel.json` basis → 本種論文沒寫日夜；圖鑑站 Fishipedia 寫主要夜行（弱）；`diel.json` source → https://www.fishipedia.fr/en/echinoderms/fromia-milleporella（弱）；`info.json` rules → 單獨趴在礁石上不動；被摸不動；小小的紅色五角海星、背上有黑點
- **規則建議（由 Ken 決定）**：白天只在石頭腳邊或珊瑚底下露一點，夜潛才在表面。原因：帛琉標本在死珊瑚叢底下；夜行的依據偏弱，由 Ken 決定。[1](https://micronesica.org/sites/default/files/coral_reef_asteroids_of_palau_caroline_islands.-micronesica_vol._13_no._2_dec._1977o.pdf) [2](https://www.fishipedia.fr/en/echinoderms/fromia-milleporella)

## 綠擬鱗魨 *Balistoides viridescens*（titan）
- **沒查到依據｜行為：吃藍指海星**：遊戲：prey 有 star（Linckia laevigata）。資料：沒查到牠吃藍指海星的來源；食性清單裡的棘皮動物只有海膽和棘冠海星。**建議考慮拿掉。**[1](https://www.fishbase.se/summary/Balistoides-viridescens.html) [2](https://australian.museum/learn/animals/fishes/titan-triggerfish-balistoides-viridescens-bloch-schneider-1801/) [3](https://en.wikipedia.org/wiki/Titan_triggerfish) [4](https://pmc.ncbi.nlm.nih.gov/articles/PMC7235266)
- **矛盾｜行為：護巢攻擊潛水員**：遊戲：每一隻、任何時候都在護巢。資料：攻擊有據，但只在繁殖、有巢的時候；關島是新月和滿月前後。平常不是每隻都兇。誰護巢說法不一：FishBase 和澳洲魚類資料庫寫雌魚，關島看到的是雄魚。[1](https://www.fishbase.se/summary/Balistoides-viridescens.html) [2](https://fishesofaustralia.net.au/home/species/762) [3](https://core.ac.uk/download/328802254.pdf)
- **沒查到依據｜行為：被摸就咬**：遊戲：八成。資料：沒查到被摸的資料；八成沒有來源（牙齒很硬、咬傷可能要就醫這點有據）。[1](https://fishesofaustralia.net.au/home/species/762) [2](https://en.wikipedia.org/wiki/Titan_triggerfish)
- **缺口｜行為：小魚跟著牠**：遊戲：沒有。資料：牠翻石頭、攪沙時，小魚常圍過來撿食（維基百科）。[1](https://en.wikipedia.org/wiki/Titan_triggerfish)
- **資料修正**：`diel.json` name → 綠擬鱗魨；`diel.json` conf → high；`diel.json` basis → 關島研究：本種早上離開過夜處、白天在礁台巡游；`diel.json` source → https://core.ac.uk/download/328802254.pdf；`info.json` depth → 0～60 公尺（FishBase）；1～50 公尺（澳洲魚類資料庫）
- **規則建議（由 Ken 決定）**：prey 拿掉藍指海星（star），留海膽和棘冠海星。原因：沒查到依據。[1](https://www.fishbase.se/summary/Balistoides-viridescens.html) [2](https://australian.museum/learn/animals/fishes/titan-triggerfish-balistoides-viridescens-bloch-schneider-1801/)
- **規則建議（由 Ken 決定）**：只有一部分的個體在護巢，其他的平常就游開。原因：來源都把攻擊和繁殖、護巢連在一起；比例沒有來源，由 Ken 決定。[1](https://www.fishbase.se/summary/Balistoides-viridescens.html) [2](https://fishesofaustralia.net.au/home/species/762) [3](https://core.ac.uk/download/328802254.pdf)

## 葉鬚鯊 *Eucrossorhinus dasypogon*（wobbe）
- **矛盾｜學名**：遊戲：Eucrossorhinus dasypogon。資料：學名有效，但分布只到澳洲北部、新幾內亞、印尼東部（到拉賈安帕），馬來西亞的紀錄存疑。台灣名錄沒有牠，GBIF 帛琉和台灣都是 0 筆；遊戲以帛琉為樣本，真實世界遇不到。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Eucrossorhinus%20dasypogon?like=false&marine_only=false) [2](https://www.fishbase.se/summary/Eucrossorhinus-dasypogon.html) [3](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/tasselled-wobbegong/) [4](https://api.taicol.tw/v2/taxon?scientific_name=Eucrossorhinus%20dasypogon) [5](https://api.gbif.org/v1/occurrence/search?country=PW&limit=3&scientificName=Eucrossorhinus%20dasypogon) [6](https://api.gbif.org/v1/occurrence/search?country=TW&limit=3&scientificName=Eucrossorhinus%20dasypogon)
- **矛盾｜棲所／位置**：遊戲：白天趴在大石頭、平礁的頂上。資料：白天在洞裡、礁簷下，尾巴捲起來；也會在礁溝、礁壁、珊瑚頭上。遊戲的睡眠資料已經寫洞裡，位置卻是石頭頂上。[1](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/tasselled-wobbegong/) [2](https://en.wikipedia.org/wiki/Tasselled_wobbegong) [3](https://sharksandrays.com/tasselled-wobbegong/)
- **缺口｜體型**：遊戲：常見 1.8 公尺。資料：FishBase 常見 180（全長）；佛羅里達博物館通常約 125；維基百科把 180 當可靠的最大值；鯊魚圖鑑站最大 125。180 可能偏大。366 公分的紀錄各來源都存疑。[1](https://www.fishbase.se/summary/Eucrossorhinus-dasypogon.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/tasselled-wobbegong/) [3](https://en.wikipedia.org/wiki/Tasselled_wobbegong) [4](https://sharksandrays.com/tasselled-wobbegong/)
- **缺口｜行為：搖尾巴引魚**：遊戲：沒有。資料：水族箱裡看過牠慢慢搖尾巴，尾鰭像一條小魚，把獵物引到頭邊。[1](https://en.wikipedia.org/wiki/Tasselled_wobbegong)
- **缺口｜行為：清潔**：遊戲：沒有。資料：看過猬蝦（Stenopus hispidus）、裂唇魚替牠清潔（維基百科引 Michael 2001）。[1](https://en.wikipedia.org/wiki/Tasselled_wobbegong)
- **資料修正**：`info.json` iucn → LC；`info.json` social → 單獨（弱）；`info.json` habitat → 珊瑚礁：白天在洞裡、礁簷下，也在礁溝、礁壁、珊瑚頭上；`info.json` other → 分布：澳洲北部、新幾內亞、印尼東部；帛琉和台灣沒有紀錄。白天尾巴捲著休息，夜裡出來找食；`diel.json` conf → high；`diel.json` basis → 本種夜行：白天在洞裡和礁簷下休息，夜裡離開去找食（佛羅里達博物館）；`diel.json` source → https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/tasselled-wobbegong/；`sleep.json` source → https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/tasselled-wobbegong/ ; https://en.wikipedia.org/wiki/Tasselled_wobbegong
- **規則建議（由 Ken 決定）**：以後做不同海域時只放在印尼東部、新幾內亞、澳洲北部；帛琉海域要不要先拿掉由 Ken 決定。原因：帛琉和台灣都沒有紀錄。[1](https://www.fishbase.se/summary/Eucrossorhinus-dasypogon.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/tasselled-wobbegong/) [3](https://api.gbif.org/v1/occurrence/search?country=PW&limit=3&scientificName=Eucrossorhinus%20dasypogon)
- **規則建議（由 Ken 決定）**：白天改放在岩拱、礁棚底下。原因：本種來源一致；遊戲自己的睡眠資料也這樣寫。[1](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/tasselled-wobbegong/) [2](https://sharksandrays.com/tasselled-wobbegong/)
- **規則建議（由 Ken 決定）**：加搖尾巴引魚的動作。原因：本種有紀錄，但是在水族箱裡看到的。[1](https://en.wikipedia.org/wiki/Tasselled_wobbegong)

## 總表

| 生物 | 矛盾 | 沒查到依據 | 建議考慮拿掉 | 缺口 | 資料修正（強／弱） | 規則建議 |
|---|---|---|---|---|---|---|
| 黑帶橫口鳚 | 1 | 0 | 0 | 2 | 3／0 | 2 |
| 同雙星珊瑚 | 0 | 0 | 0 | 1 | 1／0 | 1 |
| 突丘葉海牛 | 1 | 0 | 0 | 4 | 7／0 | 1 |
| 鱗硨磲蛤 | 2 | 0 | 1 | 1 | 4／3 | 2 |
| 高鰭白眼鮫 | 1 | 0 | 0 | 3 | 7／0 | 2 |
| 胸斑錦魚 | 0 | 0 | 0 | 0 | 2／0 | 0 |
| 白棘三列海膽 | 1 | 0 | 1 | 4 | 7／0 | 2 |
| 呂宋棘海星 | 1 | 1 | 0 | 3 | 3／1 | 2 |
| 雙吻前口蝠鱝 | 1 | 1 | 0 | 3 | 6／0 | 2 |
| 腎形盤珊瑚 | 0 | 0 | 0 | 3 | 1／4 | 1 |
| 桌形軸孔珊瑚 | 1 | 1 | 0 | 1 | 1／0 | 2 |
| 天空葉海牛 | 0 | 0 | 0 | 4 | 3／3 | 1 |
| 卷曲氣泡珊瑚 | 0 | 0 | 0 | 1 | 1／0 | 1 |
| 綠蛛蛇尾 | 2 | 4 | 1 | 0 | 2／1 | 2 |
| 華麗多彩海牛 | 0 | 1 | 0 | 3 | 2／4 | 1 |
| 昆氏多彩海牛 | 0 | 1 | 0 | 4 | 2／2 | 2 |
| 碎毛盤海牛 | 1 | 2 | 0 | 3 | 1／2 | 1 |
| 斑紋多彩海牛 | 0 | 2 | 0 | 3 | 2／1 | 1 |
| 錫蘭多角海牛 | 2 | 1 | 1 | 3 | 2／3 | 3 |
| 克蘭夫葉海蛞蝓 | 0 | 2 | 0 | 3 | 1／2 | 2 |
| 柯氏偽角扁蟲 | 0 | 1 | 0 | 3 | 2／1 | 1 |
| 沙氏冠海膽 | 2 | 0 | 0 | 1 | 6／0 | 2 |
| 多孔單篩海星 | 1 | 0 | 0 | 2 | 5／2 | 1 |
| 綠擬鱗魨 | 1 | 2 | 1 | 1 | 5／0 | 2 |
| 葉鬚鯊 | 2 | 0 | 0 | 3 | 7／1 | 3 |
| **合計** | 20 | 19 | 5 | 59 | 83／30 | 40 |

## 最重要的發現

1. **葉鬚鯊不在帛琉，也不在台灣**：只分布在澳洲北部、新幾內亞、印尼東部；台灣名錄沒有牠，GBIF 帛琉、台灣都是 0 筆。以後做不同海域時可以放在印尼東部那一區。位置也不對：白天應該在洞裡或礁簷下，遊戲放在石頭頂上。
2. **桌形軸孔珊瑚的學名對不上帛琉**：2025 年的修訂把 *Acropora hyacinthus* 限定在西南太平洋，帛琉的桌形標本改叫 *Acropora tersa*。WoRMS 兩個名字都有效，台灣名錄還沒跟上。
3. **高鰭白眼鮫避開珊瑚礁**：兩個來源都寫牠待在泥沙平底，遊戲讓牠在礁區巡游。常見體長 2 公尺，遊戲用最大的 3 公尺算。IUCN 是瀕危（EN）。
4. **綠擬鱗魨不是整年都兇**：攻擊潛水員都跟繁殖、護巢有關（關島是新月、滿月前後），遊戲裡每一隻隨時都在護巢。獵物裡的藍指海星沒查到依據，建議拿掉。
5. **錫蘭多角海牛放錯地方**：三個來源都在沙地、海草床或軟底，遊戲放在礁石上。牠會吃柱唇海兔屬，遊戲裡剛好有柱唇海兔；產卵時可以聚到幾十隻。
6. **黑帶橫口鳚的攻擊做反了**：來源寫牠會自己靠過來啄潛水員，而且無害；遊戲是被摸才咬，還罰 0.5 萬。
7. **鱗硨磲蛤被摸應該會合起來**：有本種的論文；影子靠近或碰到都會縮起外套膜、關殼，遊戲完全沒反應。帛琉的調查寫通常在 15 公尺以淺，也很稀有。
8. **最常出現的深度放得太深**：遊戲沒有「通常深度」就取範圍中間，結果都在約 20 公尺。呂宋棘海星應該在 2～15、沙氏冠海膽 1～10、鱗硨磲蛤 15 以淺；白棘三列海膽 1～30、腎形盤珊瑚 2～15（弱）也偏深。突丘葉海牛被程式擋在 6 公尺以深，來源從低潮帶就有。
9. **雙吻前口蝠鱝太大、跳太頻繁**：常見盤寬 4～4.5 公尺，遊戲用 9.1 公尺算；每 30～60 秒跳一次沒有來源。牠會去清潔站（論文點名裂唇魚），遊戲沒做。
10. **綠蛛蛇尾的綠色沒有依據，大小也算錯**：綠色是照中文名畫的；1.5 公分只是中間圓盤，腕長可到 7.5 公分。牠躲在石頭底下，遊戲整隻攤在礁石頂上。

另外：
- **8 種裸海牛和扁蟲沒有任何深度資料**，遊戲裡任何深度都會出現：天空葉海牛、華麗多彩海牛、昆氏多彩海牛、碎毛盤海牛、斑紋多彩海牛、錫蘭多角海牛、克蘭夫葉海蛞蝓、柯氏偽角扁蟲。這次查到 7 種的紀錄深度（多數來源偏弱），斑紋多彩海牛沒有可用的數字。
- **規則寫「慢慢爬」但程式不會動**：錫蘭多角海牛、柯氏偽角扁蟲。
- **可以拿掉「單獨是 Claude 訂的」標記的 6 種**：突丘葉海牛、天空葉海牛、華麗多彩海牛、昆氏多彩海牛、斑紋多彩海牛、多孔單篩海星（Reef Life Survey 都寫單獨、每條樣線平均 1 隻）。
- **夜裡外觀會變、遊戲沒做**：卷曲氣泡珊瑚（氣泡縮小、觸手伸出）、同雙星珊瑚（觸手只在夜裡伸出）。

## 沒辦法確認的

- 日夜活動沒查到本種來源的：呂宋棘海星、綠蛛蛇尾、華麗多彩海牛、昆氏多彩海牛（只有一筆夜裡產卵）、碎毛盤海牛、斑紋多彩海牛、錫蘭多角海牛、克蘭夫葉海蛞蝓。只有弱來源的：天空葉海牛和柯氏偽角扁蟲（維基百科）、多孔單篩海星（Fishipedia）。胸斑錦魚和黑帶橫口鳚只有同屬。
- 綠蛛蛇尾的顏色：文字來源都沒寫，新加坡和馬紹爾群島的頁面有照片，要人看。
- 斑紋多彩海牛：2018 年拆分的原論文沒打開，靠維基百科轉述；拆分之後帛琉還有沒有這一種沒查到。
- 突丘葉海牛：帛琉的是哪一個分支沒查到。
- 桌形軸孔珊瑚：*Acropora tersa* 的深度、大小、棲地段落沒讀到；換種之前要重查。
- 綠擬鱗魨和虎鯊對峙的 2025 年論文、鱗硨磲蛤的紅海深度分布論文、橫口鳚覓食的 2025 年論文、海蛞蝓日夜差異的論文：網站擋住或讀不到。
- Zenodo 上多孔單篩海星的兩筆分類資料：連續幾次碰到抓取上限，沒讀到。
- 柯氏偽角扁蟲：SeaLifeBase 沒有公開頁面，IUCN 狀態沒查到。
- IUCN 狀態是從 FishBase／SeaLifeBase 頁面抄的，沒有直接開紅皮書。
- 很長的論文（Hobson 1974、NOAA 硨磲評估、軸孔珊瑚修訂等）只讀了一部分；沒提到不代表整篇沒有。
- 中文名只查了高鰭白眼鮫、桌形軸孔珊瑚、柯氏偽角扁蟲、綠擬鱗魨、葉鬚鯊。

## 要人工核對

- 桌形軸孔珊瑚修訂裡帛琉標本的歸屬（*A. tersa*、*A. uogi*）。
- 鱗硨磲蛤的 45／30 公分：SeaLifeBase 的單位寫 SHL，擷取工具解讀成「殼高」，info.json 寫「殼長」。
- 華麗多彩海牛最大 5、6 或 9 公分；昆氏多彩海牛 4、5、6 或 7.5 公分。
- 白棘三列海膽最大殼徑 10 或 15 公分。
- 呂宋棘海星的 25 公分（圖鑑）和帛琉、印度標本的腕半徑 10.7、12 公分。
- 葉鬚鯊的常見體長 125 或 180 公分。
- 雙吻前口蝠鱝：清潔站停留約 48 分鐘、94% 在白天；最深 1246 公尺。
- 綠擬鱗魨誰護巢：雌（FishBase、澳洲魚類資料庫）或雄（關島）。
- 斑紋多彩海牛、克蘭夫葉海蛞蝓、綠蛛蛇尾、桌形軸孔珊瑚的圖，請對照照片。
