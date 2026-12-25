# 物種查證 survey-21（25 種）

2026-12-25。只列矛盾、缺口、沒查到依據的；一致的省略（完整在 survey-21.json）。
「沒查到」是查過沒找到，不等於沒有。網頁是經過擷取工具讀的，數字請看最後的「要人工核對」。
資料修正標「弱」的是維基百科、Fishipedia、潛水圖鑑、水族館網站；標「會改遊戲」的改了會影響畫面大小或行為。
體型的修正要重跑 `npm run sizes`，日夜重跑 `npm run diel`，睡法重跑 `npm run sleep`；遊戲的深度讀的是 `tools/depths/`，只改 info.json 不會動到深度。

## 低鰭真鯊 *Carcharhinus leucas*（bull）
- **缺口｜體型**：遊戲：最大 360 公分（雌魚 400）；畫面大小用 360 算。資料：最大 360（TL，雌魚 400）、常見 260（TL）。遊戲漏了常見的 260。[1](https://www.fishbase.se/summary/Carcharhinus-leucas.html)
- **缺口｜行為：摸了就咬**：遊戲：八成機率、罰 30 萬。資料：佛州博物館引國際鯊魚攻擊檔案：至少 100 起無端攻擊、27 起致死，實際可能更多。「會死人」這一級有依據；「被摸有八成會咬」沒有來源給機率。[1](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/bull-shark/) [2](https://www.fishbase.se/summary/Carcharhinus-leucas.html)
- **資料修正**：`info.json` size → 最大 360 公分（全長；雌魚 400 公分），常見 260 公分（全長）（會改遊戲）；`info.json` depth → 1～164 公尺；`info.json` iucn → VU；`info.json` human → 會攻擊人：國際鯊魚攻擊檔案至少 100 起無端攻擊、27 起致死（佛州博物館）；`diel.json` conf → high；`diel.json` basis → 本種：雪梨港追蹤 40 隻，白天被偵測到的略多、日夜差別很小，夜裡較淺；斐濟白天在礁上、夜裡散開；`diel.json` source → https://pmc.ncbi.nlm.nih.gov/articles/PMC6906466

## 邁氏擬條尾魟 *Taeniurops meyeni*（blotchedray）
- **缺口｜日夜活動**：遊戲：日夜都出現；夜行，白天休息（維基）。資料：維基：主要夜行。Fishipedia 寫白天活動，兩邊相反。FishBase、佛州博物館沒寫。沒查到追蹤研究。[1](https://en.wikipedia.org/wiki/Round_ribbontail_ray) [2](https://www.fishipedia.fr/fr/poissons/taeniurops-meyeni) [3](https://www.fishbase.se/summary/Taeniurops-meyeni.html) [4](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/blotched-fantail-ray/)
- **缺口｜棲所**：遊戲：單獨趴在平的沙地上。資料：白天停在垂直的結構旁、洞裡或岩棚下（維基）；佛州博物館寫珊瑚礁和沙底。遊戲沒有放在礁石旁。[1](https://en.wikipedia.org/wiki/Round_ribbontail_ray) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/blotched-fantail-ray/)
- **缺口｜食物**：遊戲：遊戲裡不覓食。資料：底棲魚、雙殼貝、蟹、蝦；身體壓住底、從噴水孔噴水把沙裡的獵物沖出來。[1](https://www.fishbase.se/summary/Taeniurops-meyeni.html) [2](https://en.wikipedia.org/wiki/Round_ribbontail_ray)
- **缺口｜體型**：遊戲：最大 330 公分。資料：330 是全長（含尾巴），體盤寬最大 180；沒有常見長度（Fishipedia 寫平均 110，沒說量哪裡）。[1](https://www.fishbase.se/summary/Taeniurops-meyeni.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/blotched-fantail-ray/) [3](https://www.fishipedia.fr/fr/poissons/taeniurops-meyeni)
- **缺口｜行為：尾刺**：遊戲：用手摸一定被刺，3 萬（7 種魟都一樣）。資料：有毒刺，至少一人死亡；維基寫是想騎牠的潛水員。平常不兇，被騷擾才刺。遊戲把牠和小型的魟放同一級，資料裡的「對人」只寫沒有攻擊性。[1](https://www.fishbase.se/summary/Taeniurops-meyeni.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/blotched-fantail-ray/) [3](https://en.wikipedia.org/wiki/Round_ribbontail_ray)
- **資料修正**：`info.json` human → 尾刺有毒，至少造成過一人死亡；平常沒有攻擊性，被騷擾時才會刺；`info.json` size → 最大 330 公分（全長，含尾巴；體盤寬最大 180 公分）；`info.json` depth → 1～500 公尺；`info.json` iucn → VU
- **規則建議（由 Ken 決定）**：白天優先趴在礁石腳下或岩棚旁，不是空曠的沙地正中央。原因：維基寫白天停在垂直結構旁、洞裡或岩棚下；只有一個來源。[1](https://en.wikipedia.org/wiki/Round_ribbontail_ray)
- **規則建議（由 Ken 決定）**：決定牠的醫藥費要不要比小型的魟高。原因：有致死紀錄；遊戲的分級表把「有致死紀錄」放 20～30 萬，但魟是 7 種統一 3 萬。致死的情況是騎牠，不是輕摸。[1](https://www.fishbase.se/summary/Taeniurops-meyeni.html) [2](https://en.wikipedia.org/wiki/Round_ribbontail_ray)

## 鬼頭刀 *Coryphaena hippurus*（mahi）
- **矛盾｜深度**：遊戲：5～10 公尺；2 公尺以淺完全不出現。資料：FishBase 0～85、通常 5～10。標記：大西洋 66% 的時間在 0～9.9 公尺；台灣和日本有一半以上時間在水面附近；夏威夷跟著浮魚礁的平均 0.8～1.8 公尺，沒跟浮魚礁的只有約 29% 的時間在最上面 10 公尺、白天平均 49.5。水面附近是常待的地方，最淺不該停在 5。[1](https://www.fishbase.se/summary/Coryphaena-hippurus.html) [2](https://link.springer.com/article/10.1007/s00227-014-2464-0) [3](https://fisheryprogress.org/sites/default/files/documents_actions/Abstract%20Horizontal%20and%20vertical%20movements%20of%20dolphinfish%2C%20Coryphaena%20hippurus%2C%20in%20coastal%20waters%20of%20Taiwan%20and%20Kagoshima%20Bay%2C%20Japan.pdf) [4](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/fish-bull/whitney.pdf)
- **缺口｜行為：跳出水面**：遊戲：每 20～40 秒自己跳、受驚也跳。資料：追獵物時會跳：19 次、每次追逐連跳 1～4 下、最高不到 1.5 公尺。沒查到「沒在追東西時定時跳」或「人靠近就跳」。[1](https://labitel.paginas.ufsc.br/files/2017/05/Nunes-et-al-2015-Feeding-behaviour-of-the-common-dolphinfish-Coryphaena-hippurus-older-fish-use-more-complex-foraging-strategies.pdf)
- **資料修正**：`diel.json` conf → high；`diel.json` basis → 本種：台灣與鹿兒島灣的標記，夜裡下潛較深、上下移動較多，日夜都在動；`diel.json` source → https://fisheryprogress.org/sites/default/files/documents_actions/Abstract%20Horizontal%20and%20vertical%20movements%20of%20dolphinfish%2C%20Coryphaena%20hippurus%2C%20in%20coastal%20waters%20of%20Taiwan%20and%20Kagoshima%20Bay%2C%20Japan.pdf；`info.json` depth → 0～85 公尺；`info.json` iucn → LC；`info.json` human → 有雪卡毒的報告
- **規則建議（由 Ken 決定）**：常出現的深度從 5～10 改成 0～10 公尺（深度表 tools/depths）。原因：大西洋、台灣和日本的標記都有一半以上時間在水面附近；夏威夷跟著浮魚礁的平均在水面下 1～2 公尺（沒跟浮魚礁的比較深）。[1](https://link.springer.com/article/10.1007/s00227-014-2464-0) [2](https://fisheryprogress.org/sites/default/files/documents_actions/Abstract%20Horizontal%20and%20vertical%20movements%20of%20dolphinfish%2C%20Coryphaena%20hippurus%2C%20in%20coastal%20waters%20of%20Taiwan%20and%20Kagoshima%20Bay%2C%20Japan.pdf) [3](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/fish-bull/whitney.pdf)
- **規則建議（由 Ken 決定）**：跳的時機改成「追飛魚時跳」，或至少跟捕食連在一起。原因：有紀錄的跳都是在追獵物。[1](https://labitel.paginas.ufsc.br/files/2017/05/Nunes-et-al-2015-Feeding-behaviour-of-the-common-dolphinfish-Coryphaena-hippurus-older-fish-use-more-complex-foraging-strategies.pdf)

## 海鱺 *Rachycentron canadum*（cobia）
- **缺口｜食物**：遊戲：遊戲裡不捕食。資料：蟹等甲殼類、小魚、魷魚；跟著魟、龜、鯊撿剩的。[1](https://www.fishbase.se/summary/Rachycentron-canadum.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/cobia/)
- **缺口｜深度**：遊戲：沒有資料、不限深度。資料：FishBase 0～1200，沒有寫通常。維吉尼亞的標籤最深 118，平均從 8 月的 3.8 到 2 月的 32.1；8 月有 38% 的紀錄在最上面 1 公尺。[1](https://www.fishbase.se/summary/Rachycentron-canadum.html) [2](https://link.springer.com/article/10.1186/s40317-020-00212-0)
- **缺口｜體型**：遊戲：最大 200 公分；畫面大小用 200 算。資料：最大 200、常見 110（TL）；佛州博物館寫通常 50～120。[1](https://www.fishbase.se/summary/Rachycentron-canadum.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/cobia/)
- **矛盾｜行為：跟著大型生物**：遊戲：身長夠大的都跟，包含不會動的。資料：跟著鯊、龜、魟、鬼蝠魟有紀錄。馬爾地夫阿氏前口蝠鱝 18 次目擊，每次都只有 1 隻。遊戲的條件只看大小，連海參、硨磲都算。[1](https://en.wikipedia.org/wiki/Cobia) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/cobia/) [3](https://pmc.ncbi.nlm.nih.gov/articles/PMC8279400)
- **沒查到依據｜行為：跟著潛水員、不怕人**：遊戲：150 像素內有潛水員就貼過去。資料：維基只寫好奇、不太怕船。這次沒查到牠貼著潛水員游的來源；先前的 research/escort.md 只找到一家潛店寫「短暫靠近再離開」。**建議考慮拿掉。**[1](https://en.wikipedia.org/wiki/Cobia)
- **資料修正**：`info.json` size → 最大 200 公分（全長），常見 110 公分（全長）（會改遊戲）；`info.json` depth → 0～1200 公尺；`info.json` iucn → LC；`info.json` human → 無害；背上 7～9 根短棘很尖，抓牠時會刺傷；`diel.json` conf → high；`diel.json` basis → 本種：維吉尼亞的衛星標籤，日夜深度沒有實質差別；`diel.json` source → https://link.springer.com/article/10.1186/s40317-020-00212-0
- **規則建議（由 Ken 決定）**：跟隨的對象改成名單：鯊、海龜、魟、鬼蝠魟；拿掉不會動的大型生物。原因：有紀錄的宿主只有這幾類（逐種清單在 research/escort.md）。[1](https://en.wikipedia.org/wiki/Cobia) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/cobia/) [3](https://pmc.ncbi.nlm.nih.gov/articles/PMC8279400)
- **規則建議（由 Ken 決定）**：拿掉「貼著潛水員」，或改成短暫靠近再離開。原因：沒查到像樣的來源。[1](https://en.wikipedia.org/wiki/Cobia)
- **規則建議（由 Ken 決定）**：深度表補一筆，例如 0～32 公尺。原因：現在不限深度。32.1 是維吉尼亞冬天的平均深度，不是熱帶礁區的數字，要人決定。[1](https://link.springer.com/article/10.1186/s40317-020-00212-0)

## 大斑裸胸鯙 *Gymnothorax favagineus*（honeycomb）
- **缺口｜體型**：遊戲：最大 3 公尺；畫面大小用 300 算。資料：最大 300（TL）；水族館寫平均約 2 公尺，維基寫一般看到的小很多。[1](https://www.fishbase.se/summary/Gymnothorax-favagineus.html) [2](https://www.nausicaa.fr/fr/ma-visite/animaux/la-murene-leopard) [3](https://en.wikipedia.org/wiki/Laced_moray)
- **缺口｜行為：摸了會咬**：遊戲：六成、10 萬。資料：受威脅時可能咬，傷口很痛、可能感染；大隻成魚可能兇。六成沒有來源。[1](https://www.nausicaa.fr/fr/ma-visite/animaux/la-murene-leopard) [2](https://www.fishbase.se/summary/Gymnothorax-favagineus.html)
- **缺口｜行為：和清潔魚、清潔蝦同洞**：遊戲：文字有寫，遊戲沒做。資料：常和清潔隆頭魚或清潔蝦在同一個洞。[1](https://www.fishbase.se/summary/Gymnothorax-favagineus.html)
- **資料修正**：`info.json` size → 最大 300 公分（全長），常見約 200 公分（弱）（會改遊戲）；`info.json` iucn → LC；`info.json` human → 平常不會主動攻擊；受威脅時可能咬人，傷口很痛、可能感染；大的成魚可能有攻擊性；有雪卡毒的報告（弱）
- **規則建議（由 Ken 決定）**：洞口旁有機率出現清潔蝦或裂唇魚。原因：FishBase 對本種有寫；波紋裸胸鯙的 DORIS 頁也寫常和清潔蝦一起。[1](https://www.fishbase.se/summary/Gymnothorax-favagineus.html) [2](https://doris.ffessm.fr/Especes/Gymnothorax-undulatus-Murene-ondulante-1642)

## 白口裸胸鯙 *Gymnothorax meleagris*（whitemouth）
- **矛盾｜深度**：遊戲：1～36 公尺，最常出現在正中間的 18.5。資料：FishBase 整個範圍 0～51，並寫牠偏好很淺的水、幼魚常在潮間帶。沒給數字，但和「最常在 18.5」相反。[1](https://www.fishbase.se/summary/Gymnothorax-meleagris.html)
- **沒查到依據｜行為：單獨**：遊戲：1 隻（※），來源是整科的維基頁。資料：本種沒查到單獨或成群。[1](https://www.fishbase.se/summary/Gymnothorax-meleagris.html) [2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **缺口｜行為：摸了會咬**：遊戲：五成、5 萬。資料：FishBase、Hobson 都沒寫咬人；先前 research/morays.md 引 Fishipedia 寫受威脅會用力咬，這次沒有重開。五成沒有來源。[1](https://www.fishbase.se/summary/Gymnothorax-meleagris.html) [2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **資料修正**：`diel.json` basis → 本種：Hobson 1974 白天常見頭伸出礁縫、天黑後很少看到，推論白天獵食、晚上可能也有；FishBase 相同；`diel.json` source → https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf；`info.json` depth → 0～51 公尺；`info.json` depth_usual → 1～36 公尺（偏好很淺的地方，幼魚常在潮間帶）；`info.json` iucn → LC
- **規則建議（由 Ken 決定）**：深度表的「最常出現」填一個比較淺的值。原因：FishBase 寫偏好很淺；沒有數字，數字要人決定。[1](https://www.fishbase.se/summary/Gymnothorax-meleagris.html)

## 黃邊鰭裸胸鯙 *Gymnothorax flavimarginatus*（yellowedge）
- **缺口｜體型**：遊戲：最大 240 公分；畫面大小用 240 算。資料：最大 240（TL）。一般看到的：維基寫約 80，Hobson 寫約 120，差很多。[1](https://www.fishbase.se/summary/Gymnothorax-flavimarginatus.html) [2](https://en.wikipedia.org/wiki/Yellow-edged_moray) [3](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **缺口｜行為：摸了會咬**：遊戲：六成、9 萬。資料：FishBase 和維基都沒寫咬人；先前 research/morays.md 有圖鑑寫受威脅會咬，這次沒有重開。六成沒有來源。[1](https://www.fishbase.se/summary/Gymnothorax-flavimarginatus.html) [2](https://en.wikipedia.org/wiki/Yellow-edged_moray)
- **缺口｜行為：有魚受傷就跑出來**：遊戲：文字有寫，遊戲沒做。資料：白天有魚被刺中時最常跑出來的鯙，推測會去找躲進縫裡的傷魚。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf) [2](https://www.fishbase.se/summary/Gymnothorax-flavimarginatus.html)
- **資料修正**：`diel.json` conf → medium；`diel.json` basis → 本種但來源相反：Hobson 1974 多在白天看到、晚上很少；維基寫主要夜行，早上和傍晚也會游動；`diel.json` source → https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf；`info.json` iucn → LC；`info.json` human → 有雪卡毒的報告
- **規則建議（由 Ken 決定）**：決定畫面大小用的常見體長（80 或 120 公分），現在用最大的 240。原因：Hobson 寫約 120，維基寫約 80，兩個都比 240 小很多。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf) [2](https://en.wikipedia.org/wiki/Yellow-edged_moray)

## 星帶蝮鯙 *Echidna nebulosa*（snowflake）
- **缺口｜行為：會離開水面**：遊戲：沒有。資料：會在潮池之間爬過去；有人看過牠衝出水面撲岸邊的螃蟹。[1](https://doris.ffessm.fr/Especes/Echidna-nebulosa-Murene-etoilee-1168) [2](https://news.ucsc.edu/2021/06/moray-feeding/)
- **資料修正**：`diel.json` basis → 本種：FishBase 夜行；DORIS 主要夜行，但有時白天也在外面走動；`diel.json` source → https://www.fishbase.se/summary/Echidna-nebulosa.html；`info.json` depth → 0～48 公尺；`info.json` iucn → LC；`info.json` human → 無害；`sleep.json` where → 白天多半躲在石頭下、洞和縫裡，但常離開躲的地方（弱）；`sleep.json` level → species（弱）；`sleep.json` source → https://doris.ffessm.fr/Especes/Echidna-nebulosa-Murene-etoilee-1168（弱）

## 黑身管鼻鯙 *Rhinomuraena quaesita*（ribbon）
- **矛盾｜日夜活動**：遊戲：只在白天活動、夜潛當成睡覺（依據：維基，信心 high）。資料：來源相反：維基寫白天活動；Fishipedia 寫夜行、天黑才離開躲藏處；摩納哥自然百科寫主要夜行，大約四分之三的時間躲著、只伸出頭。FishBase、澳洲博物館沒寫。[1](https://en.wikipedia.org/wiki/Ribbon_eel) [2](https://www.fishipedia.fr/fr/poissons/rhinomuraena-quaesita) [3](https://www.monaconatureencyclopedia.com/rhinomuraena-quaesita/?lang=en) [4](https://www.fishbase.se/summary/Rhinomuraena-quaesita.html) [5](https://australian.museum/learn/animals/fishes/ribbon-eel-rhinomuraena-quaesita/)
- **缺口｜行為：夜裡的樣子**：遊戲：夜潛時標成睡著：移到左右 120 像素內最低的海床，上半身照樣露在外面，人靠近也不縮。資料：牠平常住在洞裡、只伸出頭；兩個來源寫夜裡才是牠活動的時候。沒查到夜裡露在洞外不動睡覺的記載。[1](https://australian.museum/learn/animals/fishes/ribbon-eel-rhinomuraena-quaesita/) [2](https://www.monaconatureencyclopedia.com/rhinomuraena-quaesita/?lang=en) [3](https://www.fishipedia.fr/fr/poissons/rhinomuraena-quaesita)
- **缺口｜食物**：遊戲：遊戲裡不捕食。資料：小魚；伸出頭找獵物。[1](https://www.fishbase.se/summary/Rhinomuraena-quaesita.html) [2](https://www.monaconatureencyclopedia.com/rhinomuraena-quaesita/?lang=en)
- **矛盾｜體型**：遊戲：最大 130 公分；畫的是藍色雄魚。資料：130 是雌魚的最大。藍色雄魚約 65～94。[1](https://www.fishbase.se/summary/Rhinomuraena-quaesita.html) [2](https://en.wikipedia.org/wiki/Ribbon_eel)
- **缺口｜行為：人靠近就縮**：遊戲：靠近 18 像素就縮回去。資料：FishBase 只寫隱密、平常躲著。沒查到多近會縮。[1](https://www.fishbase.se/summary/Rhinomuraena-quaesita.html)
- **資料修正**：`diel.json` conf → low（弱）；`diel.json` basis → 來源相反：維基寫白天活動；Fishipedia、摩納哥自然百科寫主要夜行，白天多半只從洞口伸出頭（弱）；`info.json` social → 單獨；一個洞有時住兩隻（弱）；`info.json` iucn → LC；`info.json` human → 無害
- **規則建議（由 Ken 決定）**：日夜改成「日夜都有」，夜潛也待在洞口。原因：來源相反；兩個寫夜行、一個寫白天活動，日夜都放比較保守。[1](https://www.monaconatureencyclopedia.com/rhinomuraena-quaesita/?lang=en) [2](https://www.fishipedia.fr/fr/poissons/rhinomuraena-quaesita) [3](https://australian.museum/learn/animals/fishes/ribbon-eel-rhinomuraena-quaesita/)
- **規則建議（由 Ken 決定）**：畫面大小用雄魚的 94 公分算，或改畫黃色的雌魚。原因：畫的是雄魚，大小卻用雌魚的最大值。[1](https://en.wikipedia.org/wiki/Ribbon_eel)

## 波紋裸胸鯙 *Gymnothorax undulatus*（f2_undulatedmoray）
- **缺口｜深度**：遊戲：0～26 公尺；資料欄寫「通常 26 公尺以上」。資料：FishBase：礁台很常見，外礁到 26 公尺或更深；DORIS：數公尺到 26，看過 110。資料欄的「以上」會被讀成比 26 深。[1](https://www.fishbase.se/summary/Gymnothorax-undulatus.html) [2](https://doris.ffessm.fr/Especes/Gymnothorax-undulatus-Murene-ondulante-1642) [3](https://fishesofaustralia.net.au/home/species/3818)
- **缺口｜行為：摸了會咬**：遊戲：五成、8 萬。資料：三個來源都說牠比較兇、容易咬人；傷口很痛、容易感染。五成沒有來源。[1](https://www.fishbase.se/summary/Gymnothorax-undulatus.html) [2](https://fishesofaustralia.net.au/home/species/3818) [3](https://doris.ffessm.fr/Especes/Gymnothorax-undulatus-Murene-ondulante-1642)
- **缺口｜行為：和清潔蝦一起**：遊戲：沒有。資料：常和清潔蝦住在一起。[1](https://doris.ffessm.fr/Especes/Gymnothorax-undulatus-Murene-ondulante-1642)
- **資料修正**：`diel.json` basis → 本種：FishBase 夜行；Fishes of Australia、DORIS、Hobson 1974 相同；`diel.json` source → https://www.fishbase.se/summary/Gymnothorax-undulatus.html；`info.json` depth_usual → 礁台很常見；潟湖和外礁多在 26 公尺以淺（弱）；`info.json` social → 單獨（弱）；`info.json` iucn → LC

## 鞍帶石斑魚 *Epinephelus lanceolatus*（giantgr）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（依據：同科通則，沒有來源）。資料：只有 Fishipedia 寫白天活動；FishBase、澳洲博物館、Fishes of Australia、維基都沒寫。沒查到追蹤研究。[1](https://www.fishipedia.fr/fr/poissons/epinephelus-lanceolatus) [2](https://www.fishbase.se/summary/Epinephelus-lanceolatus.html) [3](https://fishesofaustralia.net.au/home/species/4672)
- **缺口｜體型**：遊戲：最大 270 公分；畫面大小用 270 算。資料：最大 270、常見 190（TL）。[1](https://www.fishbase.se/summary/Epinephelus-lanceolatus.html)
- **缺口｜行為：靠近潛水員**：遊戲：被摸才逃，沒有好奇。資料：維基：好奇，常靠近潛水員。[1](https://en.wikipedia.org/wiki/Giant_grouper)
- **資料修正**：`info.json` size → 最大 270 公分（全長），常見 190 公分（全長）（會改遊戲）；`info.json` depth → 1～200 公尺；`info.json` iucn → DD；`info.json` human → 有致死攻擊的說法，但沒有證實；大隻的肉可能有雪卡毒
- **規則建議（由 Ken 決定）**：加「好奇」：有潛水員時慢慢靠近（可用現有的 curious）。原因：目前只有維基一個來源，要做之前再補。[1](https://en.wikipedia.org/wiki/Giant_grouper)

## 斑點九刺鮨 *Cephalopholis argus*（peacock）
- **缺口｜食物**：遊戲：獵物：六線豆娘魚、三斑圓雀鯛、絲鰭圓天竺鯛。資料：魚佔 75～95%。夏威夷主要是鸚哥魚、刺尾鯛、金鱗魚、單棘魨；Hobson 的胃裡是金鱗魚。沒查到雀鯛或天竺鯛的紀錄，只支持到「魚」。[1](https://www.fishbase.se/summary/Cephalopholis-argus.html) [2](https://en.wikipedia.org/wiki/Cephalopholis_argus) [3](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf) [4](https://link.springer.com/article/10.1007/BF00001611)
- **缺口｜體型**：遊戲：最大 60 公分；畫面大小用 60 算。資料：最大 60、常見 40（TL）。[1](https://www.fishbase.se/summary/Cephalopholis-argus.html)
- **矛盾｜行為：2～5 隻擠在一塊礁石**：遊戲：2～5 隻，活動範圍只有 3 像素。資料：一公帶 2～12 隻母，但整群的地盤最大 2000 平方公尺，裡面每隻母魚各守一塊。樣線平均約 2 隻。[1](https://cris.haifa.ac.il/en/publications/territoriality-and-associated-behaviour-in-three-species-of-the-g/) [2](https://www.fishbase.se/summary/Cephalopholis-argus.html) [3](https://reeflifesurvey.com/species/cephalopholis-argus/)
- **缺口｜行為：跟章魚、鯙一起獵食**：遊戲：沒有。資料：會跟著章魚或鯙，等牠們把獵物趕出來。[1](https://en.wikipedia.org/wiki/Cephalopholis_argus)
- **資料修正**：`info.json` size → 最大 60 公分（全長），常見 40 公分（全長）（會改遊戲）；`info.json` depth → 0～40 公尺（偏好 1～10 公尺的礁區）；`info.json` iucn → LC；`info.json` human → 有雪卡毒的報告
- **規則建議（由 Ken 決定）**：改成每塊礁石 1～2 隻、各守一處，不要 2～5 隻擠在一起。原因：母魚各守自己的一塊；樣線平均約 2 隻。[1](https://cris.haifa.ac.il/en/publications/territoriality-and-associated-behaviour-in-three-species-of-the-g/) [2](https://reeflifesurvey.com/species/cephalopholis-argus/)

## 雜色尖嘴魚 *Gomphosus varius*（birdwrasse）
- **缺口｜體型**：遊戲：最大 30 公分。資料：30 是標準體長（SL），不是全長。[1](https://www.fishbase.se/summary/Gomphosus-varius.html)
- **資料修正**：`diel.json` conf → high；`diel.json` basis → 本種（夏威夷）：白天抓的 12 隻胃都是滿的，夜裡在礁縫休息（Hobson 1974）；`diel.json` source → https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf；`info.json` size → 最大 30 公分（標準體長）；`info.json` depth → 0～35 公尺；`info.json` iucn → LC；`info.json` human → 無害；`info.json` diet → 主要是小型底棲甲殼類（珊瑚枝間的蟹和槍蝦），有時吃小魚、陽隧足和貝類

## 星鱠 *Variola louti*（lyretail）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（依據：同科通則，沒有來源）。資料：只有 Fishipedia 寫白天活動；FishBase、維基沒寫。[1](https://www.fishipedia.fr/fr/poissons/variola-louti) [2](https://www.fishbase.se/summary/Variola-louti.html) [3](https://en.wikipedia.org/wiki/Yellow-edged_lyretail)
- **缺口｜體型**：遊戲：最大 83 公分；畫面大小用 83 算。資料：最大 83、常見 75（TL）。[1](https://www.fishbase.se/summary/Variola-louti.html)
- **資料修正**：`info.json` size → 最大 83 公分（全長），常見 75 公分（全長）（會改遊戲）；`info.json` depth → 3～300 公尺；`info.json` iucn → LC；`info.json` human → 有雪卡毒的報告；模里西斯限制販售

## 靜擬花鮨 *Pseudanthias tuka*（purpleanthias）
- **矛盾｜學名**：遊戲：Pseudanthias tuka。資料：WoRMS 列為舊組合，有效名是 Mirolabrichthys tuka，FishBase 也用新名。臺灣物種名錄還用舊名、中文名靜擬花鮨、台灣有紀錄。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Pseudanthias%20tuka?like=false&marine_only=false) [2](https://www.fishbase.se/summary/Pseudanthias-tuka.html) [3](https://api.taicol.tw/v2/taxon?scientific_name=Pseudanthias%20tuka)
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科通則，沒有來源）。資料：沒查到本種日夜活動。[1](https://www.fishbase.se/summary/Pseudanthias-tuka.html) [2](https://australian.museum/learn/animals/fishes/purple-queen-pseudanthias-tuka/) [3](https://reeflifesurvey.com/species/pseudanthias-tuka/)
- **缺口｜行為：成群**：遊戲：12～30 隻。資料：大群；有牠的樣線平均 132 隻，遊戲偏少。[1](https://reeflifesurvey.com/species/pseudanthias-tuka/) [2](https://australian.museum/learn/animals/fishes/purple-queen-pseudanthias-tuka/)
- **資料修正**：`info.json` sci → Mirolabrichthys tuka；`diel.json` sci → Mirolabrichthys tuka；`info.json` depth → 2～40 公尺；`info.json` iucn → LC；`info.json` human → 無害
- **規則建議（由 Ken 決定）**：一群的隻數加多。原因：樣線平均 132 隻；要加到多少由人決定。[1](https://reeflifesurvey.com/species/pseudanthias-tuka/)

## 白條雙鋸魚 *Amphiprion frenatus*（tomato）
- **矛盾｜行為：跟別種海葵魚同住**：遊戲：每種各自擲骰子，每個海葵還固定放眼斑雙鋸魚，所以會擠在同一個海葵。資料：沖繩：本種住在分散的單一海葵，一個海葵通常只有一對。維基：對別種海葵魚也兇。[1](https://link.springer.com/article/10.1007/s10228-004-0253-3) [2](https://en.wikipedia.org/wiki/Tomato_clownfish)
- **沒查到依據｜食物**：遊戲：飲食空白。資料：野外吃什麼沒查到（維基寫的是水族箱餵食）。[1](https://www.fishbase.se/summary/Amphiprion-frenatus.html) [2](https://en.wikipedia.org/wiki/Tomato_clownfish)
- **缺口｜行為：雌雄差很多**：遊戲：兩隻畫一樣大。資料：雌魚比雄魚大很多。[1](https://link.springer.com/article/10.1007/s10228-004-0253-3)
- **缺口｜行為：夜裡睡的地方**：遊戲：資料寫睡在海葵裡，程式把牠放到左右 120 像素內最低的海床上。資料：夜裡的本種觀察沒查到；只查到牠平常很少離開宿主海葵。[1](https://link.springer.com/article/10.1007/s10228-004-0253-3)
- **資料修正**：`diel.json` conf → medium（弱）；`diel.json` basis → 本種：白天活動（Fishipedia）（弱）；`diel.json` source → https://www.fishipedia.fr/fr/poissons/amphiprion-frenatus（弱）；`info.json` iucn → LC；`info.json` human → 無害；`info.json` social → 通常一個海葵住一對（一夫一妻），雌魚大很多
- **規則建議（由 Ken 決定）**：一個海葵只放一種海葵魚。原因：本種一個海葵通常只有一對；現在好幾種會擠在一起。[1](https://link.springer.com/article/10.1007/s10228-004-0253-3)
- **規則建議（由 Ken 決定）**：夜潛時海葵魚留在海葵裡，不要移到附近最低的海床上。原因：sleep.json 已經寫睡在海葵裡（同屬），程式沒照做；白條、鞍斑、棘頰都一樣。[1](https://link.springer.com/article/10.1007/s10228-004-0253-3)

## 鞍斑雙鋸魚 *Amphiprion polymnus*（saddle）
- **矛盾｜棲所**：遊戲：直接放在空的沙地上，沒有海葵；受驚時游去附近的珊瑚或礁石躲。資料：和海葵共生：Heteractis crispa、漢氏大海葵（Stichodactyla haddoni），Fishes of Australia 多一種 Macrodactyla doreensis。用海葵躲藏和築巢。[1](https://www.fishbase.se/summary/Amphiprion-polymnus.html) [2](https://fishesofaustralia.net.au/home/species/318) [3](https://en.wikipedia.org/wiki/Saddleback_clownfish)
- **缺口｜食物**：遊戲：飲食空白。資料：浮游動物、小型底棲甲殼類、藻類。[1](https://en.wikipedia.org/wiki/Saddleback_clownfish)
- **資料修正**：`diel.json` conf → medium（弱）；`diel.json` basis → 本種：白天活動（維基百科）（弱）；`diel.json` source → https://en.wikipedia.org/wiki/Saddleback_clownfish（弱）；`info.json` diet → 浮游動物、小型底棲甲殼類、藻類（弱）；`info.json` habitat → 多泥的潟湖和港灣；住在海葵裡（Heteractis crispa、Stichodactyla haddoni、Macrodactyla doreensis）；`info.json` iucn → LC；`info.json` human → 無害
- **規則建議（由 Ken 決定）**：在牠出現的沙地上畫一個地毯海葵，受驚就躲進那個海葵。原因：牠離不開海葵，現在是一對魚浮在空的沙地上。SPEC 已經寫了「沙地上的海葵沒有另外畫」。[1](https://www.fishbase.se/summary/Amphiprion-polymnus.html) [2](https://fishesofaustralia.net.au/home/species/318)

## 棘頰海葵魚 *Premnas biaculeatus*（maroon）
- **矛盾｜學名**：遊戲：Premnas biaculeatus。資料：WoRMS 列為無效，有效名是 Amphiprion biaculeatus；FishBase 和臺灣物種名錄也已改。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Premnas%20biaculeatus?like=false&marine_only=false) [2](https://www.fishbase.se/summary/Premnas-biaculeatus.html) [3](https://api.taicol.tw/v2/taxon?scientific_name=Premnas%20biaculeatus)
- **缺口｜學名**：遊戲：當成台灣和熱帶西太平洋的種。資料：臺灣物種名錄標示「台灣沒有紀錄」，FishBase 的分布也沒列台灣（有菲律賓、印尼、新幾內亞、索羅門等）；維基寫分布到台灣。以熱帶西太平洋來說沒問題。[1](https://api.taicol.tw/v2/taxon?scientific_name=Premnas%20biaculeatus) [2](https://www.fishbase.se/summary/Premnas-biaculeatus.html) [3](https://en.wikipedia.org/wiki/Maroon_clownfish)
- **缺口｜體型**：遊戲：最大 17 公分。資料：最大 17（TL）、常見 13（SL）。[1](https://www.fishbase.se/summary/Premnas-biaculeatus.html)
- **缺口｜行為：成對**：遊戲：2 隻，畫一樣大。資料：通常一對；雄魚通常只有 6～7 公分，雌魚可到 17。遊戲沒做大小差。[1](https://www.fishbase.se/summary/Premnas-biaculeatus.html) [2](https://en.wikipedia.org/wiki/Maroon_clownfish)
- **矛盾｜行為：跟別種海葵魚同住**：遊戲：會和別種擠在同一個海葵。資料：維基：最兇、最會守地盤的海葵魚（講水族箱），通常只有一對。[1](https://en.wikipedia.org/wiki/Maroon_clownfish)
- **資料修正**：`info.json` sci → Amphiprion biaculeatus；`diel.json` sci → Amphiprion biaculeatus；`diel.json` conf → high；`diel.json` basis → 本種：白天活動（FishBase）；`diel.json` source → https://www.fishbase.se/summary/Premnas-biaculeatus.html；`info.json` size → 最大 17 公分（全長），常見 13 公分（標準體長）（會改遊戲）；`info.json` iucn → LC；`info.json` human → 無害
- **規則建議（由 Ken 決定）**：一對裡雄魚畫小很多。原因：雄魚約 6～7 公分、雌魚到 17，是這種魚最明顯的特徵。[1](https://en.wikipedia.org/wiki/Maroon_clownfish) [2](https://www.fishbase.se/summary/Premnas-biaculeatus.html)

## 條紋豆娘魚 *Abudefduf vaigiensis*（sergeant）
- **缺口｜行為：成群**：遊戲：5～9 隻。資料：常聚成群；有牠的樣線平均 19 隻，遊戲偏少。[1](https://www.fishbase.se/summary/Abudefduf-vaigiensis.html) [2](https://reeflifesurvey.com/species/abudefduf-vaigiensis/)
- **缺口｜行為：變色**：遊戲：沒有。資料：能很快變色：在礁石間近黑或藍，在水層中是條紋。[1](https://reeflifesurvey.com/species/abudefduf-vaigiensis/)
- **資料修正**：`diel.json` conf → medium（弱）；`diel.json` basis → 本種：白天活動（Fishipedia）（弱）；`diel.json` source → https://www.fishipedia.fr/fr/poissons/abudefduf-vaigiensis（弱）；`info.json` iucn → LC；`info.json` human → 有雪卡毒的報告
- **規則建議（由 Ken 決定）**：數量加多（例如 8～20 隻）。原因：樣線平均 19 隻；上下限是建議。[1](https://reeflifesurvey.com/species/abudefduf-vaigiensis/)

## 三帶圓雀鯛 *Dascyllus aruanus*（humbug）
- **缺口｜食物**：遊戲：飲食空白。資料：浮游動物、底棲無脊椎動物、藻類。[1](https://www.fishbase.se/summary/Dascyllus-aruanus.html)
- **缺口｜體型**：遊戲：最大 10 公分；畫面大小用 10 算。資料：最大 10、常見 6（TL）。[1](https://www.fishbase.se/summary/Dascyllus-aruanus.html)
- **缺口｜行為：一群幾隻**：遊戲：4～8 隻。資料：鹿角珊瑚叢上是大群、單獨的珊瑚頭是小群；維基約 30 隻，樣線平均 39 隻。馬達加斯加的 5 群有 9～35 隻，但那裡現在算 D. abudafur。[1](https://www.fishbase.se/summary/Dascyllus-aruanus.html) [2](https://en.wikipedia.org/wiki/Whitetail_dascyllus) [3](https://reeflifesurvey.com/species/dascyllus-aruanus/) [4](https://orbi.uliege.be/bitstream/2268/38005/1/Frederich%20et%20al%202010%20%28Copeia%29.pdf)
- **矛盾｜行為：夜裡睡在珊瑚枝間**：遊戲：資料寫在珊瑚枝間搧鰭，程式放到附近最低的海床上、不動。資料：論文摘要：本種和藍綠光鰓雀鯛夜裡都散在珊瑚枝間、一直搧鰭。[1](https://cris.huji.ac.il/en/publications/aeration-of-corals-by-sleep-swimming-fish/)
- **資料修正**：`diel.json` conf → high；`diel.json` basis → 本種：白天活動（FishBase）；`diel.json` source → https://www.fishbase.se/summary/Dascyllus-aruanus.html；`info.json` size → 最大 10 公分（全長），常見 6 公分（全長）（會改遊戲）；`info.json` diet → 浮游動物、底棲無脊椎動物、藻類；`info.json` iucn → LC；`info.json` human → 無害；`sleep.json` source → https://cris.huji.ac.il/en/publications/aeration-of-corals-by-sleep-swimming-fish/
- **規則建議（由 Ken 決定）**：數量加多（例如 6～20 隻）。原因：來源的數字都比 4～8 多；上下限是建議。[1](https://en.wikipedia.org/wiki/Whitetail_dascyllus) [2](https://reeflifesurvey.com/species/dascyllus-aruanus/)
- **規則建議（由 Ken 決定）**：夜潛時留在原來那叢珊瑚裡，不要躺在海床上。原因：有論文直接觀察這兩種（三帶圓雀鯛、藍綠光鰓雀鯛）。[1](https://cris.huji.ac.il/en/publications/aeration-of-corals-by-sleep-swimming-fish/)

## 藍綠光鰓雀鯛 *Chromis viridis*（greenchromis）
- **矛盾｜食物**：遊戲：飲食只寫浮游植物。資料：FishBase 寫浮游植物；莫雷阿島（法屬玻里尼西亞）用 DNA 驗胃內容，主要是橈足類、蝦和蟹的幼體等浮游動物；維基兩種都寫。[1](https://www.fishbase.se/summary/Chromis-viridis.html) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6852152) [3](https://en.wikipedia.org/wiki/Chromis_viridis)
- **缺口｜行為：成群**：遊戲：15～40 隻。資料：大群；樣線平均 138 隻，遊戲偏少。[1](https://www.fishbase.se/summary/Chromis-viridis.html) [2](https://reeflifesurvey.com/species/chromis-viridis/)
- **矛盾｜行為：夜裡睡在珊瑚枝間**：遊戲：資料寫在珊瑚枝間搧鰭，程式放到附近最低的海床上、不動。資料：論文摘要：夜裡散在珊瑚枝間、一直搧鰭。[1](https://cris.huji.ac.il/en/publications/aeration-of-corals-by-sleep-swimming-fish/) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6852152)
- **缺口｜行為：受驚**：遊戲：逃開。資料：珊瑚的枝間是牠躲掠食者的地方。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6852152)
- **資料修正**：`diel.json` conf → high；`diel.json` basis → 本種：白天活動（FishBase；莫雷阿島的研究相同）；`diel.json` source → https://www.fishbase.se/summary/Chromis-viridis.html；`info.json` diet → 浮游生物：橈足類、蝦蟹幼體等浮游動物；FishBase 另寫浮游植物；`info.json` iucn → LC；`info.json` human → 無害；`sleep.json` source → https://cris.huji.ac.il/en/publications/aeration-of-corals-by-sleep-swimming-fish/
- **規則建議（由 Ken 決定）**：受驚時整群縮進珊瑚枝間，不是往外逃。原因：枝間是牠的避難處。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6852152)

## 圓尾金翅雀鯛 *Chrysiptera cyanea*（bluedevil）
- **缺口｜食物**：遊戲：飲食空白。資料：藻類、浮游的被囊動物、橈足類。[1](https://www.fishbase.se/summary/Chrysiptera-cyanea.html)
- **缺口｜行為：守地盤**：遊戲：沒有。資料：雄魚守地盤、很兇；繁殖的一對會攻擊靠近的同體型魚。[1](https://churaumi.okinawa/en/fishbook/00000005) [2](https://en.wikipedia.org/wiki/Chrysiptera_cyanea)
- **資料修正**：`diel.json` conf → high；`diel.json` basis → 本種：白天活動（FishBase）；`diel.json` source → https://www.fishbase.se/summary/Chrysiptera-cyanea.html；`info.json` diet → 藻類、浮游的被囊動物、橈足類；`info.json` iucn → LC；`info.json` human → 無害

## 鞍斑蝴蝶魚 *Chaetodon ephippium*（saddlebfly）
- **缺口｜深度**：遊戲：沒有資料、不限深度。資料：FishBase 0～40，成魚到 30；維基、Reef Life Survey 0～30。沒有寫通常。[1](https://www.fishbase.se/summary/Chaetodon-ephippium.html) [2](https://en.wikipedia.org/wiki/Saddle_butterflyfish) [3](https://reeflifesurvey.com/species/chaetodon-ephippium/)
- **資料修正**：`diel.json` conf → medium（弱）；`diel.json` basis → 本種：白天活動（Fishipedia）（弱）；`diel.json` source → https://www.fishipedia.fr/fr/poissons/chaetodon-ephippium（弱）；`info.json` depth → 0～40 公尺（成魚到 30 公尺）；`info.json` iucn → LC；`info.json` human → 無害
- **規則建議（由 Ken 決定）**：深度表補 0～30 公尺。原因：現在沒有深度、不受限制；四個來源裡三個寫 0～30。[1](https://www.fishbase.se/summary/Chaetodon-ephippium.html) [2](https://reeflifesurvey.com/species/chaetodon-ephippium/) [3](https://en.wikipedia.org/wiki/Saddle_butterflyfish)

## 華麗蝴蝶魚 *Chaetodon ornatissimus*（ornate）
- **缺口｜食物**：遊戲：不捕食；只吃珊瑚組織。資料：FishBase：只吃珊瑚組織；Hobson：胃裡是帶刺絲胞和共生藻的濃黏液，認為主要是珊瑚黏液，可能有一些組織。[1](https://www.fishbase.se/summary/Chaetodon-ornatissimus.html) [2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **資料修正**：`diel.json` conf → high；`diel.json` basis → 本種（夏威夷）：白天活動，夜裡在遮蔽物旁休息，夜裡抓的胃是空的（Hobson 1974）；`diel.json` source → https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf；`info.json` diet → 珊瑚組織和珊瑚黏液；`info.json` iucn → LC；`info.json` human → 無害

## 多鱗霞蝶魚 *Hemitaurichthys polylepis*（pyramid）
- **資料修正**：`diel.json` conf → medium；`diel.json` basis → 同屬兩種（夏威夷）：白天在水層吃浮游動物，天黑下到礁上（Hobson 1974）；本種沒查到；`diel.json` source → https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf；`info.json` depth_usual → 3～60 公尺；`info.json` iucn → LC；`info.json` human → 無害

## 總表

| 物種 | 矛盾 | 沒查到依據 | 建議考慮拿掉 | 缺口 | 資料修正 強／弱 | 規則建議 |
|---|---|---|---|---|---|---|
| 低鰭真鯊 | 0 | 0 | 0 | 2 | 7／0 | 0 |
| 邁氏擬條尾魟 | 0 | 0 | 0 | 5 | 4／0 | 2 |
| 鬼頭刀 | 1 | 0 | 0 | 1 | 6／0 | 2 |
| 海鱺 | 1 | 1 | 1 | 3 | 7／0 | 3 |
| 大斑裸胸鯙 | 0 | 0 | 0 | 3 | 1／2 | 1 |
| 白口裸胸鯙 | 1 | 1 | 0 | 1 | 5／0 | 1 |
| 黃邊鰭裸胸鯙 | 0 | 0 | 0 | 3 | 5／0 | 1 |
| 星帶蝮鯙 | 0 | 0 | 0 | 1 | 5／3 | 0 |
| 黑身管鼻鯙 | 2 | 0 | 0 | 3 | 2／3 | 2 |
| 波紋裸胸鯙 | 0 | 0 | 0 | 3 | 3／2 | 0 |
| 鞍帶石斑魚 | 0 | 1 | 0 | 2 | 4／0 | 1 |
| 斑點九刺鮨 | 1 | 0 | 0 | 3 | 4／0 | 1 |
| 雜色尖嘴魚 | 0 | 0 | 0 | 1 | 8／0 | 0 |
| 星鱠 | 0 | 1 | 0 | 1 | 4／0 | 0 |
| 靜擬花鮨 | 1 | 1 | 0 | 1 | 5／0 | 1 |
| 白條雙鋸魚 | 1 | 1 | 0 | 2 | 3／3 | 2 |
| 鞍斑雙鋸魚 | 1 | 0 | 0 | 1 | 3／4 | 1 |
| 棘頰海葵魚 | 2 | 0 | 0 | 3 | 8／0 | 1 |
| 條紋豆娘魚 | 0 | 0 | 0 | 2 | 2／3 | 1 |
| 三帶圓雀鯛 | 1 | 0 | 0 | 3 | 8／0 | 2 |
| 藍綠光鰓雀鯛 | 2 | 0 | 0 | 2 | 7／0 | 1 |
| 圓尾金翅雀鯛 | 0 | 0 | 0 | 2 | 6／0 | 0 |
| 鞍斑蝴蝶魚 | 0 | 0 | 0 | 1 | 3／3 | 1 |
| 華麗蝴蝶魚 | 0 | 0 | 0 | 1 | 6／0 | 0 |
| 多鱗霞蝶魚 | 0 | 0 | 0 | 0 | 6／0 | 0 |
| **合計** | 14 | 6 | 1 | 50 | 122／23 | 24 |

## 最重要的發現

1. **兩個學名過時**：棘頰海葵魚 *Premnas biaculeatus* → *Amphiprion biaculeatus*（WoRMS、FishBase、臺灣物種名錄一致）；靜擬花鮨 *Pseudanthias tuka* → *Mirolabrichthys tuka*（WoRMS、FishBase；臺灣物種名錄還沒改）。絲鰭擬花鮨查過，沒有改；遊戲裡其他擬花鮨屬的種這次沒查。
2. **鞍斑雙鋸魚浮在空的沙地上**：牠離不開海葵，遊戲沒畫牠的海葵，受驚時還游去珊瑚或礁石躲。
3. **好幾種海葵魚會擠在同一個海葵**：每一種各自擲骰子，每個海葵又固定放眼斑雙鋸魚。白條雙鋸魚的研究寫一個海葵通常只有一對。
4. **夜潛時睡錯地方**：程式把白天活動的魚都放到附近最低的海床上。三帶圓雀鯛和藍綠光鰓雀鯛有論文觀察夜裡待在珊瑚枝間；遊戲自己的睡覺資料也寫海葵魚睡在海葵裡（同屬、同科的依據），程式沒有照做。
5. **黑身管鼻鯙的日夜來源相反**：遊戲標「白天、信心高」只靠維基；另外兩個來源寫主要夜行。畫的是藍色雄魚（約 65～94 公分），大小卻用雌魚的最大 130。
6. **海鱺貼著潛水員游沒查到像樣的來源**；跟著鯊、龜、魟、鬼蝠魟才有。遊戲只看大小，連不會動的大型生物也跟。
7. **鬼頭刀最淺的一端設太深**：遊戲設 5～10 公尺、2 公尺以淺完全沒有；大西洋、台灣和日本的標記有一半以上時間在水面附近。夏威夷的分兩種：跟著浮魚礁的在水面下 1～2 公尺，沒跟的比較深（白天平均 49.5）。跳出水面有紀錄，但都是在追獵物時。
8. **白口裸胸鯙太深**：來源寫牠偏好很淺的水，遊戲的高峰在 18.5 公尺。
9. **斑點九刺鮨不會 2～5 隻擠在一塊石頭上**：一公帶多母，但母魚各守一塊，整群的地盤可到 2000 平方公尺。
10. **畫面大小用了最大體長、漏了常見體長**：低鰭真鯊 260、海鱺 110、鞍帶石斑魚 190、斑點九刺鮨 40、星鱠 75、三帶圓雀鯛 6、棘頰海葵魚 13（標準體長）；大斑裸胸鯙約 200（弱）。

另外：邁氏擬條尾魟有致死紀錄，資料的「對人」欄只寫沒有攻擊性，要補；藍綠光鰓雀鯛的飲食寫浮游植物，但胃內容研究是浮游動物。

## 沒辦法確認的

- 沒查到本種日夜活動：靜擬花鮨、多鱗霞蝶魚（只有同屬）。鞍帶石斑魚和星鱠只有 Fishipedia 寫白天活動，沒有拿來改資料。
- 邁氏擬條尾魟的日夜：維基寫夜行，Fishipedia 寫白天活動，沒有研究可以判斷。
- 裸胸鯙和低鰭真鯊「被摸就咬」的機率（五成到八成）都沒有來源，只有「會咬」有依據。
- 白口、黃邊鰭裸胸鯙咬人的說法引自先前的 `research/morays.md`，原網頁這次沒有重開。海鱺跟潛水員的那家潛店引自 `research/escort.md`，也沒有重開。
- 棘頰海葵魚在不在台灣：臺灣物種名錄寫沒有紀錄，維基寫分布到台灣。
- 鞍斑蝴蝶魚夜裡睡在鹿角珊瑚枝間（Nanami 2024）：論文確實有研究這一種，但這次讀到的文字沒有寫出底質，沒有重新確認。
- 打不開或讀不到內容的：東海鬼頭刀標記論文（MDPI）、夏威夷斑點九刺鮨食性論文（Dierking 2009，只看到書目）、Reef Life Survey 的白條雙鋸魚頁、Fishipedia 的靜擬花鮨頁、藍刻齒雀鯛 2025 年的行為論文。
- 三帶圓雀鯛的馬達加斯加研究，現在應該算另一種 *D. abudafur*，只當參考。夜裡睡法的論文看的是哪一片海，摘要沒寫；如果是紅海，也有同樣的問題。
- 「最常見深度」：FishBase 有寫「通常」的，遊戲都已經有了。新查到的只有「偏好」：白口裸胸鯙很淺（沒數字）、斑點九刺鮨 1～10 公尺；澳洲博物館另寫靜擬花鮨 7～25 公尺。
- IUCN 狀態是從 FishBase 頁面抄的，沒有直接開紅皮書。

## 要人工核對

- 鬼頭刀：66% 的時間在 0～9.9 公尺；浮魚礁旁平均 0.8（夜）和 1.8（日）公尺。
- 海鱺：平均深度 3.8～32.1 公尺（維吉尼亞）。
- 低鰭真鯊：國際鯊魚攻擊檔案的 100 起、27 起致死。
- 黃邊鰭裸胸鯙的一般體長：80（維基）或 120（Hobson）。
- 黑身管鼻鯙雄魚 65～94 公分（維基）。
- 棘頰海葵魚：雄魚 6～7 公分；常見 13 公分是標準體長。
- Reef Life Survey 的樣線平均隻數（靜擬花鮨 132、藍綠光鰓雀鯛 138、三帶圓雀鯛 39、條紋豆娘魚 19）。這是一整條樣線的總數，不是一群的隻數。
