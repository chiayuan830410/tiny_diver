# 物種查證 survey-22（25 種）

2026-12-25。只列矛盾、缺口、沒查到依據的；一致的省略（完整在 survey-22.json）。
「沒查到」是查過沒找到，不等於沒有。網頁是經過擷取工具讀的，數字請看最後的「要人工核對」。
資料修正標「弱」的是維基百科、Animal Diversity Web、水族館、潛水網站；標「會改遊戲」的改了會影響畫面大小或日夜行為。
體型的修正要重跑 `npm run sizes`，日夜重跑 `npm run diel`，睡法重跑 `npm run sleep`；遊戲的深度讀的是 `tools/depths/`，只改 info.json 不會動到深度。

## 金口馬夫魚 *Heniochus chrysostomus*（pennant）
- **缺口｜學名**：遊戲：Heniochus chrysostomus。資料：WoRMS 列為有效名；TaiCOL 列為台灣有的種。中文名 TaiCOL 用「三帶立旗鯛」，遊戲用「金口馬夫魚」。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Heniochus%20chrysostomus?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Heniochus%20chrysostomus)
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Heniochus-chrysostomus.html) [2](https://fishesofaustralia.net.au/home/species/2411) [3](https://en.wikipedia.org/wiki/Heniochus_chrysostomus)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 無害

## 六帶蓋刺魚 *Pomacanthus sexstriatus*（sixbar）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Pomacanthus-sexstriatus.html) [2](https://fishesofaustralia.net.au/home/species/656) [3](https://en.wikipedia.org/wiki/Pomacanthus_sexstriatus)
- **缺口｜食物**：遊戲：飲食空白。資料：海綿、海鞘（澳洲魚類資料庫）；維基另寫大型藻。[1](https://fishesofaustralia.net.au/home/species/656) [2](https://en.wikipedia.org/wiki/Pomacanthus_sexstriatus)
- **缺口｜行為：被騷擾會咕嚕叫**：遊戲：文字有寫，遊戲沒做。資料：被騷擾時發出很大的咕嚕聲。[1](https://www.fishbase.se/summary/Pomacanthus-sexstriatus.html) [2](https://en.wikipedia.org/wiki/Pomacanthus_sexstriatus)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 無害；`info.json` diet → 海綿、海鞘；也吃大型藻（維基百科）
- **規則建議（由 Ken 決定）**：被摸時加一個「咕嚕」的字或聲音。原因：本種有紀錄，而且是牠最特別的地方；純建議。[1](https://www.fishbase.se/summary/Pomacanthus-sexstriatus.html)

## 二色刺尻魚 *Centropyge bicolor*（bicolorangel）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：沒查到本種日夜活動的記載；只寫多在黃昏產卵。[1](https://www.fishbase.se/summary/Centropyge-bicolor.html) [2](https://fishesofaustralia.net.au/home/species/638) [3](https://en.wikipedia.org/wiki/Bicolor_angelfish)
- **缺口｜體型**：遊戲：最大 15 公分。資料：FishBase 15 是全長、澳洲魚類資料庫 15 是標準體長；Reef Life Survey 的欄位寫 11。[1](https://www.fishbase.se/summary/Centropyge-bicolor.html) [2](https://fishesofaustralia.net.au/home/species/638) [3](https://reeflifesurvey.com/species/centropyge-bicolor/)
- **缺口｜行為：一雄多雌**：遊戲：沒有。資料：一隻雄魚帶最多 7 隻雌魚，整年守著；雄魚不見了，最大的雌魚會變成雄魚（18～20 天）。[1](https://fishesofaustralia.net.au/home/species/638) [2](https://www.fishbase.se/summary/Centropyge-bicolor.html) [3](https://en.wikipedia.org/wiki/Bicolor_angelfish)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 無害；`info.json` depth_usual → 5～25 公尺；`info.json` social → 通常成對或小群；一隻雄魚帶最多 7 隻雌魚，雄魚不見了最大的雌魚會變成雄魚

## 黃顱蓋刺魚 *Pomacanthus xanthometopon*（yface）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Pomacanthus-xanthometopon.html) [2](https://en.wikipedia.org/wiki/Pomacanthus_xanthometopon)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 無害

## 擬刺尾鯛 *Paracanthurus hepatus*（bluetang）
- **缺口｜行為：裝死**：遊戲：沒有。資料：被發現時會側躺不動裝死（Animal Diversity Web，只有這一個來源）。[1](https://animaldiversity.org/accounts/Paracanthurus_hepatus)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 尾柄的棘有毒腺，會割傷人（傷口痛但不嚴重）；`info.json` depth → 2～40 公尺；`diel.json` conf → medium（弱）；`diel.json` basis → 本種：白天活動（維基百科、拉羅謝爾水族館）（弱）；`diel.json` source → https://en.wikipedia.org/wiki/Paracanthurus（弱）

## 綠刺尾鯛 *Acanthurus triostegus*（convict）
- **缺口｜體型**：遊戲：最大 27 公分。資料：最大 27、常見 17（全長）。[1](https://www.fishbase.se/summary/Acanthurus-triostegus.html)
- **缺口｜行為：夜裡換花紋**：遊戲：規則文字有提，沒有圖。資料：夜裡身上出現斑塊。[1](https://seafriends.org.nz/indepth/sleeping_fish.htm)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 有雪卡毒紀錄；`info.json` size → 最大 27 公分（全長），常見 17 公分（全長）（會改遊戲）；`info.json` depth → 0～90 公尺；`diel.json` conf → medium（弱）；`diel.json` basis → 本種：夜裡卡在窄縫裡睡、換成夜間花紋（Seafriends，紐埃的照片）（弱）；`diel.json` source → https://seafriends.org.nz/indepth/sleeping_fish.htm（弱）

## 線紋刺尾鯛 *Acanthurus lineatus*（linedsurgeon）
- **缺口｜體型**：遊戲：最大 38 公分。資料：最大 38、常見 25（全長）。[1](https://www.fishbase.se/summary/Acanthurus-lineatus.html)
- **缺口｜行為：護地盤**：遊戲：文字寫守著珊瑚；程式只是停在那裡，不趕別的魚。資料：每隻守著約 2.3 平方公尺，一天趕走入侵者約 1,900 次（薩摩亞）。[1](https://link.springer.com/doi/10.1007/BF00001695)
- **缺口｜行為：二到四隻**：遊戲：2～4 隻。資料：成魚常成群；樣線平均約 8 隻。[1](https://www.fishbase.se/summary/Acanthurus-lineatus.html) [2](https://reeflifesurvey.com/species/acanthurus-lineatus/)
- **資料修正**：`info.json` iucn → LC；`info.json` size → 最大 38 公分（全長），常見 25 公分（全長）（會改遊戲）；`info.json` depth → 0～15 公尺；`diel.json` conf → high；`diel.json` basis → 本種：白天活動（FishBase）；薩摩亞的研究：早上占地盤、下午吃得最多（Craig 1996）；`diel.json` source → https://www.fishbase.se/summary/Acanthurus-lineatus.html
- **規則建議（由 Ken 決定）**：用現有的 guard 讓牠趕走靠近的別種刺尾鯛和鸚哥魚；一次 4～8 隻、各守一小塊。原因：本種的地盤行為有量化研究；趕哪些魚沒有查到名單，數量照樣線平均 8 隻，是建議。[1](https://link.springer.com/doi/10.1007/BF00001695) [2](https://reeflifesurvey.com/species/acanthurus-lineatus/)

## 高鰭刺尾鯛 *Zebrasoma velifer*（sailfin）
- **缺口｜體型**：遊戲：最大 40 公分（沒寫量法）。資料：FishBase 40 是標準體長；澳洲魚類資料庫約 40 是全長。[1](https://www.fishbase.se/summary/Zebrasoma-velifer.html) [2](https://fishesofaustralia.net.au/home/species/2205)
- **缺口｜行為：尾柄的棘**：遊戲：摸牠不會受傷。資料：抓活魚時尾柄的棘會造成很深、很痛的傷（Animal Diversity Web）；FishBase 寫無害。兩邊不一致。[1](https://animaldiversity.org/accounts/Zebrasoma_veliferum) [2](https://www.fishbase.se/summary/Zebrasoma-velifer.html)
- **資料修正**：`info.json` iucn → LC；`info.json` human → FishBase 寫無害；Animal Diversity Web 寫抓活魚時尾柄的棘會造成很深、很痛的傷；`info.json` depth → 0～45 公尺；`info.json` social → 通常單獨，偶爾成對；幼魚單獨；`info.json` rules → 1～2 隻在珊瑚旁；背鰭和臀鰭很高、灰褐色寬直條和黃色窄直條相間、白色的頭、偏黃的尾鰭；`diel.json` basis → 本種：白天活動（FishBase）；`diel.json` source → https://www.fishbase.se/summary/Zebrasoma-velifer.html；`sleep.json` level → species（弱）；`sleep.json` where → 夜裡躲進礁裡（弱）；`sleep.json` source → https://animaldiversity.org/accounts/Zebrasoma_veliferum（弱）；`sleep.json` note → Animal Diversity Web：本種白天吃、夜裡躲進礁裡。同屬的黃高鰭刺尾鯛夜裡窩在珊瑚間（Hobson 1972，只有一筆觀察）（弱）
- **規則建議（由 Ken 決定）**：要不要跟其他刺尾鯛一樣，被摸兩成機率被割、罰 1 萬。原因：有本種的描述，但 FishBase 寫無害，要由 Ken 決定。[1](https://animaldiversity.org/accounts/Zebrasoma_veliferum) [2](https://www.fishbase.se/summary/Zebrasoma-velifer.html)

## 黑背鼻魚 *Naso lituratus*（orangespine）
- **缺口｜體型**：遊戲：最大 46 公分（沒寫量法）。資料：46 是標準體長；維基寫約 45。沒寫常見長度。[1](https://www.fishbase.se/summary/Naso-lituratus.html) [2](https://en.wikipedia.org/wiki/Naso_lituratus)
- **缺口｜行為：去清潔站**：遊戲：沒有。資料：在清潔站會變成淡灰藍色。[1](https://www.fishbase.se/summary/Naso-lituratus.html)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 尾柄的骨板有毒（FishBase 列為有毒；內文寫吃了很少中毒）；`info.json` size → 最大 46 公分（標準體長）；`info.json` depth → 0～90 公尺；`diel.json` conf → high；`diel.json` basis → 本種：夜裡在遮蔽處休息（Nanami 2024，八重山 23 隻）；`diel.json` source → https://fra.repo.nii.ac.jp/record/2013223/files/Nanami%20%20Nocturnal%20subsrate%20associstion%20of%20four%20coral%20reef%20fish%20groups.pdf；`sleep.json` where → 夜裡躲在屋簷狀的空間（多半是桌形軸孔珊瑚下方）和岩石的懸垂下方；`sleep.json` note → Nanami 2024（八重山，23 隻，全長 15～30 公分）：屋簷狀空間的關聯顯著；單看桌形軸孔珊瑚沒有達到顯著。小隻的多在桌形珊瑚下，中等大小的多在岩石懸垂下
- **規則建議（由 Ken 決定）**：讓牠當清潔魚的客人（client: fish），停在清潔站時身體變淡灰藍色。原因：FishBase 有寫本種在清潔站變色；清潔魚是哪一種、會不會找清潔蝦沒查到。[1](https://www.fishbase.se/summary/Naso-lituratus.html)

## 尖吻棘魨 *Rhinecanthus aculeatus*（picasso）
- **缺口｜深度**：遊戲：沒有深度資料；程式限制在 12 公尺以淺。資料：0～50（FishBase，沒寫通常）。採集紀錄：幼魚 0.4～1.2 公尺、成魚約 3 公尺（法屬玻里尼西亞的茉莉亞島）。[1](https://www.fishbase.se/summary/Rhinecanthus-aculeatus.html) [2](https://orbi.uliege.be/bitstream/2268/221428/1/Parmentier%2cRaick_etal_2017.pdf)
- **缺口｜體型**：遊戲：最大 30 公分。資料：最大 30、常見 15（全長）。遊戲現在用最大值打折算成約 19，比常見的大。[1](https://www.fishbase.se/summary/Rhinecanthus-aculeatus.html)
- **缺口｜行為：護卵趕人**：遊戲：沒有。資料：雌魚護卵；會趕靠近的東西，包括潛水員（維基、水族館，都不是研究）。跟「怕人」不衝突：護卵時才兇。[1](https://en.wikipedia.org/wiki/Lagoon_triggerfish) [2](https://www.aquarium.co.za/animals/picasso-triggerfish) [3](https://www.fishbase.se/summary/Rhinecanthus-aculeatus.html)
- **缺口｜行為：受驚發聲**：遊戲：文字有寫，遊戲沒做。資料：受驚或遇到掠食者時用胸鰭敲出鼓聲一樣的聲音。[1](https://orbi.uliege.be/bitstream/2268/221428/1/Parmentier%2cRaick_etal_2017.pdf) [2](https://www.fishbase.se/summary/Rhinecanthus-aculeatus.html)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 有雪卡毒紀錄；護地盤時會趕潛水員（維基百科、水族館），沒查到咬傷紀錄；`info.json` size → 最大 30 公分（全長），常見 15 公分（全長）（會改遊戲）；`info.json` depth → 0～50 公尺；`info.json` social → 有地盤；一隻雄魚的地盤蓋住 2～5 隻雌魚的；`diel.json` conf → medium（弱）；`diel.json` basis → 本種：夜裡在礁裡休息、側躺著睡（Animal Diversity Web）（弱）；`diel.json` source → https://animaldiversity.org/accounts/Rhinecanthus_aculeatus/（弱）；`sleep.json` level → species（弱）；`sleep.json` where → 夜裡側躺著睡，常卡在珊瑚或石頭之間（弱）；`sleep.json` source → https://www.aquarium.co.za/animals/picasso-triggerfish（弱）；`sleep.json` note → 兩洋水族館：夜裡側躺，用背鰭和腹鰭把自己卡在珊瑚或石頭間；FishBase 也寫側躺著睡。同屬的 R. rectangulus 每隻有固定的洞（Hobson 1974）（弱）
- **規則建議（由 Ken 決定）**：深度表補上這一種。原因：現在沒有深度資料、不設限制，只靠程式的 12 公尺以淺。FishBase 只有 0～50；「最常出現在幾公尺」沒有來源，數字要由人決定。[1](https://www.fishbase.se/summary/Rhinecanthus-aculeatus.html) [2](https://orbi.uliege.be/bitstream/2268/221428/1/Parmentier%2cRaick_etal_2017.pdf)

## 輻紋叉鼻魨 *Arothron mappa*（mappuffer）
- **沒查到依據｜行為：睡法**：遊戲：沒查到，夜潛當成貼著底睡。資料：沒查到。澳洲博物館有一張夜裡拍到的照片，沒寫牠在做什麼。[1](https://australian.museum/learn/animals/fishes/map-pufferfish-arothron-mappa-linnaeus-1758/)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 有毒，不能吃；`diel.json` conf → medium（弱）；`diel.json` basis → 本種：白天活動（維基百科）（弱）；`diel.json` source → https://en.wikipedia.org/wiki/Map_puffer（弱）

## 角箱魨 *Lactoria cornuta*（cowfish）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：沒查到本種日夜活動的記載；只寫日落前後求偶、日落後不久產卵。[1](https://www.fishbase.se/summary/Lactoria-cornuta.html) [2](https://en.wikipedia.org/wiki/Longhorn_cowfish) [3](https://www.aquarium-larochelle.com/?p=5484)
- **缺口｜體型**：遊戲：最大 46 公分。資料：最大 46、常見 40（全長）。維基引的量測平均小很多：雌 12.1、雄 10.3 公分。兩個差很多，改之前要先決定用哪個。[1](https://www.fishbase.se/summary/Lactoria-cornuta.html) [2](https://en.wikipedia.org/wiki/Longhorn_cowfish)
- **缺口｜行為：吹沙找食物**：遊戲：文字有寫，畫面沒做。資料：吹開沙子找食物。[1](https://www.fishbase.se/summary/Lactoria-cornuta.html) [2](https://www.aquarium-larochelle.com/?p=5484)
- **缺口｜行為：受驚放毒**：遊戲：沒有。資料：受到很大的驚嚇時，皮膚黏液放出毒素，用來趕掠食者。[1](https://www.aquarium-larochelle.com/?p=5484) [2](https://en.wikipedia.org/wiki/Longhorn_cowfish)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 有雪卡毒紀錄；受驚時皮膚的黏液會放出毒素；`info.json` size → 最大 46 公分（全長），常見 40 公分（全長）（會改遊戲）；`info.json` depth → 1～100 公尺
- **規則建議（由 Ken 決定）**：停在沙地時偶爾低頭吹沙。原因：FishBase 和水族館都寫本種這樣找食物；畫面的建議。[1](https://www.fishbase.se/summary/Lactoria-cornuta.html) [2](https://www.aquarium-larochelle.com/?p=5484)

## 狐籃子魚 *Siganus vulpinus*（foxface）
- **矛盾｜學名**：遊戲：Siganus vulpinus。資料：WoRMS 把 S. vulpinus 列為有效名；TaiCOL 卻把它當成單斑臭肚魚（S. unimaculatus）的同物異名，台灣只列單斑臭肚魚。維基：兩種分布重疊，親緣上分不開，可能是同一種的兩種花色；也寫 S. vulpinus 往北到台灣。遊戲做的是沒有黑斑的這一種，單斑那一種列為不做。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Siganus%20vulpinus?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Siganus%20vulpinus) [3](https://api.taicol.tw/v2/taxon?scientific_name=Siganus%20unimaculatus) [4](https://en.wikipedia.org/wiki/Siganus_vulpinus)
- **缺口｜體型**：遊戲：最大 25 公分。資料：最大 25（標準體長）、常見 20（全長）。[1](https://www.fishbase.se/summary/Siganus-vulpinus.html)
- **矛盾｜行為：毒棘刺人**：遊戲：程式三成、罰 2 萬；規則文字還寫四成。資料：鰭棘有毒，很痛。遊戲已在 2026-12-22 統一成三成（SPEC 8.4），info.json 和 8.5 表的文字沒跟著改。[1](https://www.fishbase.se/summary/Siganus-vulpinus.html) [2](https://fishesofaustralia.net.au/home/species/1890)
- **缺口｜行為：變色**：遊戲：文字有寫，遊戲沒做。資料：受威脅很快變深褐（維基）；夜裡或緊張時變成白褐斑駁（兩洋水族館，本種）。[1](https://en.wikipedia.org/wiki/Siganus_vulpinus) [2](https://www.aquarium.co.za/animals/foxface-rabbitfish)
- **資料修正**：`info.json` iucn → LC；`info.json` size → 最大 25 公分（標準體長），常見 20 公分（全長）（會改遊戲）；`info.json` depth → 0～30 公尺；`diel.json` source → https://en.wikipedia.org/wiki/Rabbitfish（弱）；`diel.json` basis → 只查到科：籃子魚全部白天活動、夜裡睡在礁縫（維基百科）（弱）
- **規則建議（由 Ken 決定）**：決定這一種要用哪個名字和外觀：照 WoRMS 維持狐籃子魚，或照 TaiCOL 換成單斑臭肚魚（身體後上方多一個黑斑）。原因：兩個權威名錄不一致；要跟台灣一致就會變成目前「不做」的那一種。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Siganus%20vulpinus?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Siganus%20vulpinus) [3](https://en.wikipedia.org/wiki/Siganus_vulpinus)
- **規則建議（由 Ken 決定）**：info.json 的規則文字「四成」改成「三成」。原因：跟程式（bite.p 0.3）和 SPEC 8.4 一致；不是查證問題，是文字沒更新。[1](https://www.fishbase.se/summary/Siganus-vulpinus.html)

## 圓翅燕魚 *Platax pinnatus*（pinnatus）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Platax-pinnatus.html) [2](https://en.wikipedia.org/wiki/Platax_pinnatus) [3](https://fishesofaustralia.net.au/home/species/2209)
- **缺口｜食物**：遊戲：不捕食；藻類、水母、膠質浮游動物。資料：相同。大堡礁實驗：長滿大型藻的礁，主要是這一種把藻吃掉的。[1](https://www.fishbase.se/summary/Platax-pinnatus.html) [2](https://researchonline.jcu.edu.au/3851/)
- **缺口｜行為：幼魚擬態扁蟲**：遊戲：沒有（只畫成魚）。資料：幼魚的形狀、顏色和動作像有毒的扁蟲。[1](https://fishesofaustralia.net.au/home/species/2209) [2](https://en.wikipedia.org/wiki/Platax_pinnatus)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 無害；`info.json` other → 幼魚擬態有毒的扁蟲；大堡礁的實驗裡，長滿大型藻的礁主要是牠把藻吃掉的

## 五線笛鯛 *Lutjanus quinquelineatus*（fiveline）
- **缺口｜日夜活動**：遊戲：日夜都看得到（夜行，依據：同科通則）。資料：本種在大堡礁的陷阱：夜裡放的抓到的比白天多，差別顯著，淺（12～18）深（30～40）都一樣；作者對整個科的說明是白天成群、夜裡散開覓食。[1](https://researchonline.jcu.edu.au/27274/1/27274_Newman_1995_thesis.pdf)
- **矛盾｜深度**：遊戲：深度表 30～40 公尺：20 公尺以淺的機率是 0，30 公尺才是 100%。資料：整個範圍 2～40。FishBase 的「通常 30～40 公尺」只講某些太平洋地點 100 隻以上的大群，不是整個種；同一種在 12～18 公尺的陷阱也抓得到。[1](https://www.fishbase.se/summary/Lutjanus-quinquelineatus.html) [2](https://fishesofaustralia.net.au/home/species/563) [3](https://researchonline.jcu.edu.au/27274/1/27274_Newman_1995_thesis.pdf)
- **缺口｜體型**：遊戲：最大 38 公分。資料：最大 38、常見 30（全長）。[1](https://www.fishbase.se/summary/Lutjanus-quinquelineatus.html)
- **缺口｜行為：一群幾隻**：遊戲：15～300 隻，最常約 60。資料：來源寫 100 隻以上的大群在 30～40 公尺；有牠的樣線平均約 19 隻。遊戲用同一個數字給所有深度。[1](https://www.fishbase.se/summary/Lutjanus-quinquelineatus.html) [2](https://reeflifesurvey.com/species/lutjanus-quinquelineatus/)
- **沒查到依據｜行為：夜裡成群**：遊戲：夜潛一樣成群停在礁石上方。資料（同科）：本種夜裡會不會散開沒有直接紀錄；只有科的說明（白天成群、夜裡散開）。[1](https://researchonline.jcu.edu.au/27274/1/27274_Newman_1995_thesis.pdf)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 無害；`info.json` size → 最大 38 公分（全長），常見 30 公分（全長）（會改遊戲）；`info.json` depth → 2～40 公尺；`diel.json` conf → medium；`diel.json` basis → 本種（大堡礁）：夜裡放的陷阱抓到的比白天多，差別顯著（Newman 1995 博士論文）；白天成群停著是整個科的說明；`diel.json` source → https://researchonline.jcu.edu.au/27274/1/27274_Newman_1995_thesis.pdf
- **規則建議（由 Ken 決定）**：深度表（tools/depths/b.json）從 30～40 改成 2～40。原因：原本把「大群通常在 30～40 公尺」當成整個種的深度，結果 20 公尺以淺完全看不到牠。會改遊戲。[1](https://www.fishbase.se/summary/Lutjanus-quinquelineatus.html) [2](https://researchonline.jcu.edu.au/27274/1/27274_Newman_1995_thesis.pdf)
- **規則建議（由 Ken 決定）**：一般深度改成較小的群（例如中位數 20 隻左右），大群留給最深的地方。原因：樣線平均約 19 隻；100 隻以上的描述綁在 30～40 公尺。20 是建議。[1](https://reeflifesurvey.com/species/lutjanus-quinquelineatus/) [2](https://www.fishbase.se/summary/Lutjanus-quinquelineatus.html)

## 斑胡椒鯛 *Plectorhinchus chaetodonoides*（harlequinsweet）
- **缺口｜棲地**：遊戲：礁石邊、離地 4～9 像素。資料：岩棚或洞穴的旁邊和底下；Reef Life Survey 也寫常在洞裡。遊戲沒有特別找岩棚。[1](https://www.fishbase.se/summary/Plectorhinchus-chaetodonoides.html) [2](https://en.wikipedia.org/wiki/Plectorhinchus_chaetodonoides) [3](https://reeflifesurvey.com/species/plectorhinchus-chaetodonoides/)
- **矛盾｜食物**：遊戲：不捕食；夜潛一樣停在原位。資料：夜裡吃甲殼類、貝類、魚。遊戲的夜潛跟白天一樣幾乎不動。[1](https://www.fishbase.se/summary/Plectorhinchus-chaetodonoides.html)
- **缺口｜體型**：遊戲：最大 72 公分。資料：最大 72（全長）、常見 60（標準體長）。[1](https://www.fishbase.se/summary/Plectorhinchus-chaetodonoides.html)
- **缺口｜行為：睡法的依據**：遊戲：sleep.json 寫 Collins 等 2024 查到本種白天守固定的休息處、夜裡離開礁。資料：那篇只追蹤 1 隻本種（57 公分），論文說只拿來比較，不能當整個種的結論；結論本身跟 FishBase 一致。[1](https://researchonline.jcu.edu.au/84118/1/Collins%20et%20al%202024%20nocturnal%20behaviour%20of%20fish%20on%20coral%20reefs.pdf) [2](https://www.fishbase.se/summary/Plectorhinchus-chaetodonoides.html)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 無害；`info.json` size → 最大 72 公分（全長），常見 60 公分（標準體長）（會改遊戲）；`diel.json` basis → 本種：白天待在岩棚或洞穴附近，晚上吃甲殼類、貝類、魚（FishBase）；`diel.json` source → https://www.fishbase.se/summary/Plectorhinchus-chaetodonoides.html；`sleep.json` where → 白天待在岩棚或洞穴旁邊、底下，晚上出去覓食；`sleep.json` source → https://www.fishbase.se/summary/Plectorhinchus-chaetodonoides.html；`sleep.json` note → FishBase：白天在岩棚或洞穴附近，晚上覓食。Collins 等 2024（大堡礁追蹤）本種只有 1 隻，只拿來比較
- **規則建議（由 Ken 決定）**：夜潛時離開休息處，在礁石和沙地邊慢慢移動。原因：三個來源都寫夜裡覓食；移動多遠本種沒有可靠的數字（只追蹤過 1 隻）。[1](https://www.fishbase.se/summary/Plectorhinchus-chaetodonoides.html) [2](https://en.wikipedia.org/wiki/Plectorhinchus_chaetodonoides)

## 考氏鰭天竺鯛 *Pterapogon kauderni*（banggai）
- **矛盾｜學名**：遊戲：Pterapogon kauderni。資料：學名有效（WoRMS），但只產在印尼邦蓋群島一帶；TaiCOL 標「台灣沒有」。別處的（藍碧海峽、峇里島北部、帕盧灣等）都是人放的，沒查到台灣或帛琉的紀錄。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Pterapogon%20kauderni?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Pterapogon%20kauderni) [3](https://repository.library.noaa.gov/view/noaa/16289/noaa_16289_DS1.pdf) [4](https://bioflux.com.ro/docs/2022.54-67.pdf)
- **矛盾｜棲地**：遊戲：空的沙地上，旁邊沒有海膽（SPEC 備注已寫「海膽沒有另外配」）。資料：幾乎都跟海膽在一起：盧武克 2,673 隻裡 98.8% 在冠海膽旁；另一篇 69.1% 海膽、16.4% 火珊瑚、10.7% 海葵、3.8% 海草。[1](https://bioflux.com.ro/docs/2022.54-67.pdf) [2](https://e-journal.unair.ac.id/JAFH/article/download/72699/34026/437825) [3](https://www.fishbase.se/summary/Pterapogon-kauderni.html)
- **缺口｜食物**：遊戲：飲食空白。資料：主要吃橈足類，也吃別的浮游動物和魚類寄生蟲的幼體。[1](https://repository.library.noaa.gov/view/noaa/16289/noaa_16289_DS1.pdf)
- **缺口｜行為：三到六隻**：遊戲：3～6 隻。資料：2015 年 11 個地點平均 14.1 隻，常見約 25 隻，小群也常見；維基寫約 9 隻；另一篇引用寫多為 1～6 隻。[1](https://repository.library.noaa.gov/view/noaa/16289/noaa_16289_DS1.pdf) [2](https://en.wikipedia.org/wiki/Banggai_cardinalfish) [3](https://e-journal.unair.ac.id/JAFH/article/download/72699/34026/437825)
- **矛盾｜行為：受驚就躲**：遊戲：躲進最近的珊瑚或礁石。資料：退到海膽的刺之間；幼魚也躲海葵。[1](https://www.fishbase.se/summary/Pterapogon-kauderni.html) [2](https://repository.library.noaa.gov/view/noaa/16289/noaa_16289_DS1.pdf)
- **資料修正**：`info.json` iucn → EN；`info.json` human → 無害；`info.json` diet → 橈足類為主，也吃其他浮游動物；`info.json` social → 小群到約 25 隻一群，2015 年 11 個地點平均 14 隻；`info.json` habitat → 有遮蔽的淺水：多泥沙的底、海草床、珊瑚礁；幾乎都待在長刺海膽旁邊；`diel.json` basis → 本種：白天覓食，跟其他天竺鯛不同（NOAA 評估報告 2015）；`diel.json` source → https://repository.library.noaa.gov/view/noaa/16289/noaa_16289_DS1.pdf
- **規則建議（由 Ken 決定）**：跟刺冠海膽（Diadema setosum，遊戲已有同一種）放在一起：停在海膽上方，受驚時躲進刺裡。原因：四個來源都把牠跟這種海膽連在一起；遊戲現在兩種都有，只是沒配。[1](https://bioflux.com.ro/docs/2022.54-67.pdf) [2](https://e-journal.unair.ac.id/JAFH/article/download/72699/34026/437825) [3](https://www.fishbase.se/summary/Pterapogon-kauderni.html) [4](https://repository.library.noaa.gov/view/noaa/16289/noaa_16289_DS1.pdf)
- **規則建議（由 Ken 決定）**：決定要不要留：牠是邦蓋群島特有種，台灣和帛琉都沒有紀錄，而且遊戲裡深度太淺、可能根本不出現。原因：地理分布跟遊戲不合；留的話要當成「印尼的潛點」。[1](https://api.taicol.tw/v2/taxon?scientific_name=Pterapogon%20kauderni) [2](https://repository.library.noaa.gov/view/noaa/16289/noaa_16289_DS1.pdf)

## 觸角蓑鮋 *Pterois antennata*（spotfinlion）
- **矛盾｜學名**：遊戲：Pterois antennata。資料：現在的有效名是 Pteropterus antennatus（WoRMS、TaiCOL 都已經改）。2023 年的修訂把 Pteropterus 屬恢復成獨立的屬。台灣有，中文名不變。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Pterois%20antennata?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Pterois%20antennata) [3](https://www.frontiersin.org/articles/10.3389/fmars.2023.1109655)
- **缺口｜食物**：遊戲：不捕食；蝦蟹。資料：蝦蟹（FishBase）；維基加上小魚。遊戲裡牠夜潛也不獵食。[1](https://www.fishbase.se/summary/Pterois-antennata.html) [2](https://en.wikipedia.org/wiki/Pterois_antennata)
- **資料修正**：`info.json` iucn → LC；`info.json` sci → Pteropterus antennatus；`diel.json` sci → Pteropterus antennatus；`info.json` social → 成魚通常單獨，會趕走別的蓑鮋；幼魚和繁殖時成群（弱）；`info.json` diet → 蝦蟹；也吃小魚（維基百科）（弱）；`diel.json` source → https://www.fishbase.se/summary/Pterois-antennata.html
- **規則建議（由 Ken 決定）**：同一次修訂裡，遊戲還有三種「不做」的也改了屬名：輻紋蓑鮋 → Pteropterus radiatus、雙眼斑短鰭蓑鮋 → Nemapterois biocellatus、短鰭簑鮋 → Neochirus brachyptera。原因：四種一起改，SPEC 才會一致（斑馬短鰭蓑鮋不變）。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Pterois%20radiata?like=false&marine_only=false) [2](https://www.marinespecies.org/rest/AphiaRecordsByName/Dendrochirus%20biocellatus?like=false&marine_only=false) [3](https://www.marinespecies.org/rest/AphiaRecordsByName/Dendrochirus%20brachypterus?like=false&marine_only=false) [4](https://www.frontiersin.org/articles/10.3389/fmars.2023.1109655)

## 斑馬短鰭蓑鮋 *Dendrochirus zebra*（zebralion）
- **缺口｜棲地**：遊戲：礁石邊、離地 2～5 像素。資料：白天在洞、縫、岩棚下；維基寫在石頭或珊瑚下照不到光的地方。遊戲白天讓牠露在外面。[1](https://fishesofaustralia.net.au/home/species/3210) [2](https://en.wikipedia.org/wiki/Zebra_lionfish)
- **缺口｜食物**：遊戲：飲食空白、不捕食。資料：小型甲殼類和魚。[1](https://researchonline.jcu.edu.au/38089/) [2](https://en.wikipedia.org/wiki/Zebra_lionfish)
- **缺口｜體型**：遊戲：最大 25 公分（沒寫量法）。資料：FishBase 25 是標準體長；澳洲魚類資料庫最大只寫 18（全長）。差很多。[1](https://www.fishbase.se/summary/Dendrochirus-zebra.html) [2](https://fishesofaustralia.net.au/home/species/3210)
- **矛盾｜行為：二到三隻**：遊戲：2～3 隻。資料：來源衝突。支持單獨：三宅島的專門研究寫牠是單獨的掠食者、活動範圍重疊；樣線平均 1 隻。支持成群：FishBase 寫有時小群；維基寫 2～3 隻；大堡礁研究看過最多 4 隻一起獵食（那篇還包括別種）。[1](https://www.jstage.jst.go.jp/article/jji1950/28/1/28_1_52/_article) [2](https://reeflifesurvey.com/species/dendrochirus-zebra/) [3](https://www.fishbase.se/summary/Dendrochirus-zebra.html) [4](https://en.wikipedia.org/wiki/Zebra_lionfish) [5](https://pmc.ncbi.nlm.nih.gov/articles/PMC4090549)
- **缺口｜行為：雄魚打架**：遊戲：文字寫雄魚有攻擊性，遊戲沒做。資料：雄魚為了雌魚常打架，會被對手的毒棘刺傷。[1](https://www.jstage.jst.go.jp/article/jji1950/28/1/28_1_52/_article)
- **資料修正**：`info.json` iucn → LC；`info.json` size → 最大 25 公分（標準體長）；`info.json` depth → 0～115 公尺；`info.json` diet → 小型甲殼類和魚；`info.json` social → 多半單獨，活動範圍重疊；有時小群；`diel.json` conf → medium；`diel.json` basis → 本種白天躲在洞、縫、岩棚下（澳洲魚類資料庫）；夜裡獵食是依同科推的；`diel.json` source → https://fishesofaustralia.net.au/home/species/3210；`sleep.json` where → 白天躲在洞、縫、岩棚下；`sleep.json` source → https://fishesofaustralia.net.au/home/species/3210；`sleep.json` note → 澳洲魚類資料庫：本種白天躲在洞、縫、岩棚下；維基也寫在石頭或珊瑚下照不到光的地方休息
- **規則建議（由 Ken 決定）**：改成 1 隻為主，偶爾 2～3 隻。原因：專門研究和樣線都是單獨；成群的來源也存在，所以不用完全拿掉。[1](https://www.jstage.jst.go.jp/article/jji1950/28/1/28_1_52/_article) [2](https://reeflifesurvey.com/species/dendrochirus-zebra/) [3](https://pmc.ncbi.nlm.nih.gov/articles/PMC4090549)

## 玫瑰毒鮋 *Synanceia verrucosa*（stonefish）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：夜行、伏擊（澳洲魚類資料庫）；夜裡比白天活動（太平洋水族館）。但飼養觀察（昆士蘭博物館論文，摘要）說日落前後活動最少。來源不完全一致。[1](https://fishesofaustralia.net.au/home/species/3341) [2](https://aquariumofpacific.org/onlinelearningcenter/species/reef_stonefish) [3](https://www.museum.qld.gov.au/collections-and-research/memoirs/nature-65/mqm-n65-1-lennox-bulow-et-al)
- **缺口｜棲地**：遊戲：礁石邊趴著。資料：白天常在岩棚下、洞裡，或半埋在礁台的沙和碎石裡；用胸鰭把沙撥開埋自己。退潮時在潮池。[1](https://fishesofaustralia.net.au/home/species/3341) [2](https://australian.museum/learn/animals/fishes/reef-stonefish-synanceia-verrucosa-bloch-schneider-1801/) [3](https://aquariumofpacific.org/onlinelearningcenter/species/reef_stonefish)
- **沒查到依據｜食物**：遊戲：吃三斑圓雀鯛和尾斑鈍鰕虎，伸到嘴前 6.5 像素內就吸，日夜都吃。資料：吃魚、甲殼類、頭足類，等獵物游過（約 0.015 秒一口）。沒有來源點名這兩種魚，也沒有種層級的胃內容。[1](https://fishesofaustralia.net.au/home/species/3341) [2](https://www.fishbase.se/summary/Synanceia-verrucosa.html) [3](https://en.wikipedia.org/wiki/Synanceia_verrucosa) [4](https://australian.museum/learn/animals/fishes/reef-stonefish-synanceia-verrucosa-bloch-schneider-1801/)
- **缺口｜體型**：遊戲：最大 40 公分。資料：最大 40（標準體長）、常見 27（全長）；澳洲博物館寫約 35。[1](https://www.fishbase.se/summary/Synanceia-verrucosa.html) [2](https://australian.museum/learn/animals/fishes/reef-stonefish-synanceia-verrucosa-bloch-schneider-1801/)
- **資料修正**：`info.json` iucn → LC；`info.json` size → 最大 40 公分（標準體長），常見 27 公分（全長）（會改遊戲）；`info.json` diet → 魚、甲殼類、頭足類；`info.json` habitat → 礁台和淺潟湖的沙或碎石區；白天常在岩棚下、洞裡，或半埋在沙和碎石裡；`diel.json` act → night；`diel.json` conf → medium；`diel.json` day_visible → 是；`diel.json` basis → 本種：夜行的伏擊掠食者，白天在岩棚下或半埋在沙裡（澳洲魚類資料庫）；飼養觀察說日落前後活動最少（昆士蘭博物館）；`diel.json` source → https://fishesofaustralia.net.au/home/species/3341；`sleep.json` time → day；`sleep.json` where → 白天停在岩棚下、洞裡，或半埋在沙和碎石裡；`sleep.json` source → https://fishesofaustralia.net.au/home/species/3341；`sleep.json` note → 澳洲魚類資料庫：夜行；白天在礁台上半埋在沙或碎石裡。維基：靜靜趴在礁底伏擊
- **規則建議（由 Ken 決定）**：放在沙或碎石上時半埋，只露眼睛和嘴。原因：三個來源都寫本種會埋自己；畫面的建議。[1](https://fishesofaustralia.net.au/home/species/3341) [2](https://australian.museum/learn/animals/fishes/reef-stonefish-synanceia-verrucosa-bloch-schneider-1801/) [3](https://aquariumofpacific.org/onlinelearningcenter/species/reef_stonefish) [4](https://reeflifesurvey.com/species/synanceia-verrucosa/)

## 前鰭吻鮋 *Rhinopias frondosa*（weedy）
- **沒查到依據｜行為：白天不出現**：遊戲：白天的潛水完全不出現。資料：沒查到白天會躲起來看不到。來源只寫夜裡獵食、平常待在海床或珊瑚頂上靠偽裝。[1](https://www.fishbase.se/summary/Rhinopias-frondosa.html) [2](https://www.aquariumofpacific.org/onlinelearningcenter/species/weedy_scorpionfish) [3](https://en.wikipedia.org/wiki/Rhinopias_frondosa)
- **缺口｜深度**：遊戲：10 公尺以深，沒寫最深。資料：10～297（FishBase、澳洲魚類資料庫）；13～90（維基）；太平洋水族館寫平常 6～25。[1](https://www.fishbase.se/summary/Rhinopias-frondosa.html) [2](https://fishesofaustralia.net.au/home/species/2114) [3](https://en.wikipedia.org/wiki/Rhinopias_frondosa) [4](https://www.aquariumofpacific.org/onlinelearningcenter/species/weedy_scorpionfish)
- **缺口｜行為：用鰭走路、左右搖**：遊戲：文字有寫，遊戲完全不動。資料：很少游，用胸鰭和腹鰭在底上爬；獵食時像漂動的海草一樣搖。[1](https://www.aquariumofpacific.org/onlinelearningcenter/species/weedy_scorpionfish) [2](https://en.wikipedia.org/wiki/Rhinopias_frondosa)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 棘有毒；`info.json` depth → 10～297 公尺；`diel.json` basis → 本種：夜裡獵食（FishBase、澳洲魚類資料庫）；白天看不看得到沒查到；`diel.json` source → https://www.fishbase.se/summary/Rhinopias-frondosa.html
- **規則建議（由 Ken 決定）**：決定白天要不要也出現（diel.json 的 day_visible 改成是）。原因：沒有來源說白天看不到，牠是停在外面靠偽裝的；但也沒查到明寫白天看得到的來源，所以沒有列成資料修正。[1](https://www.fishbase.se/summary/Rhinopias-frondosa.html) [2](https://www.aquariumofpacific.org/onlinelearningcenter/species/weedy_scorpionfish)

## 白斑躄魚 *Antennarius pictus*（paintedfrog）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到本種日夜活動的記載；frogfish.ch 寫躄魚科在暗處也會用釣竿，沒有指明這一種。[1](https://www.fishbase.se/summary/Antennarius-pictus.html) [2](https://fishesofaustralia.net.au/home/species/3831) [3](https://en.wikipedia.org/wiki/Antennarius_pictus) [4](https://frogfish.ch/frogfish-feeding.html)
- **缺口｜棲地**：遊戲：礁石上。資料：有遮蔽的礁和碎石區，成魚多半在海綿旁邊；也在沙地、藻場、繫船繩上（藍碧）。遊戲沒有配海綿。[1](https://www.fishbase.se/summary/Antennarius-pictus.html) [2](https://fishesofaustralia.net.au/home/species/3831) [3](https://critters.lembehresort.com/painted_frogfish_antennarius_pictus_c63.html)
- **缺口｜食物**：遊戲：飲食空白、不捕食。資料：主要吃魚，有時吃別的躄魚；趴著不動，在嘴前晃釣竿引獵物。[1](https://fishesofaustralia.net.au/home/species/3831) [2](https://en.wikipedia.org/wiki/Antennarius_pictus)
- **缺口｜體型**：遊戲：最大 30 公分。資料：最大 30（全長）、24（標準體長）；藍碧的潛水中心寫到 15。[1](https://fishesofaustralia.net.au/home/species/3831) [2](https://www.fishbase.se/summary/Antennarius-pictus.html) [3](https://critters.lembehresort.com/painted_frogfish_antennarius_pictus_c63.html)
- **缺口｜行為：晃釣竿引魚**：遊戲：沒有。資料：第一背棘像釣竿，末端的餌像一條粉紅到褐色的小魚；本種有照片紀錄。[1](https://fishesofaustralia.net.au/home/species/3831) [2](https://en.wikipedia.org/wiki/Antennarius_pictus) [3](https://frogfish.ch/frogfish-feeding.html)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 無害；`info.json` size → 最大 30 公分（全長）；24 公分（標準體長）；`info.json` depth_usual → 16 公尺以淺；`info.json` diet → 魚為主；用釣竿引獵物過來；`info.json` rules → 單獨趴在礁石上不動、有偽裝；圓胖的身體、橘色、身上幾個像海綿孔的深色圓斑、尾鰭三個圓斑（弱）
- **規則建議（由 Ken 決定）**：偶爾在嘴前晃一下釣竿，附近的小魚靠近就一口吸進去（可用現有的 prey）。原因：本種釣魚行為有兩個以上來源；沒有來源點名獵物的種。[1](https://fishesofaustralia.net.au/home/species/3831) [2](https://en.wikipedia.org/wiki/Antennarius_pictus)

## 庫達海馬 *Hippocampus kuda*（kuda）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：Animal Diversity Web 寫本種白天活動；FishBase、維基沒寫。只有一個來源。[1](https://animaldiversity.org/accounts/Hippocampus_kuda) [2](https://www.fishbase.se/summary/Hippocampus-kuda.html) [3](https://en.wikipedia.org/wiki/Hippocampus_kuda)
- **缺口｜棲地**：遊戲：勾在珊瑚上。資料：主要在海草床、紅樹林、河口、海灣、港口、沿岸泥坡，也在外礁的藻類區；會勾在漂流的馬尾藻上離岸 20 公里。遊戲只放珊瑚。[1](https://www.fishbase.se/summary/Hippocampus-kuda.html) [2](https://animaldiversity.org/accounts/Hippocampus_kuda)
- **缺口｜體型**：遊戲：最大 30 公分。資料：最大 30（全長，FishBase）；Animal Diversity Web 寫成體高 7～17；維基寫 17～30。海馬常量「高」，跟全長不同。[1](https://www.fishbase.se/summary/Hippocampus-kuda.html) [2](https://animaldiversity.org/accounts/Hippocampus_kuda) [3](https://en.wikipedia.org/wiki/Hippocampus_kuda)
- **資料修正**：`info.json` iucn → VU；`info.json` human → 無害；被大量捕捉做中藥和水族買賣；`info.json` depth → 0～68 公尺；`info.json` habitat → 海草床、紅樹林、河口、海灣和沿岸泥坡；也在外礁的藻類區；`diel.json` act → day（弱）（會改遊戲）；`diel.json` conf → medium（弱）；`diel.json` basis → 本種：白天活動（Animal Diversity Web，只有一個來源）（弱）；`diel.json` source → https://animaldiversity.org/accounts/Hippocampus_kuda（弱）
- **規則建議（由 Ken 決定）**：改放在海草上，不放珊瑚（地形已有海草 grass，但 spawn.at 還沒有這個選項）。原因：本種的棲地以海草和河口為主。[1](https://www.fishbase.se/summary/Hippocampus-kuda.html) [2](https://animaldiversity.org/accounts/Hippocampus_kuda)

## 剃刀魚 *Solenostomus paradoxus*（ghostpipe）
- **缺口｜學名**：遊戲：Solenostomus paradoxus。資料：WoRMS 列為有效名；TaiCOL 列為台灣有的種。中文名 TaiCOL 用「細吻剃刀魚」，遊戲用「剃刀魚」。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Solenostomus%20paradoxus?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Solenostomus%20paradoxus)
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Solenostomus-paradoxus.html) [2](https://fishesofaustralia.net.au/home/species/3165) [3](https://fishesofaustralia.net.au/home/family/164) [4](https://en.wikipedia.org/wiki/Solenostomus_paradoxus)
- **缺口｜棲地**：遊戲：礁石旁。資料：有流的礁緣；常在海百合、海扇（柳珊瑚）、黑珊瑚、漂浮的藻旁邊，顏色配合周圍。遊戲沒有放在這些東西旁邊。[1](https://www.fishbase.se/summary/Solenostomus-paradoxus.html) [2](https://fishesofaustralia.net.au/home/species/3165)
- **缺口｜體型**：遊戲：最大 12 公分。資料：最大 12（全長，FishBase）；11（澳洲魚類資料庫）；維基寫雌魚平均 13，雄魚小約 37%。遊戲不分大小。[1](https://www.fishbase.se/summary/Solenostomus-paradoxus.html) [2](https://fishesofaustralia.net.au/home/species/3165) [3](https://en.wikipedia.org/wiki/Solenostomus_paradoxus)
- **資料修正**：`info.json` iucn → LC；`info.json` human → 無害
- **規則建議（由 Ken 決定）**：改放在海百合或海扇旁邊；一對的時候一大（雌）一小（雄）。原因：三個來源寫本種跟海百合、海扇在一起；雌魚明顯比較大。遊戲已有許氏大羽花（一種海百合）和海扇。[1](https://www.fishbase.se/summary/Solenostomus-paradoxus.html) [2](https://fishesofaustralia.net.au/home/species/3165) [3](https://en.wikipedia.org/wiki/Solenostomus_paradoxus)

## 帶紋矛吻海龍 *Dunckerocampus dactyliophorus*（ringedpipe）
- **缺口｜學名**：遊戲：Dunckerocampus dactyliophorus。資料：WoRMS 列為有效名；TaiCOL 列為台灣有的種。中文名 TaiCOL 用「帶紋斑節海龍」，遊戲用「帶紋矛吻海龍」。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Dunckerocampus%20dactyliophorus?like=false&marine_only=false) [2](https://api.taicol.tw/v2/taxon?scientific_name=Dunckerocampus%20dactyliophorus)
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Dunckerocampus-dactyliophorus.html) [2](https://fishesofaustralia.net.au/home/species/3178) [3](https://en.wikipedia.org/wiki/Dunckerocampus_dactyliophorus) [4](https://www.whatsthatfish.com/fish/ringed-pipefish/315)
- **缺口｜深度**：遊戲：5～56 公尺，最常出現在 22.5 公尺。資料：5～56；澳洲魚類資料庫另寫通常在 10 公尺以淺的洞和縫（這句可能只講澳洲）。[1](https://www.fishbase.se/summary/Dunckerocampus-dactyliophorus.html) [2](https://fishesofaustralia.net.au/home/species/3178)
- **資料修正**：`info.json` iucn → DD；`info.json` human → 無害；`info.json` depth_usual → 10 公尺以淺（澳洲魚類資料庫）
- **規則建議（由 Ken 決定）**：深度表加「最常出現」約 5～10 公尺。原因：澳洲魚類資料庫寫通常在 10 公尺以淺；FishBase 沒寫，只有一個來源，要不要採用由人決定。[1](https://fishesofaustralia.net.au/home/species/3178) [2](https://www.fishbase.se/summary/Dunckerocampus-dactyliophorus.html)

## 總表

| 物種 | 矛盾 | 沒查到依據 | 建議考慮拿掉 | 缺口 | 資料修正 強／弱 | 規則建議 |
|---|---|---|---|---|---|---|
| 金口馬夫魚 | 0 | 1 | 0 | 1 | 2／0 | 0 |
| 六帶蓋刺魚 | 0 | 1 | 0 | 2 | 3／0 | 1 |
| 二色刺尻魚 | 0 | 1 | 0 | 2 | 4／0 | 0 |
| 黃顱蓋刺魚 | 0 | 1 | 0 | 0 | 2／0 | 0 |
| 擬刺尾鯛 | 0 | 0 | 0 | 1 | 3／3 | 0 |
| 綠刺尾鯛 | 0 | 0 | 0 | 2 | 4／3 | 0 |
| 線紋刺尾鯛 | 0 | 0 | 0 | 3 | 6／0 | 1 |
| 高鰭刺尾鯛 | 0 | 0 | 0 | 2 | 7／4 | 1 |
| 黑背鼻魚 | 0 | 0 | 0 | 2 | 9／0 | 1 |
| 尖吻棘魨 | 0 | 0 | 0 | 4 | 5／7 | 1 |
| 輻紋叉鼻魨 | 0 | 1 | 0 | 0 | 2／3 | 0 |
| 角箱魨 | 0 | 1 | 0 | 3 | 4／0 | 1 |
| 狐籃子魚 | 2 | 0 | 0 | 2 | 3／2 | 2 |
| 圓翅燕魚 | 0 | 1 | 0 | 2 | 3／0 | 0 |
| 五線笛鯛 | 1 | 1 | 0 | 3 | 7／0 | 2 |
| 斑胡椒鯛 | 1 | 0 | 0 | 3 | 8／0 | 1 |
| 考氏鰭天竺鯛 | 3 | 0 | 0 | 2 | 7／0 | 2 |
| 觸角蓑鮋 | 1 | 0 | 0 | 1 | 4／2 | 1 |
| 斑馬短鰭蓑鮋 | 1 | 0 | 0 | 4 | 11／0 | 1 |
| 玫瑰毒鮋 | 0 | 1 | 0 | 3 | 13／0 | 1 |
| 前鰭吻鮋 | 0 | 1 | 0 | 2 | 5／0 | 1 |
| 白斑躄魚 | 0 | 1 | 0 | 4 | 5／1 | 1 |
| 庫達海馬 | 0 | 0 | 0 | 3 | 4／4 | 1 |
| 剃刀魚 | 0 | 1 | 0 | 3 | 2／0 | 1 |
| 帶紋矛吻海龍 | 0 | 1 | 0 | 2 | 3／0 | 1 |
| **合計** | 9 | 13 | 0 | 56 | 126／29 | 21 |

## 最重要的發現

1. **五線笛鯛的深度讀錯了**：FishBase 的「通常 30～40 公尺」只講某些太平洋地點 100 隻以上的大群，整個種是 2～40 公尺。遊戲照 30～40 算，20 公尺以淺的機率是 0，等於一般潛水深度遇不到牠。改深度表就能修。
2. **考氏鰭天竺鯛有三個問題**：牠只產在印尼邦蓋群島一帶（TaiCOL 標台灣沒有）；野外幾乎都待在長刺海膽旁邊，遊戲放在空沙地上；深度 1～2 公尺在遊戲裡幾乎沒有地方可以出現（SPEC 附錄的模擬是 0）。遊戲已經有同一種海膽（刺冠海膽），可以配起來。
3. **觸角蓑鮋的學名改了**：現在是 *Pteropterus antennatus*，WoRMS 和 TaiCOL 都已經改。同一次修訂還動到遊戲裡三種「不做」的蓑鮋。
4. **狐籃子魚在台灣算哪一種，兩個名錄不一致**：WoRMS 列為有效種，TaiCOL 把它併進單斑臭肚魚。遊戲做的是狐籃子魚，單斑臭肚魚列為不做。要由 Ken 決定。
5. **玫瑰毒鮋有日夜資料了**：澳洲魚類資料庫寫夜行，白天在岩棚下或半埋在沙裡；原本寫沒有資料。但飼養觀察說牠日落前後最不活動，不完全一致。改了之後白天一樣看得到，不影響玩法。
6. **斑馬短鰭蓑鮋多半單獨**：三宅島的專門研究寫單獨，樣線平均 1 隻；遊戲放 2～3 隻。也有成群獵食的研究，所以是衝突，不是全錯。
7. **斑胡椒鯛夜裡應該出去覓食**：遊戲的夜潛跟白天一樣停著不動。
8. **八種缺「常見長度」**：遊戲拿最大長度打 0.62 折代替。差最多的是角箱魨（算成約 29，FishBase 常見 40）、斑胡椒鯛（約 45，常見 60）、五線笛鯛（約 24，常見 30）、狐籃子魚（約 16，常見 20）；尖吻棘魨反過來（約 19，常見 15）。
9. **線紋刺尾鯛的地盤行為有很具體的研究**：每隻守約 2.3 平方公尺，一天趕走入侵者約 1,900 次；遊戲只寫在文字裡，沒有做。另外規則寫「放寬到 12 公尺以淺」，但深度表是 1～3 公尺，10 公尺以深機率是 0，兩邊對不起來。
10. **日夜原本只靠同科通則的，有九種查到本種資料**：擬刺尾鯛、綠刺尾鯛、線紋刺尾鯛、黑背鼻魚、尖吻棘魨、輻紋叉鼻魨、五線笛鯛、斑馬短鰭蓑鮋（這八種結果都跟遊戲現在一樣），加上原本沒有資料的庫達海馬（只有一個來源寫白天活動，照改的話夜潛會變成在睡覺）。

另外，狐籃子魚的規則文字還寫「四成機率被毒棘刺到」，程式和 SPEC 8.4 已經是三成。

沒有任何一種的行為是「完全沒有依據、應該拿掉」的。有兩個 ※ 查到依據、可以拿掉：高鰭刺尾鯛的 1～2 隻、白斑躄魚的單獨。

## 沒辦法確認的

- 沒查到本種日夜活動：金口馬夫魚、六帶蓋刺魚、二色刺尻魚、黃顱蓋刺魚、角箱魨、圓翅燕魚、白斑躄魚、剃刀魚、帶紋矛吻海龍；狐籃子魚只有整個科的說明。
- 輻紋叉鼻魨、圓翅燕魚、角箱魨、考氏鰭天竺鯛夜裡在哪裡休息，沒查到。
- 前鰭吻鮋白天看不看得到，沒查到。遊戲白天完全不放牠，沒有來源支持，也沒有來源反對。
- 玫瑰毒鮋的獵物（三斑圓雀鯛、尾斑鈍鰕虎）沒有來源點名，只知道吃魚、甲殼類、頭足類。
- 沒打開的：考氏鰭天竺鯛棲地的原始論文（Copeia 2004，被網站擋下）、Randall 1961 的綠刺尾鯛論文（檔案下載失敗）、台灣魚類資料庫（要登入驗證）、薩摩亞線紋刺尾鯛的漁業論文（網址已失效）。用其他來源代替。
- 只讀到摘要的：Craig 1996（線紋刺尾鯛）、Moyer 和 Zaiser 1981（斑馬短鰭蓑鮋）、昆士蘭博物館的毒鮋飼養研究、關島的鼻魚追蹤、大堡礁的圓翅燕魚實驗。
- Hobson 1974 只讀了三段（總表、第 20.5 萬～35.5 萬字元）；這批的種在讀到的部分沒有自己的條目，所以沒有用來改日夜。
- Newman 1995 的論文只讀了前 20 萬字元（全文 52 萬）。
- IUCN 狀態是從 FishBase 頁面抄的，沒有直接開紅皮書。
- 被摸的機率、躲起來的秒數這些數字都沒有來源，也沒有文獻可以查。

## 要人工核對

- 角箱魨的大小：FishBase 常見 40 公分，維基引的量測平均只有 10～12 公分。
- 斑馬短鰭蓑鮋的最大體長：25（標準體長，FishBase）或 18（全長，澳洲魚類資料庫）。
- 庫達海馬的體型：30（全長）或 7～17（高度），量法不同。
- 剃刀魚的最大體長：12（FishBase）、11（澳洲魚類資料庫），維基卻寫雌魚平均 13。
- 二色刺尻魚的 15 公分、高鰭刺尾鯛的 40 公分是標準體長還是全長。
- 帶紋矛吻海龍「10 公尺以淺」是整個種，還是只講澳洲。
- 線紋刺尾鯛每天 1,900 次驅趕、17,000 口（Craig 1996 摘要）。
- 考氏鰭天竺鯛一群的隻數：平均 14（NOAA）、約 9（維基）、多為 1～6（另一篇引用）。
- 中文名跟 TaiCOL 不同的：金口馬夫魚（三帶立旗鯛）、剃刀魚（細吻剃刀魚）、帶紋矛吻海龍（帶紋斑節海龍）；斑馬短鰭蓑鮋只差「蓑／簑」。
