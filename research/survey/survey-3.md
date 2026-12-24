# 物種查證 survey-3（第三批 25 種）

2026-12-24。只列矛盾、缺漏、沒查到來源的；一致的省略（完整在 survey-3.json）。
「沒查到來源」是查過沒找到，不等於沒有。網頁都經過擷取工具讀，數字請看最後「要人工核對」。

## 康氏馬加鰆（Scomberomorus commerson）

- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有（依據：同科）。查到：沒查到這一種的日夜活動。[1](https://www.fishbase.se/summary/Scomberomorus-commerson.html)、[2](https://fishesofaustralia.net.au/home/species/728)
- **食物｜缺漏**（依據：這一種）遊戲：追鏽眼銀帶鯡、黃尾梅鯛；diet 空白。查到：主要吃小魚（鯷、鯡類、鰺類），也吃魷魚和對蝦。鯡類有據；梅鯛沒查到點名。[1](https://www.fishbase.se/summary/Scomberomorus-commerson.html)、[2](https://fishesofaustralia.net.au/home/species/728)
- **深度｜缺漏**（依據：這一種）遊戲：10～70 公尺。查到：FishBase 10～70；澳洲魚類資料庫 0～200。FishBase 自己也寫牠常在沿岸斜坡的淺水游。沒查到最常見深度。[1](https://www.fishbase.se/summary/Scomberomorus-commerson.html)、[2](https://fishesofaustralia.net.au/home/species/728)
- **行為：躍出水面｜缺漏**（依據：這一種）遊戲：每 20～40 秒自己跳一次。查到：跳躍有據，但來源是釣魚雜誌，情境是追餌衝出水面；沒查到沒事自己跳，也沒有頻率。[1](https://www.sportfishingmag.com/blogs/top-shots/soaring-mackerel-unbelievable-leap-caught-video-0)
- 資料修正：info.json 的 diet、human、iucn、size
- 規則建議（由 Ken 決定）：跳躍改成追小魚時才跳。原因：來源的情境都是衝向餌；定時自己跳沒有依據。[1](https://www.sportfishingmag.com/blogs/top-shots/soaring-mackerel-unbelievable-leap-caught-video-0)

## 洛氏鼻魚（Naso lopezi）

- **深度｜缺漏**（依據：這一種）遊戲：20～50 公尺。查到：FishBase 紀錄 20～50，但同一頁又寫通常 6 公尺以深；澳洲魚類資料庫 6～70。下限 20 可能太深。[1](https://www.fishbase.se/summary/Naso-lopezi.html)、[2](https://fishesofaustralia.net.au/home/species/1038)
- **行為：群的大小｜缺漏**（依據：這一種）遊戲：1～4 隻。查到：單獨或成群，有時大群；澳洲魚類資料庫寫小群到很大的群。[1](https://www.fishbase.se/summary/Naso-lopezi.html)、[2](https://fishesofaustralia.net.au/home/species/1038)
- 資料修正：info.json 的 iucn、depth；diel.json 的 conf（弱）、basis（弱）、source（弱）
- 規則建議（由 Ken 決定）：偶爾放一大群。原因：兩個資料庫都寫會成大群；隻數沒查到。[1](https://www.fishbase.se/summary/Naso-lopezi.html)、[2](https://fishesofaustralia.net.au/home/species/1038)

## 白邊鰭真鯊（Carcharhinus albimarginatus）

- **食物｜缺漏**（依據：這一種）遊戲：追鏽眼銀帶鯡、六線豆娘魚、三線磯鱸、無斑擬羊魚、六帶鰺。查到：底棲和中層魚類（鯖科、石斑、隆頭魚、鰨）、鷂鱝、小鯊魚、頭足類；沒查到點名這五種。[1](https://www.fishbase.se/summary/Carcharhinus-albimarginatus.html)、[2](https://en.wikipedia.org/wiki/Silvertip_shark)
- **行為：被摸後咬人｜缺漏**（依據：這一種）遊戲：六成機率，10 萬。查到：有潛在危險；會靠近、繞著潛水員，被追會做威嚇動作再咬。佛州博物館寫 1 次無端攻擊，維基寫 4 次挑釁攻擊，沒有死亡。六成沒有來源。[1](https://www.fishbase.se/summary/Carcharhinus-albimarginatus.html)、[2](https://en.wikipedia.org/wiki/Silvertip_shark)、[3](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/silvertip-shark/)
- **行為：威嚇動作（遊戲沒有）｜缺漏**（依據：這一種）遊戲：只有衝過來。查到：被追時先加速拉開約 15 公尺，再轉身衝、側身、壓低胸鰭、張嘴、全身抖動。[1](https://en.wikipedia.org/wiki/Silvertip_shark)
- **行為：紡綞鰤蹭身體（遊戲沒有）｜缺漏**（依據：這一種）遊戲：沒有。查到：有紡綞鰤用牠粗糙的皮膚蹭掉寄生蟲的觀察。[1](https://en.wikipedia.org/wiki/Silvertip_shark)
- 資料修正：info.json 的 depth、social（弱）、iucn、size、diet；diel.json 的 conf、basis、source
- 規則建議（由 Ken 決定）：咬人之前先做威嚇動作（側身、壓胸鰭、抖動）。原因：這個抖動寫明是本種獨有。[1](https://en.wikipedia.org/wiki/Silvertip_shark)

## 黑邊鰭真鯊（Carcharhinus limbatus）

- **食物｜缺漏**（依據：這一種）遊戲：追鏽眼銀帶鯡、黃尾梅鯛、金帶花鯖。查到：魚佔約九成；南非主要是鰺和鯡類。鯡類有據，梅鯛和花鯖沒查到點名。[1](https://www.fishbase.se/summary/Carcharhinus-limbatus.html)、[2](https://en.wikipedia.org/wiki/Blacktip_shark)
- **體型｜缺漏**（依據：這一種）遊戲：只寫最大 286 公分。查到：最大 286、常見 150 公分，都是全長 TL。遊戲用最大值推算大小，應該改用常見值。[1](https://www.fishbase.se/summary/Carcharhinus-limbatus.html)
- **行為：被摸後咬人｜缺漏**（依據：這一種）遊戲：三成機率，10 萬。查到：被激怒時危險，但膽小、會跟潛水員保持距離。國際鯊魚攻擊檔案 35 次無端攻擊、0 死亡（維基寫的是 2008 年舊數字，含 1 死）。三成沒有來源。[1](https://www.fishbase.se/summary/Carcharhinus-limbatus.html)、[2](https://en.wikipedia.org/wiki/Blacktip_shark)、[3](https://www.floridamuseum.ufl.edu/shark-attacks/factors/species-implicated/)
- 資料修正：info.json 的 size、iucn；diel.json 的 conf（弱）、basis（弱）、source（弱）
- 規則建議（由 Ken 決定）：旋轉跳改成衝過小魚群時才跳。原因：來源把跳躍和覓食衝刺連在一起。[1](https://en.wikipedia.org/wiki/Blacktip_shark)

## 雷氏充金眼鯛（Parapriacanthus ransonneti）

- **行為：夜裡的樣子｜矛盾**（依據：這一種）遊戲：夜潛時一樣擠在洞裡。查到：夜裡會離開遮蔽去覓食。[1](https://www.fishbase.se/summary/Parapriacanthus-ransonneti.html)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6949039)
- **行為：群的大小｜缺漏**（依據：這一種）遊戲：22～30 隻（文字寫 18～28，和程式不一樣）。查到：「大群」，沒有數字。[1](https://www.fishbase.se/summary/Parapriacanthus-ransonneti.html)
- **行為：被 16 種魚吃｜沒查到來源**（依據：無）遊戲：魔鬼蓑鮋、石斑等的獵物。查到：沒查到點名吃這一種的來源；論文只寫牠發光是為了躲下方的掠食者。[1](https://www.fishbase.se/summary/Parapriacanthus-ransonneti.html)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6949039)
- **行為：發光（遊戲沒有）｜缺漏**（依據：這一種）遊戲：沒有。查到：胸部和肛門的發光器會發暗藍光，用的是吃介形蟲得來的發光酵素。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6949039)
- 資料修正：diel.json 的 basis、source；sleep.json 的 note
- 規則建議（由 Ken 決定）：夜潛時離開洞穴、散在附近水層覓食。原因：兩個來源都寫夜裡覓食。[1](https://www.fishbase.se/summary/Parapriacanthus-ransonneti.html)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6949039)
- 規則建議（由 Ken 決定）：夜裡腹面發很暗的藍光。原因：這是本種最有名的特點（論文）。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6949039)

## 汙翅真鯊（Carcharhinus melanopterus）

- **日夜｜缺漏**（依據：這一種）遊戲：日夜都有（依據：同科）。查到：帕邁拉環礁兩篇標記研究：夜裡較活躍，高峰約 19～21 點，中午到下午最低；白天仍在游。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6011523)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC4489509)
- **食物｜缺漏**（依據：這一種）遊戲：追鏽眼銀帶鯡、六線豆娘魚、三線磯鱸、無斑擬羊魚、六帶鰺。查到：魚為主（鯔、石斑、鰺、隆頭魚、刺尾鯛等）和頭足類、甲殼類。鰺類有據，其他四種沒查到點名。[1](https://www.fishbase.se/summary/Carcharhinus-melanopterus.html)、[2](https://en.wikipedia.org/wiki/Blacktip_reef_shark)
- **深度｜矛盾**（依據：這一種）遊戲：0～75 公尺（照規則中心落在約 20 公尺）。查到：範圍 0～75；但多數時間在 10 公尺以淺，最活躍在 4～10 公尺；一般只在幾公尺深。[1](https://www.fishbase.se/summary/Carcharhinus-melanopterus.html)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6011523)、[3](https://en.wikipedia.org/wiki/Blacktip_reef_shark)
- **行為：被摸後咬人｜矛盾**（依據：這一種）遊戲：六成機率，10 萬。查到：膽小、容易被嚇走；咬人多半是咬涉水者的腳，14 次無端攻擊、0 死亡。六成太高，沒有來源。[1](https://en.wikipedia.org/wiki/Blacktip_reef_shark)、[2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/carcharhinus-melanopterus)、[3](https://www.floridamuseum.ufl.edu/shark-attacks/factors/species-implicated/)
- **行為：去清潔站｜沒查到來源**（建議考慮拿掉）（依據：無）遊戲：client：裂唇魚和安波鞭腕蝦會清牠。查到：寧格魯的研究只看到鈍吻真鯊用清潔站；沒查到點名這一種。[1](https://link.springer.com/content/pdf/10.1007/s00338-013-1068-3.pdf)、[2](https://en.wikipedia.org/wiki/Blacktip_reef_shark)
- **行為：長印魚吸附｜沒查到來源**（建議考慮拿掉）（依據：無）遊戲：會吸附。查到：沒查到點名這一種。[1](https://en.wikipedia.org/wiki/Blacktip_reef_shark)、[2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/carcharhinus-melanopterus)
- 資料修正：info.json 的 depth_usual、size；diel.json 的 conf、basis、source
- 規則建議（由 Ken 決定）：被摸改成多半逃走，咬人機率大幅降低。原因：來源寫膽小、容易被嚇走。[1](https://en.wikipedia.org/wiki/Blacktip_reef_shark)、[2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/carcharhinus-melanopterus)
- 規則建議（由 Ken 決定）：拿掉 client 和長印魚的宿主，或找到來源再留。原因：沒查到來源。[1](https://link.springer.com/content/pdf/10.1007/s00338-013-1068-3.pdf)、[2](https://en.wikipedia.org/wiki/Blacktip_reef_shark)

## 環紋蓋刺魚（Pomacanthus annularis）

- **深度｜缺漏**（依據：這一種）遊戲：1～30 公尺（中心約 15 公尺）。查到：範圍 1～60；成魚通常 5～15，有時到 30（ADW）。[1](https://www.fishbase.se/summary/Pomacanthus-annularis.html)、[2](https://animaldiversity.org/accounts/Pomacanthus_annularis/)
- **行為：單獨｜矛盾**（依據：這一種）遊戲：一次一隻。查到：成魚常成對待在洞裡；屬的說法是一雄帶 2～5 雌、雄魚守地盤。[1](https://www.fishbase.se/summary/Pomacanthus-annularis.html)、[2](https://australian.museum/learn/animals/fishes/blue-ringed-angelfish-pomacanthus-annularis/)、[3](https://animaldiversity.org/accounts/Pomacanthus_annularis/)
- 資料修正：info.json 的 depth_usual（弱）；diel.json 的 conf（弱）、basis（弱）、source（弱）；sleep.json 的 level（弱）、where（弱）、source（弱）、note（弱）
- 規則建議（由 Ken 決定）：改成一次放 2 隻，放在洞穴、沉船旁。原因：三個來源都寫常成對。[1](https://www.fishbase.se/summary/Pomacanthus-annularis.html)、[2](https://australian.museum/learn/animals/fishes/blue-ringed-angelfish-pomacanthus-annularis/)

## 布氏鯧鰺（Trachinotus blochii）

- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有（依據：同科）。查到：沒查到這一種的日夜活動。[1](https://www.fishbase.se/summary/Trachinotus-blochii.html)、[2](https://fishesofaustralia.net.au/home/species/2993)
- **棲所｜矛盾**（依據：這一種）遊戲：文字寫在很淺的沙地上方。查到：在沙岸和河口的是幼魚；成魚在向海的珊瑚礁和岩礁，常沿著礁緣。遊戲畫的是成魚大小。[1](https://www.fishbase.se/summary/Trachinotus-blochii.html)、[2](https://fishesofaustralia.net.au/home/species/2993)
- **深度｜矛盾**（依據：這一種）遊戲：1～7 公尺（遊戲只放在這裡）。查到：FishBase 1～7；澳洲魚類資料庫 1～55；澳洲博物館有 16 公尺的照片。遊戲的範圍太窄。[1](https://www.fishbase.se/summary/Trachinotus-blochii.html)、[2](https://fishesofaustralia.net.au/home/species/2993)、[3](https://australian.museum/learn/animals/fishes/snubnose-dart-trachinotus-blochii/)
- **體型｜矛盾**（依據：這一種）遊戲：只寫最大 110 公分。查到：最大 110 是叉長；常見 40 公分全長（FishBase）；澳洲博物館寫約 65 公分。遊戲用最大值，畫得偏大。[1](https://www.fishbase.se/summary/Trachinotus-blochii.html)、[2](https://fishesofaustralia.net.au/home/species/2993)、[3](https://australian.museum/learn/animals/fishes/snubnose-dart-trachinotus-blochii/)
- 資料修正：info.json 的 depth、size、habitat、human、iucn
- 規則建議（由 Ken 決定）：深度放寬，沿著礁緣出現。原因：成魚在礁上，紀錄到 55 公尺。[1](https://fishesofaustralia.net.au/home/species/2993)、[2](https://www.fishbase.se/summary/Trachinotus-blochii.html)

## 星斑叉鼻魨（Arothron stellatus）

- **棲所｜缺漏**（依據：這一種）遊戲：一律在中層水。查到：潟湖、外礁、深的礁坡，常靠近沙地；有時游在離底很高處或水面下。中層水是「有時」，不是常態。[1](https://www.fishbase.se/summary/Arothron-stellatus.html)、[2](https://en.wikipedia.org/wiki/Arothron_stellatus)
- **食物｜缺漏**（依據：這一種）遊戲：diet 空白。查到：海膽、海星、海綿、螃蟹、珊瑚、藻類等底棲生物。[1](https://fishesofaustralia.net.au/home/species/852)、[2](https://australian.museum/learn/animals/fishes/starry-pufferfish-arothron-stellatus-bloch-schneider-1801/)
- **體型｜矛盾**（依據：這一種）遊戲：只寫最大 120 公分。查到：最大 120、常見 54 公分，都是全長 TL。遊戲用最大值，畫得偏大。[1](https://www.fishbase.se/summary/Arothron-stellatus.html)
- 資料修正：info.json 的 diet、size、human、iucn；diel.json 的 conf（弱）、basis（弱）、source（弱）
- 規則建議（由 Ken 決定）：多數時候靠近海床或礁坡，偶爾才在水層。原因：來源寫「有時」在高處；吃的都是底棲生物。[1](https://www.fishbase.se/summary/Arothron-stellatus.html)、[2](https://fishesofaustralia.net.au/home/species/852)

## 棘鰆（Acanthocybium solandri）

- **食物｜缺漏**（依據：這一種）遊戲：追鏽眼銀帶鯡、黃尾梅鯛（程式的獵物清單裡銀帶鯡重複寫了兩次）。查到：魚和魷魚（中西太平洋：約 85% 魚、14% 頭足類）；沒查到點名這兩種。[1](https://www.fishbase.se/summary/Acanthocybium-solandri.html)、[2](https://en.wikipedia.org/wiki/Wahoo)
- **深度｜矛盾**（依據：這一種）遊戲：0～12 公尺（中心 6 公尺）。查到：FishBase 0～20、通常 0～12。但標記研究的平均深度約 17～18 公尺、最深 253（下加州）；北大西洋 29.7～50.7 公尺。遊戲太淺。[1](https://www.fishbase.se/summary/Acanthocybium-solandri.html)、[2](https://repositoriodigital.ipn.mx/jspui/bitstream/123456789/13561/1/30_Sepulveda_Chugey_A._2011_Marine_Biology_3747.pdf)、[3](https://link.springer.com/article/10.1007/s00227-012-2010-x)
- **體型｜缺漏**（依據：這一種）遊戲：只寫最大 250 公分。查到：最大 250 公分 TL、常見 170 公分 FL。[1](https://www.fishbase.se/summary/Acanthocybium-solandri.html)
- **行為：躍出水面｜缺漏**（依據：這一種）遊戲：每 20～40 秒自己跳。查到：跳躍有據（釣魚雜誌），多在從下方衝向獵物時；沒查到頻率。[1](https://www.floridasportsman.com/editorial/sportfish_wahoo_wahoo_in_detail/402015)
- 資料修正：info.json 的 size、depth、depth_usual、iucn；diel.json 的 conf、basis、source
- 規則建議（由 Ken 決定）：跳躍改成追小魚時才跳。原因：來源的情境是衝向獵物。[1](https://www.floridasportsman.com/editorial/sportfish_wahoo_wahoo_in_detail/402015)

## 鯨鯊（Rhincodon typus）

- **行為：垂直覓食（遊戲沒有）｜缺漏**（依據：這一種）遊戲：沒有。查到：常頭朝上直立在水面下，嘴巴一開一合，每分鐘 7～28 次。[1](https://www.fishbase.se/summary/Rhincodon-typus.html)
- 資料修正：info.json 的 rules；diel.json 的 conf、basis、source
- 規則建議（由 Ken 決定）：加上直立濾食、嘴巴開合的動作。原因：FishBase 寫牠常這樣吃。[1](https://www.fishbase.se/summary/Rhincodon-typus.html)

## 淺海狐鯊（Alopias pelagicus）

- **食物｜缺漏**（依據：這一種）遊戲：追鏽眼銀帶鯡、黃尾梅鯛、六帶鰺。查到：菲律賓：用尾巴打沙丁魚群；其他是中層小魚、頭足類。鯡類有據，梅鯛和六帶鰺沒查到。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3707734/)、[2](https://en.wikipedia.org/wiki/Pelagic_thresher)、[3](https://www.fishbase.se/summary/Alopias-pelagicus.html)
- **行為：躍出水面｜矛盾**（依據：這一種）遊戲：每 30～60 秒。查到：本種有躍出紀錄，但「少見、無法預測」；有連跳五次的紀錄。遊戲太頻繁。[1](https://www.discoverwildlife.com/animal-facts/marine-animals/thresher-shark-philippines)、[2](https://en.wikipedia.org/wiki/Pelagic_thresher)
- **行為：去清潔站：安波鞭腕蝦｜沒查到來源**（建議考慮拿掉）（依據：無）遊戲：和裂唇魚共用機制。查到：沒查到蝦清牠的紀錄。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6769148)、[2](https://doaj.org/article/8b4af127177b4da89f4b816321187953)
- **行為：尾巴甩打獵物（遊戲沒有）｜缺漏**（依據：這一種）遊戲：直接衝去咬。查到：用尾巴從頭上甩過去打暈沙丁魚；約三分之一成功，成功一次平均吃到 3.6 隻。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3707734/)
- 資料修正：info.json 的 rules、other；diel.json 的 conf、basis、source
- 規則建議（由 Ken 決定）：獵食改成用尾巴甩打魚群。原因：本種最有名的行為，論文有影片紀錄。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3707734/)
- 規則建議（由 Ken 決定）：跳躍間隔拉長很多。原因：來源寫少見。[1](https://www.discoverwildlife.com/animal-facts/marine-animals/thresher-shark-philippines)
- 規則建議（由 Ken 決定）：清潔的時候繞圈游，不是停住不動。原因：論文寫繞圈讓魚清。[1](https://doaj.org/article/8b4af127177b4da89f4b816321187953)

## 鼬鯊（Galeocerdo cuvier）

- **日夜｜缺漏**（依據：這一種）遊戲：夜行，白天看得到。查到：夜裡覓食（FishBase）；但寧格魯白天的影片裡也在搜尋、接近海龜，加勒比海個體差異大。[1](https://www.fishbase.se/summary/Galeocerdo-cuvier.html)、[2](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2019.00229/pdf)、[3](https://pmc.ncbi.nlm.nih.gov/articles/PMC4063475)
- **食物｜缺漏**（依據：這一種）遊戲：綠蠵龜、玳瑁、藍斑條尾魟。查到：海龜（點名綠蠵龜、赤蠵龜、革龜）、魟類、海蛇、魚、海鳥、儒艮。玳瑁和藍斑條尾魟沒查到點名。[1](https://www.fishbase.se/summary/Galeocerdo-cuvier.html)、[2](https://en.wikipedia.org/wiki/Tiger_shark)、[3](https://www.data.gov.au/data/dataset/size-sex-and-geographic-variation-in-the-diet-of-the-tiger-shark-galeocerdo-cuvier-from-western)
- **深度｜缺漏**（依據：這一種）遊戲：0～140 公尺；info.json 沒寫。查到：範圍 0～800、通常 0～140；多在 50 公尺以淺；寧格魯平均 11.6 公尺。[1](https://www.fishbase.se/summary/Galeocerdo-cuvier.html)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC4063475)、[3](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2019.00229/pdf)
- **行為：被摸後咬人｜缺漏**（依據：這一種）遊戲：六成機率，30 萬。查到：142 次無端攻擊、39 次死亡，僅次於大白鯊。六成沒有來源。[1](https://www.floridamuseum.ufl.edu/shark-attacks/factors/species-implicated/)、[2](https://www.fishbase.se/summary/Galeocerdo-cuvier.html)
- 資料修正：info.json 的 depth、depth_usual、habitat、size、social（弱）、iucn、diet；diel.json 的 basis、source
- 規則建議（由 Ken 決定）：獵物加海蛇（遊戲有黃唇青斑海蛇）。原因：西澳胃內容物最常見的獵物之一是海蛇（沒寫是哪一種）。[1](https://www.data.gov.au/data/dataset/size-sex-and-geographic-variation-in-the-diet-of-the-tiger-shark-galeocerdo-cuvier-from-western)

## 澳洲箱形水母（Chironex fleckeri）

- **學名｜矛盾**（依據：這一種）遊戲：Chironex fleckeri，出現在熱帶珊瑚礁。查到：學名有效，但有確認的紀錄都在澳洲北部。菲律賓、沖繩是 C. yamaguchii，泰國、新加坡是 C. indrasaksajiae；帛琉有一種沒定名、跟泰國的 C. indrasaksajiae 分在一起。TaiCOL 沒有澳洲箱形水母。SeaLifeBase 和維基仍把菲律賓、越南列入，是較舊的說法。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Chironex%20fleckeri?like=false&marine_only=true)、[2](https://www.mapress.com/zootaxa/2009/f/z02030p065f.pdf)、[3](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/2026/05/RBZ-2026-0026.pdf)、[4](https://repository.library.noaa.gov/view/noaa/67017/noaa_67017_DS1.pdf)、[5](https://api.taicol.tw/v2/taxon?scientific_name=Chironex%20fleckeri)、[6](https://www.sealifebase.se/summary/Chironex-fleckeri.html)
- **日夜｜缺漏**（依據：這一種）遊戲：只在白天，夜裡停在海底。查到：來源互相衝突。維基：白天獵食、夜裡停在海床。聲學追蹤論文：沿岸水域日夜移動速度差不多，河口夜裡反而更快。[1](https://en.wikipedia.org/wiki/Chironex_fleckeri)、[2](https://link.springer.com/article/10.1007/s10750-008-9594-7)
- **棲所｜矛盾**（依據：這一種）遊戲：礁區水面附近（岸潛斜坡）。查到：溪口、紅樹林出口、近岸淺水；大堡礁離大陸遠的礁區調查沒找到。遊戲放在珊瑚礁。[1](https://www.sealifebase.se/summary/Chironex-fleckeri.html)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC4770284)
- **體型｜缺漏**（依據：這一種）遊戲：最大 30 公分。查到：30 公分是傘的寬度，不含觸手；維基寫傘通常約 16、最大 35 公分，觸手伸長約 3 公尺。遊戲的數字只量到身體的一部分。[1](https://www.sealifebase.se/summary/Chironex-fleckeri.html)、[2](https://en.wikipedia.org/wiki/Chironex_fleckeri)
- **行為：單獨｜沒查到來源**（依據：無）遊戲：一次一隻（標 ※）。查到：沒查到。[1](https://www.sealifebase.se/summary/Chironex-fleckeri.html)
- 資料修正：info.json 的 size、human（弱）、rules（弱）
- 規則建議（由 Ken 決定）：換成這個海域真的有的種：建議 Chironex yamaguchii（菲律賓、沖繩）。原因：有確認紀錄的澳洲箱形水母只在澳洲；山口氏的傘較小（平均高約 6、最高約 11 公分）、觸手較少，圖和大小要一起改；一樣會致死。[1](https://www.mapress.com/zootaxa/2009/f/z02030p065f.pdf)、[2](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/2026/05/RBZ-2026-0026.pdf)、[3](https://en.wikipedia.org/wiki/Chironex_yamaguchii)
- 規則建議（由 Ken 決定）：只放在近岸，不放在離岸的礁。原因：離大陸遠的礁區調查沒找到。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC4770284)、[2](https://www.sealifebase.se/summary/Chironex-fleckeri.html)

## 平滑白眼鮫（Carcharhinus falciformis）

- **食物｜缺漏**（依據：這一種）遊戲：追鏽眼銀帶鯡、黃尾梅鯛、萊氏擬烏賊。查到：魚為主（鮪、鯖、沙丁、笛鯛等）、魷魚。魷魚類有據，梅鯛和這一種軟絲沒查到點名。[1](https://www.fishbase.se/summary/Carcharhinus-falciformis.html)、[2](https://en.wikipedia.org/wiki/Silky_shark)
- **深度｜缺漏**（依據：這一種）遊戲：0～500 公尺（中心 20 公尺）。查到：範圍 0～4000、通常 0～500（FishBase）；標記：99.4% 的時間在 100 公尺以淺，最多在 25～50（31%）和 10～25（31%）。[1](https://www.fishbase.se/summary/Carcharhinus-falciformis.html)、[2](https://discovery.ucl.ac.uk/10114622/9/Curnick_fmars-07-596619.pdf)
- **體型｜缺漏**（依據：這一種）遊戲：只寫最大 350 公分。查到：最大 350、常見 250 公分 TL。[1](https://www.fishbase.se/summary/Carcharhinus-falciformis.html)
- **行為：被摸後咬人｜缺漏**（依據：這一種）遊戲：三成機率，10 萬。查到：被認為對人危險；3 次無端攻擊、0 死亡。三成沒有來源。[1](https://www.fishbase.se/summary/Carcharhinus-falciformis.html)、[2](https://www.floridamuseum.ufl.edu/shark-attacks/factors/species-implicated/)
- **行為：單獨｜缺漏**（依據：這一種）遊戲：一次一隻。查到：單獨，常跟鮪魚群；年輕的會大群聚集，也常和路易氏雙髻鯊混在一起。[1](https://www.fishbase.se/summary/Carcharhinus-falciformis.html)、[2](https://en.wikipedia.org/wiki/Silky_shark)
- **行為：威嚇動作（遊戲沒有）｜缺漏**（依據：這一種）遊戲：沒有。查到：弓背、壓低尾巴和胸鰭、抬頭，繞小圈游。[1](https://en.wikipedia.org/wiki/Silky_shark)
- 資料修正：info.json 的 size、depth_usual、iucn、human；diel.json 的 conf、basis、source
- 規則建議（由 Ken 決定）：有時跟著黃鰭鮪群、路易氏雙髻鯊群出現。原因：兩個都有寫；遊戲都有這兩種。[1](https://www.fishbase.se/summary/Carcharhinus-falciformis.html)、[2](https://en.wikipedia.org/wiki/Silky_shark)

## 雞冠多角海蛞蝓（Nembrotha cristata）

- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有（沒有資料）。查到：沒查到日夜活動。[1](https://www.sealifebase.se/summary/Nembrotha-cristata.html)、[2](https://www.seaslugforum.net/showall/nembcris)
- **食物｜缺漏**（依據：這一種）遊戲：diet 空白。查到：群體海鞘（最常點名 Sigillina signifera）。[1](https://www.seaslugforum.net/showall/nembcris)、[2](https://en.wikipedia.org/wiki/Nembrotha_cristata)
- **深度｜缺漏**（依據：這一種）遊戲：沒寫、不設限。查到：約 3～30，多數紀錄 9～18 公尺（海蛞蝓論壇）；3～20（維基）。[1](https://www.seaslugforum.net/showall/nembcris)、[2](https://en.wikipedia.org/wiki/Nembrotha_cristata)
- **體型｜矛盾**（依據：這一種）遊戲：最大 12 公分。查到：SeaLifeBase 寫 12 公分，但註明是「假定」的最大值。論壇紀錄多在 3～5 公分，最大 7.4；維基寫約 5 公分。12 公分這個數字反而跟庫柏利多角海牛對得上，兩種可能寫反了。[1](https://www.sealifebase.se/summary/Nembrotha-cristata.html)、[2](https://www.seaslugforum.net/showall/nembcris)、[3](https://en.wikipedia.org/wiki/Nembrotha_cristata)
- **行為：單獨不動｜缺漏**（依據：這一種）遊戲：1 隻。查到：論壇有看到幾隻聚在一起和交配；沒有「通常」的說法。[1](https://www.seaslugforum.net/showall/nembcris)
- 資料修正：info.json 的 diet（弱）、depth（弱）、depth_usual（弱）、size（弱）、human、habitat（弱）
- 規則建議（由 Ken 決定）：放在海鞘旁邊。原因：只吃海鞘。[1](https://www.seaslugforum.net/showall/nembcris)、[2](https://en.wikipedia.org/wiki/Nembrotha_cristata)

## 公牛多彩海牛（Hypselodoris bullockii）

- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有（沒有資料）。查到：沒查到。[1](https://www.sealifebase.se/summary/Hypselodoris-bullockii.html)、[2](https://www.seaslugforum.net/showall/hypsbull)
- **食物｜缺漏**（依據：這一種）遊戲：diet 空白。查到：海綿，主要是 Dysidea。[1](https://en.seaslug.world/species/hypselodoris_bullockii)、[2](https://www.seaslugforum.net/showall/hypsbull)
- **深度｜缺漏**（依據：這一種）遊戲：沒寫、不設限。查到：論壇的紀錄 8～24 公尺（只有三筆）；模式標本是從 110 公尺拖上來的。[1](https://www.seaslugforum.net/showall/hypsbull)、[2](https://en.wikipedia.org/wiki/Hypselodoris_bullockii)
- **體型｜缺漏**（依據：這一種）遊戲：最大 4 公分。查到：SeaLifeBase 4 公分（假定值）；日本圖鑑約 4.5；模式標本 7 公分。[1](https://www.sealifebase.se/summary/Hypselodoris-bullockii.html)、[2](https://en.seaslug.world/species/hypselodoris_bullockii)、[3](https://en.wikipedia.org/wiki/Hypselodoris_bullockii)
- **行為：顏色｜缺漏**（依據：這一種）遊戲：粉紫身體、白邊、橘黃觸角和鰓。查到：論壇：淡黃或白到深紫粉都有；維基：很淡的紫；日本圖鑑：白到象牙色。紫粉色較深的可能是別種，圖要不要改淡需要看原論文。[1](https://www.seaslugforum.net/showall/hypsbull)、[2](https://en.wikipedia.org/wiki/Hypselodoris_bullockii)、[3](https://en.seaslug.world/species/hypselodoris_bullockii)
- **行為：單獨不動｜沒查到來源**（依據：無）遊戲：1 隻。查到：沒查到通常幾隻。[1](https://www.sealifebase.se/summary/Hypselodoris-bullockii.html)、[2](https://www.seaslugforum.net/showall/hypsbull)
- 資料修正：info.json 的 diet（弱）、habitat（弱）、depth（弱）

## 崔恩多彩海牛（Risbecia tryoni）

- **學名｜矛盾**（依據：這一種）遊戲：Risbecia tryoni。查到：舊名；WoRMS、SeaLifeBase、TaiCOL 的有效名都是 Hypselodoris tryoni（同一種，台灣有）。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Risbecia%20tryoni?like=false&marine_only=true)、[2](https://www.sealifebase.se/summary/Risbecia-tryoni.html)、[3](https://api.taicol.tw/v2/taxon?scientific_name=Hypselodoris%20tryoni)
- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有（沒有資料）。查到：沒查到。[1](https://www.sealifebase.se/summary/Risbecia-tryoni.html)、[2](https://en.wikipedia.org/wiki/Hypselodoris_tryoni)
- **食物｜缺漏**（依據：這一種）遊戲：diet 空白。查到：海綿（Dysidea 科）。[1](https://en.wikipedia.org/wiki/Hypselodoris_tryoni)
- **深度｜缺漏**（依據：這一種）遊戲：沒寫、不設限。查到：1～30 公尺（龜島調查，只有 2 隻標本）；其他目擊 2～15 公尺。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966)、[2](https://www.seaslugforum.net/find/760)
- 資料修正：info.json 的 sci、diet（弱）、depth、habitat、social（弱）；diel.json 的 sci
- 規則建議（由 Ken 決定）：兩隻頭接尾慢慢爬，偶爾 3～4 隻一列。原因：這是本種最有名的行為，現在只是兩隻不動。[1](https://www.seaslugforum.net/showall/trailing)、[2](https://en.wikipedia.org/wiki/Hypselodoris_tryoni)

## 角質海麒麟（Ceratosoma trilobatum）

- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有（沒有資料）。查到：沒查到；目擊只有一筆明寫夜潛。[1](https://www.sealifebase.se/summary/Ceratosoma-trilobatum.html)、[2](https://www.seaslugforum.net/showall/ceratril)
- **棲所｜缺漏**（依據：這一種）遊戲：只在礁石上。查到：沙地、泥地、碎石、礁石、沉船都有。[1](https://www.seaslugforum.net/showall/ceratril)
- **深度｜缺漏**（依據：這一種）遊戲：沒寫、不設限。查到：約 2～66，多數 6～22 公尺。[1](https://www.seaslugforum.net/showall/ceratril)
- **體型｜矛盾**（依據：這一種）遊戲：最大 10 公分。查到：SeaLifeBase 10 公分（假定值）；維基約 15；論壇有 12 公分、一筆 18～20 公分（鑑定有疑問）。[1](https://www.sealifebase.se/summary/Ceratosoma-trilobatum.html)、[2](https://en.wikipedia.org/wiki/Ceratosoma_trilobatum)、[3](https://www.seaslugforum.net/showall/ceratril)
- **行為：單獨不動｜沒查到來源**（依據：無）遊戲：1 隻。查到：沒查到通常幾隻。[1](https://www.sealifebase.se/summary/Ceratosoma-trilobatum.html)、[2](https://www.seaslugforum.net/showall/ceratril)
- **行為：背上的角（圖有，沒寫用途）｜缺漏**（依據：這一種）遊戲：翹起來的角。查到：角尖集中了防禦腺體，引開咬牠的掠食者。[1](https://www.seaslugforum.net/showall/ceratril)、[2](https://en.wikipedia.org/wiki/Ceratosoma_trilobatum)
- **行為：帝王蝦騎在身上（遊戲沒有）｜缺漏**（依據：這一種）遊戲：沒有。查到：藍碧有帝王蝦（Periclimenes imperator）騎在牠身上的紀錄。[1](https://www.seaslugforum.net/showall/ceratril)
- 資料修正：info.json 的 diet（弱）、depth（弱）、depth_usual（弱）、size（弱）、human、habitat（弱）
- 規則建議（由 Ken 決定）：也放在沙地和碎石上。原因：目擊的底質多半不是礁石。[1](https://www.seaslugforum.net/showall/ceratril)

## 雙斑櫛齒刺尾鯛（Ctenochaetus binotatus）

- **日夜｜沒查到來源**（依據：同科）遊戲：只在白天（依據：同科）。查到：沒查到這一種自己的日夜資料。[1](https://www.fishbase.se/summary/Ctenochaetus-binotatus.html)、[2](https://fishesofaustralia.net.au/home/species/1033)
- 資料修正：info.json 的 human、iucn

## 黑邊角鱗魨（Melichthys vidua）

- **日夜｜沒查到來源**（依據：同科）遊戲：只在白天（依據：同科）。查到：沒查到這一種自己的日夜資料。[1](https://www.fishbase.se/summary/Melichthys-vidua.html)、[2](https://fishesofaustralia.net.au/home/species/765)
- **食物｜缺漏**（依據：這一種）遊戲：藻類、碎屑。查到：藻類、碎屑為主，也吃甲殼類、章魚、海綿、魚；維基另寫會吃其他魚的卵。[1](https://www.fishbase.se/summary/Melichthys-vidua.html)、[2](https://fishesofaustralia.net.au/home/species/765)、[3](https://en.wikipedia.org/wiki/Melichthys_vidua)
- **深度｜缺漏**（依據：這一種）遊戲：沒寫、不設限。查到：4～60 公尺（澳洲魚類資料庫、Reef Life Survey）；FishBase 寫 0～60、「通常在中等深度」。[1](https://fishesofaustralia.net.au/home/species/765)、[2](https://reeflifesurvey.com/species/melichthys-vidua/)、[3](https://www.fishbase.se/summary/Melichthys-vidua.html)
- 資料修正：info.json 的 depth、diet、human、iucn

## 無溝雙髻鯊（Sphyrna mokarran）

- **日夜｜缺漏**（依據：這一種）遊戲：日夜都有（依據：同科）。查到：15 隻加速度標記：夜裡最活躍，高峰 21～3 點；維基寫主要在清晨和傍晚獵食；另一篇寫白天待在較深處。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8261200)、[2](https://en.wikipedia.org/wiki/Great_hammerhead)、[3](https://research.wur.nl/en/publications/vertical-space-use-and-thermal-range-of-the-great-hammerhead-sphy/)
- **食物｜缺漏**（依據：這一種）遊戲：藍斑條尾魟、東方新魟、棕點石斑魚。查到：最愛魟類，也吃石斑、海鯰、鯊魚、蝦蟹。澳洲 7 隻的胃裡是扁魟屬和犁頭鰩。這三種沒查到點名。[1](https://www.fishbase.se/summary/Sphyrna-mokarran.html)、[2](https://research-repository.griffith.edu.au/server/api/core/bitstreams/ec0f049a-7f6d-4ab9-a952-c807209405bd/content)、[3](https://en.wikipedia.org/wiki/Great_hammerhead)
- **體型｜矛盾**（依據：這一種）遊戲：只寫最大 610 公分。查到：最大 610、常見 370 公分 TL。遊戲用最大值，畫得偏大。[1](https://www.fishbase.se/summary/Sphyrna-mokarran.html)
- **行為：側著身體游（遊戲沒有）｜缺漏**（依據：這一種）遊戲：身體保持直立。查到：會側著游省力，最多九成時間這樣。[1](https://en.wikipedia.org/wiki/Great_hammerhead)
- **行為：用頭壓住魟（遊戲沒有）｜缺漏**（依據：這一種）遊戲：直接衝去咬。查到：用頭把魟壓在海底，再咬牠的胸鰭。[1](https://en.wikipedia.org/wiki/Great_hammerhead)
- 資料修正：info.json 的 size、depth、human、iucn、rules（弱）；diel.json 的 conf、basis、source
- 規則建議（由 Ken 決定）：巡游時側著身體。原因：論文量到最多九成時間側游（經維基引用，原論文沒打開）。[1](https://en.wikipedia.org/wiki/Great_hammerhead)

## 威氏多彩海蛞蝓（Chromodoris willani）

- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有（沒有資料）。查到：沒查到；論壇紀錄幾乎都是白天的潛水，一筆在夜裡（這只反映人什麼時候下水）。[1](https://www.seaslugforum.net/showall/chrowill)
- **食物｜缺漏**（依據：這一種）遊戲：diet 空白。查到：海綿（Thorectidae 科，如 Semitaspongia）。[1](https://en.wikipedia.org/wiki/Chromodoris_willani)、[2](https://www.seaslugforum.net/showall/chrowill)
- **深度｜缺漏**（依據：這一種）遊戲：沒寫、不設限。查到：約 5～35；通常 10～22 公尺，中位數 15（日本圖鑑 100 筆）。[1](https://www.seaslugforum.net/showall/chrowill)、[2](https://en.seaslug.world/species/chromodoris_willani)
- **體型｜矛盾**（依據：這一種）遊戲：最大 2.5 公分。查到：SeaLifeBase 2.5 公分（假定值）。目擊通常 2～4 公分（93 筆中位數 3），最大約 5 公分。[1](https://www.sealifebase.se/summary/Chromodoris-willani.html)、[2](https://en.seaslug.world/species/chromodoris_willani)、[3](https://www.seaslugforum.net/showall/chrowill)
- **行為：單獨不動｜缺漏**（依據：這一種）遊戲：1 隻。查到：有時幾隻聚在同一塊海綿上；沒有「通常」的說法。[1](https://www.seaslugforum.net/showall/chrowill)
- 資料修正：info.json 的 diet（弱）、depth（弱）、depth_usual（弱）、size（弱）、habitat（弱）

## 庫柏利多角海牛（Nembrotha kubaryana）

- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有（沒有資料）。查到：沒查到。[1](https://www.sealifebase.se/summary/Nembrotha-kubaryana.html)、[2](https://www.seaslugforum.net/showall/nembkuba)
- **食物｜缺漏**（依據：這一種）遊戲：diet 空白。查到：海鞘，主要是 Sigillina signifera。[1](https://en.wikipedia.org/wiki/Nembrotha_kubaryana)、[2](https://www.seaslugforum.net/showall/nembkuba)
- **深度｜缺漏**（依據：這一種）遊戲：沒寫、不設限。查到：約 3～30，多數 5～16 公尺。[1](https://www.seaslugforum.net/showall/nembkuba)
- **體型｜矛盾**（依據：這一種）遊戲：最大 6 公分。查到：SeaLifeBase 6 公分；海蛞蝓論壇和維基都寫可以超過 12 公分，目擊多在 2～7 公分。[1](https://www.sealifebase.se/summary/Nembrotha-kubaryana.html)、[2](https://www.seaslugforum.net/showall/nembkuba)、[3](https://en.wikipedia.org/wiki/Nembrotha_kubaryana)
- **行為：單獨不動｜缺漏**（依據：這一種）遊戲：1 隻。查到：有時會聚在海鞘上吃；沒有「通常」的說法。[1](https://www.seaslugforum.net/showall/nembkuba)
- **行為：放黏液防禦（遊戲沒有）｜缺漏**（依據：這一種）遊戲：被摸沒反應。查到：受驚會放出含海鞘毒素的黏液。[1](https://www.seaslugforum.net/showall/nembkuba)、[2](https://en.wikipedia.org/wiki/Nembrotha_kubaryana)
- 資料修正：info.json 的 diet（弱）、depth（弱）、depth_usual（弱）、size（弱）
- 規則建議（由 Ken 決定）：放在海鞘旁邊；被摸放出黏液。原因：只吃海鞘；受驚放黏液。[1](https://www.seaslugforum.net/showall/nembkuba)、[2](https://en.wikipedia.org/wiki/Nembrotha_kubaryana)

## 煙囪弧型盤海牛（Jorunna funebris）

- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有（沒有資料）。查到：沒查到。[1](https://www.sealifebase.se/summary/Jorunna-funebris.html)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966)
- **食物｜缺漏**（依據：這一種）遊戲：藍色海綿（Haliclona）。查到：調查論文：藍色的 Xestospongia；維基寫只吃 Xestospongia；SeaLifeBase 寫藍色 Haliclona。海綿分類不一致，藍色海綿這點相同。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966)、[2](https://en.wikipedia.org/wiki/Jorunna_funebris)、[3](https://www.sealifebase.se/summary/Jorunna-funebris.html)
- **深度｜缺漏**（依據：這一種）遊戲：沒寫、不設限。查到：2～35 公尺（龜島調查）。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966)
- **體型｜矛盾**（依據：這一種）遊戲：最大 5 公分。查到：SeaLifeBase 5 公分（假定值）；龜島量到 1.5～8.7 公分；日本圖鑑活體 6～7 公分。[1](https://www.sealifebase.se/summary/Jorunna-funebris.html)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966)、[3](https://en.seaslug.world/species/jorunna_funebris)
- **行為：單獨不動｜沒查到來源**（依據：無）遊戲：1 隻。查到：龜島調查寫「很多」，沒寫幾隻一起。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966)
- 資料修正：info.json 的 depth、size、habitat、human、diet
- 規則建議（由 Ken 決定）：放在藍色海綿旁邊。原因：三個來源都寫吃海綿。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966)、[2](https://en.wikipedia.org/wiki/Jorunna_funebris)、[3](https://www.sealifebase.se/summary/Jorunna-funebris.html)

## 總表

| 生物 | 矛盾 | 沒查到來源 | 其中建議考慮拿掉 | 缺漏 | 資料修正 | 規則建議 |
|---|---|---|---|---|---|---|
| 康氏馬加鰆 | 0 | 1 | 0 | 3 | 4 | 1 |
| 洛氏鼻魚 | 0 | 0 | 0 | 2 | 5 | 1 |
| 白邊鰭真鯊 | 0 | 0 | 0 | 4 | 8 | 1 |
| 黑邊鰭真鯊 | 0 | 0 | 0 | 3 | 5 | 1 |
| 雷氏充金眼鯛 | 1 | 1 | 0 | 2 | 3 | 2 |
| 汙翅真鯊 | 2 | 2 | 2 | 2 | 5 | 2 |
| 環紋蓋刺魚 | 1 | 0 | 0 | 1 | 8 | 1 |
| 布氏鯧鰺 | 3 | 1 | 0 | 0 | 5 | 1 |
| 星斑叉鼻魨 | 1 | 0 | 0 | 2 | 7 | 1 |
| 棘鰆 | 1 | 0 | 0 | 3 | 7 | 1 |
| 鯨鯊 | 0 | 0 | 0 | 1 | 4 | 1 |
| 淺海狐鯊 | 1 | 1 | 1 | 2 | 5 | 3 |
| 鼬鯊 | 0 | 0 | 0 | 4 | 9 | 1 |
| 澳洲箱形水母 | 2 | 1 | 0 | 2 | 3 | 2 |
| 平滑白眼鮫 | 0 | 0 | 0 | 6 | 7 | 1 |
| 雞冠多角海蛞蝓 | 1 | 1 | 0 | 3 | 6 | 1 |
| 公牛多彩海牛 | 0 | 2 | 0 | 4 | 3 | 0 |
| 崔恩多彩海牛 | 1 | 1 | 0 | 2 | 6 | 1 |
| 角質海麒麟 | 1 | 2 | 0 | 4 | 6 | 1 |
| 雙斑櫛齒刺尾鯛 | 0 | 1 | 0 | 0 | 2 | 0 |
| 黑邊角鱗魨 | 0 | 1 | 0 | 2 | 4 | 0 |
| 無溝雙髻鯊 | 1 | 0 | 0 | 4 | 8 | 1 |
| 威氏多彩海蛞蝓 | 1 | 1 | 0 | 3 | 5 | 0 |
| 庫柏利多角海牛 | 1 | 1 | 0 | 4 | 4 | 1 |
| 煙囪弧型盤海牛 | 1 | 2 | 0 | 2 | 5 | 1 |
| **合計** | 19 | 19 | 3 | 65 | 134 | 26 |

## 最重要的發現

1. **澳洲箱形水母用錯地方。** 有確認的紀錄都在澳洲北部；菲律賓和沖繩是山口氏箱形水母（Chironex yamaguchii），帛琉那一種還沒定名。牠也住在河口和近岸，不在離岸的礁。
2. **崔恩多彩海牛的學名過期。** 有效名是 Hypselodoris tryoni，同一種，直接改字就好。
3. **兩種多角海牛的體長可能寫反。** 雞冠多角海蛞蝓遊戲寫 12 公分，實際紀錄最大約 7 公分；庫柏利多角海牛遊戲寫 6 公分，實際可超過 12 公分。
4. **汙翅真鯊放太深、太兇。** 多數時間在 10 公尺以淺，遊戲的中心是 20 公尺；牠膽小、容易被嚇走，遊戲卻六成機率咬人。
5. **汙翅真鯊去清潔站、被長印魚吸附，都沒查到來源**（第二批也沒查到）。
6. **淺海狐鯊**：給裂唇魚清潔有論文，安波鞭腕蝦清牠沒查到。躍出水面「少見」，遊戲每 30～60 秒一次太多。最有名的尾巴甩打魚群，遊戲沒有。
7. **布氏鯧鰺的範圍太窄。** 遊戲只放 1～7 公尺的沙地；成魚住在礁上，紀錄到 55 公尺。
8. **棘鰆太淺。** 遊戲中心 6 公尺；標記研究平均約 17～18 公尺。
9. **六種用了最大體長，畫得偏大**：黑邊鰭真鯊、布氏鯧鰺、星斑叉鼻魨、棘鰆、平滑白眼鮫、無溝雙髻鯊。FishBase 都有常見體長可以換。
10. **雷氏充金眼鯛夜裡該離開洞穴覓食**，遊戲夜潛時還擠在洞裡；牠還會發暗藍光（論文）。環紋蓋刺魚則該成對。

## 文字和程式對不上的（不用查資料就能改）

- 澳洲箱形水母的規則文字還寫「被摸沒反應」，程式已經是碰到就螫、30 萬。
- 鯨鯊的規則文字寫約 7 公尺，畫面大小用的是 10 公尺。
- 雷氏充金眼鯛的文字寫 18～28 隻，程式的群是 22～30 隻。
- 棘鰆的獵物清單裡，鏽眼銀帶鯡重複寫了兩次。
- 鼬鯊、無溝雙髻鯊、星斑叉鼻魨的文字寫的像素長度，跟現在的圖不一樣。

## 給「最常見深度」欄位用的

| 生物 | 來源寫的 |
|---|---|
| 汙翅真鯊 | 多數時間 10 公尺以淺，最活躍 4～10（論文） |
| 白邊鰭真鯊 | 每日中位深度平均 36.5 公尺，範圍 4～77（論文） |
| 平滑白眼鮫 | 約六成時間在 10～50 公尺（論文） |
| 無溝雙髻鯊 | 75% 的紀錄在 30 公尺以淺（論文） |
| 鼬鯊 | 多在 50 公尺以淺；寧格魯平均 11.6（論文） |
| 棘鰆 | 平均 17～18 公尺（論文） |
| 鯨鯊 | 32% 的時間在 0～3 公尺（論文） |
| 黑邊鰭真鯊 | 0～30 公尺（FishBase） |
| 雙斑櫛齒刺尾鯛 | 10～50 公尺（FishBase） |
| 環紋蓋刺魚 | 5～15 公尺（ADW） |
| 威氏多彩海蛞蝓 | 10～22 公尺，中位數 15（圖鑑） |
| 雞冠多角海蛞蝓 | 9～18 公尺（目擊） |
| 庫柏利多角海牛 | 5～16 公尺（目擊） |
| 角質海麒麟 | 6～22 公尺（目擊） |
| 澳洲箱形水母 | 5 公尺以淺（SeaLifeBase） |
| 其他 10 種 | 只有範圍，或沒有數字 |

## 要人工核對

- 海蛞蝓論壇的深度和體長是擷取工具從很多則留言整理出來的，全部標「弱」；套用前請打開頁面再看一次。
- 公牛多彩海牛：2018 年的分類論文沒打開（只看到維基的轉述）。身體顏色三個來源不一樣，圖要不要改淡先不要決定。
- 澳洲箱形水母夜裡睡不睡，來源互相衝突；說牠夜裡停在海底的 2004 年短文只看得到標題，另一篇追蹤論文只看到摘要。
- 帛琉的箱形水母是哪一種，沒有定案。換成山口氏箱形水母是建議，不是查證過帛琉有。
- 無溝雙髻鯊的深度論文、棘鰆的北大西洋論文、白邊鰭真鯊的大堡礁論文，都只看到摘要。
- 無溝雙髻鯊側游、白邊鰭真鯊的威嚇動作，來自維基百科，原論文沒打開。
- 鯨鯊和長印魚那篇，兩次擷取的結果不一樣（一次只提到短印魚），請再看一次原文。
- 每一種「幾成機率」和秒數都沒有來源，本來就是訂的。
- 沒查到自己日夜資料的：康氏馬加鰆、布氏鯧鰺、雙斑櫛齒刺尾鯛、黑邊角鱗魨、全部 7 種海蛞蝓。
- `info.json` 的深度改了之後，實際生成用的是 `tools/depths/` 的表，要一起改才有效果。體長改了要重跑 `npm run sizes`。
- IUCN 的等級是從 FishBase 抄的，沒有打開 IUCN 頁面。
