# 生物習性查證（第 2 批，25 種常見的）

查證日期：2026-12-24。只列跟來源矛盾、缺漏、沒查到來源的；相符的項目在 `survey-2.json`。網頁都是透過擷取工具讀的，**數字套用前請打開來源再看一次**。

## 最重要的發現

1. **僧帽水母用錯種。** 2024～2025 年的研究把牠拆成至少四種，*Physalia physalis* 只在大西洋；沖繩的標本是 *P. utriculus*，報導也說台灣過去較常見的是它（浮囊較小、一條長觸手）。學名、圖、體型都要換。
2. **長吻飛旋海豚的獵物不對。** 牠夜裡在外海吃燈籠魚、魷魚、蝦，白天休息；遊戲讓牠在礁區追銀帶鯡、飛魚、豆娘魚、磯鱸。
3. **清潔蝦和清潔魚共用客人名單。** 裂唇魚清蝠鱝、翻車魨、鈍吻真鯊有來源；安波鞭腕蝦清這些大型動物沒查到。曲紋唇魚、隆頭鸚哥魚、汙翅真鯊兩邊都沒查到。
4. **玳瑁白天應該醒著活動。** 兩篇追蹤研究都是白天活動、夜裡休息；遊戲白天讓牠趴著，日夜欄寫「都有」。常見深度約 2～20 公尺。
5. **尖齒檸檬鯊應該是夜裡和晨昏活動、白天休息**（ADW），而且怕潛水員。摸了 60% 會咬沒有數字來源。
6. **黃唇青斑海蛇**：深度 0～10 公尺太窄（通常 20 公尺以淺，可到 60）；吃花園鰻沒查到，文獻是糯鰻和鯙。
7. **長印魚的宿主**：藍鯨、翻車魨沒查到（附在鯨豚身上的是另一種鮣）；蝠鱝、綠蠵龜、鯨鯊、大尾虎鯊有來源。
8. **中國管口魚的宿主**：鸚哥魚有來源；曲紋唇魚、無斑擬羊魚沒有。漏了刺尾鯛和籃子魚。
9. **安波鞭腕蝦**應該成對出現；被石斑、鯙等 10 種吃沒查到，掠食魚反而是牠的客人。
10. **藍鰭鰺以白天和晨昏覓食為主**，遊戲寫日夜都有；主食是隆頭魚和羊魚，不是花鮨。

## 沒辦法確認的

- 阿氏前口蝠鱝會不會跳出水面：打得開的頁面都只寫「蝠鱝」。專案裡原本引用的回顧論文（10.1007/s10641-024-01584-5）這次打不開，所以標「沒查到來源」，但沒有列入「建議考慮拿掉」。
- 裂唇魚晚上怎麼睡：ADW 寫鑽沙加黏液，遊戲照同屬寫鑽礁縫。2026 年的睡眠論文打不開，先不改。
- 藍指海星的日夜：只有 ADW 一個來源寫夜行，沒有列入資料修正。
- 裸鰆、白斑笛鯛、尖頭擬鮋、長印魚、飄浮蝴蝶魚、粒突箱魨：沒查到這一種自己的日夜資料。
- 多數種類沒有「最常見深度」的數字，查到的已寫在各種的深度欄。
- ADW 和維基百科是二手來源；只靠它們的修正（檸檬鯊日夜、安波托蝦體型、刺冠海膽體型、阿氏前口蝠鱝體型）建議再找一個來源。
- 台灣生命大百科和 TaiCOL 這次沒有逐種打開；中文名沒有重新查核。


## 逐種

### 克氏雙鋸魚（Amphiprion clarkii）

- **位置｜矛盾**（依據：這一種）遊戲：程式放在海葵上（spawn.at=anem）；但 info.json 的 rules 寫「成對貼著珊瑚」。查到：住在海葵觸手間，FishBase 列了 10 種宿主海葵。程式對，規則文字錯。[1](https://www.fishbase.se/summary/Amphiprion-clarkii.html)、[2](https://www.animaldiversity.org/accounts/Amphiprion_clarkii/)
- **行為：成對｜缺漏**（依據：這一種）遊戲：固定 2 隻。查到：一夫一妻有據；但同一個海葵裡常是一公一母再加幾隻幼魚。[1](https://www.animaldiversity.org/accounts/Amphiprion_clarkii/)、[2](https://www.fishbase.se/summary/Amphiprion-clarkii.html)
- **行為：咬潛水員｜缺漏**（依據：這一種）遊戲：不會咬。查到：被激怒時成魚可能輕咬潛水員手指（同遊戲的眼斑雙鋸魚已有這個機制）。[1](https://www.animaldiversity.org/accounts/Amphiprion_clarkii/)
- 資料修正：diel.json 的 basis、diel.json 的 conf、diel.json 的 source、info.json 的 human、info.json 的 iucn、info.json 的 rules
- 建議（要改規則）：同一個海葵除了成對，再放 0～3 隻較小的幼魚。原因：ADW 寫一公一母加幾隻幼魚同住（上限 3 隻是建議值，不是文獻數字）。
- 建議（要改規則）：被摸時有機率輕咬手指。原因：ADW 有寫；機率和罰金要由人決定。

### 玳瑁（Eretmochelys imbricata）

- **日夜｜矛盾**（依據：這一種）遊戲：日夜都醒著（依據：海龜通則）。查到：潛水記錄器：白天活動、夜裡休息；白天潛得較深、較活躍，夜裡的潛水長而平。兩篇獨立研究一致。[1](https://link.springer.com/article/10.1007/s00338-008-0416-1)、[2](https://oceanrep.geomar.de/id/eprint/4790/1/m293p263.pdf)
- **位置｜矛盾**（依據：這一種）遊戲：白天趴在礁石上不動（move=still）。查到：夜間休息有據；白天多在移動和到礁底覓食，整天趴著跟紀錄相反。[1](https://link.springer.com/article/10.1007/s00338-008-0416-1)、[2](https://oceanrep.geomar.de/id/eprint/4790/1/m293p263.pdf)、[3](https://www.sealifebase.se/summary/Eretmochelys-imbricata.html)
- **覓食｜缺漏**（依據：這一種）遊戲：沒有覓食動作；食物把藻類排第一。查到：把頭探進岩石和珊瑚縫隙找食物；海綿、海鞘、藻類、軟體動物等（SeaLifeBase 歸為肉食性）。[1](https://www.sealifebase.se/summary/Eretmochelys-imbricata.html)
- **深度｜缺漏**（依據：這一種）遊戲：0～300 公尺，沒有常見深度（遊戲截到 40 後中心在 20 公尺）。查到：SeaLifeBase 0～300，多見於淺水。開曼追蹤：白天平均 8±5 公尺（2～20），夜裡 5±5（1～14）；聖克羅伊築巢雌龜各自平均約 21、9、28 公尺。[1](https://www.sealifebase.se/summary/Eretmochelys-imbricata.html)、[2](https://link.springer.com/article/10.1007/s00338-008-0416-1)、[3](https://oceanrep.geomar.de/id/eprint/4790/1/m293p263.pdf)
- **行為：被摸就上水面換氣｜沒查到來源，建議考慮拿掉**（依據：無）遊戲：react=surface。查到：沒查到「被碰觸後游去換氣」的來源。[1](https://www.sealifebase.se/summary/Eretmochelys-imbricata.html)、[2](https://link.springer.com/article/10.1007/s00338-008-0416-1)
- 資料修正：diel.json 的 act、diel.json 的 basis、diel.json 的 conf、diel.json 的 source、info.json 的 depth_usual
- 建議（要改規則）：白天改成沿著礁石慢慢游、停下來把頭探進縫隙覓食；夜裡才卡在礁縫睡。原因：兩篇追蹤研究都是白天活動、夜裡休息；SeaLifeBase 寫縫隙覓食。
- 建議（要改規則）：被摸的反應改成單純游開。原因：沒查到被碰就去換氣的來源。

### 藍指海星（Linckia laevigata）

- **日夜｜缺漏**（依據：這一種）遊戲：日夜都有（沒有資料）。查到：ADW 寫夜行、白天躲在石頭間；只有這一個來源，SeaLifeBase、西澳博物館沒寫。ADW 是學生撰寫的條目，需要第二個來源。[1](https://animaldiversity.org/accounts/Linckia_laevigata/)、[2](https://www.sealifebase.se/summary/Linckia-laevigata.html)
- **位置｜矛盾**（依據：這一種）遊戲：主要單獨放在平沙地（也有沉船旁）。查到：岩石、死珊瑚、碎石、礁台礁坡和海草間；維基也寫沙地或硬底。蜥蜴島研究：在沙上移動比在礁上快 10～20 倍，比較像穿越沙地。[1](https://www.sealifebase.se/summary/Linckia-laevigata.html)、[2](https://www.publish.csiro.au/MF/MF9820561)、[3](https://en.wikipedia.org/wiki/Linckia_laevigata)
- **深度｜缺漏**（依據：這一種）遊戲：0～60 公尺，沒有常見深度。查到：SeaLifeBase 0～60。關島：主要在礁台，有些到 10 公尺；蜥蜴島：大隻的通常在 10 公尺以深。[1](https://www.sealifebase.se/summary/Linckia-laevigata.html)、[2](https://www.uog.edu/_resources/files/ml/theses/MLThesis_StrongR.D.pdf)、[3](https://www.publish.csiro.au/MF/MF9820561)
- **行為：被曲紋唇魚和綠擬鱗魨吃｜沒查到來源，建議考慮拿掉**（依據：無）遊戲：兩種魚的 prey 都有牠。查到：查到的捕食者是魨、法螺、油彩蠟膜蝦、某些海葵；沒查到這兩種魚吃藍指海星。[1](https://en.wikipedia.org/wiki/Linckia_laevigata)、[2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/humphead-wrasse)
- **行為：會移動｜缺漏**（依據：這一種）遊戲：完全不動。查到：會慢慢爬，平均每分鐘約 8 公分（數字請人工複查）。[1](https://en.wikipedia.org/wiki/Linckia_laevigata)
- 建議（要改規則）：主要改放在礁石、死珊瑚、碎石上，沙地降低機率。原因：SeaLifeBase 的棲地是岩石、死珊瑚、碎石。
- 建議（要改規則）：從曲紋唇魚、綠擬鱗魨的獵物拿掉藍指海星（油彩蠟膜蝦保留）。原因：沒查到來源。

### 刺冠海膽（Diadema setosum）

- **體型｜缺漏**（依據：這一種）遊戲：沒有資料。查到：殼徑不超過 7 公分、殼高約 4 公分（不含刺；刺長沒查到數字）。[1](https://en.wikipedia.org/wiki/Diadema_setosum)
- **行為：成群｜矛盾**（依據：這一種）遊戲：每次放 1 隻。查到：PeerJ 2023 的調查裡總是 2～30 隻一群；SeaLifeBase 也寫死珊瑚多的礁區很多。[1](https://peerj.com/articles/15511)、[2](https://www.sealifebase.se/summary/Diadema-setosum.html)
- 資料修正：info.json 的 size
- 建議（要改規則）：改成 2～30 隻一群（常見的可以取小一點）。原因：PeerJ 2023 的調查每次看到都成群。
- 建議（要改規則）：算畫面大小時要另外處理刺長。原因：殼徑 7 公分直接套公式會把整隻連刺畫得太小；刺長要另查。

### 飄浮蝴蝶魚（Chaetodon vagabundus）

- **行為：趕走同種｜缺漏**（依據：這一種）遊戲：沒有。查到：成對趕走別對同種，對其他魚不兇。[1](https://www.fishbase.se/summary/Chaetodon-vagabundus.html)

### 安波鞭腕蝦（Lysmata amboinensis）

- **覓食｜缺漏**（依據：這一種）遊戲：飲食空白。查到：雜食；吃魚身上的寄生蟲和壞死組織。[1](https://www.aquariumofpacific.org/onlinelearningcenter/species/pacific_cleaner_shrimp)
- **深度｜缺漏**（依據：這一種）遊戲：1～120 公尺。查到：SeaLifeBase 1～120；太平洋水族館寫 4～40、維基寫 5～40 公尺。[1](https://www.sealifebase.se/summary/Lysmata-amboinensis.html)、[2](https://www.aquariumofpacific.org/onlinelearningcenter/species/pacific_cleaner_shrimp)、[3](https://en.wikipedia.org/wiki/Lysmata_amboinensis)
- **體型｜缺漏**（依據：這一種）遊戲：沒有資料。查到：體長 5～6 公分。[1](https://www.aquariumofpacific.org/onlinelearningcenter/species/pacific_cleaner_shrimp)、[2](https://en.wikipedia.org/wiki/Lysmata_amboinensis)
- **行為：單獨一隻｜矛盾**（依據：這一種）遊戲：每處放 1 隻。查到：野外通常成對，研究也寫兩隻一起生活。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6769148)、[2](https://www.aquariumofpacific.org/onlinelearningcenter/species/pacific_cleaner_shrimp)
- **行為：替 8 種大型客人清潔｜沒查到來源，建議考慮拿掉**（依據：無）遊戲：和裂唇魚共用客人名單：阿氏前口蝠鱝、翻車魨、鈍吻真鯊、汙翅真鯊、淺海狐鯊、曲紋唇魚、隆頭鸚哥魚、無斑擬羊魚。查到：沒查到這種蝦替這些動物清潔的紀錄（蝠鱝和翻車魨的研究列的都是魚類清潔者）。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6769148)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC8131819/)、[3](https://oceansunfish.org/2006_PomImperator_cleans_Mola.pdf)
- **行為：被 10 種魚吃｜沒查到來源，建議考慮拿掉**（依據：這一種）遊戲：石斑、裸胸鯙、狗母魚等會吃牠。查到：研究裡掠食性魚類是牠的客人；維基寫與鯙共住一洞得到保護。沒查到這些魚吃牠的紀錄。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6769148)、[2](https://en.wikipedia.org/wiki/Lysmata_amboinensis)
- **行為：招客｜缺漏**（依據：這一種）遊戲：沒有。查到：掠食性客人靠近時會搖腳。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6769148)
- 資料修正：diel.json 的 basis、diel.json 的 conf、diel.json 的 source、info.json 的 depth_usual、info.json 的 diet、info.json 的 size
- 建議（要改規則）：一次放 2 隻。原因：野外通常成對。
- 建議（要改規則）：蝦的客人名單和裂唇魚分開；大型巡游客人不找蝦。原因：只有魚類清潔者的紀錄。
- 建議（要改規則）：把牠從石斑、鯙等 10 種的獵物拿掉。原因：掠食魚是客人，沒查到捕食紀錄。

### 角蝶魚（Zanclus cornutus）

- **覓食｜缺漏**（依據：這一種）遊戲：寫「小型附著動物」。查到：主要是海綿：Hobson 的樣本佔食物體積約 85%。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)、[2](https://fishesofaustralia.net.au/home/species/1891)
- **行為：夜間體色｜缺漏**（依據：這一種）遊戲：沒有。查到：夜裡體色和白天不同。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- 資料修正：diel.json 的 basis、diel.json 的 conf、diel.json 的 source、info.json 的 diet

### 粉紅雙鋸魚（Amphiprion perideraion）

- **位置｜矛盾**（依據：這一種）遊戲：程式放海葵；rules 文字寫「貼著珊瑚」。查到：住海葵，通常是 Heteractis magnifica，另有 3 種。規則文字錯。[1](https://www.fishbase.se/summary/Amphiprion-perideraion.html)
- **覓食｜缺漏**（依據：這一種）遊戲：飲食空白。查到：以藻類為主，也吃浮游動物和底棲藻。[1](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/pink-anemonefish)
- **行為：成對｜缺漏**（依據：這一種）遊戲：固定 2 隻。查到：一對成魚，另有 0～3 隻不繁殖的個體。[1](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/pink-anemonefish)
- 資料修正：diel.json 的 basis、diel.json 的 conf、diel.json 的 source、info.json 的 diet、info.json 的 human、info.json 的 iucn、info.json 的 rules
- 建議（要改規則）：同一個海葵除了成對，再放 0～3 隻較小的個體。原因：佛羅里達博物館的本種頁有寫數量。

### 腫紋葉海牛（Phyllidia varicosa）

- **覓食｜缺漏**（依據：這一種）遊戲：飲食空白。查到：吃海綿；印尼觀察到吃 Axinyssa 屬，另一篇也是同屬。[1](https://scholarhub.ui.ac.id/science/vol7/iss1/3)、[2](https://link.springer.com/doi/10.1007/s00338-010-0698-y)
- **體型｜矛盾**（依據：這一種）遊戲：最大 7 公分。查到：論壇有 10.4 公分和至少 12 公分的紀錄，多數 3～8 公分；維基寫至少 11.5。[1](https://www.seaslugforum.net/showall/phylvari)、[2](https://en.wikipedia.org/wiki/Phyllidia_varicosa)
- **行為：被摸不動、無害｜缺漏**（依據：這一種）遊戲：沒有任何效果。查到：對人無害（SeaLifeBase）；被打擾會分泌毒黏液，在水族箱裡能毒死魚和甲殼類。[1](https://www.seaslugforum.net/showall/phylvari)、[2](https://www.sealifebase.se/summary/Phyllidia-varicosa.html)
- 資料修正：diel.json 的 basis、diel.json 的 conf、diel.json 的 source、info.json 的 diet、info.json 的 size

### 長硨磲蛤（Tridacna maxima）

- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有。查到：固著不動。夜裡外套膜怎麼樣：沒查到。[1](https://www.sealifebase.se/summary/Tridacna-maxima.html)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC7543721/)
- **深度｜缺漏**（依據：同屬）遊戲：0～35 公尺，沒有常見深度（遊戲中心 17.5 公尺）。查到：本種 0～35，多在淺礁台。硨磲屬合併統計：6.5 公尺以淺明顯較多。[1](https://www.sealifebase.se/summary/Tridacna-maxima.html)、[2](https://www.frontiersin.org/articles/10.3389/fmars.2020.592852/full)
- **行為：被摸閉殼 4 秒｜缺漏**（依據：這一種）遊戲：react=hide 4 秒。查到：被碰外套膜會收縮、之後重開，有實驗。實驗把觀察上限設在 3 分鐘，實際秒數該頁只給對數值，4 秒沒有來源。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7543721/)
- **行為：對影子有反應｜缺漏**（依據：這一種）遊戲：只有被摸才閉。查到：這種硨磲很依賴視覺判斷危險。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7543721/)
- 建議（要改規則）：常見深度往淺處調（例如 0～10 公尺）。原因：SeaLifeBase 寫淺礁台；合併統計 6.5 公尺以淺較多。但後者混了鱗硨磲，不是本種數字，要由人決定。

### 裸鰆（Gymnosarda unicolor）

- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有（依據：科）。查到：沒查到日夜研究；FAO 只提到黃昏容易上鉤。[1](https://www.fao.org/4/ap902e/ap902e.pdf)、[2](https://www.fishbase.se/summary/Gymnosarda-unicolor.html)
- **體型｜缺漏**（依據：這一種）遊戲：只寫最大 248 公分。查到：最大 248（叉長 FL），常見 190。[1](https://www.fishbase.se/summary/Gymnosarda-unicolor.html)
- **行為：對人｜缺漏**（依據：這一種）遊戲：空白。查到：只有雪卡毒紀錄（吃了才會）。[1](https://www.fishbase.se/summary/Gymnosarda-unicolor.html)
- 資料修正：info.json 的 human、info.json 的 iucn、info.json 的 size

### 黃唇青斑海蛇（Laticauda colubrina）

- **日夜｜缺漏**（依據：這一種）遊戲：日夜都有（資料說沒查到）。查到：斐濟研究：夜裡活動、下午多半不動（陸上觀察）；ADW：多在夜間或黃昏；EOL：日夜都活動。[1](https://researchers.mq.edu.au/en/publications/activity-patterns-of-yellow-lipped-sea-kraits-ilaticauda-colubrin/)、[2](https://animaldiversity.org/accounts/Laticauda_colubrina/)、[3](https://api.eol.org/pages/46559639/articles)
- **位置｜缺漏**（依據：這一種）遊戲：白天夜裡都在海裡礁石間。查到：礁區覓食有據；約一半時間在陸上，白天在岸上岩縫、樹根休息。[1](https://researchers.mq.edu.au/en/publications/activity-patterns-of-yellow-lipped-sea-kraits-ilaticauda-colubrin/)、[2](https://animaldiversity.org/accounts/Laticauda_colubrina/)、[3](https://www.sealifebase.se/summary/Laticauda-colubrina.html)
- **覓食｜沒查到來源，建議考慮拿掉**（依據：同科）遊戲：只吃花園鰻（哈氏異糯鰻）。查到：主食是鰻：雌蛇吃大型糯鰻、雄蛇吃較小的鯙，另有蛇鰻科。沒查到吃花園鰻的紀錄（花園鰻也屬糯鰻科，只有科級關聯）。[1](https://researchers.mq.edu.au/en/publications/sexual-divergence-in-diets-and-morphology-in-fijian-sea-snakes-il/)、[2](https://api.eol.org/pages/46559639/articles)、[3](https://animaldiversity.org/accounts/Laticauda_colubrina/)
- **深度｜矛盾**（依據：這一種）遊戲：0～10 公尺。查到：SeaLifeBase 0～10；ADW 可潛到 60；EOL 通常 20 以淺、也有超過 60；另一篇目擊都在 20 以淺。[1](https://www.sealifebase.se/summary/Laticauda-colubrina.html)、[2](https://animaldiversity.org/accounts/Laticauda_colubrina/)、[3](https://api.eol.org/pages/46559639/articles)、[4](https://www.nature.com/articles/s41598-023-48684-3.pdf)
- **行為：和鰺、羊魚一起獵食｜缺漏**（依據：這一種）遊戲：沒有。查到：會和浪人鰺、羊魚一起獵，蛇把獵物趕出縫隙。[1](https://en.wikipedia.org/wiki/Yellow-lipped_sea_krait)
- 資料修正：diel.json 的 act、diel.json 的 basis、diel.json 的 conf、diel.json 的 day_visible、diel.json 的 source、info.json 的 depth、info.json 的 depth_usual
- 建議（要改規則）：獵物從花園鰻改成鯙類、糯鰻類。原因：文獻記的是大型糯鰻和較小的鯙；要挑遊戲裡已有的種，並先查該種有沒有被捕食紀錄。
- 建議（要改規則）：岸潛時可以出現在岸上岩縫休息。原因：約一半時間在陸上。

### 藍鰭鰺（Caranx melampygus）

- **日夜｜矛盾**（依據：這一種）遊戲：日夜都有（依據：科）。查到：主要白天覓食，清晨和傍晚最多；夜裡只偶爾看到。維基引用：南非寫夜行，其他地方白天。夏威夷胃內容研究也判斷是白天／晨昏型。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)、[2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1991/893/sudekum.pdf)、[3](https://en.wikipedia.org/wiki/Bluefin_trevally)
- **位置｜缺漏**（依據：這一種）遊戲：礁石上方巡游，離底約 2～6 公尺（20～60 像素）。查到：在礁上方約 1 公尺巡游。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **覓食｜缺漏**（依據：同科）遊戲：吃鏽眼銀帶鯡、絲鰭擬花鮨、六線豆娘魚。查到：夏威夷：隆頭魚科 36%、羊魚 15%、單棘魨 13%、鸚哥魚 10%、雀鯛科 9%。雀鯛有科級支持；維基寫會追餌魚；花鮨沒查到。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1991/893/sudekum.pdf)、[2](https://en.wikipedia.org/wiki/Bluefin_trevally)
- **深度｜缺漏**（依據：這一種）遊戲：空白（程式用 0～190）。查到：FishBase 0～190；夏威夷研究以約 20 公尺內當主要範圍；BRUVS 0～30 和 30～53 公尺沒有顯著差別。[1](https://www.fishbase.se/summary/Caranx-melampygus.html)、[2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1991/893/sudekum.pdf)、[3](https://pmc.ncbi.nlm.nih.gov/articles/PMC5478628)
- **行為：跟著羊魚或大魚｜缺漏**（依據：這一種）遊戲：沒有。查到：常跟著羊魚 Parupeneus chryserydros，等牠翻出獵物。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)、[2](https://en.wikipedia.org/wiki/Bluefin_trevally)
- 資料修正：diel.json 的 act、diel.json 的 basis、diel.json 的 conf、diel.json 的 source、info.json 的 depth、info.json 的 habitat、info.json 的 human、info.json 的 iucn
- 建議（要改規則）：獵物加上隆頭魚、羊魚、鸚哥魚；花鮨沒有來源，建議拿掉。原因：夏威夷胃內容比例。
- 建議（要改規則）：跟著羊魚游（沿用 ride）。原因：有本種觀察。

### 長吻飛旋海豚（Stenella longirostris）

- **位置｜矛盾**（依據：這一種）遊戲：靠近水面快速游過。查到：白天在 3～50 公尺淺水休息，慢慢地、隊形緊密。快速通過和休息的描述相反。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1979/774/norris.pdf)、[2](https://www.fisheries.noaa.gov/species/spinner-dolphin)
- **覓食｜矛盾，建議考慮拿掉**（依據：這一種）遊戲：白天在礁區追吃銀帶鯡、大頭飛魚、六線豆娘魚、三線磯鱸。查到：夜裡在外海吃中層的燈籠魚、魷魚、蝦（獵物約在 200～300 公尺，夜裡上升）；沒查到吃這四種。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1979/774/norris.pdf)、[2](https://www.fisheries.noaa.gov/species/spinner-dolphin)、[3](https://storage.googleapis.com/nmfs_odp_swfsc/Publications/Files/TM/SWFSC/NOAA-TM-NMFS-SWFSC-418.pdf)
- **深度｜缺漏**（依據：這一種）遊戲：0～4330 公尺。查到：SeaLifeBase 相同（像是海盆水深，不是下潛深度，請複查）；白天休息處水深 3～50 公尺；可能潛到 400 公尺覓食。[1](https://www.sealifebase.se/summary/Stenella-longirostris.html)、[2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1979/774/norris.pdf)、[3](https://storage.googleapis.com/nmfs_odp_swfsc/Publications/Files/TM/SWFSC/NOAA-TM-NMFS-SWFSC-418.pdf)
- **行為：群的大小｜缺漏**（依據：這一種）遊戲：3～5 隻。查到：整群 6～250 隻、灣內平均約 25；穩定的小群 2～12 隻。3～5 隻只像其中一個小群。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1979/774/norris.pdf)、[2](https://www.sealifebase.se/summary/Stenella-longirostris.html)
- **行為：弧線跳｜缺漏**（依據：這一種）遊戲：每 20～45 秒，取代旋轉跳（使用者指定）。查到：普通的跳有據（約 30 度出水、離水一兩公尺）；但這一種的招牌是繞身體長軸旋轉，遊戲現在沒有。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1979/774/norris.pdf)、[2](https://www.fisheries.noaa.gov/species/spinner-dolphin)
- **行為：換氣｜沒查到來源**（依據：無）遊戲：14～22 秒。查到：要換氣是當然；間隔沒查到本種數字。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1979/774/norris.pdf)
- 建議（要改規則）：拿掉四種礁區獵物，白天不捕食。原因：文獻是夜間、外海、中層生物。
- 建議（要改規則）：在弧線跳之外加回旋轉跳（弧線跳是使用者照影片指定的，要由使用者決定）。原因：旋轉是本種的特徵，一次可轉數圈。
- 建議（要改規則）：白天改成緊密隊形慢慢游，數量加大。原因：白天是休息時間。

### 阿氏前口蝠鱝（Mobula alfredi）

- **深度｜矛盾**（依據：這一種）遊戲：0～120 公尺。查到：FishBase 0～120；新喀里多尼亞追蹤最深 672 公尺。常見深度沒查到單一數字；清潔用的礁區在 8～15 公尺。[1](https://www.fishbase.se/summary/Mobula-alfredi.html)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC7080230)、[3](https://pmc.ncbi.nlm.nih.gov/articles/PMC8131819/)
- **體型｜缺漏**（依據：這一種）遊戲：盤寬最大 450（另寫 550），沒有常見值。查到：維基寫一般 3～3.5 公尺、最大約 5.5。[1](https://www.fishbase.se/summary/Mobula-alfredi.html)、[2](https://en.wikipedia.org/wiki/Reef_manta_ray)
- **行為：給安波鞭腕蝦清潔｜沒查到來源，建議考慮拿掉**（依據：無）遊戲：和裂唇魚共用機制。查到：沒查到。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8131819/)、[2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6769148)
- **行為：跳出水面｜沒查到來源**（依據：同屬）遊戲：每 30～60 秒，肚子拍水。查到：這次打得開的頁面都只寫「蝠鱝」，沒有點名這一種。repo 的 leaping-inventory 引用一篇回顧（馬爾地夫 Hanifaru），這次打不開、無法複核。[1](https://en.wikipedia.org/wiki/Manta_ray)、[2](https://research.mantatrust.org/klimley-et-al-2024)
- 資料修正：diel.json 的 basis、diel.json 的 conf、diel.json 的 source、info.json 的 depth、info.json 的 size

### 長印魚（Echeneis naucrates）

- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有（依據：科）。查到：沒查到日夜資料。[1](https://www.fishbase.se/summary/Echeneis-naucrates.html)、[2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/echeneis-naucrates)
- **行為：吸附藍鯨｜沒查到來源，建議考慮拿掉**（依據：無）遊戲：宿主名單有藍鯨。查到：沒查到這一種在藍鯨身上；只附在鯨和海豚上的是另一種（澳洲短印魚 Remora australis）。FishBase 只籠統寫「鯨」。[1](https://www.fishbase.se/summary/Echeneis-naucrates.html)、[2](https://www.fishbase.se/summary/SpeciesSummary.php?id=3545)
- **行為：吸附翻車魨｜沒查到來源，建議考慮拿掉**（依據：無）遊戲：宿主名單有翻車魨。查到：沒查到點名紀錄，只有籠統的「大型硬骨魚」。[1](https://www.fishbase.se/summary/Echeneis-naucrates.html)
- **行為：吸附鈍吻真鯊、汙翅真鯊｜沒查到來源，建議考慮拿掉**（依據：同科）遊戲：宿主名單有兩種礁鯊。查到：「鯊魚」有據、公牛鯊有點名，這兩種沒查到點名。[1](https://www.fishbase.se/summary/Echeneis-naucrates.html)、[2](https://www.esa.org/?p=38379)
- **行為：跟著或吸附潛水員｜缺漏**（依據：這一種）遊戲：沒有。查到：會跟著潛水員，也有吸在腿上的紀錄。[1](https://www.fishbase.se/summary/Echeneis-naucrates.html)、[2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/echeneis-naucrates)
- **行為：吸附檸檬鯊｜缺漏**（依據：同屬）遊戲：名單沒有檸檬鯊。查到：澳洲博物館提到牠替檸檬鯊清牙齒（沒寫哪一種檸檬鯊）。[1](https://australian.museum/learn/animals/fishes/slender-suckerfish-echeneis-naucrates-linnaeus-1758/)
- 建議（要改規則）：宿主名單拿掉藍鯨、翻車魨；兩種礁鯊留或拿掉由人決定。原因：沒有點名紀錄。
- 建議（要改規則）：附近沒有宿主時會跟著潛水員。原因：有本種紀錄。

### 中國管口魚（Aulostomus chinensis）

- **覓食｜缺漏**（依據：同科）遊戲：吃三斑圓雀鯛、雷氏充金眼鯛、絲鰭圓天竺鯛。查到：小魚和蝦。天竺鯛有科級支持（胃裡有 Apogon）；雀鯛和擬金眼鯛沒查到。遊戲沒有吃蝦。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)、[2](https://www.fishbase.se/summary/Aulostomus-chinensis.html)
- **深度｜缺漏**（依據：這一種）遊戲：0～122 公尺，沒有常見深度。查到：FishBase 0～122；Hobson 寫約 5 公尺以深。[1](https://www.fishbase.se/summary/Aulostomus-chinensis.html)、[2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **行為：貼著曲紋唇魚、無斑擬羊魚｜沒查到來源，建議考慮拿掉**（依據：同屬）遊戲：會貼。查到：本種沒查到。羊魚當宿主的紀錄是大西洋的另一種管口魚。[1](https://australian.museum/learn/animals/fishes/trumpetfish-aulostomus-chinensis-linnaeus-1766/)、[2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)、[3](https://link.springer.com/doi/10.1007/s00227-022-04057-4)
- **行為：跟著刺尾鯛｜缺漏**（依據：這一種）遊戲：沒有。查到：會跟著成群啃藻的刺尾鯛，吃被趕出來的小動物。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- 資料修正：info.json 的 depth_usual
- 建議（要改規則）：宿主加刺尾鯛、籃子魚，拿掉曲紋唇魚和無斑擬羊魚。原因：只有前兩類有本種觀察。
- 建議（要改規則）：獵物加小型蝦。原因：胃內容有真蝦類。

### 白斑笛鯛（Lutjanus bohar）

- **日夜｜沒查到來源**（依據：同屬）遊戲：夜行、白天看得到（依據：笛鯛科）。查到：本種沒查到覓食時間；只有同屬觀察（L. vaigiensis 白天成群不動、夜裡散開獵食）。[1](https://www.fishbase.se/summary/1417)、[2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **覓食｜缺漏**（依據：這一種）遊戲：只寫「魚」；吃黃尾梅鯛、絲鰭擬花鮨。查到：主要吃魚，也吃蝦、蟹、口足類、端足類、腹足類。這兩種獵物沒查到點名。[1](https://www.fishbase.se/summary/1417)、[2](https://fao.org/docrep/pdf/009/ac481e/ac481e17.pdf)
- **深度｜缺漏**（依據：這一種）遊戲：資料空白；程式用 10～70。查到：FishBase 0～180、通常 10～70；FAO 也是約 10～70。[1](https://www.fishbase.se/summary/1417)、[2](https://fao.org/docrep/pdf/009/ac481e/ac481e17.pdf)
- **體型｜缺漏**（依據：這一種）遊戲：常見 76 公分。查到：FishBase 最大 90（TL）、常見 76（SL）；FAO 最大約 75、常見約 50。不一致。[1](https://www.fishbase.se/summary/1417)、[2](https://fao.org/docrep/pdf/009/ac481e/ac481e17.pdf)
- **行為：帛琉產卵大群｜缺漏**（依據：這一種）遊戲：沒有。查到：貝里琉南端滿月前後聚集約 7,000 尾，清晨前後產卵。[1](https://zoolstud.sinica.edu.tw/Journals/55/55-44.html)
- 資料修正：info.json 的 depth、info.json 的 depth_usual、info.json 的 diet、info.json 的 habitat、info.json 的 human、info.json 的 iucn、info.json 的 size

### 安波托蝦（Thor amboinensis）

- **覓食｜缺漏**（依據：這一種）遊戲：飲食空白。查到：宿主黏液裡的東西、浮游生物、小型甲殼類；食物少時吃宿主觸手。[1](https://animaldiversity.org/accounts/Thor_amboinensis/)
- **深度｜缺漏**（依據：這一種）遊戲：0～60 公尺。查到：SeaLifeBase 0～60；ADW 寫 0.5～2.8 公尺。差很多，要複查。[1](https://www.sealifebase.se/summary/Thor-amboinensis.html)、[2](https://animaldiversity.org/accounts/Thor_amboinensis/)
- **體型｜缺漏**（依據：這一種）遊戲：沒有資料。查到：0.15～1.3 公分。[1](https://animaldiversity.org/accounts/Thor_amboinensis/)
- **行為：被摸不躲｜矛盾，建議考慮拿掉**（依據：這一種）遊戲：react=stay（標 Claude 訂的）。查到：受威脅會彈尾巴逃回觸手間。[1](https://animaldiversity.org/accounts/Thor_amboinensis/)
- 資料修正：diel.json 的 basis、diel.json 的 conf、diel.json 的 source、info.json 的 diet、info.json 的 size
- 建議（要改規則）：被摸改成彈開、躲進觸手。原因：有本種描述，現在的「不躲」是自訂的。
- 建議（要改規則）：一次 1～2 隻。原因：通常每個宿主 1～2 隻。

### 裂唇魚（Labroides dimidiatus）

- **位置｜矛盾**（依據：這一種）遊戲：夜裡鑽礁縫（依據同屬 L. phthirophagus）。查到：ADW 寫本種天黑鑽進沙裡、包一層黏液到日出，跟同屬的礁縫紀錄不同。ADW 是二手來源，2026 年的睡眠論文打不開。[1](https://animaldiversity.org/accounts/Labroides_dimidiatus/)、[2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **行為：清潔曲紋唇魚、隆頭鸚哥魚｜沒查到來源，建議考慮拿掉**（依據：無）遊戲：會清。查到：搜尋後沒查到點名紀錄。[1](https://www.fishbase.se/summary/Labroides-dimidiatus.html)、[2](https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/2026/05/RBZ-2026-0027.pdf)
- **行為：清潔汙翅真鯊｜沒查到來源，建議考慮拿掉**（依據：無）遊戲：會清。查到：寧格魯的研究只看到鈍吻真鯊用清潔站；這一種沒查到點名紀錄。[1](https://link.springer.com/content/pdf/10.1007/s00338-013-1068-3.pdf)、[2](https://en.wikipedia.org/wiki/Blacktip_reef_shark)
- **行為：搖尾迎客｜缺漏**（依據：這一種）遊戲：沒有。查到：用後半身上下擺的舞迎客，幼魚也對靠近的潛水員這樣做。[1](https://www.fishbase.se/summary/Labroides-dimidiatus.html)
- 資料修正：diel.json 的 basis、diel.json 的 conf、diel.json 的 source
- 建議（要改規則）：睡法要再查一次：礁縫（現在）還是鑽沙加黏液（ADW）。先不改。原因：來源衝突，而且遊戲裡「鑽沙」會讓牠夜潛完全不出現。
- 建議（要改規則）：檸檬鯊加進裂唇魚的客人。原因：維基寫尖齒檸檬鯊讓裂唇魚清潔，可停止呼吸動作到 150 秒。

### 尖頭擬鮋（Scorpaenopsis oxycephala）

- **日夜｜沒查到來源**（依據：同科）遊戲：日夜都有（沒有資料）。查到：本種沒查到。Hobson 只籠統寫鮋科白天埋伏吃魚。[1](https://www.fishbase.se/summary/Scorpaenopsis-oxycephala.html)、[2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **覓食｜缺漏**（依據：同科）遊戲：飲食空白、不捕食。查到：本種沒查到；科的通則是偽裝伏擊、主要吃魚。[1](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- 資料修正：info.json 的 depth

### 粒突箱魨（Ostracion cubicum）

- **行為：受驚放毒｜缺漏**（依據：這一種）遊戲：沒有。查到：受壓力時分泌有毒黏液，可毒死附近的魚。對人 FishBase 標無害。[1](https://en.wikipedia.org/wiki/Yellow_boxfish)、[2](https://www.fishbase.se/summary/Ostracion-cubicum.html)
- 建議（要改規則）：被摸時附近小魚散開或受影響（放毒）。原因：有本種描述，但效果怎麼做要由人決定。

### 尖齒檸檬鯊（Negaprion acutidens）

- **日夜｜矛盾**（依據：這一種）遊戲：日夜都有（依據：大洋性鯊魚的通則）。查到：ADW：以夜間和晨昏為主，白天休息。塞席爾追蹤也有日夜移動（頁面沒寫方向）。[1](https://animaldiversity.org/accounts/Negaprion_acutidens/)、[2](https://link.springer.com/doi/10.1007/s00227-013-2237-1)
- **深度｜缺漏**（依據：這一種）遊戲：資料空白；程式用 0～92。查到：FishBase 0～92；通常靠近海床。常見深度沒查到數字。[1](https://www.fishbase.se/summary/Negaprion-acutidens.html)、[2](https://animaldiversity.org/accounts/Negaprion_acutidens/)
- **行為：被摸 60% 咬人｜缺漏**（依據：這一種）遊戲：15 萬。查到：被戳、被碰會快速反擊，方向有據。60% 沒有來源。ISAF 表只有美洲檸檬鯊（10 次無端攻擊、0 死亡），沒有這一種的數字；維基寫有幾次疑似無端攻擊。[1](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/Negaprion-acutidens)、[2](https://www.floridamuseum.ufl.edu/shark-attacks/factors/species-implicated/)、[3](https://en.wikipedia.org/wiki/Sicklefin_lemon_shark)
- **行為：怕潛水員｜缺漏**（依據：這一種）遊戲：不會避開。查到：害羞，有餌也不太靠近，看到潛水員常離開。[1](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/Negaprion-acutidens)、[2](https://en.wikipedia.org/wiki/Sicklefin_lemon_shark)
- **行為：給清潔魚清｜缺漏**（依據：這一種）遊戲：沒有 client。查到：會讓裂唇魚清潔。[1](https://en.wikipedia.org/wiki/Sicklefin_lemon_shark)
- 資料修正：diel.json 的 act、diel.json 的 basis、diel.json 的 conf、diel.json 的 day_visible、diel.json 的 source、info.json 的 depth、info.json 的 iucn、info.json 的 size
- 建議（要改規則）：白天多半停在海床上，夜裡才巡游。原因：本種白天休息、能趴著呼吸。
- 建議（要改規則）：潛水員靠近就慢慢離開；加入清潔魚的客人。原因：本種害羞；有清潔紀錄。

### 僧帽水母（Physalia physalis）

- **學名｜矛盾**（依據：這一種）遊戲：Physalia physalis。查到：名字在 WoRMS 仍有效，但 2024～2025 年的基因體研究把僧帽水母拆成至少四種：P. physalis 只在大西洋，太平洋和印度洋是 P. utriculus 等。日本沖繩的標本是 P. utriculus；報導稱台灣過去較常見的也是它。遊戲場景在印度—太平洋，學名用錯種。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Physalia%20physalis?like=false&marine_only=false)、[2](https://www.marinespecies.org/rest/AphiaRecordsByName/Physalia%20utriculus?like=false&marine_only=false)、[3](https://www.biorxiv.org/content/10.1101/2024.07.10.602499.full.pdf)、[4](https://www.frontiersin.org/articles/10.3389/fmars.2025.1653958/full)、[5](https://www.worldjournal.com/wj/story/121475/9259084)
- **日夜｜沒查到來源**（依據：無）遊戲：日夜都有。查到：沒查到日夜資料。[1](https://en.wikipedia.org/wiki/Portuguese_man_o%27_war)
- **覓食｜缺漏**（依據：這一種）遊戲：飲食空白。查到：小魚、小型甲殼類、浮游動物等。[1](https://en.wikipedia.org/wiki/Portuguese_man_o%27_war)
- **體型｜缺漏**（依據：這一種）遊戲：沒有資料。查到：P. physalis 浮囊約 15～30 公分、觸手約 10 公尺；P. utriculus 浮囊很少超過 10 公分、一條長觸手不到 3 公尺。[1](https://en.wikipedia.org/wiki/Portuguese_man_o%27_war)
- **行為：圖｜缺漏**（依據：這一種）遊戲：拖著很長的藍色觸手（複數）。查到：P. utriculus 常只有一條長的捕食觸手。改學名時圖也要對。[1](https://en.wikipedia.org/wiki/Portuguese_man_o%27_war)、[2](https://en.wikipedia.org/wiki/Physalia)
- **行為：單獨｜矛盾**（依據：同屬）遊戲：1 隻（標 ※）。查到：常成群漂流，最多約千隻。[1](https://en.wikipedia.org/wiki/Portuguese_man_o%27_war)
- 建議（要改規則）：學名改成 Physalia utriculus，中文名用「藍瓶僧帽水母」（報導用名，正式中文名要再查 TaiCOL），圖改成小浮囊、一條長觸手。原因：遊戲場景的海域沒有 P. physalis。
- 建議（要改規則）：改成多隻一起漂。原因：成群紀錄。

### 藍短鰭笛鯛（Aprion virescens）

- **體型｜缺漏**（依據：這一種）遊戲：只寫最大 112 公分。查到：最大 112、常見 90（TL）。[1](https://www.fishbase.se/summary/Aprion-virescens.html)
- 資料修正：diel.json 的 basis、diel.json 的 conf、diel.json 的 source、info.json 的 human、info.json 的 iucn、info.json 的 size

## 總表

| 生物 | 矛盾 | 沒查到來源 | 其中建議考慮拿掉 | 缺漏 | 資料修正 | 規則建議 |
|---|---|---|---|---|---|---|
| 克氏雙鋸魚 | 1 | 0 | 0 | 2 | 6 | 2 |
| 玳瑁 | 2 | 1 | 1 | 2 | 5 | 2 |
| 藍指海星 | 1 | 1 | 1 | 3 | 0 | 2 |
| 刺冠海膽 | 1 | 0 | 0 | 1 | 1 | 2 |
| 飄浮蝴蝶魚 | 0 | 0 | 0 | 1 | 0 | 0 |
| 安波鞭腕蝦 | 1 | 2 | 2 | 4 | 6 | 3 |
| 角蝶魚 | 0 | 0 | 0 | 2 | 4 | 0 |
| 粉紅雙鋸魚 | 1 | 0 | 0 | 2 | 7 | 1 |
| 腫紋葉海牛 | 1 | 0 | 0 | 2 | 5 | 0 |
| 長硨磲蛤 | 0 | 1 | 0 | 3 | 0 | 1 |
| 裸鰆 | 0 | 1 | 0 | 2 | 3 | 0 |
| 黃唇青斑海蛇 | 1 | 1 | 1 | 3 | 7 | 2 |
| 藍鰭鰺 | 1 | 0 | 0 | 4 | 8 | 2 |
| 長吻飛旋海豚 | 2 | 1 | 1 | 3 | 0 | 3 |
| 阿氏前口蝠鱝 | 1 | 2 | 1 | 1 | 5 | 0 |
| 長印魚 | 0 | 4 | 3 | 2 | 0 | 2 |
| 中國管口魚 | 0 | 1 | 1 | 3 | 1 | 2 |
| 白斑笛鯛 | 0 | 1 | 0 | 4 | 7 | 0 |
| 安波托蝦 | 1 | 0 | 1 | 3 | 5 | 2 |
| 裂唇魚 | 1 | 2 | 2 | 1 | 3 | 2 |
| 尖頭擬鮋 | 0 | 1 | 0 | 1 | 1 | 0 |
| 粒突箱魨 | 0 | 0 | 0 | 1 | 0 | 1 |
| 尖齒檸檬鯊 | 1 | 0 | 0 | 4 | 8 | 2 |
| 僧帽水母 | 2 | 1 | 0 | 3 | 0 | 2 |
| 藍短鰭笛鯛 | 0 | 0 | 0 | 1 | 6 | 0 |
| **合計** | 18 | 20 | 14 | 58 | 88 | 33 |
