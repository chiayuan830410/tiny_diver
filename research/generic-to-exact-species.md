# 最早 133 種：泛稱換成精確物種（建議）

資料：early_A/B/C.json、FishBase／SeaLifeBase、台灣物種名錄（TaiCOL）。標 ※ 的是 Claude 的知識、沒查證。編號＝程式順序 i（SPEC 表的編號是 i+1）。

原本就精確、名字也對、不用改的有 38 種：六線豆娘魚、隆頭鸚哥魚、紅牙鱗魨、三斑圓雀鯛、暗鰭金梭魚、鯨鯊、藍鯨、裂唇魚、角蝶魚、棘冠海星、四線笛鯛、玳瑁、大翅鯨、抹香鯨、虎鯨、巴拉金梭魚、斑條金梭魚、黃尾金梭魚、大眼金梭魚、藍鰭鰺、無齒鰺、雙帶鰺、白邊鰭真鯊、鼬鯊、眼斑鷂鱝、南方龍紋鱝、月斑蝴蝶魚、揚旛蝴蝶魚、黃鑷口魚、雙棘刺尻魚、青星九刺鮨、白斑笛鯛、黑背羽鰓笛鯛、藍頭綠鸚哥魚、斑點鯨鸚哥魚、新月錦魚、五線笛鯛、黃顱蓋刺魚。

## 一、直接改名、沒有爭議的（46 種）

| i | 舊名 → 新名 | 學名 | 備註 |
|---|---|---|---|
| 3 | 海龜 → 綠蠵龜 | *Chelonia mydas* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Chelonia%20mydas） |
| 9 | 花園鰻 → 哈氏異糯鰻 | *Heteroconger hassi* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Heteroconger%20hassi） |
| 13 | 藍斑魟 → 藍斑條尾魟 | *Taeniura lymma* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「藍斑魟」也可以，請你選；名字來源：台灣物種名錄 |
| 15 | 鬼蝠魟 → 阿氏前口蝠鱝 | *Mobula alfredi* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「鬼蝠魟」也可以，請你選。學名：FishBase 用 Mobula alfredi，台灣物種名錄用 Manta alfredi（同一種）；名字來源：台灣物種名錄 |
| 16 | 豆丁海馬 → 巴氏海馬 | *Hippocampus bargibanti* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「豆丁海馬」也可以，請你選；名字來源：台灣物種名錄 |
| 18 | 蘇眉魚 → 曲紋唇魚 | *Cheilinus undulatus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「蘇眉魚」也可以，請你選；名字來源：台灣物種名錄 |
| 19 | 小丑砲彈 → 花斑擬鱗魨 | *Balistoides conspicillum* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「小丑砲彈」也可以，請你選；名字來源：台灣物種名錄 |
| 22 | 黑鰭礁鯊 → 汙翅真鯊 | *Carcharhinus melanopterus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「黑鰭礁鯊」也可以，請你選；名字來源：台灣物種名錄 |
| 23 | 白鰭礁鯊 → 灰三齒鯊 | *Triaenodon obesus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「白鰭礁鯊」也可以，請你選；名字來源：台灣物種名錄 |
| 24 | 灰礁鯊 → 鈍吻真鯊 | *Carcharhinus amblyrhynchos* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「灰礁鯊」也可以，請你選；名字來源：台灣物種名錄 |
| 30 | 傑克魚 → 六帶鰺 | *Caranx sexfasciatus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「傑克魚」也可以，請你選；名字來源：台灣物種名錄 |
| 33 | 海蛇 → 黃唇青斑海蛇 | *Laticauda colubrina* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Laticauda%20colubrina） |
| 39 | 海豚 → 長吻飛旋海豚 | *Stenella longirostris* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Stenella%20longirostris） |
| 41 | 旗魚 → 雨傘旗魚 | *Istiophorus platypterus* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Istiophorus%20platypterus） |
| 42 | 金槍魚 → 黃鰭鮪 | *Thunnus albacares* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Thunnus%20albacares） |
| 43 | 玻璃魚 → 雷氏充金眼鯛 | *Parapriacanthus ransonneti* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Parapriacanthus%20ransonneti） |
| 44 | 飛魚 → 大頭飛魚 | *Exocoetus volitans* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Exocoetus%20volitans） |
| 46 | 䲟魚 → 長印魚 | *Echeneis naucrates* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Echeneis%20naucrates） |
| 50 | 鰻鯰 → 線紋鰻鯰 | *Plotosus lineatus* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Plotosus%20lineatus） |
| 51 | 藍環神仙 → 環紋蓋刺魚 | *Pomacanthus annularis* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「藍環神仙」也可以，請你選；名字來源：台灣物種名錄 |
| 52 | 皇帝神仙 → 背紋蓋刺魚 | *Pomacanthus imperator* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「皇帝神仙」也可以，請你選；名字來源：台灣物種名錄 |
| 54 | 粗皮鯛 → 鋸尾鯛 | *Prionurus scalprum* | 名字來源：台灣物種名錄；粗皮鯛是俗稱 |
| 56 | 刺河豚 → 密斑二齒魨 | *Diodon hystrix* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Diodon%20hystrix） |
| 59 | 大眼鯛 → 寶石大眼鯛 | *Priacanthus hamrur* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Priacanthus%20hamrur） |
| 62 | 雙髻鯊 → 路易氏雙髻鯊 | *Sphyrna lewini* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Sphyrna%20lewini） |
| 63 | 翻車魚 → 翻車魨 | *Mola mola* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「翻車魚」也可以，請你選；名字來源：台灣物種名錄 |
| 66 | 葉魚 → 三棘帶鮋 | *Taenianotus triacanthus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「葉魚」也可以，請你選；名字來源：台灣物種名錄 |
| 70 | 管口魚 → 中國管口魚 | *Aulostomus chinensis* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Aulostomus%20chinensis） |
| 71 | 馬鞭魚 → 康氏馬鞭魚 | *Fistularia commersonii* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Fistularia%20commersonii） |
| 74 | 軟絲 → 萊氏擬烏賊 | *Sepioteuthis lessoniana* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「軟絲」也可以，請你選；名字來源：台灣物種名錄 |
| 77 | 藍環章魚 → 大藍環章魚 | *Hapalochlaena lunulata* | 名字來源：國立自然科學博物館典藏（台灣物種名錄查無） |
| 80 | 金花鱸 → 絲鰭擬花鮨 | *Pseudanthias squamipinnis* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Pseudanthias%20squamipinnis） |
| 86 | 牛港鰺 → 浪人鰺 | *Caranx ignobilis* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「牛港鰺」也可以，請你選；名字來源：台灣物種名錄 |
| 88 | 長尾鯊 → 淺海狐鯊 | *Alopias pelagicus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「長尾鯊」也可以，請你選；名字來源：台灣物種名錄 |
| 89 | 護士鯊 → 鏽鬚鯊 | *Nebrius ferrugineus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「護士鯊」也可以，請你選；名字來源：台灣物種名錄 |
| 93 | 鼻魚 → 單角鼻魚 | *Naso unicornis* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Naso%20unicornis） |
| 95 | 扁蟲 → 扁蟲 | *Pseudobiceros bedfordi* | 找不到中文名，先留原名「扁蟲」；英文俗名 Bedford's flatworm（SeaLifeBase 頁面幾乎沒有習性資料）；名字來源：台灣物種名錄查無、網路找不到通用中文名 |
| 96 | 西班牙舞孃 → 血紅六鰓海牛 | *Hexabranchus sanguineus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「西班牙舞孃」也可以，請你選；名字來源：台灣物種名錄 |
| 98 | 海蘋果 → 紫偽翼手參 | *Pseudocolochirus violaceus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「海蘋果」也可以，請你選；名字來源：台灣物種名錄 |
| 100 | 關刀 → 白吻雙帶立旗鯛 | *Heniochus acuminatus* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Heniochus%20acuminatus） |
| 101 | 帝王神仙 → 雙棘甲尻魚 | *Pygoplites diacanthus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「帝王神仙」也可以，請你選；名字來源：台灣物種名錄 |
| 102 | 黃新娘 → 三斑棘蝶魚 | *Apolemichthys trimaculatus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「黃新娘」也可以，請你選；名字來源：台灣物種名錄 |
| 111 | 檸檬鯊 → 尖齒檸檬鯊 | *Negaprion acutidens* | 名字來源：台灣物種名錄（https://api.taicol.tw/v2/taxon?scientific_name=Negaprion%20acutidens） |
| 119 | 藍紋神仙 → 疊波蓋刺魚 | *Pomacanthus semicirculatus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「藍紋神仙」也可以，請你選；名字來源：台灣物種名錄 |
| 122 | 東星斑 → 花斑刺鰓鮨 | *Plectropomus leopardus* | 原本就是這個物種，只是改用台灣物種名錄的名字；要保留俗名「東星斑」也可以，請你選；名字來源：台灣物種名錄 |
| 129 | 蓋馬氏盔魚 → 蓋氏盔魚 | *Coris gaimard* | 遊戲名多了一個「馬」字；名字來源：台灣物種名錄 |

## 二、跟別的生物重複、要你選的（42 種）

每一種兩個選項：(a) 跟重複的那隻併成一隻；(b) 這一隻改成候選物種（都查過 FishBase／SeaLifeBase，分布在印度—太平洋，顏色對照過現在的像素圖）。

| i | 舊名 → 精確名 | 學名 | 跟誰重複 | (b) 候選 | 候選說明 |
|---|---|---|---|---|---|
| 0 | 海蛞蝓 → 腫紋葉海牛 | *Phyllidia varicosa* | i=388 腫紋葉海牛（Phyllidia varicosa） | 鑲邊多彩海牛 *Hypselodoris apolegma* | 粉紫色身體、白邊、橘黃色觸角和鰓，正好對上像素圖的粉紅＋白＋橘；台灣有紀錄 |
| 1 | 小丑魚 → 眼斑雙鋸魚 | *Amphiprion ocellaris* | i=501 眼斑雙鋸魚（Amphiprion ocellaris） | （台灣物種名錄沒有中文名） *Amphiprion percula* | 橘白相間跟像素圖一樣；但台灣沒有分布（西太平洋：大堡礁、新幾內亞、所羅門），而且常跟眼斑雙鋸魚搞混，玩家很難分 |
| 2 | 河豚 → 紋腹叉鼻魨 | *Arothron hispidus* | i=168 紋腹叉鼻魨（Arothron hispidus） | 白點叉鼻魨 *Arothron meleagris* | 印太常見、台灣有；像素圖是黃色，對的是牠的全黃金色型（頁面沒寫色型，金色型是 Claude 的知識 ※） |
| 5 | 海星 → 藍指海星 | *Linckia laevigata* | i=441 藍指海星（Linckia laevigata） | 多孔單篩海星 *Fromia milleporella* | 台灣有；像素圖是橘紅色，這種是紅橘色的小海星（頁面沒寫顏色，顏色是 Claude 的知識 ※） |
| 6 | 海膽 → 刺冠海膽 | *Diadema setosum* | i=446 刺冠海膽（Diadema setosum） | 沙氏冠海膽 *Diadema savignyi* | 黑紫色長刺海膽，跟像素圖一樣；台灣有 |
| 7 | 章魚 → 藍章 | *Octopus cyanea* | i=411 藍章（Octopus cyanea） | 華麗章魚 *Callistoctopus ornatus* | 紅褐色帶白色紋，對上像素圖的紅＋白；台灣有。注意：牠可能是夜行性，白天躲在碎珊瑚洞裡 |
| 8 | 裸胸鯙 → 爪哇裸胸鯙 | *Gymnothorax javanicus* | i=231 爪哇裸胸鯙（Gymnothorax javanicus） | （台灣物種名錄有這個學名、台灣有，但沒有中文名） *Gymnothorax kidako* | 黃褐色帶深色斑紋，對上像素圖；常見別名「蠕紋裸胸鯙」在台灣物種名錄是掛在 G. mucifer 底下，不能直接用 |
| 10 | 蝶魚 → 飄浮蝴蝶魚 | *Chaetodon vagabundus* | i=198 飄浮蝴蝶魚（Chaetodon vagabundus） | 烏頂蝴蝶魚 *Chaetodon adiergastos* | 白底、黃色的鰭、黑色眼帶，跟像素圖的黃白黑對得上；台灣有 |
| 11 | 獅子魚 → 魔鬼簑鮋 | *Pterois volitans* | i=601 魔鬼蓑鮋（Pterois volitans） | 勒氏簑鮋 *Pterois russelii* | 紅褐色獅子魚，台灣有；通常在 20 公尺以深的泥底 |
| 12 | 鸚哥魚 → 藍點鸚哥魚 | *Scarus ghobban* | i=181 藍點鸚哥魚（Scarus ghobban） | 雜紋鸚哥魚 *Scarus rivulatus* | 終期雄魚青綠色、頰部橘色，對上像素圖的青綠＋粉紅；台灣有（另一個候選 Scarus psittacus 雄魚是亮黃色，不合） |
| 14 | 水母 → 海月水母 | *Aurelia aurita* | i=403 海月水母（Aurelia aurita） | 夜光游水母（台灣物種名錄查無；這個中文名是 Claude 的知識 ※，未查證） *Pelagia noctiluca* | 紫粉色、傘上有刺細胞疣，會螫人，跟遊戲規則「被螫」更合；大洋性，常大量出現 |
| 21 | 海參 → 黑海參 | *Holothuria atra* | i=451 黑海參（Holothuria atra） | 蕩皮參 *Holothuria leucospilota* | 全黑、細長的海參，對上像素圖的深褐黑；台灣有 |
| 27 | 擬羊魚 → 金帶擬鬚鯛 | *Mulloidichthys vanicolensis* | i=307 無斑擬羊魚（Mulloidichthys vanicolensis） | 黃帶擬鬚鯛（別名黃帶擬羊魚） *Mulloidichthys flavolineatus* | 白身體、一條黃色縱帶，跟像素圖一模一樣；台灣有 |
| 28 | 墨魚 → 寬腕烏賊 | *Ascarosepion latimanus（＝Sepia latimanus）* | i=415 寬腕烏賊（Sepia latimanus） | 虎斑烏賊 *Sepia pharaonis* | 褐色、有虎紋的大型烏賊，對上像素圖的褐色；台灣有 學名說明：有效學名：SeaLifeBase 用 Ascarosepion latimanus，台灣物種名錄仍用 Sepia latimanus（寬腕烏賊）；i=415 是 Sepia latimanus，同一種 |
| 31 | 石斑 → 棕點石斑魚 | *Epinephelus fuscoguttatus* | i=183 棕點石斑魚（Epinephelus fuscoguttatus） | 白斑石斑魚 *Epinephelus ongus* | 褐色身體滿是白色小點，對上像素圖的褐色；台灣有 |
| 32 | 龍蝦 → 雜色龍蝦 | *Panulirus versicolor* | i=419 雜色龍蝦（Panulirus versicolor） | 長足龍蝦 *Panulirus longipes* | 台灣有；頁面沒寫顏色 |
| 35 | 燕魚 → 尖翅燕魚 | *Platax teira* | i=264 尖翅燕魚（Platax teira） | （台灣物種名錄查無，沒有中文名） *Platax boersii* | 銀黃色帶深色橫帶，對上像素圖的淡色＋深色；但台灣沒有紀錄（印尼、新幾內亞、菲律賓）。印太其他燕魚（圓翅、圓、巴氏）遊戲裡都已經有了 |
| 36 | 硨磲貝 → 長硨磲蛤 | *Tridacna maxima* | i=461 長硨磲蛤（Tridacna maxima） | 圓硨磲蛤 *Tridacna crocea* | 外套膜多半藍色，對上像素圖；台灣有 |
| 37 | 螃蟹 → 紅斑瓢蟹 | *Carpilius maculatus* | i=433 紅斑瓢蟹（Carpilius maculatus） | 隆背瓢蟹 *Carpilius convexus* | 紅到紅褐色，對上像素圖的橘紅；台灣有 |
| 38 | 小魚 → 鏽眼銀帶鯡 | *Spratelloides delicatulus* | i=270 鏽眼銀帶鯡（Spratelloides delicatulus） | 日本銀帶鯡（別名丁香魚、銀帶小體鯡） *Spratelloides gracilis* | 銀色小魚、近岸成群；台灣有 |
| 47 | 比目魚 → 蒙鮃 | *Bothus mancus* | i=360 凹吻鮃（Bothus mancus） | 豹紋鮃 *Bothus pantherinus* | 淺褐色有深色斑點，對上像素圖；台灣有 |
| 48 | 石狗公 → 尖頭擬鮋 | *Scorpaenopsis oxycephala* | i=240 尖頭擬鮋（Scorpaenopsis oxycephala） | 博氏擬鮋（別名博氏石狗公、石狗公） *Scorpaenopsis possi* | 紅褐色，台灣有；別名就叫石狗公 |
| 49 | 管蟲 → 大旋鰓蟲 | *Spirobranchus giganteus* | i=407 聖誕樹管蟲（Spirobranchus giganteus） | 旋鰓蟲 *Spirobranchus corniculatus* | 紅藍色的聖誕樹管蟲；台灣有。注意：近年分類把印太的聖誕樹管蟲歸到 S. corniculatus，S. giganteus 是加勒比海的種（Claude 的知識 ※，未查證）——如果屬實，i=407 也該改學名 學名說明：i=407 也用 S. giganteus；若 S. giganteus 真的只在加勒比海（Claude 的知識 ※，未查證），印太的應該是 S. corniculatus |
| 55 | 箱魨 → 粒突箱魨 | *Ostracion cubicum* | i=542 粒突箱魨（Ostracion cubicus） | （台灣物種名錄查無，沒有中文名） *Ostracion immaculatum* | 幼魚亮黃色帶黑色小點，跟像素圖的黃底黑點對得上；但 FishBase 只寫分布在日本、溫帶、近岸岩底，沒有深度資料，不算印太熱帶常見種。印太其他箱魨（米點箱魨 O. meleagris＝i=173、藍帶箱魨 O. solorensis＝i=355、角箱魨、福氏角箱魨、駝背三稜箱魨）遊戲裡都已經有了。這一隻比較適合併成一隻 學名說明：有效學名 Ostracion cubicum（FishBase）；i=542 的 Ostracion cubicus 是舊拼法，同一種 |
| 57 | 海鞘 → 金唇海鞘 | *Polycarpa aurata* | i=409 金唇海鞘（Polycarpa aurata） | （沒有中文名） *Phallusia julinea* | 熱帶印太、6～30 公尺；頁面沒寫顏色、台灣物種名錄查無 |
| 58 | 金鱗魚 → 赤鋸鱗魚 | *Myripristis murdjan* | i=506 白邊鋸鱗魚（Myripristis murdjan） | 康德鋸鱗魚（別名金鱗魚） *Myripristis kuntee* | 紅色、白天大群聚集、晚上活動，對上像素圖和遊戲規則；台灣有 |
| 60 | 清潔蝦 → 安波鞭腕蝦 | *Lysmata amboinensis* | i=424 安波鞭腕蝦（Lysmata amboinensis） | 模里西斯鞭腕蝦 *Lysmata debelius* | 血紅色身體，對上像素圖的紅＋白；台灣有。頁面沒寫清潔行為 |
| 64 | 蝠鱝 → 庫氏蝠鱝 | *Mobula kuhlii* | i=591 庫氏蝠鱝（Mobula kuhlii） | 印度蝠鱝 *Mobula thurstoni* | 深色背、白腹，對上像素圖；台灣有。注意：牠是單獨或小群，遊戲規則是 4～7 隻成群往前游；IUCN 極危（CR） 學名說明：FishBase：Mobula kuhlii 是有效種（Shortfin pygmy devil ray，印度—西太平洋，0～50 公尺，成群、會跳出水面）；台灣物種名錄卻把 M. kuhlii 當成 M. thurstoni（印度蝠鱝）的異名。i=591 已經是 Mobula kuhlii（庫氏蝠鱝），所以這隻跟 591 重複 |
| 65 | 躄魚 → 康氏躄魚 | *Antennarius commerson* | i=241 康氏躄魚（Antennarius commerson） | 大斑躄魚 *Antennarius maculatus* | 顏色多變，常見橘黃到紅，對上像素圖的橘色；台灣有 學名說明：有效學名：FishBase 用 Antennarius commerson，台灣物種名錄用 Antennatus commerson，中文都是康氏躄魚 |
| 67 | 寄居蟹 → 斑點真寄居蟹 | *Dardanus megistos* | i=430 斑點真寄居蟹（Dardanus megistos） | 毛足真寄居蟹 *Dardanus lagopodes* | 紅色多毛寄居蟹；台灣有；頁面沒寫體長顏色 |
| 68 | 海百合 → 許氏大羽花 | *Comaster schlegelii* | i=459 許氏大羽花（Comaster schlegelii） | （台灣物種名錄查無，沒有中文名；英文 Bennett's feather star） *Anneissia bennetti* | 印太水流強處的海羊齒，常見黃色（頁面沒寫顏色，Claude 的知識 ※） 學名說明：牠是羽星目、成體無柄的「海羊齒（羽星）」，不是有柄、多在深海的海百合；正確中文是許氏大羽花（TaiEOL）。i=459 已經是許氏大羽花 |
| 72 | 鰕虎 → 尾斑鈍鰕虎 | *Amblygobius phalaena* | i=527 尾斑鈍鰕虎（Amblygobius phalaena） | 威氏鈍鯊（別名威氏鈍塘鱧、紅紋鈍塘鱧） *Amblyeleotris wheeleri* | 白到淡黃底、紅褐色橫帶，對上像素圖的米白＋橘；而且牠真的跟槍蝦共生（遊戲規則就是和槍蝦共用一個洞）；台灣有 |
| 73 | 槍蝦 → 美麗槍蝦 | *Alpheus bellulus* | i=440 美麗槍蝦（Alpheus bellulus） | 黃紋鼓蝦 *Alpheus ochrostriatus* | FishBase 寫威氏鈍鯊最常跟這種槍蝦共生，可以和 i=72 的候選配成一對；台灣有；頁面沒寫體長顏色 |
| 75 | 蝦蛄 → 蟬形齒指蝦蛄 | *Odontodactylus scyllarus* | i=428 蟬形齒指蝦蛄（Odontodactylus scyllarus） | 史氏指蝦蛄 *Gonodactylus smithii* | 台灣有；頁面沒寫顏色、是不是擊打型；頁面深度寫 11～62 公尺又寫潮間帶，兩者矛盾 |
| 76 | 雀鯛 → 黑高身雀鯛 | *Stegastes nigricans* | i=366 黑高身雀鯛（Stegastes nigricans） | （台灣物種名錄查無） *Plectroglyphidodon obreptus* | 褐到近黑、會在死珊瑚上「除草」的種藻雀鯛，對上像素圖和 key farmer；但頁面沒提台灣（琉球、印尼到西澳）。另查的 Stegastes lividus 只在馬克薩斯群島，不採用 |
| 78 | 芋螺 → 殺手芋螺 | *Conus geographus* | i=465 殺手芋螺（Conus geographus） | 細線芋螺 *Conus striatus* | 白底褐色斑紋，對上像素圖；吃魚、有毒；台灣有 |
| 81 | 烏尾鮗 → 黃尾烏尾鮗 | *Caesio cuning* | i=509 黃尾梅鯛（Caesio cuning） | 雙帶鱗鰭烏尾鮗 *Pterocaesio digramma* | 藍背白腹、黃色縱線，跟像素圖一樣；成群；台灣有 |
| 83 | 胡椒鯛（暫時不出現） → 東方石鱸 | *Plectorhinchus vittatus* | i=187 條斑胡椒鯛（Plectorhinchus vittatus） | 多帶石鱸（別名色帶胡椒鯛） *Plectorhinchus polytaenia* | 黃灰色、黃鰭、細縱紋，大致對上像素圖的黃＋黑；白天在岩棚下休息，符合遊戲規則「躲在礁棚暗處」；台灣有。（另查的 P. chrysotaenia 是藍綠色，不合） |
| 84 | 天竺鯛 → 絲鰭圓天竺鯛 | *Sphaeramia nematoptera* | i=220 絲鰭圓天竺鯛（Sphaeramia nematoptera） | 褐斑帶天竺鯛（台灣物種名錄用 Archamia fucata） *Taeniamia fucata* | 橘色細縱線的天竺鯛，對上像素圖的淡橘；在洞口和枝狀珊瑚間密集成群；台灣有 |
| 85 | 鶴鱵 → 鱷形叉尾鶴鱵 | *Tylosurus crocodilus* | i=592 鱷形叉尾鶴鱵（Tylosurus crocodilus） | （台灣物種名錄查無） *Strongylura incisa* | 印太礁區的鶴鱵，0～3 公尺；台灣物種名錄查無 |
| 94 | 海兔 → 黑指紋海兔 | *Aplysia argus* | i=399 黑指紋海兔（Aplysia dactylomela） | 龍骨海鹿（別名截尾海兔） *Dolabella auricularia* | 褐綠色大型海兔，對上像素圖的褐色；台灣有。注意：夜行，白天躲在石頭下 學名說明：台灣物種名錄把 Aplysia dactylomela 的印太族群分成 Aplysia argus（黑指紋海兔，別名環眼海兔），台灣的應該用 A. argus；i=399 也寫 A. dactylomela，要一起改 |
| 97 | 寶螺 → 黑星寶螺 | *Cypraea tigris* | i=463 黑星寶螺（Cypraea tigris） | 阿拉伯寶螺 *Mauritia arabica* | 褐色殼、細深褐線紋，對上像素圖；主要夜行；台灣有 |

## 三、名字和物種原本對不上、查清楚後的建議（7 種）

| i | 舊名 → 新名 | 學名 | 建議 |
|---|---|---|---|
| 26 | 黃雞魚 → 三線磯鱸 | *Parapristipoma trilineatum* | 建議不換物種、改名三線磯鱸：找過印太的石鱸科，沒有比牠更合的——黃紋胡椒鯛（P. chrysotaenia）是藍綠色，不合；多帶石鱸已經拿去當 i=83 的候選。牠是台灣本地的「雞魚」，FishBase 只分布在日本南部、東海、台灣，偏好岩岸；FishBase 沒有深度和顏色，深度用 ReefLex 的 10～61 公尺、常成群、吃浮游動物。顏色：FishBase 沒寫；成魚黃褐、幼魚有三條深色縱帶是 Claude 的知識 ※，大致對上像素圖的黃褐底＋一條深色帶 |
| 61 | 豹紋鯊 → 大尾虎鯊 | *Stegostoma tigrinum* | FishBase：S. tigrinum (Forster, 1781) 是有效名，S. fasciatum 是次異名；台灣物種名錄還在用 S. fasciatum，中文名大尾虎鯊，別名就有豹紋鯊。要保留「豹紋鯊」也可以，請你選 |
| 69 | 褐擬鱗魨 → 綠擬鱗魨 | *Balistoides viridescens* | 學名對，只是台灣物種名錄的正式名是綠擬鱗魨，褐擬鱗魨是別名 |
| 99 | 海筆 → 強壯仙人掌海鰓 | *Cavernularia obesa* | 牠是棒海鰓科、棒狀的，不是羽毛狀的典型海筆；名字建議改成強壯仙人掌海鰓。如果遊戲想要羽毛狀的海筆，就要另外換物種 |
| 113 | 葉鬚鯊 → 葉鬚鯊 | *Eucrossorhinus dasypogon* | 名字對、學名有效；但牠只分布在印尼東部、新幾內亞、澳洲北部，台灣沒有 |
| 121 | 老鼠斑 → 駝背鱸 | *Chromileptes altivelis* | 同一種、三種寫法：FishBase 用 Chromileptes altivelis（Cromileptes 是常用拼法），台灣物種名錄把牠歸到 Epinephelus altivelis。要保留俗名「老鼠斑」也可以，請你選 |
| 130 | 東方新魟 → 東方新魟 | *Neotrygon orientalis* | 名字不用改，學名改成 Neotrygon orientalis：台灣物種名錄的「東方新魟」就是這種，原本寫的 N. kuhlii 在 FishBase 只分布在所羅門群島一帶 |

另外這幾種也有名字／學名的問題，但因為同時跟別的生物重複，放在第二段：i=28 墨魚、i=49 管蟲、i=55 箱魨、i=64 蝠鱝、i=65 躄魚、i=68 海百合、i=94 海兔。

## 順便發現的（不在這次範圍，沒有改）

- i=506「白邊鋸鱗魚」的學名是 Myripristis murdjan，但台灣物種名錄的 M. murdjan 叫赤鋸鱗魚，名字和學名要再對一次。
- i=399「黑指紋海兔」學名寫 Aplysia dactylomela，台灣物種名錄的黑指紋海兔是 Aplysia argus。
- i=407「聖誕樹管蟲」學名寫 Spirobranchus giganteus；若 S. giganteus 只在加勒比海（※），印太的應該是 S. corniculatus（台灣物種名錄：旋鰓蟲）。
- i=591 庫氏蝠鱝 Mobula kuhlii：台灣物種名錄把這個學名當成印度蝠鱝 M. thurstoni 的異名，FishBase 則當成有效種。
- 台灣物種名錄查不到 Aurelia aurita（也查不到 Aurelia 屬），i=403「海月水母」的名字來自常用中文名。
