# 物種查證 survey-4（25 種）

2026-12-24。只列矛盾、缺口、沒查到依據的；一致的省略（完整在 survey-4.json）。
「沒查到」是查過沒找到，不等於沒有。網頁是經過擷取工具讀的，數字請看最後的「要人工核對」。
資料修正標「弱」的是維基百科、攝影圖鑑、水族或釣魚網站；標「會改遊戲」的改了會影響畫面大小或行為。
體型的修正要重跑 `npm run sizes`；遊戲的深度讀的是 `tools/depths/`，只改 info.json 不會動到深度。

## 高體擬花鮨 *Pseudanthias hypselosoma*（f5_stocky_anthias）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：花鱸類通則，沒有來源）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Pseudanthias-hypselosoma.html) [2](https://fishesofaustralia.net.au/home/species/1724) [3](https://reeflifesurvey.com/species/pseudanthias-hypselosoma/)
- **沒查到依據｜食物**：遊戲：飲食空白、不捕食。資料：沒查到本種食性。[1](https://www.fishbase.se/summary/Pseudanthias-hypselosoma.html) [2](https://fishesofaustralia.net.au/home/species/1724)
- **缺口｜體型**：遊戲：只寫最大 19 公分。資料：最大 19（TL）、常見 15（SL）；兩個數字量法不同。[1](https://www.fishbase.se/summary/Pseudanthias-hypselosoma.html) [2](https://fishesofaustralia.net.au/home/species/1724)
- **缺口｜行為：成群**：遊戲：3～8 隻。資料：成群有據；Reef Life Survey 在有牠的樣線上平均約 19 隻，遊戲的群偏小。[1](https://www.fishbase.se/summary/Pseudanthias-hypselosoma.html) [2](https://reeflifesurvey.com/species/pseudanthias-hypselosoma/)
- **矛盾｜行為：圖**：遊戲：紅斑畫在背鰭前端，規則文字也這樣寫。資料：雄魚的紅斑在背鰭約三分之二的位置（偏後），雌魚沒有這塊斑。[1](https://reeflifesurvey.com/species/pseudanthias-hypselosoma/)
- **資料修正**：`info.json` human → 無害；`info.json` iucn → LC；`info.json` size → 最大 19 公分（全長），常見 15 公分（標準體長）（會改遊戲）；`info.json` habitat → 近岸潟湖和海灣裡受遮蔽的礁
- **規則建議（由 Ken 決定）**：雄魚的紅斑往後移到背鰭約三分之二處，群裡多數畫成沒有紅斑的粉紅色雌魚。原因：圖和來源的描述不合；雌多雄少是建議，本種沒查到比例。[1](https://reeflifesurvey.com/species/pseudanthias-hypselosoma/)
- **規則建議（由 Ken 決定）**：群的上限加大（例如到 20 隻左右）。原因：有牠的樣線平均約 19 隻。[1](https://reeflifesurvey.com/species/pseudanthias-hypselosoma/)

## 杜氏刺尾鯛 *Acanthurus dussumieri*（f3_eyestripesurgeon）
- **矛盾｜日夜活動**：遊戲：只在白天，夜裡睡覺。資料：FishBase 寫主要白天活動；但大堡礁的聲學追蹤發現牠白天多半待在遮蔽處、傍晚離開，作者推測夜裡到別處覓食。兩邊不一致。[1](https://www.fishbase.se/summary/Acanthurus-dussumieri.html) [2](https://researchonline.jcu.edu.au/51728/6/JCU_51728%20aam.pdf)
- **矛盾｜棲所／位置**：遊戲：礁石旁；夜裡塞在珊瑚或岩石之間（依據：同科）。資料：外礁深坡、外礁壁、深的沉船。追蹤研究裡遮蔽處是白天用的，夜裡離開。[1](https://www.fishbase.se/summary/Acanthurus-dussumieri.html) [2](https://researchonline.jcu.edu.au/51728/6/JCU_51728%20aam.pdf)
- **資料修正**：`info.json` human → 無害（FishBase）；尾柄每側有一根可豎起的利棘；`info.json` iucn → LC；`sleep.json` note → Hobson 1972 只到同科：刺尾鯛黃昏聚集後在珊瑚間安頓。本種的聲學追蹤（大堡礁）相反：白天待在遮蔽處、傍晚離開，推測夜裡覓食；FishBase 寫主要白天活動。來源衝突，未定。
- **規則建議（由 Ken 決定）**：先不改日夜，由 Ken 決定要信哪一邊；若採追蹤研究，白天停在大石或沉船邊、夜潛時離開礁區。原因：兩個本種來源衝突；追蹤只有 7 隻左右、一個地點。[1](https://www.fishbase.se/summary/Acanthurus-dussumieri.html) [2](https://researchonline.jcu.edu.au/51728/6/JCU_51728%20aam.pdf)

## 多變燕尾似海牛 *Chelidonura varians*（i3_varians）
- **矛盾｜棲所／位置**：遊戲：放在礁石上（標 Claude 訂的 ※）。資料：多數紀錄在沙地；維基寫淺潟湖的沙或泥底和礁區。只有一筆明確在礁上。[1](https://www.seaslugforum.net/showall/chelvar) [2](https://en.wikipedia.org/wiki/Chelidonura_varians)
- **缺口｜食物**：遊戲：飲食空白。資料：扁蟲（水族箱裡看到吃紅色無腸扁蟲；野外進食 Rudman 說沒親眼見過）。[1](https://www.seaslugforum.net/showall/chelvar) [2](https://en.wikipedia.org/wiki/Chelidonura_varians)
- **缺口｜深度**：遊戲：沒有資料。資料：紀錄點 5～20 公尺；維基寫到 30。沒寫通常在幾公尺。[1](https://www.seaslugforum.net/showall/chelvar) [2](https://en.wikipedia.org/wiki/Chelidonura_varians)
- **矛盾｜體型**：遊戲：最大 3 公分。資料：SeaLifeBase 3；海蛞蝓論壇約 7、看到的 3～8；維基 7。3 公分明顯偏小。[1](https://www.sealifebase.se/summary/Chelidonura-varians.html) [2](https://www.seaslugforum.net/showall/chelvar) [3](https://en.wikipedia.org/wiki/Chelidonura_varians)
- **缺口｜行為：單獨**：遊戲：1 隻（標 ※）。資料：常看到交配的一對，也有三隻和一串的；昆士蘭有人沿 100 公尺沙地看到約 20 隻。[1](https://www.seaslugforum.net/showall/chelvar)
- **缺口｜行為：圖**：遊戲：後面兩條小尾巴。資料：有兩條尾巴，左邊那條比較長。[1](https://en.wikipedia.org/wiki/Chelidonura_varians)
- **資料修正**：`info.json` human → 無害；`info.json` iucn → NE；`info.json` size → 最大 7 公分（海蛞蝓論壇、維基百科；SeaLifeBase 寫 3 公分）（弱）（會改遊戲）；`info.json` diet → 扁蟲（弱）；`info.json` habitat → 淺潟湖和礁區的沙或泥底（弱）；`info.json` depth → 紀錄 5～20 公尺，最深約 30 公尺（弱）
- **規則建議（由 Ken 決定）**：出現位置從礁石改成沙地；補上 5～30 公尺的深度。原因：多數紀錄在沙上。[1](https://www.seaslugforum.net/showall/chelvar) [2](https://en.wikipedia.org/wiki/Chelidonura_varians)
- **規則建議（由 Ken 決定）**：改成 1～2 隻，偶爾一對。原因：交配成對的紀錄很多。[1](https://www.seaslugforum.net/showall/chelvar)

## 華麗光纓蟲 *Sabellastarte spectabilis*（i3_sabellastarte）
- **缺口｜深度**：遊戲：沒有資料。資料：只寫潮間帶、潮下帶、淺水；夏威夷照片紀錄約 0.6～10.7 公尺。沒查到完整範圍。[1](https://www.sealifebase.se/summary/Sabellastarte-spectabilis.html) [2](https://data.bishopmuseum.org/HBS/invertguide/species/sabellastarte_spectabilis.htm) [3](https://www.marinelifephotography.com/marine/worms/sabellastarte-spectabilis.htm)
- **缺口｜體型**：遊戲：沒有資料。資料：身體長約 8 公分、寬 1～1.2 公分（不含羽冠）；羽冠直徑約 13 公分（攝影圖鑑）。[1](https://data.bishopmuseum.org/HBS/invertguide/species/sabellastarte_spectabilis.htm) [2](https://www.marinelifephotography.com/marine/worms/sabellastarte-spectabilis.htm)
- **矛盾｜行為：被摸沒反應**：遊戲：react=stay；但 sleep.json 寫「有危險才縮回」，兩邊互相矛盾。資料（同屬）：同屬的 S. australiensis 受擾會很快把羽冠縮回管子；本種的頁面沒有直接寫。**建議考慮拿掉。**[1](https://collections.museumsvictoria.com.au/species/8516)
- **沒查到依據｜行為：單獨**：遊戲：1 隻（標 ※）。資料：沒查到群性；夏威夷有的地方數量很多。[1](https://data.bishopmuseum.org/HBS/invertguide/species/sabellastarte_spectabilis.htm)
- **資料修正**：`info.json` iucn → NE；`info.json` size → 最大 8 公分（身體長，不含羽冠）；羽冠直徑約 13 公分（會改遊戲）；`info.json` depth → 潮間帶到淺水（夏威夷照片紀錄約 0.6～10.7 公尺）（弱）
- **規則建議（由 Ken 決定）**：被摸或人靠近就縮回管子，過幾秒再伸出來（遊戲的旋鰓蟲已有這個機制）。原因：同屬的博物館頁面有寫；同屬層級，要不要套用由人決定。[1](https://collections.museumsvictoria.com.au/species/8516)

## 雙斑海豬魚 *Halichoeres biocellatus*（n35_redlined）
- **沒查到依據｜棲所／位置**：遊戲：礁和沙交界；夜裡鑽沙。資料（同屬）：棲地符合。鑽沙沒有本種紀錄：Hobson 對同屬只說「推測」在縫裡或沙裡。[1](https://www.fishbase.se/summary/Halichoeres-biocellatus.html) [2](https://fishesofaustralia.net.au/home/species/2289) [3](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **沒查到依據｜食物**：遊戲：飲食空白。資料（同屬）：沒查到本種食性；同屬種吃底棲小動物。[1](https://www.fishbase.se/summary/Halichoeres-biocellatus.html) [2](https://fishesofaustralia.net.au/home/species/2289) [3](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **缺口｜行為：圖**：遊戲：綠身體、紅色縱線（自己訂的）。資料：雄魚綠褐色、頭上有橘和綠的條紋；雌魚粉紅、藍、紫的縱紋，背鰭一對眼斑；尾鰭有寬的紅帶。[1](https://fishesofaustralia.net.au/home/species/2289)
- **資料修正**：`info.json` iucn → LC；`info.json` other → 外觀：雄魚綠褐色、頭上橘綠條紋；雌魚有粉紅、藍、紫縱紋；尾鰭近邊緣一條寬紅帶、眼後一塊小綠斑；幼魚和亞成魚背鰭有一對眼斑，長大消失

## 環紋全裸鸚鯛 *Hologymnosus annulatus*（n35_ringslender）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科）。資料（同科）：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Hologymnosus-annulatus.html) [2](https://fishesofaustralia.net.au/home/species/246)
- **缺口｜行為：睡法**：遊戲：沒查到。資料：水族飼養頁建議鋪約 7.5 公分的沙讓牠夜裡或受驚時鑽進去；不是野外觀察。[1](https://fishkeeper.co.uk/fish/marine/wrasses/ring-wrasse)
- **缺口｜食物**：遊戲：撲向附近的尾斑鈍鰕虎、雷氏充金眼鯛。資料：主要吃小魚、也吃甲殼類。獵捕小魚有據；沒查到點名這兩種。[1](https://www.fishbase.se/summary/Hologymnosus-annulatus.html) [2](https://fishesofaustralia.net.au/home/species/246)
- **缺口｜體型**：遊戲：只寫最大 40 公分。資料：最大 40、常見 34（TL）。[1](https://www.fishbase.se/summary/Hologymnosus-annulatus.html)
- **沒查到依據｜行為：單獨**：遊戲：1 隻（標 ※）。資料：幼魚通常單獨；成魚沒查到。[1](https://www.fishbase.se/summary/Hologymnosus-annulatus.html) [2](https://en.wikipedia.org/wiki/Hologymnosus_annulatus)
- **缺口｜行為：幼魚像別種**：遊戲：沒有。資料：幼魚很像 Malacanthus latovittatus（一種弱棘魚） 的幼魚。[1](https://fishesofaustralia.net.au/home/species/246) [2](https://en.wikipedia.org/wiki/Hologymnosus_annulatus)
- **資料修正**：`info.json` iucn → LC；`info.json` size → 最大 40 公分（全長），常見 34 公分（會改遊戲）；`info.json` social → 幼魚通常單獨；成魚沒寫；`sleep.json` mode → bury（弱）（會改遊戲）；`sleep.json` time → night（弱）（會改遊戲）

## 巴布亞硝水母 *Mastigias papua*（i3_mastigias）
- **缺口｜學名**：遊戲：Mastigias papua。資料：WoRMS 有效。但 2018 年的修訂把牠限定在熱帶西太平洋島嶼（巴布亞、帛琉、埃內韋塔克）；菲律賓、日本的多半是 M. albipunctata，日本的序列全部屬於後者。台灣名錄沒有這個種，GBIF 台灣 0 筆。遊戲以帛琉為樣本就對，放在台灣或日本就不對。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Mastigias%20papua?like=false&marine_only=false) [2](https://www.mapress.com/zt/article/view/zootaxa.4457.4.2) [3](https://www.mdpi.com/2673-1924/7/5/80) [4](https://api.taicol.tw/v2/taxon?scientific_name=Mastigias%20papua) [5](https://api.gbif.org/v1/occurrence/search?country=TW&limit=3&scientificName=Mastigias%20papua)
- **缺口｜深度**：遊戲：沒有資料。資料：白天 2.5 公尺以淺；完整範圍沒查到。[1](https://animaldiversity.org/accounts/Mastigias_papua)
- **缺口｜體型**：遊戲：最大 8 公分寬。資料：SeaLifeBase 8、ADW 3～8；水族館和維基寫平均約 10、可到 30。來源差很多。[1](https://www.sealifebase.se/summary/Mastigias-papua.html) [2](https://animaldiversity.org/accounts/Mastigias_papua) [3](https://aquariumofpacific.org/onlinelearningcenter/species/spotted_lagoon_jelly) [4](https://en.wikipedia.org/wiki/Spotted_jelly)
- **缺口｜行為：螫人**：遊戲：沒有反應、不罰。資料：單隻很輕；成群時敏感的人會癢、刺痛，ADW 寫可能起疹子、噁心。[1](https://aquariumofpacific.org/onlinelearningcenter/species/spotted_lagoon_jelly) [2](https://animaldiversity.org/accounts/Mastigias_papua)
- **資料修正**：`info.json` iucn → NE；`info.json` human → 單隻螫人很輕；大群時可能發癢、起疹子（弱）；`info.json` depth → 白天在 2.5 公尺以淺，日落後下沉（弱）；`info.json` depth_usual → 白天 0～2.5 公尺（弱）
- **規則建議（由 Ken 決定）**：夜潛時放在較深的水層，不是整隻不出現。原因：本種日落後下沉；深度數字沒查到。[1](https://www.sealifebase.se/summary/Mastigias-papua.html) [2](https://animaldiversity.org/accounts/Mastigias_papua)
- **規則建議（由 Ken 決定）**：如果場景改寫成台灣或日本，改用 Mastigias albipunctata。原因：修訂後這一帶是另一種。[1](https://www.mapress.com/zt/article/view/zootaxa.4457.4.2) [2](https://www.mdpi.com/2673-1924/7/5/80)

## 密點少棘胡椒鯛 *Diagramma pictum*（f3_slatey）
- **缺口｜體型**：遊戲：100（叉長），常見 55。資料：最大 100 是 FL、常見 55 是 TL，量法不同；澳洲博物館寫常見 45。[1](https://www.fishbase.se/summary/Diagramma-pictum.html) [2](https://australian.museum/learn/animals/fishes/painted-sweetlips-diagramma-pictum-thunberg-1792/)
- **缺口｜行為：單獨或成群**：遊戲：1～4 隻。資料：單獨或成群；白天成魚成群（亞種）。[1](https://www.fishbase.se/summary/Diagramma-pictum.html) [2](https://fishesofaustralia.net.au/home/species/450)
- **資料修正**：`info.json` human → 有吃了引起熱帶魚毒（ciguatera）的紀錄；`info.json` iucn → NE；`info.json` size → 最大 100 公分（叉長），常見 55 公分（全長）；`diel.json` conf → high；`diel.json` basis → 本種（澳洲亞種 labiosum）：成魚白天在礁坡和深潟湖成群、夜裡散開覓食；`diel.json` source → https://fishesofaustralia.net.au/home/species/450；`sleep.json` level → species（弱）；`sleep.json` source → https://www.honda.co.jp/fishing/picture-book/korodai/index.html（弱）；`sleep.json` note → 日本圖鑑：年輕的白天活動，老大的個體白天躲在岩棚或縫裡。澳洲亞種成魚白天成群停在礁坡、夜裡散開覓食（fishesofaustralia.net.au/home/species/450）。（弱）
- **規則建議（由 Ken 決定）**：白天改成較大的一群停著（數量由人決定），夜潛時散成單獨覓食。原因：亞種有白天成群、夜裡散開的描述。[1](https://fishesofaustralia.net.au/home/species/450)

## 球吻鼻魚 *Naso tonganus*（f3_bulbnoseunicorn）
- **缺口｜體型**：遊戲：最大 60（標準體長）。資料：FishBase 60 SL；澳洲魚類資料庫 60 TL。同一個數字、量法不同。[1](https://www.fishbase.se/summary/Naso-tonganus.html) [2](https://fishesofaustralia.net.au/home/species/2200)
- **資料修正**：`info.json` human → 無害；`info.json` iucn → LC

## 印度平鰺 *Carangoides ferdau*（f4_ferdau）
- **矛盾｜學名**：遊戲：Carangoides ferdau。資料：WoRMS 列為舊組合，現在的有效名是 Ferdauia ferdau，FishBase 也已改用。台灣名錄還沒跟上，仍用 Carangoides ferdau，中文名是「平線若鰺」，跟遊戲的「印度平鰺」不同。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Carangoides%20ferdau?like=false&marine_only=false) [2](https://www.fishbase.se/summary/Carangoides-ferdau.html) [3](https://api.taicol.tw/v2/taxon?scientific_name=Carangoides%20ferdau)
- **沒查到依據｜日夜活動**：遊戲：日夜都有（依據：同科）。資料：沒有研究；只有南非釣客說清晨和傍晚最好釣。[1](https://en.wikipedia.org/wiki/Blue_trevally)
- **矛盾｜食物**：遊戲：每 12～20 秒追鏽眼銀帶鯡（唯一獵物）。資料：主食是底棲蝦蟹和軟體動物，小魚只是偶爾；沒查到點名這種銀帶鯡。[1](https://www.fishbase.se/summary/Carangoides-ferdau.html) [2](https://fishesofaustralia.net.au/home/species/4260)
- **缺口｜體型**：遊戲：只寫最大 70 公分。資料：最大 70、常見 30（TL）。[1](https://www.fishbase.se/summary/Carangoides-ferdau.html)
- **缺口｜行為：跟著羊魚撿食**：遊戲：沒有。資料：夏威夷：跟著翻沙的羊魚或北梭魚吃剩的（維基引夏威夷圖鑑）。[1](https://en.wikipedia.org/wiki/Blue_trevally)
- **資料修正**：`info.json` sci → Ferdauia ferdau；`diel.json` sci → Ferdauia ferdau；`info.json` size → 最大 70 公分（全長），常見 30 公分（會改遊戲）；`info.json` iucn → LC
- **規則建議（由 Ken 決定）**：主食改成沙地上的蝦蟹、軟體動物，追小魚降成偶爾（冷卻時間拉長）。原因：來源一致寫小魚只是偶爾。[1](https://www.fishbase.se/summary/Carangoides-ferdau.html) [2](https://fishesofaustralia.net.au/home/species/4260)
- **規則建議（由 Ken 決定）**：跟著羊魚撿食（可用現有的 ride 機制，宿主為遊戲裡的羊魚）。原因：有本種紀錄，但在夏威夷、二手來源。[1](https://en.wikipedia.org/wiki/Blue_trevally)

## 單角革單棘魨 *Aluterus monoceros*（f5_unicornleatherjacket）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Aluterus-monoceros.html) [2](https://fishesofaustralia.net.au/home/species/792)
- **矛盾｜棲所／位置**：遊戲：礁石上方約 0.6～1.7 公尺。資料：FishBase：成魚幼魚都很少在礁附近看到，偶爾在陡坡旁的淺水；澳洲魚類資料庫：外礁，成魚也常在外海漂流物和水母下。[1](https://www.fishbase.se/summary/Aluterus-monoceros.html) [2](https://fishesofaustralia.net.au/home/species/792)
- **缺口｜食物**：遊戲：底棲生物。資料：底棲無脊椎動物；孟加拉灣的胃內容研究寫雜食，硬骨魚類占最大（優勢指數 43%）。[1](https://www.fishbase.se/summary/Aluterus-monoceros.html) [2](https://fishesofaustralia.net.au/home/species/792) [3](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_journals_2608020677)
- **缺口｜體型**：遊戲：只寫最大 76.2 公分。資料：最大 76.2、常見 40（TL）。[1](https://www.fishbase.se/summary/Aluterus-monoceros.html)
- **資料修正**：`info.json` human → 有吃了引起熱帶魚毒（ciguatera）的紀錄；`info.json` iucn → LC；`info.json` size → 最大 76.2 公分（全長），常見 40 公分（會改遊戲）；`info.json` depth → 1～80 公尺（FishBase）；1～120 公尺（澳洲魚類資料庫）；`info.json` diet → 底棲無脊椎動物；胃內容研究還有大量魚類
- **規則建議（由 Ken 決定）**：在礁區降低出現機率，多數改放在開闊水域的漂流物、海藻或水母下。原因：FishBase 寫很少在礁附近看到。[1](https://www.fishbase.se/summary/Aluterus-monoceros.html) [2](https://fishesofaustralia.net.au/home/species/792)

## 白帶胡椒鯛 *Plectorhinchus albovittatus*（f3_twostripesweetlips）
- **沒查到依據｜食物**：遊戲：飲食空白。資料：沒查到本種食性。[1](https://www.fishbase.se/summary/Plectorhinchus-albovittatus.html) [2](https://australian.museum/learn/animals/fishes/giant-sweetlips-plectorhinchus-albovittatus/)
- **矛盾｜行為：圖**：遊戲：規則文字寫「灰色身體帶幾條暗色縱紋」。資料：縱紋是幼魚和中間階段；成魚是深色斑駁、身體中間一塊寬而模糊的淡色直斑，鰭有黑邊。遊戲是 1 公尺的成魚。[1](https://reeflifesurvey.com/species/plectorhinchus-albovittatus/)
- **資料修正**：`info.json` human → 無害；`info.json` iucn → LC；`info.json` rules → 1～2 隻在礁石旁慢慢游；大型、深灰色斑駁身體、中間一塊模糊的淡色直斑、鰭有黑邊、厚嘴唇（弱）；`sleep.json` level → species（弱）；`sleep.json` where → 白天躲在礁溝較深的地方（弱）；`sleep.json` source → https://en.wikipedia.org/wiki/Plectorhinchus_albovittatus（弱）；`sleep.json` note → 維基百科：本種白天在礁上的溝（surge channel）較深處躲著；夜間覓食只查到同屬。（弱）
- **規則建議（由 Ken 決定）**：核對圖：成魚不要有縱紋。原因：縱紋是幼魚和中間階段的樣子。[1](https://reeflifesurvey.com/species/plectorhinchus-albovittatus/)

## 雪點擬鱸 *Parapercis millepunctata*（n32_blackdotsandperch）
- **缺口｜行為：睡法**：遊戲：沒查到。資料（同屬）：本種沒查到；同屬 P. cylindrica 夜裡停在固定的遮蔽處、體色改變。[1](https://researchonline.jcu.edu.au/33041/1/33041-stroud-1982-thesis.pdf)
- **沒查到依據｜食物**：遊戲：飲食空白。資料（同屬）：本種沒做食性分析；同屬吃多毛類、甲殼類，大型種也吃魚。[1](https://researchonline.jcu.edu.au/33041/1/33041-stroud-1982-thesis.pdf)
- **資料修正**：`info.json` iucn → LC；`diel.json` conf → high；`diel.json` basis → Stroud 1982 論文：研究的 9 種擬鱸全部白天活動，P. cephalopunctata 即本種的同物異名；`diel.json` source → https://researchonline.jcu.edu.au/33041/1/33041-stroud-1982-thesis.pdf

## 澳洲球形海綿 *Cinachyrella australiensis*（n45_cinachyrella）
- **缺口｜學名**：遊戲：Cinachyrella australiensis。資料：WoRMS 有效；印尼、菲律賓、新加坡、越南有紀錄，台灣有 2 件 2007 年標本（其中一件水深 18.7 公尺）。但分子資料顯示裡面可能藏著好幾個種。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Cinachyrella%20australiensis?like=false&marine_only=false) [2](https://zenodo.org/record/1473946/files/ZK_article_27546.pdf) [3](https://api.gbif.org/v1/occurrence/search?country=TW&limit=3&scientificName=Cinachyrella%20australiensis)
- **缺口｜棲所／位置**：遊戲：固著在礁上；棲地空白。資料：珊瑚礁、紅樹林、海水湖；常被沙泥蓋住。[1](https://zenodo.org/record/1473946/files/ZK_article_27546.pdf)
- **缺口｜體型**：遊戲：沒有資料（形狀、配色、大小都標 Claude 訂的 ※）。資料：球形、直徑 4～10 公分、活的時候鮮黃色，表面有很多小凹孔。遊戲畫的黃色球剛好對，可以改寫成有依據。[1](https://zenodo.org/record/1473946/files/ZK_article_27546.pdf)
- **資料修正**：`info.json` size → 最大 10 公分（直徑，一般 4～10 公分）（會改遊戲）；`info.json` iucn → NE；`info.json` habitat → 珊瑚礁、紅樹林、海水湖；常被沙泥蓋住；`info.json` other → 外觀：球形、活的時候鮮黃色，表面多毛刺和小凹孔；沾了沙泥看起來偏褐，有藻類時偏綠；`info.json` rules → 一顆固著在礁區底上不動；被摸不動；黃色圓球、表面有小凹孔

## 棘冠海星 *Acanthaster planci*（cots）
- **矛盾｜學名**：遊戲：Acanthaster planci。資料：WoRMS 和台灣名錄仍用 A. planci，且把 A. solaris 併入。但近年的論文把 A. planci 限定在北印度洋，太平洋和珊瑚三角（遊戲場景）寫成 A. cf. solaris，「cf.」表示還沒定案。[1](https://www.marinespecies.org/rest/AphiaRecordsByName/Acanthaster%20planci?like=false&marine_only=false) [2](https://www.marinespecies.org/rest/AphiaRecordsByName/Acanthaster%20solaris?like=false&marine_only=false) [3](https://api.taicol.tw/v2/taxon?scientific_name=Acanthaster%20planci) [4](https://researchonline.jcu.edu.au/82105/1/82105.pdf) [5](https://mapress.com/zt/article/download/zootaxa.5209.3.7/49079/55331)
- **矛盾｜棲所／位置**：遊戲：白天整隻趴在珊瑚上啃。資料：大堡礁整體約七成躲著，白天更多；大隻的比較常露出。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7032693) [2](https://www.sealifebase.se/summary/Acanthaster-planci.html)
- **缺口｜體型**：遊戲：只寫最大直徑 80 公分。資料：最大 80；大堡礁平均 31（10～56）、馬爾地夫平均 41；維基寫成體一般 25～35。用 80 當畫面大小會太大。[1](https://www.sealifebase.se/summary/Acanthaster-planci.html) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC7032693) [3](https://en.wikipedia.org/wiki/Crown-of-thorns_starfish)
- **缺口｜行為：大量出現**：遊戲：一次一隻。資料：平常單獨；爆發時每公頃 140～1000 隻。[1](https://en.wikipedia.org/wiki/Crown-of-thorns_starfish)
- **資料修正**：`info.json` size → 最大直徑 80 公分（常見 31 公分左右，大堡礁一處的平均）（會改遊戲）；`info.json` human → 棘有毒：劇痛數小時、流血、噁心、腫脹（弱）；`diel.json` basis → 本種（太平洋型）大堡礁觀察：早上約 14% 露在外面、夜裡約 52%；進食夜裡 65%、白天 13～27%；`diel.json` source → https://pmc.ncbi.nlm.nih.gov/articles/PMC7032693
- **規則建議（由 Ken 決定）**：白天多數改成躲在珊瑚下或縫裡，只有少數趴在外面；夜潛才爬出來。原因：大堡礁白天露出的比例低；馬爾地夫較高，所以不用全部藏起來。[1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7032693)
- **規則建議（由 Ken 決定）**：學名要不要改成 Acanthaster cf. solaris，由 Ken 決定；至少在備註寫明。原因：名錄還沒改，論文已改。[1](https://researchonline.jcu.edu.au/82105/1/82105.pdf) [2](https://mapress.com/zt/article/download/zootaxa.5209.3.7/49079/55331)

## 雙棘刺尻魚 *Centropyge bispinosa*（coralbeauty）
- **缺口｜深度**：遊戲：資料空白；程式用 0～60。資料：FishBase 0～60；澳洲魚類資料庫 5～50，維基寫多在陡坡附近。沒有「通常」的數字。[1](https://www.fishbase.se/summary/Centropyge-bispinosa.html) [2](https://fishesofaustralia.net.au/home/species/639) [3](https://www.wikiwand.com/en/articles/Centropyge_bispinosa)
- **缺口｜行為：被清潔**：遊戲：沒有。資料：蜥蜴島有被裂唇魚清潔的照片。[1](https://fishesofaustralia.net.au/home/species/639)
- **資料修正**：`info.json` human → 無害；`info.json` iucn → LC；`info.json` depth → 0～60 公尺（FishBase）；5～50 公尺（澳洲魚類資料庫）；`info.json` habitat → 潟湖和珊瑚茂盛的外礁坡、陡坡
- **規則建議（由 Ken 決定）**：加進裂唇魚的客人。原因：有本種被清潔的照片紀錄；遊戲的 client 只給巡游的大魚，懸停的魚要另外想。[1](https://fishesofaustralia.net.au/home/species/639)

## 月蝶魚 *Genicanthus lamarck*（lamarck）
- **沒查到依據｜日夜活動**：遊戲：只在白天（依據：同科）。資料：沒查到本種日夜活動的記載。[1](https://www.fishbase.se/summary/Genicanthus-lamarck.html) [2](https://fishesofaustralia.net.au/home/species/649)
- **缺口｜行為：雄雌外觀**：遊戲：全部同一張圖。資料：雄魚頭頂有黃斑、腹鰭黑、尾鰭絲很長；雌魚和幼魚最上面那條黑紋較寬。[1](https://fishesofaustralia.net.au/home/species/649)
- **資料修正**：`info.json` human → 無害；`info.json` iucn → LC
- **規則建議（由 Ken 決定）**：一群裡只有一隻畫成雄魚（黃頭頂、黑腹鰭、長尾絲），其他畫雌魚。原因：一雄多雌、雄雌外觀不同。[1](https://fishesofaustralia.net.au/home/species/649)

## 斜帶狐鯛 *Bodianus loxozonus*（n35_blackbelthog）
- **資料修正**：`info.json` iucn → LC

## 黑大咽齒鯛 *Macropharyngodon negrosensis*（n35_blackleopard）
- **沒查到依據｜棲所／位置**：遊戲：沙和珊瑚交界；夜裡鑽沙。資料（同屬）：棲地符合。鑽沙只有同屬：Hobson 只說「推測」在縫裡或沙裡，水族論壇說這一屬會鑽沙。[1](https://www.fishbase.se/summary/Macropharyngodon-negrosensis.html) [2](https://fishesofaustralia.net.au/home/species/2303) [3](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf) [4](https://forums.reefcentral.com/threads/wrasses-which-ones-bury.1434629)
- **缺口｜食物**：遊戲：飲食空白。資料：維基寫底棲小動物；同屬 M. geoffroy 主要吃小螺和有孔蟲。[1](https://en.wikipedia.org/wiki/Macropharyngodon_negrosensis) [2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **缺口｜行為：被靠近時上下擺動**：遊戲：沒有做（資料欄有寫）。資料：被靠近時奇怪地上下移動，可能用來干擾掠食者。[1](https://www.fishbase.se/summary/Macropharyngodon-negrosensis.html) [2](https://en.wikipedia.org/wiki/Macropharyngodon_negrosensis)
- **資料修正**：`info.json` iucn → LC；`info.json` diet → 底棲小動物（弱）
- **規則建議（由 Ken 決定）**：人靠近時先上下擺動再游開。原因：本種有名的反應，FishBase 有寫。[1](https://www.fishbase.se/summary/Macropharyngodon-negrosensis.html)

## 揚旛蝴蝶魚 *Chaetodon auriga*（threadfin）
- **缺口｜食物**：遊戲：多毛類、海葵、珊瑚蟲。資料：還有藻類；長期調查寫很少啃活珊瑚表面，主要吃多毛類等小型底棲動物。[1](https://www.fishbase.se/summary/Chaetodon-auriga.html) [2](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf) [3](https://link.springer.com/article/10.1007%2Fs00338-019-01792-x)
- **缺口｜深度**：遊戲：資料空白；程式用 0～60。資料：FishBase 0～60、ADW 1～35、澳洲魚類資料庫 1～40。沒有「通常」的數字。[1](https://www.fishbase.se/summary/Chaetodon-auriga.html) [2](https://animaldiversity.org/accounts/Chaetodon_auriga/) [3](https://fishesofaustralia.net.au/home/species/2375)
- **資料修正**：`info.json` human → 有吃了引起熱帶魚毒（ciguatera）的紀錄；`info.json` iucn → LC；`info.json` depth → 0～60 公尺（FishBase）；1～40 公尺（澳洲魚類資料庫）；`info.json` diet → 多毛類、海葵、珊瑚蟲、藻類；`diel.json` conf → high；`diel.json` basis → Hobson 1974、ADW：本種白天活動；`diel.json` source → https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf

## 摩鹿加雀鯛 *Pomacentrus moluccensis*（lemondamsel）
- **矛盾｜深度**：遊戲：資料空白；程式用 1～60，最常在 20.5 公尺。資料：FishBase 1～60；Reef Life Survey 和維基只到 14，並寫淺水的珊瑚叢很多。遊戲放得偏深。[1](https://www.fishbase.se/summary/Pomacentrus-moluccensis.html) [2](https://reeflifesurvey.com/species/pomacentrus-moluccensis/) [3](https://en.wikipedia.org/wiki/Pomacentrus_moluccensis)
- **資料修正**：`info.json` human → 無害；`info.json` iucn → LC；`info.json` depth → 1～60 公尺（FishBase）；1～14 公尺（Reef Life Survey）；`diel.json` conf → high；`diel.json` basis → FishBase：本種白天活動；Bosiger & McCormick 2014：幼魚中午覓食最多、晨昏減少；`diel.json` source → https://www.fishbase.se/summary/Pomacentrus-moluccensis.html
- **規則建議（由 Ken 決定）**：最常見深度往淺處移（14 公尺以淺）。原因：兩個來源只到 14 公尺；都沒有直接寫「通常」，所以是建議。[1](https://reeflifesurvey.com/species/pomacentrus-moluccensis/) [2](https://en.wikipedia.org/wiki/Pomacentrus_moluccensis)

## 瓦氏尖鼻魨 *Canthigaster valentini*（valentini）
- **缺口｜食物**：遊戲：絲狀藻。資料：絲狀綠藻紅藻和海鞘為主，還有少量珊瑚、苔蘚蟲、多毛類、棘皮、軟體動物。[1](https://www.fishbase.se/summary/Canthigaster-valentini.html) [2](https://fishesofaustralia.net.au/home/species/861)
- **缺口｜深度**：遊戲：沒有資料、不設限。資料：1～55，兩個來源一致；沒寫通常在幾公尺。[1](https://www.fishbase.se/summary/Canthigaster-valentini.html) [2](https://fishesofaustralia.net.au/home/species/861)
- **缺口｜行為：有毒**：遊戲：沒有。資料：皮和組織有河魨毒，吃了會中毒；吃魚的掠食者會避開牠的花色。[1](https://en.wikipedia.org/wiki/Valentin%27s_sharpnose_puffer) [2](https://www.fishbase.se/summary/Canthigaster-valentini.html) [3](https://pmc.ncbi.nlm.nih.gov/articles/PMC1691296)
- **缺口｜行為：跟擬態的單棘魨混群**：遊戲：沒有。資料：群裡約 5% 是擬態牠的鋸尾副革單棘魨（遊戲裡有這種魚）。[1](https://www.fishbase.se/summary/Canthigaster-valentini.html) [2](https://fishesofaustralia.net.au/home/species/861)
- **資料修正**：`info.json` human → 有毒，吃了會中毒；`info.json` iucn → LC；`info.json` depth → 1～55 公尺；`info.json` diet → 絲狀綠藻和紅藻、海鞘；少量珊瑚、苔蘚蟲、多毛類、棘皮動物、軟體動物；`diel.json` conf → high（弱）；`diel.json` basis → 維基百科：本種白天活動；同屬 C. jactator 白天活動（Hobson 1974）（弱）；`diel.json` source → https://en.wikipedia.org/wiki/Valentin%27s_sharpnose_puffer（弱）
- **規則建議（由 Ken 決定）**：深度設成 1～55 公尺。原因：FishBase 和澳洲魚類資料庫一致。[1](https://www.fishbase.se/summary/Canthigaster-valentini.html) [2](https://fishesofaustralia.net.au/home/species/861)
- **規則建議（由 Ken 決定）**：偶爾讓一隻鋸尾副革單棘魨混在牠的群裡。原因：來源寫約占 5%。[1](https://www.fishbase.se/summary/Canthigaster-valentini.html)

## 腋斑狐鯛 *Bodianus axillaris*（n32_axilhog）
- **缺口｜行為：幼魚當清潔魚**：遊戲：資料欄有寫，遊戲沒做；圖畫的正是幼魚和雌魚的花色。資料：幼魚會替別的魚清寄生蟲，成魚偶爾也會。沒查到點名的客人。[1](https://www.fishbase.se/summary/Bodianus-axillaris.html) [2](https://fishesofaustralia.net.au/home/species/210) [3](https://en.wikipedia.org/wiki/Bodianus_axillaris)
- **資料修正**：`info.json` iucn → LC；`info.json` size → 最大 20 公分（標準體長）
- **規則建議（由 Ken 決定）**：加上 cleaner（遊戲的中胸狐鯛已有）；客人名單要先查到來源。原因：本種有清潔行為；客人沒查到點名紀錄。[1](https://www.fishbase.se/summary/Bodianus-axillaris.html) [2](https://fishesofaustralia.net.au/home/species/210)

## 霍氏岩蝦 *Ancylomenes holthuisi*（n33_holthuisi）
- **沒查到依據｜日夜活動**：遊戲：日夜都有（沒有資料）。資料：沒查到本種日夜活動的記載。[1](https://www.sealifebase.se/summary/Ancylomenes-holthuisi.html) [2](https://repository.naturalis.nl/pub/317640/ZV1983205001.pdf)
- **沒查到依據｜食物**：遊戲：飲食空白。資料：沒查到食性；有清潔紀錄。[1](https://www.sealifebase.se/summary/Ancylomenes-holthuisi.html) [2](https://repository.naturalis.nl/pub/802224/Horka-2018-Multiple-origins-and-strong-phenotypic-convergence-A.pdf)
- **缺口｜體型**：遊戲：沒有資料。資料：頭胸甲長 2.7～7 公釐（不是全長）；全長沒查到。[1](https://decapoda.nhm.org/pdfs/23117/23117.pdf) [2](https://repository.naturalis.nl/pub/317640/ZV1983205001.pdf)
- **缺口｜行為：清潔魚**：遊戲：沒有。資料：2018 年的演化論文列為有清潔行為（有替狗母魚清潔的照片）；較早的日本研究沒親眼看到清潔。[1](https://repository.naturalis.nl/pub/802224/Horka-2018-Multiple-origins-and-strong-phenotypic-convergence-A.pdf) [2](https://decapoda.nhm.org/pdfs/23117/23117.pdf)
- **資料修正**：`info.json` iucn → NE；`info.json` social → 通常一個海葵一隻；水母上最多紀錄 8 隻；`info.json` rules → 單獨住在海葵上；被摸會縮進海葵觸手裡一下；透明身體、背上一塊白黃 V 字斑、紫色腳尖
- **規則建議（由 Ken 決定）**：加上 cleaner，客人只放狗母魚類（要先對到精確的種）。原因：論文照片裡的客人是 Synodus sp.，沒有到種。[1](https://repository.naturalis.nl/pub/802224/Horka-2018-Multiple-origins-and-strong-phenotypic-convergence-A.pdf)

## 背斑盔魚 *Coris dorsomacula*（n35_spotbackcoris）
- **沒查到依據｜棲所／位置**：遊戲：礁緣碎石和沙地；夜裡鑽沙。資料（同屬）：棲地符合。鑽沙只有同屬：Hobson 對 C. gaimard 只說「推測」鑽沙或躲縫。[1](https://www.fishbase.se/summary/Coris-dorsomacula.html) [2](https://fishesofaustralia.net.au/home/species/2284) [3](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **沒查到依據｜食物**：遊戲：飲食空白。資料（同屬）：沒查到本種食性；同屬 C. gaimard 吃沙裡的軟體動物等。[1](https://www.fishbase.se/summary/Coris-dorsomacula.html) [2](https://fishesofaustralia.net.au/home/species/2284) [3](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1974/724/hobson.pdf)
- **矛盾｜體型**：遊戲：最大 38 公分。資料：FishBase、澳洲魚類資料庫 38；澳洲博物館 22、Reef Life Survey 20。差快一倍，38 很可疑。[1](https://www.fishbase.se/summary/Coris-dorsomacula.html) [2](https://fishesofaustralia.net.au/home/species/2284) [3](https://australian.museum/learn/animals/fishes/pinklined-wrasse-coris-dorsomacula/) [4](https://reeflifesurvey.com/species/coris-dorsomacula/)
- **資料修正**：`info.json` iucn → LC；`info.json` size → 最大 22 公分（澳洲博物館）；FishBase 寫 38 公分，待查（弱）（會改遊戲）

## 總表

| 生物 | 矛盾 | 沒查到依據 | 建議考慮拿掉 | 缺口 | 資料修正（強／弱） | 規則建議 |
|---|---|---|---|---|---|---|
| 高體擬花鮨 | 1 | 2 | 0 | 2 | 4／0 | 2 |
| 杜氏刺尾鯛 | 2 | 0 | 0 | 0 | 3／0 | 1 |
| 多變燕尾似海牛 | 2 | 0 | 0 | 4 | 2／4 | 2 |
| 華麗光纓蟲 | 1 | 1 | 1 | 2 | 2／1 | 1 |
| 雙斑海豬魚 | 0 | 2 | 0 | 1 | 2／0 | 0 |
| 環紋全裸鸚鯛 | 0 | 2 | 0 | 4 | 3／2 | 0 |
| 巴布亞硝水母 | 0 | 0 | 0 | 4 | 1／3 | 2 |
| 密點少棘胡椒鯛 | 0 | 0 | 0 | 2 | 6／3 | 1 |
| 球吻鼻魚 | 0 | 0 | 0 | 1 | 2／0 | 0 |
| 印度平鰺 | 2 | 1 | 0 | 2 | 4／0 | 2 |
| 單角革單棘魨 | 1 | 1 | 0 | 2 | 5／0 | 1 |
| 白帶胡椒鯛 | 1 | 1 | 0 | 0 | 2／5 | 1 |
| 雪點擬鱸 | 0 | 1 | 0 | 1 | 4／0 | 0 |
| 澳洲球形海綿 | 0 | 0 | 0 | 3 | 5／0 | 0 |
| 棘冠海星 | 2 | 0 | 0 | 2 | 3／1 | 2 |
| 雙棘刺尻魚 | 0 | 0 | 0 | 2 | 4／0 | 1 |
| 月蝶魚 | 0 | 1 | 0 | 1 | 2／0 | 1 |
| 斜帶狐鯛 | 0 | 0 | 0 | 0 | 1／0 | 0 |
| 黑大咽齒鯛 | 0 | 1 | 0 | 2 | 1／1 | 1 |
| 揚旛蝴蝶魚 | 0 | 0 | 0 | 2 | 7／0 | 0 |
| 摩鹿加雀鯛 | 1 | 0 | 0 | 0 | 6／0 | 1 |
| 瓦氏尖鼻魨 | 0 | 0 | 0 | 4 | 4／3 | 2 |
| 腋斑狐鯛 | 0 | 0 | 0 | 1 | 2／0 | 1 |
| 霍氏岩蝦 | 0 | 2 | 0 | 2 | 3／0 | 1 |
| 背斑盔魚 | 1 | 2 | 0 | 0 | 1／1 | 0 |
| **合計** | 14 | 17 | 1 | 44 | 79／24 | 23 |

## 最重要的發現

1. **棘冠海星**：近年論文把 *Acanthaster planci* 限定在北印度洋，太平洋和珊瑚三角的寫成 *A. cf. solaris*；WoRMS 和台灣名錄還沒改。大堡礁白天多半躲著（早上約 14% 露出、夜裡約 52%），遊戲白天都趴在外面。畫面大小用 80 公分，但野外平均約 31 公分。
2. **印度平鰺改名**：有效名是 *Ferdauia ferdau*。主食是底棲蝦蟹和軟體動物，小魚只是偶爾，遊戲卻只讓牠一直追銀帶鯡。台灣名錄的中文名是「平線若鰺」。
3. **杜氏刺尾鯛日夜的來源互相衝突**：FishBase 寫白天活動；大堡礁追蹤發現白天待在遮蔽處、傍晚離開。遊戲讓牠夜裡塞在珊瑚裡睡，要由人決定。
4. **巴布亞硝水母**：修訂後只在巴布亞、帛琉等熱帶西太平洋島嶼；日本的是 *M. albipunctata*，菲律賓也有這一型，台灣沒有本種紀錄。遊戲以帛琉為樣本，現在的學名可以留。
5. **多變燕尾似海牛放錯地方、也太小**：多數紀錄在沙地，遊戲放在礁石上；體長約 7 公分，遊戲寫 3。
6. **白帶胡椒鯛的外觀文字寫成幼魚**：縱紋是幼魚和中間階段的，成魚是深色斑駁、中間一塊淡色直斑。
7. **高體擬花鮨的紅斑位置不對**：雄魚的紅斑在背鰭約三分之二處，遊戲畫在最前端。
8. **單角革單棘魨很少在礁附近**（FishBase）；多在漂流物、海藻、水母下。澳洲魚類資料庫則寫外礁，兩邊不完全一樣。
9. **摩鹿加雀鯛放得太深**：遊戲最常在 20.5 公尺，兩個來源只到 14 公尺。瓦氏尖鼻魨沒有深度限制，來源是 1～55 公尺。
10. **華麗光纓蟲被摸應該會縮回**：遊戲寫沒反應，睡眠資料卻寫會縮回；博物館頁面有同屬的描述，本種沒有直接寫。

另外有兩種可以拿掉「Claude 訂的」標記：澳洲球形海綿（黃色圓球、4～10 公分有論文）、霍氏岩蝦（通常一個海葵一隻有論文）。

## 沒辦法確認的

- 日夜活動沒有本種來源，也沒有同屬來源：高體擬花鮨、環紋全裸鸚鯛、單角革單棘魨、月蝶魚、霍氏岩蝦；印度平鰺只有釣客的說法。
- 三種隆頭魚（雙斑海豬魚、黑大咽齒鯛、背斑盔魚）夜裡鑽沙：Hobson 1974 對同屬只用「推測」，不是看到的。遊戲的睡眠資料寫得比來源肯定。
- 「最常見深度」：FishBase 有寫「通常」的只有杜氏刺尾鯛、雙斑海豬魚、密點少棘胡椒鯛、斜帶狐鯛、黑大咽齒鯛、腋斑狐鯛，遊戲都已經有了。巴布亞硝水母另有白天 2.5 公尺以淺。其他沒查到。
- 腋斑狐鯛和霍氏岩蝦的清潔客人：都沒有點名到種的紀錄。
- 單角革單棘魨的食性論文原文打不開，只讀到圖書館目錄的摘要。Kramer 2015 的隆頭魚食性論文打不開。
- 擬鱸和 Hobson 的論文很長，只讀了一部分；沒有提到的不代表整篇都沒有。
- IUCN 狀態是從 FishBase／SeaLifeBase 頁面抄的，沒有直接開紅皮書。
- 中文名只查了棘冠海星、印度平鰺、球吻鼻魚、霍氏岩蝦、巴布亞硝水母。

## 要人工核對

- 背斑盔魚的最大體長：38（FishBase、澳洲魚類資料庫）或 20～22（澳洲博物館、Reef Life Survey）。
- 高體擬花鮨紅斑的位置、白帶胡椒鯛成魚的花色：只有 Reef Life Survey 的文字，請對照照片。
- 棘冠海星露出和進食的百分比；杜氏刺尾鯛的追蹤結果。
- 巴布亞硝水母的大小：8、10 或 30 公分。
- 球吻鼻魚的 60 公分是標準體長還是全長。
