# 物種查證 survey-1（最常見的 25 種）

2026-12-24。只列矛盾、缺口、沒查到依據的；一致的都省略（完整在 survey-1.json）。
「沒查到」是查過沒找到，不等於沒有。網頁都是經過擷取工具讀的，數字請看最後的「要人工核對」。

## 魔鬼蓑鮋 *Pterois volitans*（lion）
- **矛盾｜日夜活動**：遊戲「日夜都活動，任何時間都會捕食（依據：本種，寫夜間獵食）」。資料：FishBase：白天幾乎不動、夜裡獵食。野外行為比較研究：原生地和入侵地都是晨昏型，獵食高峰在日出、日落前後。[1](https://www.fishbase.se/summary/Pterois-volitans.html) [2](https://int-res.com/abstracts/meps/v467/p181-192)
- **缺口｜食物**：遊戲「吃三斑圓雀鯛、鏽眼銀帶鯡、雷氏充金眼鯛（全是魚）」。資料：小魚、蝦、蟹；沒查到點名這三種獵物的來源。遊戲沒有蝦蟹。[1](https://www.fishbase.se/summary/Pterois-volitans.html)
- **缺口｜行為：單獨或成群**：遊戲「一次放一隻」。資料：FishBase 寫常單獨；菲律賓有 54.4% 在同種小群（平均 4.9 隻），關島 25.5%（平均 3.8 隻）。[1](https://www.fishbase.se/summary/Pterois-volitans.html) [2](https://manoa.hawaii.edu/lifesciences/wp-content/uploads/sites/65/2023/08/Cure-et-al-14-MEPS.pdf)
- **規則建議（由 Ken 決定）**：獵食時間集中在晨昏和夜裡；白天停在遮蔽處（來源寫晨昏為主，現在 prey 沒有日夜限制，正中午也會捕食）；偶爾 3～5 隻同種小群（菲律賓超過一半的個體在小群裡）

## 三斑圓雀鯛 *Dascyllus trimaculatus*（domino）
- **矛盾｜棲所／位置**：遊戲「海葵旁（每次 2 隻）、珊瑚上方 2～4 隻」。資料：只有幼魚常跟大型海葵、海膽、小珊瑚頭一起；成魚在珊瑚礁和岩礁、到水層覓食。遊戲的海葵旁放的是成魚大小。[1](https://www.fishbase.se/summary/Dascyllus-trimaculatus.html) [2](https://reeflifesurvey.com/species/dascyllus-trimaculatus/)
- **沒查到依據｜行為：被摸躲起來**：遊戲「游到最近的遮蔽物躲 3 秒」。資料：沒查到本種的描述。[1](https://www.fishbase.se/summary/Dascyllus-trimaculatus.html)
- **規則建議（由 Ken 決定）**：海葵旁只放幼魚（小隻、額頭多一塊白斑），成魚放在珊瑚上方（跟海葵共棲寫的是幼魚）

## 藍章 *Octopus cyanea*（octopus）
- **矛盾｜棲所／位置**：遊戲「整天趴在礁石頂上，沒有洞」。資料：住在礁岩、珊瑚頭、碎石沙地的洞裡；白天大部分時間不在外面覓食，夜裡用石頭堵住洞口。[1](https://www.sealifebase.se/summary/Octopus-cyanea.html) [2](https://animaldiversity.org/accounts/Octopus_cyanea/)
- **缺口｜食物**：遊戲「吃紅斑瓢蟹、斑點真寄居蟹」。資料：雙殼貝、螺、扇蟹為主，也吃小魚、甲殼類；沒查到點名這兩種（寄居蟹完全沒提到）。[1](https://www.sealifebase.se/summary/Octopus-cyanea.html) [2](https://animaldiversity.org/accounts/Octopus_cyanea/)
- **資料修正**：`sleep.json` source／note：維基百科；夜間位置是推定 → https://animaldiversity.org/accounts/Octopus_cyanea/；本種夜裡用石頭堵住巢口
- **規則建議（由 Ken 決定）**：給牠一個洞（可用現有的 den），受驚回洞；覓食時才出來（每個來源都寫住洞，遊戲卻整天趴在石頭頂上）；跟石斑一起獵食（紅海有和石斑、羊魚合作獵食、還會出拳的紀錄）

## 爪哇裸胸鯙 *Gymnothorax javanicus*（moray）
- **矛盾｜日夜活動**：遊戲「日夜都活動；依據寫「資料沒寫」」。資料：2024 年論文傍晚後跟拍一隻，主要在夜裡活動、獵食，白天在珊瑚頭休息（只有 1 隻、85 分鐘）；維基百科也寫夜行。[1](https://par.nsf.gov/servlets/purl/10591140) [2](https://en.wikipedia.org/wiki/Giant_moray)
- **矛盾｜食物**：遊戲「日夜都埋伏小魚、螃蟹」。資料：主要吃魚，偶爾甲殼類；獵食在夜裡，而且會離開洞去找。沒查到點名遊戲這 8 種獵物。[1](https://www.fishbase.se/summary/Gymnothorax-javanicus.html) [2](https://par.nsf.gov/servlets/purl/10591140)
- **資料修正**：`diel.json` act：both → night（day_visible: true）；`diel.json` conf／basis：low／資料沒寫日夜 → 本種：夜裡離洞獵食、白天休息（單一個體，信心中等）；`sleep.json` time／level／source：unknown／genus／Hobson 1974 → day／species／Cryan 等 2024
- **規則建議（由 Ken 決定）**：捕食改成夜裡為主，夜潛時可以離洞巡游（有本種的夜間獵食觀察）；和石斑合作獵食（Bshary 等 2006（經維基百科引用，原論文沒打開））；夜裡讓清潔蝦清潔（論文主題就是 Urocaridella antonbruunii 夜間清潔牠）；獵物加魔鬼蓑鮋（維基百科引 Bos 等 2017：紅海的天敵）

## 巴氏海馬 *Hippocampus bargibanti*（shorse）
- **沒查到依據｜日夜活動**：遊戲「日夜都有（資料沒寫）」。資料：沒查到本種的日夜活動。[1](https://www.fishbase.se/summary/Hippocampus-bargibanti.html) [2](https://fishesofaustralia.net.au/home/species/1540)
- **矛盾｜棲所／位置**：遊戲「海扇上，一株最多一隻」。資料：只住 Muricella 屬柳珊瑚；成體多半成對或好幾對一起，一株最多 28 對。[1](https://www.fishbase.se/summary/Hippocampus-bargibanti.html) [2](https://fishesofaustralia.net.au/home/species/1540)
- **缺口｜食物**：遊戲「沒有寫」。資料：推測吃很小的甲殼類，也可能吃柳珊瑚組織或卡在上面的浮游動物。[1](https://fishesofaustralia.net.au/home/species/1540)
- **缺口｜深度**：遊戲「20～40 公尺」。資料：0～40（FishBase）、16～60（澳洲魚類資料庫）。「20 公尺以深」講的是宿主柳珊瑚，不是海馬本身的通常深度。[1](https://www.fishbase.se/summary/Hippocampus-bargibanti.html) [2](https://fishesofaustralia.net.au/home/species/1540)
- **資料修正**：`info.json` diet：（空） → 推測吃很小的甲殼類；也可能吃柳珊瑚組織或卡在上面的浮游動物；`info.json` depth：0～40 公尺 → 0～40 公尺（FishBase）；16～60 公尺（澳洲魚類資料庫）
- **規則建議（由 Ken 決定）**：一株海扇放一對以上（成體通常成對、成群）

## 綠蠵龜 *Chelonia mydas*（turtle）
- **矛盾｜日夜活動**：遊戲「日夜都活動（依據：科，一般說法）」。資料：追蹤研究：多數幼龜白天活動、夜裡休息；西南印度洋 49 隻幼龜夜間活動範圍較小。都是幼龜。[1](https://pubs.usgs.gov/publication/70175402) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6947949)
- **矛盾｜食物**：遊戲「吃海草、還會主動去吃海月水母」。資料：成體吃藻類和海草；未成年龜有吃水母的錄影（一隻 3 次，無脊椎動物合計占覓食時間 2.8%）。遊戲畫的是 90 公分成體，沒查到成體主動吃水母的來源。[1](https://www.sealifebase.se/summary/Chelonia-mydas.html) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC3686772)
- **資料修正**：`info.json` iucn：EN → LC（2025 年 10 月公布）；`info.json` rules：…被摸：35% 咬人（3萬），否則游上水面換氣再下來… → …被摸：游上水面換氣再下來（不咬人）…；`diel.json` act／conf／basis：both／family／一般說法 → day／high／本種追蹤：多數幼龜白天活動、夜間休息
- **規則建議（由 Ken 決定）**：夜潛時海龜在礁縫睡覺（還是要能上去換氣）（改成 day 後會走睡覺流程，要先確認換氣還會動）；成體不再主動追水母，或改成只有小隻的會吃（有證據的只有未成年龜）

## 海月水母 *Aurelia aurita*（jelly）
- **矛盾｜學名**：遊戲「海月水母 Aurelia aurita，出現在熱帶礁區」。資料：學名有效，但 2021 年的分類修訂列的分布是北大西洋、北海、黑海、波羅的海等，西北太平洋只有一筆存疑的標本；馬來群島到日本南部是 Aurelia malayensis，西北太平洋和澳洲是 A. coerulea，帛琉的湖是 A. clausa。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Aurelia%20aurita?like=false&marine_only=true) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC8435205) [3](https://repository.library.noaa.gov/view/noaa/50100/noaa_50100_DS1.pdf)
- **沒查到依據｜日夜活動**：遊戲「日夜都有（科）」。資料：沒查到本種日夜活動。[1](https://www.sealifebase.se/summary/Aurelia-aurita.html)
- **矛盾｜棲所／位置**：遊戲「中層水漂」。資料：大洋性，自由漂在近水面處；沿岸、河口都有。遊戲放在海床上方約 4～11 公尺，不是近水面。[1](https://www.sealifebase.se/summary/Aurelia-aurita.html)
- **矛盾｜深度**：遊戲「0～1250 公尺」。資料：0～1250；文字寫近水面。遊戲曲線的中心落在 20 公尺，跟「近水面」不合。[1](https://www.sealifebase.se/summary/Aurelia-aurita.html)
- **資料修正**：`info.json` rules：棲地與行為：中層漂；被摸：被螫，醫藥費 1萬 → 棲地與行為：中層漂；被摸：沒有反應（不螫人）
- **規則建議（由 Ken 決定）**：換成印度—太平洋真的有的種（建議 Aurelia malayensis），連名字、大小一起重查（規則是「精確的種」，現在這一種在熱帶印太沒有確認的分布）；出現的深度往水面移（來源寫近水面）

## 曲紋唇魚 *Cheilinus undulatus*（napo）
- **矛盾｜食物**：遊戲「吃刺冠海膽、藍指海星」。資料：吃海膽（沒寫哪一種）、軟體動物、魚、甲殼類，海星只點名棘冠海星；沒查到吃藍指海星。[1](https://www.fishbase.se/summary/Cheilinus-undulatus.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/humphead-wrasse) [3](https://en.wikipedia.org/wiki/Humphead_wrasse)
- **沒查到依據｜行為：去清潔站**：遊戲「經過清潔站會停下來（client）」。資料：沒查到本種被清潔的來源。[1](https://www.fishbase.se/summary/Cheilinus-undulatus.html) [2](https://en.wikipedia.org/wiki/Humphead_wrasse) [3](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/humphead-wrasse)
- **沒查到依據｜行為：被中國管口魚跟游**：遊戲「中國管口魚會貼著牠游（ride）」。資料：資料寫中國管口魚會貼著游的是Plectropomus laevis、伸口魚、Siganus maculatus（澳洲魚類資料庫），以及石斑類、鰺類、有時玳瑁（維基百科）。沒查到點名曲紋唇魚的來源。[1](https://fishesofaustralia.net.au/home/species/1875) [2](https://en.wikipedia.org/wiki/Chinese_trumpetfish)
- **資料修正**：`info.json` social：通常單獨，偶爾成對 → 通常單獨，偶爾成對，或一隻雄魚帶 2～7 隻較小的成魚和幾隻幼魚
- **規則建議（由 Ken 決定）**：獵物的藍指海星換成棘冠海星（遊戲裡有）（來源點名的是棘冠海星）；拿掉 client，或補到來源再留（沒查到來源）；從中國管口魚的 ride 名單拿掉（沒查到來源）

## 鈍吻真鯊 *Carcharhinus amblyrhynchos*（grey）
- **矛盾｜行為：單獨或成群**：遊戲「每次放一隻」。資料：白天在固定地方成群，5～20 隻聚在礁緣，傍晚散開。[1](https://www.fishbase.se/summary/Carcharhinus-amblyrhynchos.html) [2](https://en.wikipedia.org/wiki/Grey_reef_shark)
- **沒查到依據｜行為：長印魚吸附**：遊戲「長印魚會吸在牠身上」。資料（同科或更粗）：只查到長印魚吸附「鯊魚」的泛稱，沒查到點名本種。[1](https://en.wikipedia.org/wiki/Live_sharksucker)
- **規則建議（由 Ken 決定）**：白天改成一群 5～20 隻，夜裡散開（來源一致寫白天成群）；攻擊前的預警畫成弓背、壓胸鰭的警告姿勢（這是本種很有名的動作）；清潔時頭逆流、身體直立（本種論文的描述）

## 隆頭鸚哥魚 *Bolbometopon muricatum*（bump）
- **缺口｜食物**：遊戲「文字寫藻類、活珊瑚、貝類；沒有啃珊瑚的動作」。資料：飲食最多約一半是活珊瑚，也吃藻類、海綿。[1](https://www.fishbase.se/summary/Bolbometopon-muricatum.html) [2](https://www.govinfo.gov/content/pkg/FR-2012-11-07/html/2012-27244.htm)
- **缺口｜深度**：遊戲「0～30 公尺」。資料：範圍 0～40、成魚至少到 30（FishBase）；覓食 1～30，主要棲地 1～15 公尺（美國聯邦公報）→ 最常見深度可用 1～15。[1](https://www.fishbase.se/summary/Bolbometopon-muricatum.html) [2](https://www.govinfo.gov/content/pkg/FR-2012-11-07/html/2012-27244.htm)
- **沒查到依據｜行為：去清潔站**：遊戲「client」。資料：沒查到本種被清潔的來源。[1](https://www.govinfo.gov/content/pkg/FR-2012-11-07/html/2012-27244.htm) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC4250069)
- **沒查到依據｜行為：被中國管口魚跟游**：遊戲「中國管口魚會貼著牠游（ride）」。資料：資料寫中國管口魚會貼著游的是Plectropomus laevis、伸口魚、Siganus maculatus（澳洲魚類資料庫），以及石斑類、鰺類、有時玳瑁（維基百科）。沒查到點名隆頭鸚哥魚的來源。[1](https://fishesofaustralia.net.au/home/species/1875) [2](https://en.wikipedia.org/wiki/Chinese_trumpetfish)
- **資料修正**：`info.json` depth_usual：（空） → 1～15 公尺（主要棲地；覓食 1～30 公尺）；`info.json` rules：兩三隻一群貼著海床 → 5～9 隻一群貼著海床
- **規則建議（由 Ken 決定）**：拿掉 client，或補到來源再留（沒查到來源）；從中國管口魚的 ride 名單拿掉（沒查到來源）；啃珊瑚、大群（上限到 100 隻）（活珊瑚占飲食很大一部分）

## 灰三齒鯊 *Triaenodon obesus*（wtip）
- **矛盾｜日夜活動**：遊戲「日夜都有；夜裡也趴著不動」。資料：夜裡或平潮時活躍，白天休息；夜間活動範圍約 1 平方公里、白天約 0.05。[1](https://www.fishbase.se/summary/Triaenodon-obesus.html) [2](https://en.wikipedia.org/wiki/Whitetip_reef_shark) [3](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/whitetip-reef-shark/)
- **缺口｜食物**：遊戲「沒有獵物（其他礁鯊有）」。資料：夜裡在礁縫找魚、章魚、龍蝦、螃蟹，會成群搜礁。[1](https://www.fishbase.se/summary/Triaenodon-obesus.html) [2](https://en.wikipedia.org/wiki/Whitetip_reef_shark)
- **矛盾｜行為：攻擊**：遊戲「被摸六成衝過來咬，10 萬，跟鈍吻真鯊同一套」。資料：很少咬人，靠近時多半逃開或保持距離；咬人主要跟魚叉打魚、餵食有關（截至 2008 年被激怒 2 件、無端 3 件），受傷輕。[1](https://sharks.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=62734) [2](https://en.wikipedia.org/wiki/Whitetip_reef_shark) [3](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/whitetip-reef-shark/)
- **缺口｜行為：幾隻一起休息**：遊戲「一次一隻」。資料：白天單獨或小群在洞裡。[1](https://en.wikipedia.org/wiki/Whitetip_reef_shark) [2](https://sharks.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=62734)
- **規則建議（由 Ken 決定）**：夜潛時起來巡游，加上獵物（魚、章魚、龍蝦、螃蟹）（所有來源都寫夜裡獵食）；被摸改成逃開，咬人機率和醫藥費比鈍吻真鯊低（來源說牠多半逃開、受傷輕）；幾隻一起躺在洞裡（白天常小群休息）

## 浪人鰺 *Caranx ignobilis*（gt）
- **資料修正**：`diel.json` conf／basis：family／鰺科日夜都在游 → high／本種：各地不同，有的地方白天和晨昏、有的地方夜行
- **規則建議（由 Ken 決定）**：跟著礁鯊、僧海豹撿獵物（有本種跟隨大型掠食者的記載）

## 三線磯鱸 *Parapristipoma trilineatum*（grunt）
- **缺口｜食物**：遊戲「沒有寫」。資料：橈足類、糠蝦、端足類，長大後加上魚（多為鯷）；672 尾胃內容。[1](https://fra.repo.nii.ac.jp/records/2008229)
- **缺口｜深度**：遊戲「沒有寫、不設限」。資料：水深幾公尺到 50 公尺左右（釣魚圖鑑，不是學術來源）；FishBase 沒寫。[1](https://www.honda.co.jp/fishing/picture-book/isaki/) [2](https://www.fishbase.se/summary/Parapristipoma-trilineatum.html)
- **資料修正**：`info.json` diet：（空） → 橈足類、糠蝦、端足類；長大後加上魚（多為鯷）；`info.json` social：（空） → 成群（成魚在高起的礁上方）；`info.json` depth：（空） → 幾公尺～50 公尺左右；`diel.json` conf／basis：family／石鱸科普遍… → high／本種：白天在底層、夜裡升到近水面覓食；`sleep.json` level／source：family／Hobson 1974 → species／高知縣水產試驗場
- **規則建議（由 Ken 決定）**：夜潛時整群升到近水面（本種白天在底、夜裡上浮）

## 赤鋸鱗魚 *Myripristis murdjan*（soldier）
- **矛盾｜體型**：遊戲「最大 60、常見 18」。資料：FishBase 最大 60、常見 18 TL；澳洲魚類資料庫最大 27 TL；夏威夷圖鑑約 11 吋（28 公分）。60 很可疑。[1](https://www.fishbase.se/summary/Myripristis-murdjan.html) [2](https://fishesofaustralia.net.au/home/species/4441) [3](https://hawaiisfishes.com/fishes/neatfish/Myripristis_murdjan.htm)
- **沒查到依據｜行為：白天成群**：遊戲「5～8 隻」。資料（同屬）：依據是 Hobson 1974 在夏威夷 Kona 的觀察；但圖鑑作者說本種只在中途島認到、主要島嶼沒有紀錄，所以 Hobson 看的可能是同屬別種（推論，沒查到更正論文）。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf) [2](https://hawaiisfishes.com/fishes/neatfish/Myripristis_murdjan.htm)
- **資料修正**：`info.json` size：最大 60 公分，常見 18 公分（全長） → 最大 27 公分，常見 18 公分（全長）；FishBase 寫最大 60 公分，另外兩個來源不支持；`sleep.json` level：species → genus（Hobson 的 Kona 觀察可能是同屬別種）
- **規則建議（由 Ken 決定）**：夜潛時離開洞、升到礁石上方的水層（同屬在 Kona 日落後約 30 分升到礁上方覓食）

## 花斑擬鱗魨 *Balistoides conspicillum*（ctrig）
- **矛盾｜行為：被摸游開**：遊戲「游開、不進洞」。資料：有人靠近時可能躲進洞。[1](https://www.fishbase.se/summary/Balistoides-conspicillum.html)
- **矛盾｜行為：多常見**：遊戲「89% 的局會出現」。資料：大部分分布範圍內不常見到罕見。[1](https://www.fishbase.se/summary/Balistoides-conspicillum.html)
- **資料修正**：`info.json` rules：守在珊瑚或礁石旁；被摸：七成機率衝過來（被咬 3萬），要閃… → 守在珊瑚或礁石旁；被摸：游開…；`diel.json` conf／basis：family／鱗魨科普遍白天活動 → high／本種頁寫日行（維基百科）
- **規則建議（由 Ken 決定）**：被摸或人靠近時躲進洞（跟紅牙鱗魨同一種做法）（FishBase 直接寫這個反應）；降低出現機率（來源寫不常見到罕見）

## 棕點石斑魚 *Epinephelus fuscoguttatus*（grouper）
- **沒查到依據｜棲所／位置**：遊戲「洞穴、沉船、石頭洞裡」。資料（同屬）：珊瑚多的清澈水域、礁柱、水道、外礁坡；沒查到本種住洞的來源（目前依據是同屬）。[1](https://www.fishbase.se/summary/Epinephelus-fuscoguttatus.html) [2](https://reeflifesurvey.com/species/epinephelus-fuscoguttatus/) [3](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **資料修正**：`info.json` social：（空） → 通常單獨
- **規則建議（由 Ken 決定）**：捕食集中在黃昏和夜裡（FishBase、維基百科都寫晨昏或夜行）

## 鏽眼銀帶鯡 *Spratelloides delicatulus*（bait）
- **沒查到依據｜日夜活動**：遊戲「日夜都有（科）」。資料：沒查到本種日夜活動。[1](https://www.fishbase.se/summary/Spratelloides-delicatulus.html) [2](https://fishesofaustralia.net.au/home/species/2068)
- **矛盾｜棲所／位置**：遊戲「成群在離海床約 3～9 公尺的水層」。資料：近岸清澈水域、潟湖、礁緣，在水面附近覓食。船潛海床 30 公尺，遊戲的位置是二十幾公尺深。[1](https://www.fishbase.se/summary/Spratelloides-delicatulus.html) [2](https://fishesofaustralia.net.au/home/species/2068)
- **矛盾｜深度**：遊戲「0～50 公尺（中心 20 公尺）」。資料：範圍 0～50，但覓食在近水面。[1](https://www.fishbase.se/summary/Spratelloides-delicatulus.html) [2](https://fishesofaustralia.net.au/home/species/2068)
- **矛盾｜體型**：遊戲「最大 17.8 公分（SL），遊戲照這個畫」。資料：澳洲魚類資料庫最大 7 SL；15 個族群的漸近體長 4.9～10.5 公分、總結 7.3 SL；約 3.7 公分就成熟。17.8 很可疑。[1](https://www.fishbase.se/summary/Spratelloides-delicatulus.html) [2](https://fishesofaustralia.net.au/home/species/2068) [3](https://fishbase.net.br/popdyn/PopGrowthList.php?ID=1457) [4](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1991/892/milton.pdf)
- **資料修正**：`info.json` size：最大 17.8 公分（標準長） → 最大 7 公分（標準長）；FishBase 寫最大 17.8，但各族群漸近體長只有 4.9～10.5
- **規則建議（由 Ken 決定）**：移到近水面，群放大（來源都寫近水面、大群）

## 寶石大眼鯛 *Priacanthus hamrur*（bigeye）
- **缺口｜食物**：遊戲「沒有獵物」。資料：小魚、甲殼類、小型頭足類、多毛類，夜裡吃。[1](https://www.fishbase.se/summary/Priacanthus-hamrur.html) [2](https://en.wikipedia.org/wiki/Moontail_bullseye)
- **缺口｜深度**：遊戲「8～80 公尺（中心 24 公尺）」。資料：範圍 0～250、棲地 8～至少 80（FishBase）；最常見 30～50 公尺（維基百科）。[1](https://www.fishbase.se/summary/Priacanthus-hamrur.html) [2](https://en.wikipedia.org/wiki/Moontail_bullseye)
- **矛盾｜行為：多常見**：遊戲「89% 的局會出現」。資料：不常見；RLS 只在 4% 的調查點看到、有的地方平均約 4 隻。[1](https://www.fishbase.se/summary/Priacanthus-hamrur.html) [2](https://reeflifesurvey.com/species/priacanthus-hamrur/)
- **資料修正**：`info.json` depth_usual：棲地敘述為 8～至少 80 公尺 → 最常見 30～50 公尺（維基百科）；棲地敘述為 8～至少 80 公尺
- **規則建議（由 Ken 決定）**：變色（紅、銀、寬帶紋）（三個來源裡有兩個寫會快速變色）；降低出現機率，一次放一小群（不常見、小聚群）

## 眼斑鷂鱝 *Aetobatus ocellatus*（eagle）
- **沒查到依據｜日夜活動**：遊戲「日夜都有（科）」。資料：沒查到日夜活動；有白天趴在海底休息的 8 筆紀錄。[1](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2024.1406803/full)
- **缺口｜食物**：遊戲「沒有獵物、沒有覓食動作」。資料：螺、雙殼貝、蟹、多毛類、章魚、小魚，常在沙裡挖。[1](https://www.fishbase.se/summary/Aetobatus-ocellatus.html) [2](https://fishesofaustralia.net.au/home/species/2034)
- **缺口｜深度**：遊戲「20～25 公尺」。資料：範圍 1～100、通常 20～25（FishBase）；0～60（澳洲魚類資料庫）；實際紀錄 4～27，也有 3 公尺以淺的。只用 20～25 會太窄。[1](https://www.fishbase.se/summary/Aetobatus-ocellatus.html) [2](https://fishesofaustralia.net.au/home/species/2034) [3](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2024.1406803/full) [4](https://connectsci.au/mf/article/77/6/MF25273/272317/Contextual-drivers-of-breaching-behaviour-in-the)
- **資料修正**：`info.json` iucn：（空） → EN；`info.json` depth：（空） → 1～100 公尺；`info.json` size：體盤寬常見 1.8 公尺 → 體盤寬最大 3 公尺，常見 1.8 公尺；`info.json` diet：硬殼的底棲無脊椎動物 → 螺、雙殼貝、蟹等硬殼底棲動物，也吃多毛類、章魚、小魚；`sleep.json` mode／level／source：unknown／unknown／維基百科 → rest／species／Araujo 等 2024（白天停在底質上休息，8 筆）
- **規則建議（由 Ken 決定）**：跳出水面（15 次跳躍：11 次跟魚吸附或跟隨有關、4 次被無溝雙髻鯊追）；停在海底休息、讓清潔魚清（client）（8 筆休息紀錄裡 4 筆有清潔魚）；在沙地挖貝（來源寫常挖沙找獵物）

## 藍點鸚哥魚 *Scarus ghobban*（parrot）
- **沒查到依據｜行為：被中國管口魚跟游**：遊戲「中國管口魚會貼著牠游（ride）」。資料：資料寫中國管口魚會貼著游的是Plectropomus laevis、伸口魚、Siganus maculatus（澳洲魚類資料庫），以及石斑類、鰺類、有時玳瑁（維基百科）。沒查到點名藍點鸚哥魚的來源。[1](https://fishesofaustralia.net.au/home/species/1875) [2](https://en.wikipedia.org/wiki/Chinese_trumpetfish)
- **規則建議（由 Ken 決定）**：從中國管口魚的 ride 名單拿掉（沒查到來源）

## 背紋蓋刺魚 *Pomacanthus imperator*（emperor）
- **矛盾｜行為：單獨或成對**：遊戲「單獨一隻」。資料：會成對。[1](https://www.fishbase.se/summary/Pomacanthus-imperator.html)
- **規則建議（由 Ken 決定）**：改成兩隻一起出現（FishBase 寫成對，info.json 自己也寫成對）；替翻車魨這類大魚清潔（cleaner）（幼魚、成魚都可能清潔大魚）；受驚發出敲擊聲（維基百科引 USGS）

## 紅牙鱗魨 *Odonus niger*（rtooth）
- **矛盾｜行為：一群幾隻**：遊戲「5～8 隻」。資料：大群；RLS 有出現的地方平均 156 隻。[1](https://reeflifesurvey.com/species/odonus-niger/) [2](https://www.fishbase.se/summary/Odonus-niger.html)
- **資料修正**：`info.json` depth_usual：（空） → 5～40 公尺（澳洲魚類資料庫、RLS）；瓜加林通常約 20 公尺以深
- **規則建議（由 Ken 決定）**：群放大（RLS 平均 156 隻）；會發出咕嚕聲（維基百科）

## 旋鰓蟲 *Spirobranchus corniculatus*（tubeworm）
- **矛盾｜學名**：遊戲「info.json 是 S. corniculatus；diel.json 和深度資料還寫 S. giganteus」。資料：S. corniculatus 有效；基因研究把 corniculatus、cruciger、gaymardi 三個型併成一種（網頁註明論文撤回，要核對）。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Spirobranchus%20corniculatus?like=false&marine_only=true) [2](https://digitalcommons.lmu.edu/es-ce_fac/79)
- **沒查到依據｜日夜活動**：遊戲「日夜都看得到（固著）」。資料：沒查到日夜伸縮的規律。[1](https://www.sealifebase.se/summary/Spirobranchus-corniculatus.html)
- **矛盾｜棲所／位置**：遊戲「放在珊瑚叢腳下（貼近沙地）和大地形上」。資料：必須跟造礁珊瑚一起（SeaLifeBase）；紅海約兩成長在人工物上，所以不是絕對。都不是長在珊瑚腳邊的沙地。[1](https://www.sealifebase.se/summary/Spirobranchus-corniculatus.html) [2](https://www.cambridge.org/core/product/CBEDA606343BDBA72CD1CAF21C309C6F/core-reader)
- **缺口｜深度**：遊戲「沒有寫、不設限」。資料：3～30（SeaLifeBase）；紅海採到 0.5～12。[1](https://www.sealifebase.se/summary/Spirobranchus-corniculatus.html) [2](https://www.cambridge.org/core/product/CBEDA606343BDBA72CD1CAF21C309C6F/core-reader)
- **矛盾｜體型**：遊戲「最大 20 公分，遊戲照這個畫」。資料：體長最多 4.5 公分（維基百科）；紅海這一群平均約 2.1 公分；沒查到 20 公分的來源。[1](https://en.wikipedia.org/wiki/Spirobranchus_corniculatus) [2](https://www.cambridge.org/core/product/CBEDA606343BDBA72CD1CAF21C309C6F/core-reader)
- **矛盾｜行為：壽命**：遊戲「文字寫平均超過 30 年」。資料（同屬）：日本的研究（當時鑑定為 S. giganteus）：有些活超過 10 年、少數超過 40 年。[1](https://www.jstage.jst.go.jp/article/fishsci1994/62/3/62_3_400/_article)
- **資料修正**：`diel.json` sci：Spirobranchus giganteus → Spirobranchus corniculatus；`info.json` depth：（空） → 3～30 公尺；`info.json` size：最大 20 公分 → 體長最大 4.5 公分；`info.json` human：（空） → 無害
- **規則建議（由 Ken 決定）**：長在活珊瑚上，不要放在珊瑚腳邊的沙地（必須跟造礁珊瑚一起）；info.json 的壽命句改成「有些超過 10 年、少數超過 40 年（同屬）」（原句「平均超過 30 年」對不上；證據是同屬，所以放這裡不放 data_fixes）

## 黃尾刺尾鯛 *Acanthurus thompsoni*（f3_chocolatesurgeon）
- **缺口｜深度**：遊戲「5～70 公尺（中心 22.5 公尺）」。資料：範圍 0～119、通常 5～70（FishBase）；通常 30 公尺以淺（澳洲魚類資料庫、維基百科）；Kona 主要在 20～30 → 最常見可用 20～30。[1](https://www.fishbase.se/summary/Acanthurus-thompsoni.html) [2](https://fishesofaustralia.net.au/home/species/2190) [3](https://en.wikipedia.org/wiki/Acanthurus_thompsoni) [4](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **資料修正**：`diel.json` conf／basis：family／刺尾鯛科普遍白天活動 → high／本種：白天在水層吃浮游動物，天黑降到礁上（Hobson 1974）；`info.json` iucn：（空） → LC；`info.json` human：（空） → 無害；`info.json` size：最大 27 公分 → 最大 27 公分（全長）
- **規則建議（由 Ken 決定）**：跟其他吃浮游生物的魚混在一起（Kona 常跟兩種 Chromis、Naso hexacanthus 混群）

## 寬腕烏賊 *Ascarosepion latimanus*（cuttle）
- **矛盾｜日夜活動**：遊戲「日夜都活動（依據寫沒資料）」。資料：日行，白天在礁區獵食。[1](https://animaldiversity.org/accounts/Sepia_latimanus/)
- **矛盾｜棲所／位置**：遊戲「懸在沙地上、沉船邊」。資料：淺的珊瑚礁，躲在礁縫避敵；遊戲主要放在沒有礁石的沙地。[1](https://animaldiversity.org/accounts/Sepia_latimanus/) [2](https://www.sealifebase.se/summary/Sepia-latimanus.html)
- **缺口｜食物**：遊戲「沒有寫、沒有獵物」。資料：小魚、甲殼類，特別是蝦；會噴水把沙裡的獵物吹出來、用體色誘捕。[1](https://animaldiversity.org/accounts/Sepia_latimanus/)
- **缺口｜深度**：遊戲「8～55 公尺」。資料：範圍 8～55（SeaLifeBase）；多在 10～30（ADW）。[1](https://www.sealifebase.se/summary/Sepia-latimanus.html) [2](https://animaldiversity.org/accounts/Sepia_latimanus/)
- **資料修正**：`info.json` diet：（空） → 小魚、甲殼類（特別是蝦）；`info.json` depth_usual：（空） → 10～30 公尺；`diel.json` act／conf／basis：both／low／資料沒寫日夜 → day／high／本種日行，白天在礁區獵食（ADW）
- **規則建議（由 Ken 決定）**：放到礁石旁（來源寫礁區、躲礁縫）；加獵物（魚、蝦），白天獵食（來源寫白天獵食）；獵食時身體變白、深色帶往前流動（論文實拍本種）

## 總表

| 生物 | 學名 | 矛盾 | 缺口 | 沒查到依據 | 其中是行為 | 資料修正 |
|---|---|---|---|---|---|---|
| 魔鬼蓑鮋 | Pterois volitans | 1 | 2 | 0 | 0 | 0 |
| 三斑圓雀鯛 | Dascyllus trimaculatus | 1 | 0 | 1 | 1 | 0 |
| 藍章 | Octopus cyanea | 1 | 1 | 0 | 0 | 1 |
| 爪哇裸胸鯙 | Gymnothorax javanicus | 2 | 0 | 0 | 0 | 3 |
| 巴氏海馬 | Hippocampus bargibanti | 1 | 2 | 1 | 0 | 2 |
| 綠蠵龜 | Chelonia mydas | 2 | 0 | 0 | 0 | 3 |
| 海月水母 | Aurelia aurita | 3 | 0 | 1 | 0 | 1 |
| 曲紋唇魚 | Cheilinus undulatus | 1 | 0 | 2 | 2 | 1 |
| 鈍吻真鯊 | Carcharhinus amblyrhynchos | 1 | 0 | 1 | 1 | 0 |
| 隆頭鸚哥魚 | Bolbometopon muricatum | 0 | 2 | 2 | 2 | 2 |
| 灰三齒鯊 | Triaenodon obesus | 2 | 2 | 0 | 0 | 0 |
| 浪人鰺 | Caranx ignobilis | 0 | 0 | 0 | 0 | 1 |
| 三線磯鱸 | Parapristipoma trilineatum | 0 | 2 | 0 | 0 | 5 |
| 赤鋸鱗魚 | Myripristis murdjan | 1 | 0 | 1 | 1 | 2 |
| 花斑擬鱗魨 | Balistoides conspicillum | 2 | 0 | 0 | 0 | 2 |
| 棕點石斑魚 | Epinephelus fuscoguttatus | 0 | 0 | 1 | 0 | 1 |
| 鏽眼銀帶鯡 | Spratelloides delicatulus | 3 | 0 | 1 | 0 | 1 |
| 寶石大眼鯛 | Priacanthus hamrur | 1 | 2 | 0 | 0 | 1 |
| 眼斑鷂鱝 | Aetobatus ocellatus | 0 | 2 | 1 | 0 | 5 |
| 藍點鸚哥魚 | Scarus ghobban | 0 | 0 | 1 | 1 | 0 |
| 背紋蓋刺魚 | Pomacanthus imperator | 1 | 0 | 0 | 0 | 0 |
| 紅牙鱗魨 | Odonus niger | 1 | 0 | 0 | 0 | 1 |
| 旋鰓蟲 | Spirobranchus corniculatus | 4 | 1 | 1 | 0 | 4 |
| 黃尾刺尾鯛 | Acanthurus thompsoni | 0 | 1 | 0 | 0 | 4 |
| 寬腕烏賊 | Ascarosepion latimanus | 2 | 2 | 0 | 0 | 3 |
| **合計** | 25 種 | 30 | 19 | 14 | 8 | 43 |

## 最重要的發現

1. **海月水母不是這個海域的種**：學名有效，但 2021 年的修訂裡熱帶印度—太平洋是別的種（馬來群島到日本南部是 Aurelia malayensis）。
2. **鏽眼銀帶鯡放太深、體長數字可疑**：牠在水面附近覓食，遊戲放在離海床幾公尺的地方。最大應該約 7 公分，不是 17.8（照公式只差約 1 像素，畫面幾乎不變）。
3. **旋鰓蟲的 20 公分沒有依據**：體長最多 4.5 公分（照公式從 7 像素變 5）；應該長在活珊瑚上，不是珊瑚腳邊。
4. **灰三齒鯊的行為相反**：夜裡該起來獵食（遊戲裡沒有獵物、整晚趴著），被碰多半是逃，不是六成衝過來咬。
5. **爪哇裸胸鯙和寬腕烏賊的日夜要改**：前者夜裡獵食（只有一隻的觀察），後者白天活動。
6. **綠蠵龜**：幼龜白天活動、夜裡休息；成體吃水母沒查到來源；IUCN 2025 年改成無危。
7. **曲紋唇魚、隆頭鸚哥魚的清潔站沒查到來源**；鈍吻真鯊的有論文。
8. **中國管口魚跟游的名單**：曲紋唇魚、隆頭鸚哥魚、藍點鸚哥魚沒查到來源。曲紋唇魚吃藍指海星也沒查到，資料點名的是棘冠海星。
9. **成群的樣子不對**：鈍吻真鯊白天該成群、背紋蓋刺魚該成對、紅牙鱗魨該是大群、巴氏海馬該成對。藍章該住在洞裡。
10. **info.json 的規則文字過期**：綠蠵龜、海月水母、花斑擬鱗魨還寫會傷人，程式早就拿掉了；隆頭鸚哥魚的隻數也沒更新。

## 給「最常見深度」欄位用的

| 生物 | 來源寫的 |
|---|---|
| 灰三齒鯊 | 8～40 公尺（FishBase、佛州自然史博物館） |
| 隆頭鸚哥魚 | 1～15 公尺（主要棲地，美國聯邦公報） |
| 寬腕烏賊 | 10～30 公尺（ADW） |
| 寶石大眼鯛 | 30～50 公尺（維基百科） |
| 黃尾刺尾鯛 | 30 公尺以淺；Kona 20～30（Hobson） |
| 眼斑鷂鱝 | 20～25 公尺（FishBase），實際紀錄 4～27 |
| 紅牙鱗魨 | 瓜加林約 20 公尺以深（圖鑑網站） |
| 鈍吻真鯊 | 60 公尺以淺（維基百科） |
| 綠蠵龜（幼龜） | 各地平均 1.5～7.5 公尺 |
| 鏽眼銀帶鯡、海月水母 | 近水面（沒有數字） |
| 其他 14 種 | 沒查到「最常見」的深度，只有範圍 |

## 要人工核對

- 鏽眼銀帶鯡 17.8 對 7 公分；赤鋸鱗魚 60 對 27 公分；旋鰓蟲 4.5 公分（維基百科）。
- 眼斑鷂鱝在澳洲魚類資料庫的 153 公分 TL；寬腕烏賊重量 1.3 對 10 公斤；藍章 ADW 的平均深度 60 公尺。
- 旋鰓蟲基因研究的網頁寫論文撤回，可能只是典藏頁的狀態。
- 赤鋸鱗魚：Hobson 1974 在 Kona 看的是不是同屬別種，是我從圖鑑作者的說法推的，沒查到更正論文。
- 每一個「幾成機率」和秒數都沒有來源，本來就是訂的。
- 綠蠵龜的新 IUCN 等級來自新聞，沒有打開 IUCN 頁面；SeaLifeBase 還是舊的。
- 沒有打開的：IUCN 各物種頁、Eschmeyer、TaiCOL。學名只用 WoRMS 對過。
