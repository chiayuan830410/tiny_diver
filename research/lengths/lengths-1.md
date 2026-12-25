# 體長盤點 1（第 1～6 組，97 種）

「畫出來」＝程式實際用的公分數：常見值直接用，只有最大值的 × 0.62。TL 全長、SL 標準體長（不含尾鰭）、FL 叉長、DW 盤寬、NG 來源沒標。
建議文字都用跟 `tools/sizes.ts` 一樣的規則試解析過，得到的就是「新」那一欄。還沒改任何遊戲檔案。

## 建議改（26 種）

| key | 生物 | 現在（量的是） | 新 | 畫出來 | 原因 | 建議文字 | 信心 | 來源 |
|---|---|---|---|---|---|---|---|---|
| turtle | 綠蠵龜 | 90 常見（背甲長 CL） | 108 常見 | 90 → 108 | 90 是背甲長，不含頭。找不到頭到尾的全長；FAO 寫頭長約背甲長的 20%，90 × 1.2 = 108（沒算脖子和尾巴，所以偏保守） | 成體全長約 108 公分（推算：背甲長加頭長）；背甲最大 105 公分，常見 90 公分 | inferred | [1](https://www.sealifebase.se/summary/Chelonia-mydas.html) [2](https://fao.org/docrep/pdf/009/t0244e/T0244E04.pdf) |
| hawksbill | 玳瑁 | 80 常見（背甲長 CL） | 102 常見 | 80 → 102 | 80 是背甲長，不含頭。找不到頭到尾的全長；FAO 寫頭長平均是背甲長的 27.6%，80 × 1.276 = 102（沒算脖子和尾巴） | 成體全長約 102 公分（推算：背甲長加頭長）；最大背甲長 90 公分，常見 80 公分，最重 120 公斤 | inferred | [1](https://www.sealifebase.se/summary/Eretmochelys-imbricata.html) [2](https://www.fao.org/docrep/pdf/009/t0244e/T0244E05.pdf) |
| manta | 阿氏前口蝠鱝 | 450 最大（盤寬 DW） | 325 常見 | 279 → 325 | 沒有常見值，現在用最大 × 0.62 = 279。維基寫一般 3～3.5 公尺。盤寬就是長邊：盤寬是盤長的 2.2～2.4 倍、完整尾巴約盤長的 123%，全長 ≈ 盤寬的 0.93～1.01 倍（FishBase 的比例算的） | 盤寬常見 325 公分（一般 300～350 的中間）；最大 450 公分（形態段寫約 550 公分） | checked-in-source（只有維基） | [1](https://www.fishbase.se/summary/Mobula-alfredi.html) [2](https://en.wikipedia.org/wiki/Reef_manta_ray) [3](https://fishbase.ca/summary/Manta-alfredi) |
| n42_oceanicmanta | 雙吻前口蝠鱝 | 910 最大（盤寬 DW） | 450 常見 | 564.2 → 450 | 來源有常見盤寬 450，info.json 漏了。盤寬就是長邊：體盤寬是體盤長的 2.2 倍，尾巴比盤寬短（佛羅里達博物館） | 盤寬最大 910 公分，常見 450 公分 | checked-in-source | [1](https://www.fishbase.se/summary/Mobula-birostris.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/manta-ray) |
| sperm | 抹香鯨 | 2400 最大（TL） | 1600 常見 | 1488 → 1600 | 2400 比其他來源大很多。NOAA：雄約 52 呎（1585）；維基：雄平均 16 公尺、雌 11 公尺，準確量過最大 20.7 公尺 | 雄性最大 2400 公分，雌性 1200 公分；雄性成體約 1600 公分，雌性約 1100 公分 | checked-in-source | [1](https://www.sealifebase.se/summary/Physeter-macrocephalus.html) [2](https://www.fisheries.noaa.gov/species/sperm-whale) [3](https://en.wikipedia.org/wiki/Sperm_whale) |
| mola | 翻車魨 | 333 最大（TL） | 250 常見 | 206.5 → 250 | 333 是全長，但這種魚的長邊是背鰭尖到臀鰭尖的高度（遊戲的圖也是高大於寬）。維基：成體平均長 1.8 公尺、上下鰭尖距 2.5 公尺 | 成體上下鰭尖距約 250 公分，平均全長 180 公分；最大 333 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Mola-mola.html) [2](https://en.wikipedia.org/wiki/Ocean_sunfish) |
| bull | 低鰭真鯊 | 360 最大（TL） | 260 常見 | 223.2 → 260 | 來源有常見 260，info.json 漏了 | 最大 360 公分（雌魚 400 公分），常見 260 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Carcharhinus-leucas.html) |
| ray | 藍斑條尾魟 | 35 最大（盤寬 DW） | 70 最大 | 21.7 → 43.4 | 35 是盤寬，不含尾巴。全長約 70（FishBase、佛羅里達博物館；維基寫 80）。sizes.ts 抓了「盤寬最大 35」，沒抓後面的「全長約 70」 | 全長最大 70 公分；盤寬最大 35 公分 | checked-in-source | [1](https://www.fishbase.se/summary/Taeniura-lymma.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/bluespotted-ribbontail-ray) [3](https://en.wikipedia.org/wiki/Bluespotted_ribbontail_ray) |
| eagle | 眼斑鷂鱝 | 180 常見（盤寬 DW） | 480 常見 | 180 → 480 | 180 是盤寬，這一種的尾巴比盤寬長很多。只有最大值的全長：880（FishBase、澳洲博物館）；常見大小的全長沒有來源，照最大值的比例換算：880÷350～880÷300，得 453～528，取 FAO 的 880÷330 → 480。畫的時候身體只佔長邊的約 38% | 成體全長約 480 公分（推算，含完整尾巴）；體盤寬最大 3 公尺，常見 1.8 公尺 | inferred | [1](https://www.fishbase.se/summary/Aetobatus-ocellatus.html) [2](https://australian.museum/learn/animals/fishes/white-spotted-eagle-ray-aetobatus-narinari-euphrasen-1790/) [3](https://www.fao.org/4/x2401e/x2401e12.pdf) |
| snake | 黃唇青斑海蛇 | 150 最大（TL） | 125 常見 | 93 → 125 | ADW 寫平均 125；維基寫雌平均全長 142、雄 87.5。雌雄差很多 | 最大 150 公分，成體平均 125 公分（雌約 142～150、雄約 75～100） | checked-in-source | [1](https://www.sealifebase.se/summary/Laticauda-colubrina.html) [2](https://animaldiversity.org/accounts/Laticauda_colubrina/) [3](https://en.wikipedia.org/wiki/Yellow-lipped_sea_krait) |
| jack | 六帶鰺 | 60 常見（叉長 FL） | 69 常見 | 60 → 69 | 60 是叉長。FishBase 有兩條換算：1.084 FL → 65、0.650 + 1.140 FL → 69，取後者（跟無齒鰺的 1.163 較接近） | 常見全長 69 公分（由叉長 60 換算）；最大 120 公分（全長） | computed-from-source | [1](https://www.fishbase.se/summary/Caranx-sexfasciatus.html) [2](https://www.fishbase.se/popdyn/LLRelationshipList.php?ID=1917&GenusName=Caranx&SpeciesName=sexfasciatus&fc=314) |
| golden | 無齒鰺 | 75 常見（叉長 FL） | 87 常見 | 75 → 87 | 75 是叉長，info.json 沒標，也漏了最大 120。FishBase 換算 TL = 1.163 FL → 87.2 | 常見全長 87 公分（由叉長 75 換算）；最大 120 公分（全長） | computed-from-source | [1](https://www.fishbase.se/summary/Gnathanodon-speciosus.html) [2](https://www.fishbase.se/popdyn/LLRelationshipList.php?ID=4464&GenusName=Gnathanodon&SpeciesName=speciosus&fc=314) |
| cobia | 海鱺 | 200 最大（TL） | 110 常見 | 124 → 110 | 來源有常見 110，info.json 漏了 | 最大 200 公分，常見 110 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Rachycentron-canadum.html) |
| bcuda | 巴拉金梭魚 | 200 最大（TL） | 140 常見 | 124 → 140 | 來源有常見 140，info.json 漏了 | 最大 200 公分，常見 140 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Sphyraena-barracuda.html) |
| dogtooth | 裸鰆 | 248 最大（叉長 FL） | 190 常見 | 153.8 → 190 | 來源有常見 190，info.json 漏了；248 是叉長（換成全長約 272） | 最大 248 公分（叉長），常見 190 公分（來源沒標量法） | checked-in-source | [1](https://www.fishbase.se/summary/Gymnosarda-unicolor.html) [2](https://www.fishbase.se/popdyn/LLRelationshipList.php?ID=106&GenusName=Gymnosarda&SpeciesName=unicolor&fc=416) |
| remora | 長印魚 | 66 常見（標準體長 SL） | 76 常見 | 66 → 76 | 66 是標準體長，不含尾鰭。FishBase 換算 SL = 0.864 TL（57～90 公分的個體）→ 76.4 | 常見全長 76 公分（由標準體長 66 換算）；最大 110 公分（全長） | computed-from-source | [1](https://www.fishbase.se/summary/Echeneis-naucrates.html) [2](https://www.fishbase.se/popdyn/LLRelationshipList.php?ID=2467&GenusName=Echeneis&SpeciesName=naucrates&fc=313) |
| honeycomb | 大斑裸胸鯙 | 300 最大（TL） | 200 常見 | 186 → 200 | Nausicaá 水族館寫平均約 2 公尺，FishBase 沒有常見值 | 最大 300 公分，常見 200 公分 | checked-in-source | [1](https://www.fishbase.se/summary/Gymnothorax-favagineus.html) [2](https://www.nausicaa.fr/fr/ma-visite/animaux/la-murene-leopard) |
| f2_undulatedmoray | 波紋裸胸鯙 | 150 最大（TL） | 120 常見 | 93 → 120 | Fishipedia 寫平均 120（只有這一個來源），FishBase、DORIS 只有最大 150 | 最大 150 公分，常見 120 公分 | checked-in-source | [1](https://www.fishbase.se/summary/Gymnothorax-undulatus.html) [2](https://www.fishipedia.fr/fr/poissons/gymnothorax-undulatus) [3](https://doris.ffessm.fr/Especes/Gymnothorax-undulatus-Murene-ondulante-1642) |
| bump | 隆頭鸚哥魚 | 70 常見（標準體長 SL） | 82.5 常見 | 70 → 82.5 | 70 是標準體長。FishBase 換算 TL = 1.178 SL → 82.5 | 常見全長 82.5 公分（由標準體長 70 換算）；最大 130 公分（全長），最重 46 公斤 | computed-from-source | [1](https://www.fishbase.se/summary/Bolbometopon-muricatum.html) [2](https://www.fishbase.se/popdyn/LLRelationshipList.php?ID=5537&GenusName=Bolbometopon&SpeciesName=muricatum&fc=364) |
| giantgr | 鞍帶石斑魚 | 270 最大（TL） | 190 常見 | 167.4 → 190 | 來源有常見 190，info.json 漏了 | 最大 270 公分，常見 190 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Epinephelus-lanceolatus.html) |
| coraltrout | 花斑刺鰓鮨 | 35 常見（標準體長 SL） | 43 常見 | 35 → 43 | 35 是標準體長（FishBase）。換算 TL = 1.182～1.292 SL → 41～45，取 1.23 → 43。維基把同一個 35 寫成全長，兩邊不一致 | 常見全長 43 公分（由標準體長 35 換算）；最大標準長 120 公分 | computed-from-source | [1](https://www.fishbase.se/summary/Plectropomus-leopardus.html) [2](https://www.fishbase.se/popdyn/LLRelationshipList.php?ID=4826&GenusName=Plectropomus&SpeciesName=leopardus&fc=798) [3](https://en.wikipedia.org/wiki/Leopard_coral_grouper) |
| peacock | 斑點九刺鮨 | 60 最大（TL） | 40 常見 | 37.2 → 40 | 來源有常見 40，info.json 漏了 | 最大 60 公分，常見 40 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Cephalopholis-argus.html) |
| birdwrasse | 雜色尖嘴魚 | 30 最大（標準體長 SL） | 32 最大 | 18.6 → 19.8 | 30 是標準體長（FishBase）；澳洲魚類資料庫最大 32 全長 | 最大 32 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Gomphosus-varius.html) [2](https://fishesofaustralia.net.au/Home/species/2288) |
| lyretail | 星鱠 | 83 最大（TL） | 75 常見 | 51.5 → 75 | 來源有常見 75，info.json 漏了。75 很接近最大的 83，照規則用但數字偏高 | 最大 83 公分，常見 75 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Variola-louti.html) [2](https://fishesofaustralia.net.au/home/species/4521) |
| maroon | 棘頰海葵魚 | 17 最大（TL） | 13 常見 | 10.5 → 13 | 來源有常見 13，info.json 漏了；13 是標準體長，全長換算表沒打開，所以還會略小。澳洲魚類資料庫最大只寫 16 全長 | 最大 17 公分（全長），常見 13 公分（標準體長） | checked-in-source（13 是 SL；TL 沒查到） | [1](https://www.fishbase.se/summary/Premnas-biaculeatus.html) [2](https://fishesofaustralia.net.au/home/species/378) |
| humbug | 三帶圓雀鯛 | 10 最大（TL） | 6 常見 | 6.2 → 6 | 來源有常見 6，info.json 漏了（影響很小） | 最大 10 公分，常見 6 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Dascyllus-aruanus.html) |

## 來源互相矛盾或只有範圍，要 Ken 決定（9 種）

| key | 生物 | 現在（量的是） | 新 | 畫出來 | 原因 | 建議文字 | 信心 | 來源 |
|---|---|---|---|---|---|---|---|---|
| dolphin | 長吻飛旋海豚 | 240 最大（TL） | 183 常見 | 148.8 → 183 | 來源只有範圍：Gray 亞種成年雄 5.2～6.8 呎（158～207）、雌 4.6～6.7 呎（140～204）（NOAA）。取中間當常見要 Ken 同意 | 雄性最大 240 公分、雌性 200 公分，最重 77 公斤；雄性成體 183 公分（158～207 的中間） | checked-in-source | [1](https://www.sealifebase.se/summary/Stenella-longirostris.html) [2](https://www.fisheries.noaa.gov/species/spinner-dolphin) |
| orca | 虎鯨 | 980 最大（TL） | 700 常見 | 607.6 → 700 | 來源只有範圍：雄 600～800、雌 500～700（維基）。取範圍中間當常見要 Ken 同意 | 雄性最大 980 公分，雌性 850 公分；雄性成體 700 公分（一般 600～800 的中間） | checked-in-source | [1](https://www.sealifebase.se/summary/Orcinus-orca.html) [2](https://en.wikipedia.org/wiki/Orca) |
| tiger | 鼬鯊 | 500 常見（TL） | 375 常見 | 500 → 375 | 來源互相矛盾：FishBase 常見 500；佛羅里達博物館常見 325～425、最大 550 | 最大 750 公分（全長），常見 375 公分（325～425 的中間） | checked-in-source | [1](https://www.fishbase.se/summary/Galeocerdo-cuvier.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/tiger-shark/) |
| hammer | 路易氏雙髻鯊 | 360 常見（TL） | 250 常見 | 360 → 250 | 來源互相矛盾：FishBase 常見 360；維基寫成熟雄魚 150～180、雌魚約 250 | 最大 430 公分，常見 250 公分（全長；成熟雌魚） | checked-in-source | [1](https://www.fishbase.se/summary/Sphyrna-lewini.html) [2](https://en.wikipedia.org/wiki/Scalloped_hammerhead) |
| zebra | 大尾虎鯊 | 354 最大（TL） | 250 最大 | 219.5 → 155 | 來源互相矛盾：FishBase、澳洲魚類資料庫最大 354；維基寫 250，說 350 那筆沒有證實 | 最大 250 公分（全長），出生 20～26 公分 | checked-in-source | [1](https://www.fishbase.se/summary/Stegostoma-tigrinum.html) [2](https://en.wikipedia.org/wiki/Zebra_shark) [3](https://fishesofaustralia.net.au/home/species/1978) |
| bicolor | 斑點鯨鸚哥魚 | 80 最大（標準體長 SL） | 98.6 最大 | 49.6 → 61.1 | 80 是標準體長（FishBase），換算 SL = −0.245 + 0.814 TL → 98.6；但澳洲魚類資料庫只寫超過 70（沒標量法），80 本身可能偏大 | 最大 98.6 公分（全長，由標準體長 80 換算） | computed-from-source | [1](https://www.fishbase.se/summary/Cetoscarus-ocellatus.html) [2](https://www.fishbase.se/popdyn/LLRelationshipList.php?ID=66097&GenusName=Cetoscarus&SpeciesName=ocellatus&fc=362) [3](https://fishesofaustralia.net.au/home/species/390) |
| moonwrasse | 新月錦魚 | 45 最大（TL） | 32 最大 | 27.9 → 19.8 | 來源互相矛盾：FishBase 45；澳洲魚類資料庫 32 全長、澳洲博物館 30 | 最大 32 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Thalassoma-lunare.html) [2](https://fishesofaustralia.net.au/home/species/286) [3](https://australian.museum/learn/animals/fishes/moon-wrasse-thalassoma-lunare/) |
| emperor | 背紋蓋刺魚 | 40 最大（標準體長 SL） | 45 最大 | 24.8 → 27.9 | FishBase 40 是標準體長（SL = 0.882 TL → 45）；澳洲魚類資料庫寫最大 38 全長，互相矛盾 | 最大 45 公分（全長，由標準體長 40 換算） | computed-from-source | [1](https://www.fishbase.se/summary/Pomacanthus-imperator.html) [2](https://www.fishbase.se/popdyn/LLRelationshipList.php?ID=6504&GenusName=Pomacanthus&SpeciesName=imperator&fc=460) [3](https://fishesofaustralia.net.au/Home/species/653) |
| koran | 疊波蓋刺魚 | 40 最大（標準體長 SL） | 45 最大 | 24.8 → 27.9 | 40 是標準體長（FishBase、澳洲魚類資料庫一致），全長沒查到；借同屬的背紋蓋刺魚比例（0.835～0.882）→ 45～48 | 最大 45 公分（全長，照近緣種推算） | inferred | [1](https://www.fishbase.se/summary/Pomacanthus-semicirculatus.html) [2](https://fishesofaustralia.net.au/home/species/655) [3](https://www.fishbase.se/popdyn/LLRelationshipList.php?ID=6504&GenusName=Pomacanthus&SpeciesName=imperator&fc=460) |

## 只補量法的說明，數字不變（7 種）

| key | 生物 | 現在（量的是） | 新 | 畫出來 | 原因 | 建議文字 | 信心 | 來源 |
|---|---|---|---|---|---|---|---|---|
| silvertip | 白邊鰭真鯊 | 200 常見（來源沒標量法（NG）） | 200 常見 | 200 → 200 | 數字不動 | 常見 200 公分（來源沒標量法），最大 300 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Carcharhinus-albimarginatus.html) |
| blotchedray | 邁氏擬條尾魟 | 330 最大（TL） | 330 最大 | 204.6 → 204.6 | 330 是全長，數字不動；補上盤寬給畫圖用（身體約佔長邊 55%） | 最大 330 公分（全長，含尾巴），盤寬最大 180 公分 | checked-in-source | [1](https://www.fishbase.se/summary/Taeniurops-meyeni.html) [2](https://fish.gov.au/docs/SharkReport/2023_FRDC_Taeniurops_meyeni_Final.pdf) [3](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/blotched-fantail-ray/) |
| sail | 雨傘旗魚 | 270 常見（TL） | 270 常見 | 270 → 270 | 用到的 270 是全長（佛羅里達博物館：全長含長喙和尾鰭），數字不動；只是現在的文字看起來像叉長。那裡寫南佛州多為 173～229，270 偏大型 | 最大 348 公分（叉長），常見 270 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Istiophorus-platypterus.html) [2](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/istiophorus-platypterus) |
| bluefin | 藍鰭鰺 | 60 常見（TL） | 60 常見 | 60 → 60 | 數字不動，補量法 | 常見 60 公分（全長），最大 117 公分（叉長） | checked-in-source | [1](https://www.fishbase.se/summary/Caranx-melampygus.html) |
| spanish | 康氏馬加鰆 | 120 常見（TL） | 120 常見 | 120 → 120 | 數字不動，補量法 | 最大 240 公分（叉長）、常見 120 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Scomberomorus-commerson.html) |
| napo | 曲紋唇魚 | 60 常見（TL） | 60 常見 | 60 → 60 | 數字不動，補量法 | 最大 229 公分（標準長），常見 60 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Cheilinus-undulatus.html) |
| regal | 雙棘甲尻魚 | 25 最大（標準體長 SL） | 25 最大 | 15.5 → 15.5 | FishBase 寫 25 標準體長、澳洲魚類資料庫寫 25 全長，同一個數字、量法不同；數字不動 | 最大 25 公分（全長） | checked-in-source | [1](https://www.fishbase.se/summary/Pygoplites-diacanthus.html) [2](https://fishesofaustralia.net.au/home/species/658) [3](https://www.fishbase.se/popdyn/LLRelationshipList.php?ID=6572&GenusName=Pygoplites&SpeciesName=diacanthus&fc=460) |

## 沒查證到的

- **黃鰭鮪（tuna）**：150 是叉長，全長會更長一點；全長換算表兩次都沒打開，另找的 IOTC 文件沒有全長換算。先不動。
- **克氏雙鋸魚（clarkii）**：FishBase 的 15 是標準體長，全長沒查到；Reef Life Survey 寫 15（沒標量法）、科博館（日本）安達曼海只到 8.5 標準體長。先不動。
- **綠蠵龜、玳瑁**：頭到尾的全長沒有任何打開的來源有寫，上表是用頭長比例推算。
- **眼斑鷂鱝**：常見大小的全長沒有來源，上表是用最大值的比例推算。
- **棘頰海葵魚（maroon）、疊波蓋刺魚（koran）**：標準體長換全長的換算表沒打開。

## 不改數字，但畫圖要注意

- **庫氏蝠鱝（mobula）**：盤寬就是長邊：尾巴比體盤短（澳洲魚類資料庫）；FAO 科的比例（盤寬 1.5～1.8 倍盤長、尾 0.5～1.3 倍盤長）算全長約是盤寬的 0.8～1.3 倍，這一種的全長沒查到。
- **大翅鯨（humpback）**：SeaLifeBase 生物段寫「成體 1600 公分」。
- **藍鯨（bluewhale）**：NOAA：北半球約到 27 公尺、南極約到 33.5 公尺；沒有常見值。
- **汙翅真鯊（btip）**：維基寫一般約 160、佛羅里達博物館寫多在 160 以下（最大 180）；現在畫 124，可以考慮，但 160 比較像上限。
- **鈍吻真鯊（grey）**：維基寫多數不到 190；現在畫 158，合理。
- **尖齒檸檬鯊（lemon）**：維基寫一般不超過 310；現在畫 236，合理。
- **黑身管鼻鯙（ribbon）**：全長；遊戲的圖是直立的，畫的若只是露出洞的部分，不該等於全長。
- **哈氏異糯鰻（geel）**：整條的全長；維基寫只有約三分之一露在洞外，畫的若是露出的部分，不該等於全長。
- **絲鰭擬花鮨（anthias）**：15 是雄魚；雌魚只有 7。若圖畫的是雌魚就太大（程式抓第一個數字＝雄魚）。
- **飄浮蝴蝶魚（bfly）**：來源的 15 是全長，但遊戲的圖高略大於寬（3.9 × 4），差很小。
- **白吻雙帶立旗鯛（banner）**：來源的 15 是全長，但遊戲的圖高（含背鰭長絲）大於寬，長邊變成高度；長絲高度沒有來源。
- **角蝶魚（idol）**：全長應該不含背鰭長絲（推測，來源沒寫）；遊戲的圖寬高相同，長絲的長度沒有來源。

## 查證方式

- 97 種都打開了 FishBase 或 SeaLifeBase 的頁面看量法和常見體長（透過網頁摘要工具讀，有些是 2026 年 9～10 月的存檔）。
- `sizes.ts` 的解析：這 97 種只有藍斑條尾魟抓錯（抓到盤寬）；沒有「一般 N 公分」的寫法。範圍寫法「常見 300～350 公分」程式抓不到，所以建議文字都用單一數字。
