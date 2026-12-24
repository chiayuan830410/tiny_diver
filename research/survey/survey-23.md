# 物種查證 survey-23（24 種）

2026-12-25。只列矛盾、缺口、沒查到依據的；一致的省略（完整在 survey-23.json）。
「沒查到」是查過沒找到，不等於沒有。網頁是經過擷取工具讀的，數字請看最後的「要人工核對」。
資料修正標「弱」的是維基百科、潛店、圖鑑站、水族雜誌；標「會改遊戲」的改了會影響畫面大小或行為。
體型的修正要重跑 `npm run sizes`；深度讀的是 `tools/depths/`，只改 info.json 不會動到，要動的寫在規則建議裡。

## 花斑連鰭䲗 *Synchiropus splendidus*（mandarin）
- **缺口｜日夜活動**：遊戲：只在白天（本種，ADW）。資料：白天活動對，但帛琉的研究看到正中午大多躲著啃活珊瑚，清晨和傍晚才比較常露面；產卵只在日落前後約 16～18 分鐘。[1](https://link.springer.com/article/10.1007/s10641-022-01281-1) [2](https://animaldiversity.org/accounts/Synchiropus_splendidus)
- **缺口｜食物**：遊戲：飲食空白。資料：吃小型底棲無脊椎動物（端足類、等足類、小蟲、原生動物）。[1](https://animaldiversity.org/accounts/Synchiropus_splendidus)
- **缺口｜行為：黃昏成對往上升產卵**：遊戲：只寫在說明裡。資料：有據：傍晚成對貼著往上升再放卵；雌雄約 1.24 比 1，沒有看到集體產卵。[1](https://link.springer.com/article/10.1007/s10641-022-01281-1) [2](https://www.fishbase.se/summary/Synchiropus-splendidus.html)
- **矛盾｜行為：夜裡睡在哪**：遊戲：沒查到，夜潛時貼著底睡。資料：帛琉：產卵後雌魚到附近共用的睡覺處，雄魚天黑後待進有遮蔽的珊瑚洞。[1](https://link.springer.com/article/10.1007/s10641-022-01281-1)
- **資料修正**：`info.json` diet → 小型底棲無脊椎動物（端足類、等足類、小蟲、原生動物）；`info.json` human → 無害；`info.json` iucn → LC；`info.json` other → 日落前後成對貼著往上升產卵；皮膚黏液有怪味和苦味，推測能趕走掠食者；`diel.json` basis → 本種：白天活動（ADW）；帛琉的研究：正中午大多躲著，清晨和傍晚較常露面，日落前後產卵；`sleep.json` mode → crevice（會改遊戲）；`sleep.json` where → 帛琉：雌魚到附近共用的睡覺處，雄魚天黑後待進有遮蔽的珊瑚洞；`sleep.json` source → https://link.springer.com/article/10.1007/s10641-022-01281-1；`sleep.json` note → 睡在珊瑚洞是雄魚的紀錄，雌魚只寫共用的睡覺處
- **規則建議（由 Ken 決定）**：（可選）黃昏時段成對往上升一小段再回去；遊戲沒有黃昏的話可以不做。原因：本種最有名、紀錄最清楚的行為。[1](https://link.springer.com/article/10.1007/s10641-022-01281-1)

## 絲鰭線塘鱧 *Nemateleotris magnifica*（firegoby）
- **缺口｜行為：抖背鰭**：遊戲：只寫在說明裡。資料：有據：習慣把旗子一樣的第一背鰭一直前後彈。[1](https://www.fishbase.se/summary/Nemateleotris-magnifica.html) [2](https://reeflifesurvey.com/species/nemateleotris-magnifica/)
- **缺口｜行為：夜裡睡在哪**：遊戲：沒查到，夜潛時貼著底睡。資料：水族雜誌：這一類晚上睡在洞裡。[1](https://www.tfhmagazine.com/articles/saltwater/lets-play-darts-marine-dartfish)
- **資料修正**：`info.json` depth → 6～70 公尺（澳洲魚類資料庫、Reef Life Survey）；0～70 公尺（FishBase）；`info.json` human → 無害；`info.json` iucn → LC；`diel.json` basis → 水族雜誌：線塘鱧這一類白天在洞口上方吃浮游生物、夜裡睡在洞裡；沒有本種的野外研究（弱）；`diel.json` source → https://www.tfhmagazine.com/articles/saltwater/lets-play-darts-marine-dartfish（弱）；`sleep.json` mode → crevice（弱，會改遊戲）；`sleep.json` time → night（弱）；`sleep.json` where → 洞裡（同類的習性）（弱）；`sleep.json` level → family（弱）；`sleep.json` source → https://www.tfhmagazine.com/articles/saltwater/lets-play-darts-marine-dartfish（弱）
- **規則建議（由 Ken 決定）**：停著的時候讓第一背鰭一直前後彈。原因：本種最好認的動作，兩個資料庫都寫。[1](https://www.fishbase.se/summary/Nemateleotris-magnifica.html) [2](https://reeflifesurvey.com/species/nemateleotris-magnifica/)

## 縱帶盾齒鳚 *Aspidontus taeniatus*（falsecleaner）
- **沒查到依據｜日夜活動**：遊戲：只在白天（同科通則，沒有來源）。資料：本種的來源沒有寫日夜。[1](https://www.fishbase.se/summary/Aspidontus-taeniatus.html) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC7250849)
- **缺口｜棲所**：遊戲：礁石旁懸停；被摸就逃。資料：潟湖、礁台、外礁坡；成魚常成對待在空蟲管或窄洞裡。[1](https://www.fishbase.se/summary/Aspidontus-taeniatus.html)
- **缺口｜食物**：遊戲：飲食空白；遊戲裡不吃東西。資料：主要吃管蟲（大旋鰓蟲）的觸手、雀鯛的卵、硨磲外套膜邊緣，也咬魚鰭。咬魚鰭多半是 7 公分以下的小魚：石垣島占小魚攝食的中位數 83%、瀨底島 10%，大魚幾乎不咬。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7250849) [2](https://www.fishbase.se/summary/Aspidontus-taeniatus.html)
- **矛盾｜行為：被摸會咬人**：遊戲：說明還寫「摸牠八成機率被咬一口，罰 5 千」；程式已經沒有這條。資料：FishBase：對人無害。2026-12-22 已經照資料從程式和 8.4 拿掉，info.json 和 8.5 表的文字沒跟著改。[1](https://www.fishbase.se/summary/Aspidontus-taeniatus.html)
- **缺口｜行為：假扮裂唇魚騙魚靠近再咬**：遊戲：只有長得像；沒有動作。資料：有據：模仿裂唇魚的游動引魚靠近，咬一口就退回珊瑚；老練的魚會追趕牠。[1](https://www.fishbase.se/summary/Aspidontus-taeniatus.html) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC7250849)
- **資料修正**：`info.json` diet → 管蟲的觸手、雀鯛等魚的卵、硨磲外套膜邊緣、底棲無脊椎動物、浮游動物；小型個體也咬別的魚的鰭、皮膚和鱗片；`info.json` human → 無害；`info.json` iucn → LC；`info.json` rules → 1～2 隻在礁石旁，長得跟裂唇魚很像；被摸就逃，不咬人；`diel.json` conf → low；`diel.json` basis → 本種的來源沒寫日夜；原本寫的「鳚科普遍白天活動」沒有附來源
- **規則建議（由 Ken 決定）**：讓牠去咬停下來等清潔的魚一口（被咬的躲開），再退回礁石。原因：這是牠最有名的行為；裂唇魚的清潔站遊戲已經有了。但大型個體很少咬，機率要低。[1](https://www.fishbase.se/summary/Aspidontus-taeniatus.html) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC7250849)
- **規則建議（由 Ken 決定）**：（可選）附近有旋鰓蟲就去啄。原因：管蟲觸手是牠主要的食物之一；研究的是大旋鰓蟲 Spirobranchus giganteus。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7250849)

## 尖吻䱵 *Oxycirrhites typus*（longnosehawk）
- **沒查到依據｜日夜活動**：遊戲：只在白天（同科通則，沒有來源）。資料：同科不一致：Hobson 1974 的四種裡，兩種白天獵食、一種日夜都吃、一種夜行。本種只查到日落前後求偶產卵。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf) [2](https://www.fishbase.se/summary/Oxycirrhites-typus.html)
- **矛盾｜棲所**：遊戲：停在一般礁石上。資料：住在水流強的陡外礁坡，停在大型海扇和黑珊瑚的枝條間。遊戲有海扇地形，牠卻不長在上面。[1](https://www.fishbase.se/summary/Oxycirrhites-typus.html) [2](https://fishesofaustralia.net.au/home/species/2428) [3](https://link.springer.com/doi/10.1007/BF00002466)
- **資料修正**：`info.json` depth → 10～100 公尺；`info.json` human → 無害；`info.json` iucn → LC；`info.json` rules → 成對停在深處的礁石上（25 公尺以深）；白底紅格子、長吻；`diel.json` conf → low；`diel.json` basis → 本種沒寫日夜；同科不一致：Hobson 1974 的四種裡兩種白天獵食、一種日夜都吃、一種夜行；本種日落前後產卵；`diel.json` source → https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf
- **規則建議（由 Ken 決定）**：改成停在海扇上，不停在一般礁石上（spawn.at 要加一種海扇）。原因：三個來源都寫牠住在海扇和黑珊瑚上；海扇地形已經有了。[1](https://www.fishbase.se/summary/Oxycirrhites-typus.html) [2](https://fishesofaustralia.net.au/home/species/2428) [3](https://link.springer.com/doi/10.1007/BF00002466)

## 博氏孔鯒 *Cymbacephalus beauforti*（crocodile）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：四個來源都沒寫日夜。[1](https://www.fishbase.se/summary/Cymbacephalus-beauforti.html) [2](https://australian.museum/learn/animals/fishes/crocodilefish-cymbacephalus-beauforti-knapp-1973/) [3](https://en.wikipedia.org/wiki/De_Beaufort%27s_flathead)
- **矛盾｜棲所**：遊戲：放在礁石頂上。資料：趴在珊瑚、海草或紅樹林旁邊的沙地或碎石底上；遊戲的程式從礁石頂端算高度。[1](https://www.fishbase.se/summary/Cymbacephalus-beauforti.html) [2](https://australian.museum/learn/animals/fishes/crocodilefish-cymbacephalus-beauforti-knapp-1973/)
- **缺口｜食物**：遊戲：飲食空白，遊戲裡不吃東西。資料：吃魚和甲殼類，趴著等獵物經過。[1](https://australian.museum/learn/animals/fishes/crocodilefish-cymbacephalus-beauforti-knapp-1973/) [2](https://en.wikipedia.org/wiki/De_Beaufort%27s_flathead)
- **矛盾｜深度**：遊戲：2～3 公尺；程式又規定 12 公尺以淺。資料：FishBase 和 Reef Life Survey 1～12（通常 2～3）；澳洲博物館 1 到至少 30 公尺，館藏標本採自 5 公尺。用 2～3 公尺當範圍，模擬 4000 局船潛白天（sim-data/spawn-rates.md，v1.0.138）出現 0%。[1](https://www.fishbase.se/summary/Cymbacephalus-beauforti.html) [2](https://australian.museum/learn/animals/fishes/crocodilefish-cymbacephalus-beauforti-knapp-1973/) [3](https://reeflifesurvey.com/species/cymbacephalus-beauforti/)
- **缺口｜體型**：遊戲：最大 50 公分。資料：最大 50、常見 35（FishBase，全長）；澳洲博物館 54；Reef Life Survey 內文 58。[1](https://www.fishbase.se/summary/Cymbacephalus-beauforti.html) [2](https://australian.museum/learn/animals/fishes/crocodilefish-cymbacephalus-beauforti-knapp-1973/) [3](https://reeflifesurvey.com/species/cymbacephalus-beauforti/)
- **資料修正**：`info.json` size → 最大 54 公分（澳洲博物館），常見 35 公分（會改遊戲）；`info.json` depth → 1～12 公尺（FishBase）；1 到至少 30 公尺（澳洲博物館）；`info.json` diet → 魚、甲殼類；`info.json` human → 無害；`info.json` iucn → LC；`info.json` social → 單獨（有牠的樣線平均約 1 隻）；`info.json` habitat → 沙或碎石底，在珊瑚、海草或紅樹林旁邊；有遮蔽或半開放的礁區
- **規則建議（由 Ken 決定）**：放在礁石旁的沙地或碎石上，貼著底，不放在礁石頂。原因：來源都寫趴在沙或碎石底。[1](https://www.fishbase.se/summary/Cymbacephalus-beauforti.html) [2](https://australian.museum/learn/animals/fishes/crocodilefish-cymbacephalus-beauforti-knapp-1973/)
- **規則建議（由 Ken 決定）**：深度表改成 1～30 公尺（最常出現 3 公尺），拿掉「12 公尺以淺」。原因：現在的 2～3 公尺太窄，船潛一次都不會出現；澳洲博物館寫至少到 30 公尺。最常出現訂在 3 是照 FishBase 的通常深度，船潛還是會很少見。[1](https://australian.museum/learn/animals/fishes/crocodilefish-cymbacephalus-beauforti-knapp-1973/) [2](https://www.fishbase.se/summary/Cymbacephalus-beauforti.html)
- **規則建議（由 Ken 決定）**：加捕食：趴著不動，小魚游到嘴前才咬。原因：伏擊型，吃魚和甲殼類；沒查到吃哪幾種，要挑哪些魚由 Ken 決定。[1](https://australian.museum/learn/animals/fishes/crocodilefish-cymbacephalus-beauforti-knapp-1973/) [2](https://en.wikipedia.org/wiki/De_Beaufort%27s_flathead)

## 東方飛角魚 *Dactyloptena orientalis*（gurnard）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：夏威夷的圖鑑網站寫夜裡覓食；另一篇夏威夷報導寫潛水員白天會遇到牠在沙地上慢慢翻找。沒有論文。[1](https://www.marinelifephotography.com/fishes/lizardfishes/dactyloptena-orientalis.htm) [2](https://thegardenisland.com/?p=356636)
- **矛盾｜深度**：遊戲：1～10 公尺。資料：1～100；維基寫通常約 10 公尺；夏威夷圖鑑網站寫任何深度的沙泥地都有（照片拍在 1.5～34 公尺）。用 1～10 當範圍，模擬 4000 局船潛白天（sim-data/spawn-rates.md，v1.0.138）出現 0%。[1](https://www.fishbase.se/summary/Dactyloptena-orientalis.html) [2](https://en.wikipedia.org/wiki/Oriental_flying_gurnard) [3](https://www.marinelifephotography.com/fishes/lizardfishes/dactyloptena-orientalis.htm)
- **缺口｜體型**：遊戲：最大 40 公分。資料：最大 40、常見 20（全長）。[1](https://www.fishbase.se/summary/Dactyloptena-orientalis.html)
- **缺口｜行為：用腹鰭在底上走**：遊戲：說明寫慢慢爬，程式裡停著不動。資料：有據：用腹鰭在海床上走。[1](https://en.wikipedia.org/wiki/Oriental_flying_gurnard) [2](https://thegardenisland.com/?p=356636)
- **資料修正**：`info.json` size → 最大 40 公分，常見 20 公分（會改遊戲）；`info.json` human → 無害；`info.json` iucn → LC；`diel.json` basis → 夏威夷的圖鑑網站寫夜裡覓食；另一篇報導寫白天也看得到在沙地上翻找（弱）；`diel.json` source → https://www.marinelifephotography.com/fishes/lizardfishes/dactyloptena-orientalis.htm（弱）
- **規則建議（由 Ken 決定）**：深度表改寬：1～40 公尺，最常出現 10 公尺。原因：現在 1～10 公尺，船潛的沙地在約 30 公尺，一次都不會出現；來源寫整個範圍到 100 公尺。10 是照維基的「通常約 10 公尺」。[1](https://www.fishbase.se/summary/Dactyloptena-orientalis.html) [2](https://en.wikipedia.org/wiki/Oriental_flying_gurnard) [3](https://www.marinelifephotography.com/fishes/lizardfishes/dactyloptena-orientalis.htm)
- **規則建議（由 Ken 決定）**：平常讓牠在沙上慢慢走動、扒沙。原因：說明已經寫「慢慢爬」，程式沒做。[1](https://thegardenisland.com/?p=356636) [2](https://en.wikipedia.org/wiki/Oriental_flying_gurnard)

## 擬態章魚 *Thaumoctopus mimicus*（i1_mimicoctopus）
- **缺口｜食物**：遊戲：甲殼類、魚（文字）。資料：甲殼類、魚；遊戲裡停著不動，不覓食。[1](https://www.sealifebase.se/summary/Thaumoctopus-mimicus.html) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC1088805)
- **缺口｜行為：模仿別的動物**：遊戲：只寫在說明裡。資料：有據：模仿同區有毒的鰨魚、海蛇、獅子魚；看遇到什麼威脅決定模仿哪一種。[1](https://www.sealifebase.se/summary/Thaumoctopus-mimicus.html) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC1088805)
- **資料修正**：`info.json` human → 無害；`info.json` iucn → LC；`info.json` other → 會模仿同區有毒的鰨魚、海蛇和獅子魚；一個洞待 1～4 天；`sleep.json` where → 夜裡待在當天最後到的那個洞裡；`sleep.json` source → https://www.sealifebase.se/summary/Thaumoctopus-mimicus.html；`sleep.json` note → SeaLifeBase 本種：天剛亮離洞，白天覓食，夜裡待在最後到的洞
- **規則建議（由 Ken 決定）**：人靠近或附近有掠食者時，短暫換成鰨魚／海蛇／獅子魚的姿勢。原因：這是牠名字的由來，遊戲沒有；要多畫圖。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC1088805) [2](https://www.sealifebase.se/summary/Thaumoctopus-mimicus.html)
- **規則建議（由 Ken 決定）**：白天在沙地上慢慢移動，不要整局停在一點。原因：白天整天都在覓食。[1](https://www.sealifebase.se/summary/Thaumoctopus-mimicus.html) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC1088805)

## 條紋蛸 *Amphioctopus marginatus*（i1_coconutoctopus）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：澳洲博物館：黃昏和清晨出來覓食。[1](https://australian.museum/learn/animals/molluscs/veined-octopus-octopus-marginatus/)
- **矛盾｜食物**：遊戲：會抓靠近的紅斑瓢蟹（頭胸甲寬最大 18 公分）。資料：有紀錄的是饅頭蟹（Calappa）、雙殼貝，和伸進泥洞抓的蝦、魚；沒查到吃紅斑瓢蟹。**建議考慮拿掉。**[1](https://www.sealifebase.se/summary/Amphioctopus-marginatus.html) [2](https://australian.museum/learn/animals/molluscs/veined-octopus-octopus-marginatus/)
- **缺口｜體型**：遊戲：最大 30 公分。資料：SeaLifeBase 最大 30（全長）；印度的標本全長 34～34.5；澳洲博物館腕展可達 50。[1](https://www.sealifebase.se/summary/Amphioctopus-marginatus.html) [2](https://www.threatenedtaxa.org/index.php/JoTT/article/download/893/1602?inline=1) [3](https://australian.museum/learn/animals/molluscs/veined-octopus-octopus-marginatus/)
- **缺口｜行為：帶著殼走、用兩隻腕走路**：遊戲：只寫在說明裡，停著不動。資料：有據：會搬椰子殼（維基寫可達 20 公尺），用兩隻腕走、其他腕偽裝。[1](https://www.threatenedtaxa.org/index.php/JoTT/article/download/893/1602?inline=1) [2](https://en.wikipedia.org/wiki/Veined_octopus)
- **資料修正**：`info.json` size → 最大 34.5 公分（全長，印度的標本）；腕展可達 50 公分（澳洲博物館）（會改遊戲）；`info.json` diet → 甲殼類（饅頭蟹、蝦）、雙殼貝、魚；`info.json` iucn → LC；`info.json` other → 把蛤殼、椰子殼、丟掉的瓶子當窩，找新窩時還帶著舊殼走；會用兩隻腕走路；也會把自己埋進沙泥；`diel.json` conf → high；`diel.json` basis → 澳洲博物館：本種黃昏和清晨出來覓食；`diel.json` source → https://australian.museum/learn/animals/molluscs/veined-octopus-octopus-marginatus/
- **規則建議（由 Ken 決定）**：拿掉「抓紅斑瓢蟹」，或等遊戲有饅頭蟹、蛤再加回來。原因：有紀錄的獵物是饅頭蟹和雙殼貝；紅斑瓢蟹頭胸甲寬可到 18 公分，沒查到牠吃這種。[1](https://www.sealifebase.se/summary/Amphioctopus-marginatus.html) [2](https://australian.museum/learn/animals/molluscs/veined-octopus-octopus-marginatus/)
- **規則建議（由 Ken 決定）**：偶爾抱著殼、用兩隻腕走一段。原因：本種最有名的行為。[1](https://www.threatenedtaxa.org/index.php/JoTT/article/download/893/1602?inline=1) [2](https://en.wikipedia.org/wiki/Veined_octopus)

## 火焰烏賊 *Metasepia pfefferi*（i1_flamboyant）
- **矛盾｜學名**：遊戲：Metasepia pfefferi。資料：WoRMS 已改成 Ascarosepion pfefferi（2023 年換屬）。分布：澳洲北部、新幾內亞、印尼、馬來西亞、菲律賓；GBIF 菲律賓 221 筆、台灣 0 筆。泰國灣到日本的是另一種 A. tullbergi。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Metasepia%20pfefferi?like=false&marine_only=false) [2](https://en.wikipedia.org/wiki/Flamboyant_cuttlefish) [3](https://crittersresearch.com/2016/10/07/flamboyant-cuttlefish/)
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：維基寫白天活動，沒讀到原始研究。[1](https://en.wikipedia.org/wiki/Flamboyant_cuttlefish)
- **缺口｜食物**：遊戲：飲食空白。資料：魚、甲殼類；調查者寫小蝦。[1](https://en.wikipedia.org/wiki/Flamboyant_cuttlefish) [2](https://crittersresearch.com/2016/10/07/flamboyant-cuttlefish/)
- **矛盾｜行為：一直是鮮豔的黑白黃紅**：遊戲：整局都畫成亮色。資料：野外（印尼藍碧海峽）幾乎整天是泥沙的保護色，很難找到；只有嚇掠食者、求偶、公的打架時才亮，約 0.7 秒就變。**建議考慮拿掉。**[1](https://www.sciencenews.org/article/flamboyant-cuttlefish-video-mating-defense-camouflage) [2](https://news.uchicago.edu/story/cuttlefish-flamboyant-only-special-occasions)
- **矛盾｜行為：被摸慢慢走開**：遊戲：慢慢貼著底走開。資料：走路有據；但受威脅時是閃亮色，接著噴射、噴墨、變回保護色，反覆到威脅離開。[1](https://www.sciencenews.org/article/flamboyant-cuttlefish-video-mating-defense-camouflage) [2](https://crittersresearch.com/2016/10/07/flamboyant-cuttlefish/)
- **資料修正**：`info.json` sci → Ascarosepion pfefferi；`info.json` diet → 魚、甲殼類（小蝦）（弱）；`info.json` iucn → DD；`info.json` other → 平常幾乎都是泥沙的保護色，受驚、求偶、打架時約 0.7 秒就變成亮色；用腕在海床上走；`diel.json` act → day（弱，會改遊戲）；`diel.json` basis → 維基百科：本種白天活動；沒讀到原始研究（弱）；`diel.json` source → https://en.wikipedia.org/wiki/Flamboyant_cuttlefish（弱）
- **規則建議（由 Ken 決定）**：平常用保護色（配 camo），人靠近或被摸才閃亮色，之後噴射逃開、變回保護色。原因：野外研究跟現在的畫法相反。[1](https://www.sciencenews.org/article/flamboyant-cuttlefish-video-mating-defense-camouflage) [2](https://news.uchicago.edu/story/cuttlefish-flamboyant-only-special-occasions)
- **規則建議（由 Ken 決定）**：物種名改用新學名，舊名留在對照表。原因：WoRMS 已換屬。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Metasepia%20pfefferi?like=false&marine_only=false)

## 鸚鵡螺 *Nautilus pompilius*（i1_nautilus）
- **沒查到依據｜食物**：遊戲：飲食空白。資料：只讀到白天在 703 公尺吃誘餌；沒讀到天然食物。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3043052/)
- **矛盾｜深度**：遊戲：放在 27～30 公尺。資料：標記追蹤最淺的紀錄約 111.5 公尺（夜裡）；族群都在約 100～600 公尺；水溫超過 28°C 是淺的那一邊的極限。SeaLifeBase 的 0 公尺沒有說明。沒查到活體出現在 30 公尺的紀錄。**建議考慮拿掉。**[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3043052/) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC4979717) [3](https://www.sealifebase.se/summary/Nautilus-pompilius.html)
- **沒查到依據｜行為：單獨、慢慢漂**：遊戲：1 隻（標 ※）。資料：沒有群性資料。[1](https://www.sealifebase.se/summary/Nautilus-pompilius.html)
- **沒查到依據｜行為：被摸不躲**：遊戲：沒反應。資料：沒查到被碰的反應。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3043052/)
- **資料修正**：`info.json` iucn → NE；`info.json` depth → 約 100～700 公尺（標記追蹤 111.5～523，水下機器人看到 703）；SeaLifeBase 寫 0～750；`info.json` other → 夜裡一直移動，白天多半停在約 200 公尺，也有一部分到 489 公尺以深覓食；CITES 附錄二；`diel.json` basis → 珊瑚海的標記追蹤：夜裡一直移動，白天多半停在約 200 公尺休息；有約三成白天到深處覓食；`diel.json` source → https://pmc.ncbi.nlm.nih.gov/articles/PMC3043052/；`sleep.json` time → day；`sleep.json` where → 白天多半停在約 200 公尺深的礁壁；`sleep.json` level → species；`sleep.json` source → https://pmc.ncbi.nlm.nih.gov/articles/PMC3043052/
- **規則建議（由 Ken 決定）**：要不要留由 Ken 決定：留的話在圖鑑註明「真實的牠在 100 公尺以深，這裡是例外」；照規則就是拿掉。原因：查到的最淺紀錄約 111 公尺，遊戲的海只有 30 公尺。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3043052/) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC4979717)

## 猬蝦 *Stenopus hispidus*（i1_bandedcoral）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：夜行：實驗室 12 小時亮暗週期，暗的時候活動、亮的時候不動；弱光下白天也會活動。另一篇論文引用別人的紀錄，說白天有看到替魚和海龜清潔。[1](https://muse.jhu.edu/article/633289/) [2](https://researchonline.jcu.edu.au/55757/1/55757_Vaughan_et_al_2018.pdf)
- **矛盾｜行為：單獨**：遊戲：1 隻（標 ※）。資料：成對，一夫一妻；一對很少離開原地半公尺以上，可以待好幾個月到好幾年。[1](https://animaldiversity.org/accounts/Stenopus_hispidus/) [2](https://en.wikipedia.org/wiki/Stenopus_hispidus)
- **沒查到依據｜行為：客人：曲紋唇魚、隆頭鸚哥魚、阿氏前口蝠鱝、翻車魨、鈍吻真鯊、無斑擬羊魚**：遊戲：這六種會停下來給蝦清。資料：讀到的來源裡沒有這六種找本種清潔的紀錄。**建議考慮拿掉。**[1](https://animaldiversity.org/accounts/Stenopus_hispidus/) [2](https://researchonline.jcu.edu.au/55757/1/55757_Vaughan_et_al_2018.pdf)
- **沒查到依據｜行為：不怕人、不躲**：遊戲：完全沒反應。資料：ADW 只寫受威脅時會自己斷掉一隻螯，之後長回來；沒查到會不會躲。[1](https://animaldiversity.org/accounts/Stenopus_hispidus/)
- **資料修正**：`info.json` iucn → NE；`info.json` social → 成對（一夫一妻，長期待在同一處）；`diel.json` act → night；`diel.json` conf → high；`diel.json` day_visible → true；`diel.json` basis → 本種夜行（實驗：暗時活動、亮時不動，弱光下白天也活動）；白天看得到牠在洞口清潔，所以兩邊都出現；`diel.json` source → https://muse.jhu.edu/article/633289/
- **規則建議（由 Ken 決定）**：改成 2 隻成對。原因：兩個來源都寫成對。[1](https://animaldiversity.org/accounts/Stenopus_hispidus/) [2](https://en.wikipedia.org/wiki/Stenopus_hispidus)
- **規則建議（由 Ken 決定）**：蝦類清潔站的客人改成有紀錄的（鯙、刺尾鯛、石鱸、石斑）。原因：現在的六種沒有找蝦清的紀錄；淺海狐鯊已經用同樣的理由改成只找清潔魚。[1](https://animaldiversity.org/accounts/Stenopus_hispidus/) [2](https://researchonline.jcu.edu.au/55757/1/55757_Vaughan_et_al_2018.pdf)

## 油彩蠟膜蝦 *Hymenocera picta*（i1_harlequin）
- **缺口｜學名**：遊戲：Hymenocera picta。資料：WoRMS 有效；H. elegans（印度洋、西太平洋，斑偏褐、藍邊）被併進本種。也有人主張分開，那樣遊戲這一區的應該是褐斑藍邊的樣子，現在畫的是粉紫斑。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Hymenocera?like=true&marine_only=false) [2](https://en.wikipedia.org/wiki/Hymenocera)
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：實驗室 12 小時亮暗週期：亮的時候活動；野外沒查到。[1](https://www.micronesica.org/sites/default/files/biology_of_hymenocera_picta_dana-micronesica_vol._9_no.2_dec._1973o.pdf)
- **沒查到依據｜棲所**：遊戲：礁石上。資料：沒查到明確的躲藏處；有一篇在大堡礁碎石區採樣沒採到。[1](https://www.micronesica.org/sites/default/files/biology_of_hymenocera_picta_dana-micronesica_vol._9_no.2_dec._1973o.pdf) [2](https://link.springer.com/article/10.1007/s00338-023-02364-w)
- **缺口｜食物**：遊戲：吃藍指海星和棘冠海星。資料：野外最常吃 Linckia 和 Nardoa 屬的海星；棘冠海星只有很餓、沒得選時才攻擊（實驗室），另有吃幼體棘冠海星的紀錄（東太平洋）。[1](https://www.micronesica.org/sites/default/files/biology_of_hymenocera_picta_dana-micronesica_vol._9_no.2_dec._1973o.pdf) [2](https://link.springer.com/article/10.1007/s00338-023-02364-w)
- **矛盾｜行為：單獨**：遊戲：1 隻（標 ※）。資料：通常成對，公的認得自己的伴，有固定地盤。[1](https://www.micronesica.org/sites/default/files/biology_of_hymenocera_picta_dana-micronesica_vol._9_no.2_dec._1973o.pdf) [2](https://en.wikipedia.org/wiki/Hymenocera)
- **沒查到依據｜行為：被摸就躲**：遊戲：躲 4 秒。資料：沒查到。**建議考慮拿掉。**[1](https://www.micronesica.org/sites/default/files/biology_of_hymenocera_picta_dana-micronesica_vol._9_no.2_dec._1973o.pdf)
- **資料修正**：`info.json` iucn → NE；`info.json` diet → 海星（野外最常吃 Linckia、Nardoa 屬）；棘冠海星主要是餓了沒得選或吃幼體；`info.json` other → 成對、有固定地盤；把海星翻過來，戳破表皮吃裡面的組織；`diel.json` act → day（弱，會改遊戲）；`diel.json` conf → high（弱）；`diel.json` basis → 本種（實驗室 12 小時亮暗週期）：亮的時候活動；沒有野外紀錄；`diel.json` source → https://www.micronesica.org/sites/default/files/biology_of_hymenocera_picta_dana-micronesica_vol._9_no.2_dec._1973o.pdf
- **規則建議（由 Ken 決定）**：改成 2 隻成對。原因：論文寫通常成對。[1](https://www.micronesica.org/sites/default/files/biology_of_hymenocera_picta_dana-micronesica_vol._9_no.2_dec._1973o.pdf)
- **規則建議（由 Ken 決定）**：獵物以藍指海星為主，棘冠海星降到很少或拿掉。原因：棘冠海星是餓了才吃，或只吃幼體；遊戲裡的是成體。[1](https://www.micronesica.org/sites/default/files/biology_of_hymenocera_picta_dana-micronesica_vol._9_no.2_dec._1973o.pdf) [2](https://link.springer.com/article/10.1007/s00338-023-02364-w)

## 象鼻岩蝦 *Periclimenes imperator*（i1_emperorshrimp）
- **矛盾｜學名**：遊戲：Periclimenes imperator。資料：WoRMS 已經併入 Zenopontonia rex（次異名）。[1](https://www.marinespecies.org/rest/AphiaRecordsByNames?scientificnames[]=Periclimenes%20imperator&scientificnames[]=Lybia%20tessellata&scientificnames[]=Chromodoris%20annae) [2](https://en.wikipedia.org/wiki/Zenopontonia_rex)
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到；維基只寫白天身上的白色會擴大。[1](https://en.wikipedia.org/wiki/Zenopontonia_rex)
- **矛盾｜棲所**：遊戲：單獨站在沙地上，沒有寄主。資料：一直住在大型寄主身上：海參（白尼參、刺參、梅花參、斑錨參）、六鰓海牛等海蛞蝓，偶爾海星。**建議考慮拿掉。**[1](https://en.wikipedia.org/wiki/Zenopontonia_rex) [2](https://reefbuilders.com/2024/07/17/the-emperor-of-commensal-shrimp-relationships)
- **缺口｜食物**：遊戲：飲食空白。資料：海床的碎屑，寄主的黏液和糞便；2021 年有吃小蝦和仔魚的紀錄。[1](https://en.wikipedia.org/wiki/Zenopontonia_rex)
- **缺口｜體型**：遊戲：空白。資料：維基同一頁有 3 公分和 1.9 公分兩個數字。[1](https://en.wikipedia.org/wiki/Zenopontonia_rex)
- **矛盾｜行為：單獨**：遊戲：1 隻（標 ※）。資料：常成對、有時三隻在同一個寄主上。[1](https://en.wikipedia.org/wiki/Zenopontonia_rex) [2](https://reefbuilders.com/2024/07/17/the-emperor-of-commensal-shrimp-relationships)
- **矛盾｜行為：不躲**：遊戲：沒反應。資料：有威脅時移到寄主的另一側。[1](https://en.wikipedia.org/wiki/Zenopontonia_rex)
- **資料修正**：`info.json` sci → Zenopontonia rex；`info.json` size → 最大約 3 公分（同一頁另寫 1.9 公分）（弱，會改遊戲）；`info.json` diet → 海床的碎屑、寄主的黏液和糞便（弱）；`info.json` habitat → 熱帶礁區；一直住在大型海參、六鰓海牛等海蛞蝓身上，偶爾海星（弱）
- **規則建議（由 Ken 決定）**：改成騎在寄主身上（可以用現有的 ride）：優先血紅六鰓海牛，其次梅花參、斑錨參、白尼參；沒有寄主就不出現。原因：來源寫牠一直跟寄主在一起，不會自己站在沙地上。注意：200 種名單裡只有血紅六鰓海牛是查到的寄主，而牠只在夜潛出現；要白天也看得到，得把一種海參寄主放回名單。[1](https://en.wikipedia.org/wiki/Zenopontonia_rex) [2](https://reefbuilders.com/2024/07/17/the-emperor-of-commensal-shrimp-relationships)
- **規則建議（由 Ken 決定）**：有寄主時 1～2 隻。原因：常成對。[1](https://en.wikipedia.org/wiki/Zenopontonia_rex)

## 花紋細螯蟹 *Lybia tessellata*（i1_boxer）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：野外沒查到；維基說害羞，水族箱關燈後比較容易看到。[1](https://en.wikipedia.org/wiki/Lybia_tessellata)
- **缺口｜食物**：遊戲：飲食空白。資料：用海葵的觸手黏住食物碎屑，再用口器刮下來吃。[1](https://www.surg.org.au/species/lybia-tessellata-latreille-1812/) [2](https://en.wikipedia.org/wiki/Lybia_tessellata)
- **缺口｜體型**：遊戲：空白。資料：頭胸甲寬：維基 2.5、澳洲潛水調查 2、圖鑑網站 1.3。[1](https://en.wikipedia.org/wiki/Lybia_tessellata) [2](https://www.surg.org.au/species/lybia-tessellata-latreille-1812/) [3](https://www.marinelifephotography.com/marine/arthropods/crabs/lybia-tessellata.htm)
- **矛盾｜行為：被摸縮進縫裡**：遊戲：躲 4 秒。資料：查到的反應是把海葵伸向對方威嚇；平常確實躲在石頭下，但「被碰就縮」沒查到。[1](https://www.surg.org.au/species/lybia-tessellata-latreille-1812/) [2](https://en.wikipedia.org/wiki/Lybia_tessellata)
- **資料修正**：`info.json` size → 頭胸甲寬最大約 2.5 公分（弱，會改遊戲）；`info.json` diet → 用螯上海葵的觸手黏住的食物碎屑（雜食）（弱）；`info.json` iucn → NE；`info.json` other → 兩隻螯各夾一朵小海葵（Triactis producta 或 Bunodeopsis 屬），被攻擊時伸向對方威嚇，也用來黏食物
- **規則建議（由 Ken 決定）**：被摸時先舉起兩隻螯、朝人揮海葵，再縮。原因：來源寫的反應是威嚇。[1](https://www.surg.org.au/species/lybia-tessellata-latreille-1812/) [2](https://en.wikipedia.org/wiki/Lybia_tessellata)

## 紅斑新岩瓷蟹 *Neopetrolisthes maculatus*（i1_porcelain）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到。[1](https://www.sealifebase.se/summary/Neopetrolisthes-maculatus.html) [2](https://museum.wa.gov.au/explore/blogs/andrew-hosie/creature-feature-neopetrolisthes-maculatus)
- **缺口｜深度**：遊戲：1～10 公尺。資料：SeaLifeBase 1～10；澳洲拍到的一隻在 12 公尺。模擬 4000 局船潛白天（sim-data/spawn-rates.md，v1.0.138）出現 0%。[1](https://www.sealifebase.se/summary/Neopetrolisthes-maculatus.html) [2](https://www.surg.org.au/species/neopetrolisthes-maculatus-h-milne-edwards-1837/)
- **缺口｜體型**：遊戲：空白。資料：拍到的一隻頭胸甲寬約 3 公分。[1](https://www.surg.org.au/species/neopetrolisthes-maculatus-h-milne-edwards-1837/)
- **矛盾｜行為：單獨**：遊戲：1 隻（標 ※）。資料：一朵海葵只住一對，會趕走別的。[1](https://museum.wa.gov.au/explore/blogs/andrew-hosie/creature-feature-neopetrolisthes-maculatus) [2](https://www.surg.org.au/species/neopetrolisthes-maculatus-h-milne-edwards-1837/) [3](https://en.wikipedia.org/wiki/Neopetrolisthes_maculatus)
- **矛盾｜行為：不躲**：遊戲：沒反應。資料：受威脅時彈腹部的尾扇游開。[1](https://museum.wa.gov.au/explore/blogs/andrew-hosie/creature-feature-neopetrolisthes-maculatus)
- **資料修正**：`info.json` size → 頭胸甲寬約 3 公分（拍到的一隻）（弱，會改遊戲）；`info.json` human → 無害；`info.json` iucn → NE；`info.json` social → 成對，一朵海葵只住一對；`info.json` other → 住在大型海葵上，會守著海葵趕走別的瓷蟹；受威脅時彈腹部游開
- **規則建議（由 Ken 決定）**：改成 2 隻、一朵海葵最多一對。原因：西澳博物館直接這樣寫。[1](https://museum.wa.gov.au/explore/blogs/andrew-hosie/creature-feature-neopetrolisthes-maculatus) [2](https://www.surg.org.au/species/neopetrolisthes-maculatus-h-milne-edwards-1837/)
- **規則建議（由 Ken 決定）**：被摸時彈開一小段再回到海葵上。原因：受威脅時會彈腹部游走。[1](https://museum.wa.gov.au/explore/blogs/andrew-hosie/creature-feature-neopetrolisthes-maculatus)
- **規則建議（由 Ken 決定）**：深度放寬一點（例如到 15 公尺）。原因：拍到的一隻在 12 公尺；船潛的海床在約 30 公尺，放寬了還是幾乎只有岸潛遇得到。15 是建議的數字。[1](https://www.surg.org.au/species/neopetrolisthes-maculatus-h-milne-edwards-1837/)

## 安娜多彩海蛞蝓 *Chromodoris annae*（i3_annaslug）
- **缺口｜食物**：遊戲：飲食空白。資料：吃海綿：維基寫只吃 Petrosaspongia 屬；海蛞蝓論壇的專家認為幾乎確定。[1](https://en.wikipedia.org/wiki/Chromodoris_annae) [2](https://www.seaslugforum.net/showall/chroanna)
- **矛盾｜深度**：遊戲：15～30 公尺；程式規定 15 公尺以淺不出現。資料：海蛞蝓論壇有 6、8、9、10～15、12、13 公尺的紀錄（日本、菲律賓、印尼、萬那杜），最淺 6。[1](https://www.seaslugforum.net/showall/chroanna) [2](https://www.sealifebase.se/summary/Chromodoris-annae.html)
- **矛盾｜體型**：遊戲：最大 2 公分。資料：海蛞蝓論壇多筆 3～5 公分；維基 5。SeaLifeBase 的 2 公分太小（論壇有兩筆 8～9 公分，像是量錯，沒採用）。[1](https://www.seaslugforum.net/showall/chroanna) [2](https://en.wikipedia.org/wiki/Chromodoris_annae)
- **沒查到依據｜行為：完全不動**：遊戲：整局停在同一點。資料：沒查到移動速度的資料。[1](https://www.seaslugforum.net/showall/chroanna)
- **資料修正**：`info.json` size → 最大 5 公分（會改遊戲）；`info.json` depth → 6～30 公尺（SeaLifeBase 15～30；海蛞蝓論壇最淺 6）；`info.json` diet → 海綿（Petrosaspongia 屬）（弱）；`info.json` human → 無害；`info.json` iucn → NE；`diel.json` basis → 維基百科：白天通常單獨在礁上；海蛞蝓論壇有一筆夜潛紀錄（弱）；`diel.json` source → https://en.wikipedia.org/wiki/Chromodoris_annae（弱）
- **規則建議（由 Ken 決定）**：深度表改成 6～30 公尺，拿掉「15 公尺以淺不出現」（minY: 141）。原因：多筆本種紀錄都比 15 公尺淺。[1](https://www.seaslugforum.net/showall/chroanna)

## 麵包海星 *Culcita novaeguineae*（i2_cushion）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到日夜的紀錄（兩篇 Moorea 的研究打不開）。[1](https://www.sealifebase.se/summary/Culcita-novaeguineae.html) [2](https://escholarship.org/content/qt7910219g/qt7910219g.pdf?t=lwence)
- **缺口｜行為：腹面的共生蝦**：遊戲：只寫在說明裡。資料：有據：Moorea 每隻平均 2.25 隻 Periclimenes soror（0～10 隻）；體腔裡還住隱魚。[1](https://escholarship.org/content/qt7910219g/qt7910219g.pdf?t=lwence) [2](https://en.wikipedia.org/wiki/Culcita_novaeguineae)
- **沒查到依據｜行為：單獨、不動**：遊戲：1 隻（標 ※）、不動。資料：沒查到群性和移動的資料。[1](https://www.sealifebase.se/summary/Culcita-novaeguineae.html)
- **資料修正**：`info.json` human → 無害；`info.json` iucn → NE；`info.json` other → 腹面住著共生的蝦（Periclimenes soror，Moorea 平均每隻 2.25 隻），體腔裡會住隱魚（Carapus mourlani）

## 瘤海星 *Protoreaster nodosus*（i2_chocchip）
- **缺口｜行為：單獨**：遊戲：1 隻（標 ※）；資料欄寫「大群」。資料：帛琉每 100 平方公尺 4～32 隻、海草床 51 隻；位置是隨機散開的，不是聚成一團。遊戲偏少。[1](https://latam-cl.demo.elsevierpure.com/en/publications/abundance-spatial-distribution-and-size-structure-of-the-sea-star) [2](https://link.springer.com/doi/10.1007/s00227-008-1064-2)
- **資料修正**：`info.json` iucn → NE；`info.json` social → 隨機散布，密度高（帛琉沙地每 100 平方公尺 4～32 隻、海草床 51 隻）；維基寫有時大量聚集；`diel.json` conf → high；`diel.json` basis → 帛琉：白天六成以上的個體在進食；夜裡沒查到；`diel.json` source → https://latam-cl.demo.elsevierpure.com/en/publications/abundance-spatial-distribution-and-size-structure-of-the-sea-star
- **規則建議（由 Ken 決定）**：沙地上一次放 1～3 隻散開。原因：帛琉沙地密度每 100 平方公尺 4～32 隻；3 是建議的數字。[1](https://latam-cl.demo.elsevierpure.com/en/publications/abundance-spatial-distribution-and-size-structure-of-the-sea-star)

## 火海膽 *Asthenosoma varium*（i2_fireurchin）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：只有藍碧海峽的潛店寫：白天在 20～40 公尺，夜裡移到較淺的地方。[1](https://www.lembehresort.com/critter-log/critter/asthenosoma-varium)
- **缺口｜體型**：遊戲：空白。資料：維基直徑約 25，圖鑑網站最大 20。[1](https://en.wikipedia.org/wiki/Asthenosoma_varium) [2](https://reefguide.org/asthenosomavarium.html)
- **缺口｜行為：身上的共生動物**：遊戲：只寫在說明裡。資料：有據：科爾曼蝦（Periclimenes colemani）、斑馬蟹（Zebrida adamsii），小魚也會躲在刺間。[1](https://www.sealifebase.se/summary/Asthenosoma-varium.html) [2](https://en.wikipedia.org/wiki/Asthenosoma_varium)
- **矛盾｜行為：完全不動**：遊戲：整局停著。資料：潛店寫牠移動很快。[1](https://www.lembehresort.com/critter-log/critter/asthenosoma-varium)
- **資料修正**：`info.json` size → 直徑約 25 公分（維基百科）；最大 20 公分（圖鑑網站）（弱，會改遊戲）；`info.json` iucn → NE；`info.json` other → 靠底面沒有毒的刺移動；身上有共生的科爾曼蝦（Periclimenes colemani）和斑馬蟹（Zebrida adamsii）；`diel.json` basis → 藍碧海峽的潛店：白天在 20～40 公尺，夜裡移到較淺處；沒有研究（弱）；`diel.json` source → https://www.lembehresort.com/critter-log/critter/asthenosoma-varium（弱）
- **規則建議（由 Ken 決定）**：讓牠在沙地上慢慢移動。原因：資料庫寫靠刺移動、潛店寫移動快；來源弱。[1](https://www.sealifebase.se/summary/Asthenosoma-varium.html) [2](https://www.lembehresort.com/critter-log/critter/asthenosoma-varium)

## 石筆海膽 *Heterocentrotus mamillatus*（i2_slatepencil）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：夏威夷茂宜島的研究：長海膽科這兩種白天躲在自己鑽的洞裡，夜裡啃食。[1](https://escholarship.org/content/qt5dv9q2jr/qt5dv9q2jr.pdf?t=qana3u)
- **矛盾｜棲所**：遊戲：白天晚上都露在礁石上。資料：白天通常藏在礁縫或洞裡（兩個來源）。[1](https://escholarship.org/content/qt5dv9q2jr/qt5dv9q2jr.pdf?t=qana3u) [2](https://reeflifesurvey.com/species/heterocentrotus-mamillatus/) [3](https://www.sealifebase.se/summary/Heterocentrotus-mamillatus.html)
- **缺口｜食物**：遊戲：飲食空白。資料：主要是殼狀珊瑚藻，少量其他藻類（維基）；夜裡啃。[1](https://en.wikipedia.org/wiki/Heterocentrotus_mamillatus) [2](https://escholarship.org/content/qt5dv9q2jr/qt5dv9q2jr.pdf?t=qana3u)
- **缺口｜體型**：遊戲：空白。資料：維基：殼徑超過 8、棘最長 10。連棘的總寬沒有好來源。[1](https://en.wikipedia.org/wiki/Heterocentrotus_mamillatus)
- **缺口｜行為：單獨**：遊戲：1 隻（標 ※）。資料：有牠的樣線平均 3 隻。[1](https://reeflifesurvey.com/species/heterocentrotus-mamillatus/)
- **缺口｜行為：夜裡變色**：遊戲：只寫在說明裡。資料：維基：紅色的刺夜裡變成粉紅。[1](https://en.wikipedia.org/wiki/Heterocentrotus_mamillatus)
- **資料修正**：`info.json` size → 殼徑最大約 8 公分（不含棘），棘最長 10 公分（弱，會改遊戲）；`info.json` diet → 殼狀珊瑚藻和其他藻類（弱）；`info.json` iucn → NE；`info.json` other → 常把卵抱在身上；白天藏在洞或礁縫裡，夜裡出來啃藻；刺在夜裡變成粉紅；`diel.json` act → night；`diel.json` conf → high；`diel.json` day_visible → true；`diel.json` basis → 夏威夷茂宜島：白天躲在洞裡，夜裡啃食；白天在礁縫裡還是看得到，所以兩邊都出現；`diel.json` source → https://escholarship.org/content/qt5dv9q2jr/qt5dv9q2jr.pdf?t=qana3u；`sleep.json` time → day；`sleep.json` where → 白天在自己鑽的洞或礁縫裡；`sleep.json` source → https://escholarship.org/content/qt5dv9q2jr/qt5dv9q2jr.pdf?t=qana3u
- **規則建議（由 Ken 決定）**：白天放在礁石側面的縫裡，夜潛才露在外面。原因：兩個來源都寫白天藏著。[1](https://escholarship.org/content/qt5dv9q2jr/qt5dv9q2jr.pdf?t=qana3u) [2](https://reeflifesurvey.com/species/heterocentrotus-mamillatus/)
- **規則建議（由 Ken 決定）**：夜潛用刺變粉紅的圖。原因：維基有寫；沒有查到論文。[1](https://en.wikipedia.org/wiki/Heterocentrotus_mamillatus)

## 巨硨磲蛤 *Tridacna gigas*（i2_giantclam）
- **缺口｜學名**：遊戲：Tridacna gigas。資料：WoRMS 有效。NOAA 2024 的評估：台灣三十多年沒有紀錄，算當地滅絕；帛琉列為稀有（平均每公頃約 1.1 隻）。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Tridacna%20gigas?like=false&marine_only=false) [2](https://www.fisheries.noaa.gov/s3/2024-07/StatusReview-GiantClams-508.pdf)
- **缺口｜食物**：遊戲：飲食空白。資料：共生藻行光合作用，幼生能兼吃浮游生物。[1](https://www.sealifebase.se/summary/Tridacna-gigas.html) [2](https://en.wikipedia.org/wiki/Tridacna_gigas)
- **矛盾｜深度**：遊戲：0～35 公尺，最常在中間（約 17.5）。資料：範圍 0～35；ADW 和維基都寫 20 公尺以淺，最多在淺潟湖和礁台；索羅門群島的調查是潮間帶到 15 公尺。[1](https://www.sealifebase.se/summary/Tridacna-gigas.html) [2](https://animaldiversity.org/accounts/Tridacna_gigas) [3](https://en.wikipedia.org/wiki/Tridacna_gigas) [4](https://www.fisheries.noaa.gov/s3/2024-07/StatusReview-GiantClams-508.pdf)
- **矛盾｜體型**：遊戲：只寫殼長最大 137 公分。資料：最大 137、常見 80（SeaLifeBase）；遊戲沒寫常見，所以拿最大的算。[1](https://www.sealifebase.se/summary/Tridacna-gigas.html)
- **矛盾｜行為：被摸沒反應**：遊戲：完全不動。資料：受干擾會縮起外套膜、慢慢闔殼；有影子或東西移動也會半闔；成體關不緊。**建議考慮拿掉。**[1](https://animaldiversity.org/accounts/Tridacna_gigas) [2](https://en.wikipedia.org/wiki/Tridacna_gigas)
- **資料修正**：`info.json` size → 殼長最大 137 公分，常見 80 公分（會改遊戲）；`info.json` depth_usual → 20 公尺以淺；`info.json` diet → 共生藻的光合作用產物；幼生兼吃浮游生物；`info.json` iucn → CR；`info.json` human → 無害；夾住人的故事沒有真實案例；`info.json` other → 跟共生藻（蟲黃藻）共生；長大後是雌雄同體；受干擾會縮起外套膜、慢慢闔殼，成體關不緊；CITES 附錄二
- **規則建議（由 Ken 決定）**：人靠近或被摸就縮外套膜、殼慢慢半闔，過幾秒再打開（跟第 5 批鱗硨磲蛤的建議共用一個做法；成體不會全關）。原因：兩個來源都寫。[1](https://animaldiversity.org/accounts/Tridacna_gigas) [2](https://en.wikipedia.org/wiki/Tridacna_gigas)
- **規則建議（由 Ken 決定）**：最常出現的深度改淺（例如 10 公尺）。原因：來源寫 20 公尺以淺、淺潟湖和礁台最多；10 是建議的數字。[1](https://animaldiversity.org/accounts/Tridacna_gigas) [2](https://www.fisheries.noaa.gov/s3/2024-07/StatusReview-GiantClams-508.pdf)
- **規則建議（由 Ken 決定）**：（由 Ken 決定）要不要算進「保育類 30 萬」。原因：IUCN 極危（CR）、CITES 附錄二。但台灣 2023 年決議硨磲貝暫不列入保育類。[1](https://www.sealifebase.se/summary/Tridacna-gigas.html) [2](https://news.pts.org.tw/article/640920)

## 大法螺 *Charonia tritonis*（i3_triton）
- **缺口｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：夜行為主：大堡礁的標記追蹤，夜裡移動距離約是白天的兩倍；回顧論文寫主要夜裡獵食。[1](https://int-res.com/abstracts/meps/v642/p147-161) [2](https://mdpi.com/1424-2818/14/11/961)
- **矛盾｜棲所**：遊戲：白天晚上都趴在礁石頂。資料：白天躲在縫裡，所以調查時很難找到。[1](https://mdpi.com/1424-2818/14/11/961)
- **缺口｜食物**：遊戲：文字寫吃海星、海膽；遊戲裡不獵食。資料：專吃棘皮動物，最愛棘冠海星；也吃麵包海星、Linckia、黑海參、綠刺參。在野外一週不到一隻棘冠海星。[1](https://mdpi.com/1424-2818/14/11/961) [2](https://link.springer.com/article/10.1007/s00338-023-02364-w) [3](https://www.sealifebase.se/summary/Charonia-tritonis.html)
- **矛盾｜行為：完全不動**：遊戲：整局停在同一點。資料：平均一天走約 234 公尺，活動範圍約 1,179 平方公尺。[1](https://int-res.com/abstracts/meps/v642/p147-161)
- **缺口｜行為：數量**：遊戲：每塊礁石 2%；模擬 4000 局船潛白天（sim-data/spawn-rates.md，v1.0.138）約 20% 的局遇得到。資料：很稀有：大堡礁推估每平方公里不到 1 隻，清除棘冠海星的潛水員平均 10 天看到一次。[1](https://mdpi.com/1424-2818/14/11/961)
- **資料修正**：`info.json` diet → 棘皮動物：最愛棘冠海星，也吃麵包海星、藍指海星屬（Linckia）、黑海參、綠刺參、海膽；`info.json` iucn → NE；`info.json` other → 夜裡比較活動，平均一天走約 234 公尺；白天躲在縫裡；很稀有；`diel.json` act → night；`diel.json` conf → high；`diel.json` day_visible → true；`diel.json` basis → 大堡礁標記追蹤：夜裡移動距離約是白天的兩倍（白天也會動）；回顧論文：夜裡獵食、白天躲在縫裡；`diel.json` source → https://int-res.com/abstracts/meps/v642/p147-161；`sleep.json` mode → crevice（會改遊戲）；`sleep.json` time → day；`sleep.json` where → 白天躲在礁縫裡；`sleep.json` level → species；`sleep.json` source → https://mdpi.com/1424-2818/14/11/961
- **規則建議（由 Ken 決定）**：夜潛時慢慢爬，遇到棘冠海星就去吃（也可以吃藍指海星、麵包海星、黑海參）。原因：牠是棘冠海星最有名的天敵；獵物遊戲都有。吃得很慢，間隔要長。[1](https://mdpi.com/1424-2818/14/11/961) [2](https://int-res.com/abstracts/meps/v642/p147-161)
- **規則建議（由 Ken 決定）**：白天放在礁縫裡、機率調低，夜潛才露在外面。原因：白天躲在縫裡、整體很稀有。[1](https://mdpi.com/1424-2818/14/11/961)

## 公主海葵 *Heteractis magnifica*（i3_magnifica）
- **矛盾｜學名**：遊戲：Heteractis magnifica。資料：WoRMS 已改成 Radianthus magnifica。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Heteractis%20magnifica?like=false&marine_only=false) [2](https://en.wikipedia.org/wiki/Radianthus_magnifica)
- **缺口｜食物**：遊戲：飲食空白。資料：小魚、蝦、等足類、浮游生物，加上共生藻和小丑魚的排泄物。[1](https://animaldiversity.org/accounts/Heteractis_magnifica)
- **矛盾｜行為：被摸沒反應**：遊戲：完全不動。資料：受攻擊或要保護自己時把觸手收成一團。[1](https://animaldiversity.org/accounts/Heteractis_magnifica)
- **缺口｜行為：沒有小丑魚住**：遊戲：只是一個空的海葵；遊戲的海葵魚只出現在另一種海葵地形上。資料：維基列 13 種海葵魚，包括遊戲有的眼斑、克氏、粉紅雙鋸魚；三斑圓雀鯛也會住。[1](https://en.wikipedia.org/wiki/Radianthus_magnifica) [2](https://animaldiversity.org/accounts/Heteractis_magnifica)
- **資料修正**：`info.json` sci → Radianthus magnifica；`info.json` diet → 小魚、蝦、等足類、浮游生物；共生藻；`info.json` iucn → NE；`info.json` other → 讓眼斑、克氏、粉紅雙鋸魚等海葵魚和三斑圓雀鯛住；受攻擊時把觸手收成一團；主要在冬天無性生殖
- **規則建議（由 Ken 決定）**：讓眼斑、克氏、粉紅雙鋸魚和三斑圓雀鯛也住在牠上面。原因：牠是最主要的海葵魚寄主之一；要用「一朵海葵一群」的現有做法。[1](https://en.wikipedia.org/wiki/Radianthus_magnifica) [2](https://animaldiversity.org/accounts/Heteractis_magnifica)
- **規則建議（由 Ken 決定）**：被摸時觸手收成一團幾秒（跟奶嘴海葵一樣）。原因：ADW 寫受攻擊會收成一團。[1](https://animaldiversity.org/accounts/Heteractis_magnifica)

## 奶嘴海葵 *Entacmaea quadricolor*（i3_quadricolor）
- **缺口｜棲所**：遊戲：整朵立在礁石上。資料：底部塞在很深的礁縫或洞裡，常常只看到觸手。[1](https://www.sealifebase.se/summary/Entacmaea-quadricolor.html) [2](https://link.springer.com/10.1186/s41200-021-00216-6)
- **矛盾｜體型**：遊戲：都用 40 公分。資料：40 公分是深水的大個體；淺水的口盤只有約 5 公分；維基最大 30。[1](https://www.sealifebase.se/summary/Entacmaea-quadricolor.html) [2](https://en.wikipedia.org/wiki/Bubble-tip_anemone)
- **矛盾｜行為：1～3 隻**：遊戲：不分深淺都是 1～3 隻大的。資料：淺水是小個體成片，深水是大個體單獨。[1](https://www.sealifebase.se/summary/Entacmaea-quadricolor.html) [2](https://en.wikipedia.org/wiki/Bubble-tip_anemone)
- **缺口｜行為：沒有小丑魚住**：遊戲：空的。資料：維基列 14 種海葵魚，包括遊戲有的克氏、白條雙鋸魚和棘頰海葵魚（只住單獨的大個體）；眼斑和粉紅雙鋸魚不在名單上。紅海的研究：沒有海葵魚的會半收著，被蝴蝶魚攻擊。[1](https://en.wikipedia.org/wiki/Bubble-tip_anemone) [2](https://link.springer.com/doi/10.1007/s10750-004-2688-y)
- **資料修正**：`info.json` iucn → NE；`info.json` human → 無害；`info.json` other → 讓克氏雙鋸魚、白條雙鋸魚、棘頰海葵魚等海葵魚住；被打擾時觸手會縮起來；`info.json` size → 口盤直徑：深水的單獨個體最大 40 公分，淺水成群的約 5 公分
- **規則建議（由 Ken 決定）**：分成兩種：淺的地方小個體一片，深的地方 1 隻大的。原因：資料庫直接這樣寫；分界的深度沒查到，要 Ken 決定。[1](https://www.sealifebase.se/summary/Entacmaea-quadricolor.html) [2](https://en.wikipedia.org/wiki/Bubble-tip_anemone)
- **規則建議（由 Ken 決定）**：讓克氏、白條雙鋸魚和棘頰海葵魚住在牠上面；棘頰海葵魚只住單獨的大個體。原因：有紀錄的寄主關係；不要讓眼斑、粉紅雙鋸魚住這一種。[1](https://en.wikipedia.org/wiki/Bubble-tip_anemone)

## 總表

| 物種 | 矛盾 | 沒查到依據 | 建議考慮拿掉 | 缺口 | 資料修正 強／弱 | 規則建議 |
|---|---|---|---|---|---|---|
| 花斑連鰭䲗 | 1 | 0 | 0 | 3 | 9／0 | 1 |
| 絲鰭線塘鱧 | 0 | 0 | 0 | 2 | 3／7 | 1 |
| 縱帶盾齒鳚 | 1 | 1 | 0 | 3 | 6／0 | 2 |
| 尖吻䱵 | 1 | 1 | 0 | 0 | 7／0 | 1 |
| 博氏孔鯒 | 2 | 1 | 0 | 2 | 7／0 | 3 |
| 東方飛角魚 | 1 | 0 | 0 | 3 | 3／2 | 2 |
| 擬態章魚 | 0 | 0 | 0 | 2 | 6／0 | 2 |
| 條紋蛸 | 1 | 0 | 1 | 3 | 7／0 | 2 |
| 火焰烏賊 | 3 | 0 | 1 | 2 | 3／4 | 2 |
| 鸚鵡螺 | 1 | 3 | 1 | 0 | 9／0 | 1 |
| 猬蝦 | 1 | 2 | 1 | 1 | 7／0 | 2 |
| 油彩蠟膜蝦 | 1 | 2 | 1 | 3 | 5／2 | 2 |
| 象鼻岩蝦 | 4 | 1 | 1 | 2 | 1／3 | 2 |
| 花紋細螯蟹 | 1 | 1 | 0 | 2 | 2／2 | 1 |
| 紅斑新岩瓷蟹 | 2 | 1 | 0 | 2 | 4／1 | 3 |
| 安娜多彩海蛞蝓 | 2 | 1 | 0 | 1 | 4／3 | 1 |
| 麵包海星 | 0 | 2 | 0 | 1 | 3／0 | 0 |
| 瘤海星 | 0 | 0 | 0 | 1 | 5／0 | 1 |
| 火海膽 | 1 | 0 | 0 | 3 | 2／3 | 1 |
| 石筆海膽 | 1 | 0 | 0 | 5 | 10／2 | 2 |
| 巨硨磲蛤 | 3 | 0 | 1 | 2 | 6／0 | 3 |
| 大法螺 | 2 | 0 | 0 | 3 | 13／0 | 2 |
| 公主海葵 | 2 | 0 | 0 | 2 | 4／0 | 2 |
| 奶嘴海葵 | 2 | 0 | 0 | 2 | 4／0 | 2 |
| **合計** | 33 | 16 | 7 | 50 | 130／29 | 41 |

## 最重要的發現

1. **鸚鵡螺不會出現在 30 公尺**：標記追蹤最淺的紀錄約 111 公尺，水溫超過 28°C 也不適合牠。遊戲放在 27～30 公尺，沒查到依據。留或拿掉由 Ken 決定。
2. **象鼻岩蝦不會自己站在沙地上**：牠一直住在海參或六鰓海牛身上，常成對。200 種名單裡，查到的寄主只有血紅六鰓海牛，而牠只在夜潛出現。
3. **火焰烏賊平常不是亮色**：野外幾乎整天是泥沙的保護色，受驚、求偶、打架才亮，約 0.7 秒就變。遊戲整局都畫亮色。
4. **博氏孔鯒、東方飛角魚、紅斑新岩瓷蟹在船潛白天是 0%**（模擬 4000 局），花斑連鰭䲗、油彩蠟膜蝦、花紋細螯蟹、麵包海星不到 0.2%。前兩種是深度表太窄（2～3、1～10 公尺），來源寫的範圍寬很多。岸潛沒有量。
5. **安娜多彩海蛞蝓的深度和體型都不對**：有多筆 6～13 公尺的紀錄，遊戲規定 15 公尺以淺不出現；體長是 3～5 公分，不是 2 公分。
6. **大法螺會動、會獵食，而且主要在夜裡**：一天走約 234 公尺，夜裡約是白天的兩倍，最愛棘冠海星。遊戲裡牠整局不動也不吃東西。
7. **四種蝦蟹應該成對**：猬蝦、油彩蠟膜蝦、紅斑新岩瓷蟹、象鼻岩蝦，遊戲都只放 1 隻（原本就標 ※）。
8. **三個學名已經換了**：火焰烏賊 → *Ascarosepion pfefferi*、象鼻岩蝦 → *Zenopontonia rex*、公主海葵 → *Radianthus magnifica*。
9. **巨硨磲蛤被碰會縮外套膜、慢慢闔殼**，遊戲沒反應；畫面大小用了最大的 137 公分，常見是 80。牠是極危（CR），台灣三十多年沒有紀錄。
10. **縱帶盾齒鳚的說明還寫會咬人**：程式在 12-22 已經拿掉，info.json 和 8.5 表的文字沒跟著改。

另外：尖吻䱵應該停在海扇上（遊戲有海扇地形）；石筆海膽白天藏在洞裡；猬蝦查到是夜行；條紋蛸吃紅斑瓢蟹沒有依據；兩種海葵都沒有海葵魚住。

## 沒辦法確認的

- 沒查到本種日夜活動：縱帶盾齒鳚、尖吻䱵、博氏孔鯒、象鼻岩蝦、花紋細螯蟹（野外）、紅斑新岩瓷蟹、麵包海星、兩種海葵夜裡會不會收起來。
- 只有弱來源的日夜活動：東方飛角魚（圖鑑網站）、火海膽（潛店）、火焰烏賊（維基）、絲鰭線塘鱧（水族雜誌，講的是整類）。
- WoRMS 沒讀到的兩種：縱帶盾齒鳚、東方飛角魚（只用 FishBase 確認）。
- 打不開或只讀到摘要的：縱帶盾齒鳚成群搶巢的論文、兩篇 Moorea 的麵包海星研究、猬蝦配對的論文、北紅海公主海葵的論文；擬態章魚 2001 年的論文、大法螺的追蹤論文、瘤海星的帛琉論文只讀到摘要。
- 猬蝦在白天替魚和海龜清潔、尖吻䱵的產卵，是從別人的引用讀到的，沒讀原文。
- 鸚鵡螺活體的最淺紀錄只查了讀到的幾篇，沒有查遍。
- 出現率是專案自己模擬的船潛白天數字，岸潛和夜潛沒有。
- IUCN 是從 FishBase／SeaLifeBase 抄的，沒有直接開紅皮書。

## 要人工核對

- 鸚鵡螺的 111.5 公尺和「約 32% 白天在 489 公尺以深覓食」。
- 大法螺：每天 234 公尺；摘要的日夜距離（1,923／1,015 公尺）是哪一段時間的合計沒寫清楚。
- 縱帶盾齒鳚小魚咬魚鰭的比例（83%、10%）。
- 博氏孔鯒最大體長：50、54 或 58 公分；深度到 12 或 30 公尺。
- 安娜多彩海蛞蝓在海蛞蝓論壇的體長和深度（有兩筆 8～9 公分）。
- 條紋蛸的全長 34～34.5 公分。
- 瘤海星在帛琉的密度（每 100 平方公尺 4～32 隻、海草床 51 隻）。
- 象鼻岩蝦的體長：3 或 1.9 公分。
