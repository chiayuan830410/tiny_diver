# 圖鑑的常見名稱：每一個名字從哪裡來

查證日期：2026-12-28。範圍：遊戲裡的 200 種。有常見名稱的 161 種，沒有的 39 種。名字存在 `tools/info/info.json` 的 `common`。

## 怎麼挑

- 來源依序是：台灣物種名錄（TaiCOL，`https://api.taicol.tw/v2/taxon?scientific_name=<學名>` 的 `alternative_name_c`）、GBIF 收錄的中文名、中文維基百科、SSI 台灣網站；都沒有時，用遊戲 2026-12-22 改成正式名之前的俗名（規格第 8.5 節的改名表）。
- 每種最多放三個，多半是一到兩個。來源列了很多個時，優先挑潛水、水族和市場上的叫法，這一步是 Claude 判斷的。
- 只是另一種正式寫法的（例如「橫帶刺尾魚」）不算常見名稱，不放；海蛞蝓例外，「海牛」一般人就叫「海蛞蝓」。
- 用學名查名錄會被轉到近親的四種（庫氏蝠鱝、靜擬花鮨、狐籃子魚、棘冠海星），沒有用那一筆的別名。
- 台灣魚類資料庫（fishdb.sinica.edu.tw）要先通過人機驗證，沒有查。

## 只有「遊戲原本的名字」當依據、還沒有外部來源的

藍斑條尾魟（藍斑魟）、六帶鰺（傑克魚）、雷氏充金眼鯛（玻璃魚）、旋鰓蟲（聖誕樹管蟲）、安波鞭腕蝦（清潔蝦）、大尾虎鯊（豹紋鯊）、三棘帶鮋（葉魚）、大藍環章魚（藍環章魚）、血紅六鰓海牛（西班牙舞孃）、黑星寶螺（虎斑寶螺）、條紋蛸（椰子章魚）、象鼻岩蝦（帝王蝦）

## 沒有放的

藍指海星、刺冠海膽、黑海參、雜色龍蝦、黃唇青斑海蛇、紅斑瓢蟹、長吻飛旋海豚、藍鯨、庫氏蝠鱝、康氏躄魚、斑點真寄居蟹、許氏大羽花、尾斑鈍鰕虎、美麗槍蝦、殺手芋螺、鱷形叉尾鶴鱵、抹香鯨、眼斑鷂鱝、藍頭綠鸚哥魚、斑點鯨鸚哥魚、黃顱蓋刺魚、綠刺尾鯛、絲鰭線塘鱧、靜擬花鮨、考氏鰭天竺鯛、剃刀魚、大法螺、安娜多彩海蛞蝓、公主海葵、澳洲箱形水母、擬態章魚、目斗仔、猬蝦、紅斑新岩瓷蟹、麵包海星、瘤海星、石筆海膽、火海膽、巨硨磲蛤

- 猬蝦在台灣物種名錄和 GBIF 都有「櫻花蝦」這個別名，但台灣說的櫻花蝦通常是另一種食用的小蝦，怕誤會，沒有放。
- 黃顱蓋刺魚的別名只有「神仙」，是一整類魚的叫法，沒有放。
- 瘤海星在 GBIF 有「朱古力海星」，「朱古力」不是台灣用字，沒有放。

## 每一種的來源

| 生物 | 學名 | 常見名稱（來源） |
|---|---|---|
| 腫紋葉海牛 | Phyllidia varicosa | 腫紋葉海蛞蝓（台灣物種名錄） |
| 眼斑雙鋸魚 | Amphiprion ocellaris | 公子小丑（台灣物種名錄） |
| 紋腹叉鼻魨 | Arothron hispidus | 白點河魨（台灣物種名錄）；烏規（台灣物種名錄） |
| 綠蠵龜 | Chelonia mydas | 海龜（台灣物種名錄）；綠海龜（台灣物種名錄） |
| 六線豆娘魚 | Abudefduf sexfasciatus | 厚殼仔（台灣物種名錄）；藍豆娘魚（台灣物種名錄） |
| 藍章 | Octopus cyanea | 土婆（台灣物種名錄） |
| 爪哇裸胸鯙 | Gymnothorax javanicus | 錢鰻（台灣物種名錄）；薯鰻（台灣物種名錄） |
| 哈氏異糯鰻 | Heteroconger hassi | 花園鰻（GBIF）；沙鰻（台灣物種名錄） |
| 飄浮蝴蝶魚 | Chaetodon vagabundus | 假人字蝶（台灣物種名錄） |
| 魔鬼蓑鮋 | Pterois volitans | 獅子魚（台灣物種名錄）；長獅（台灣物種名錄） |
| 藍點鸚哥魚 | Scarus ghobban | 鸚哥（台灣物種名錄）；青衫（雄）（台灣物種名錄） |
| 藍斑條尾魟 | Taeniura lymma | 藍斑魟（遊戲原本的名字） |
| 海月水母 | Aurelia aurita | 月亮水母（GBIF） |
| 阿氏前口蝠鱝 | Mobula alfredi | 鬼蝠魟（台灣物種名錄）；飛魴仔（台灣物種名錄） |
| 巴氏海馬 | Hippocampus bargibanti | 豆丁海馬（遊戲原本的名字；台灣物種名錄寫「巴氏豆丁海馬」） |
| 隆頭鸚哥魚 | Bolbometopon muricatum | 鸚哥（台灣物種名錄） |
| 曲紋唇魚 | Cheilinus undulatus | 蘇眉（台灣物種名錄）；龍王鯛（台灣物種名錄）；拿破崙（台灣物種名錄） |
| 花斑擬鱗魨 | Balistoides conspicillum | 小丑砲彈（台灣物種名錄） |
| 紅牙鱗魨 | Odonus niger | 魔鬼砲彈（台灣物種名錄） |
| 汙翅真鯊 | Carcharhinus melanopterus | 黑鰭礁鯊（中文維基百科）；烏翅真鯊（台灣物種名錄） |
| 灰三齒鯊 | Triaenodon obesus | 白鰭礁鯊（SSI 台灣網站） |
| 鈍吻真鯊 | Carcharhinus amblyrhynchos | 灰礁鯊（台灣物種名錄）；黑尾真鯊（台灣物種名錄） |
| 三斑圓雀鯛 | Dascyllus trimaculatus | 三點白（台灣物種名錄）；厚殼仔（台灣物種名錄） |
| 無斑擬羊魚 | Mulloidichthys vanicolensis | 秋姑（台灣物種名錄）；鬚哥（台灣物種名錄） |
| 寬腕烏賊 | Ascarosepion latimanus | 白斑烏賊（GBIF） |
| 暗鰭金梭魚 | Sphyraena qenie | 巴拉庫答（台灣物種名錄）；竹梭（台灣物種名錄） |
| 六帶鰺 | Caranx sexfasciatus | 傑克魚（遊戲原本的名字）；紅目瓜仔（台灣物種名錄） |
| 棕點石斑魚 | Epinephelus fuscoguttatus | 老虎斑（台灣物種名錄）；過魚（台灣物種名錄） |
| 鯨鯊 | Rhincodon typus | 豆腐鯊（台灣物種名錄）；大憨沙（台灣物種名錄） |
| 尖翅燕魚 | Platax teira | 蝙蝠魚（台灣物種名錄）；燕魚（台灣物種名錄） |
| 長硨磲蛤 | Tridacna maxima | 五爪蚶（台灣物種名錄） |
| 鏽眼銀帶鯡 | Spratelloides delicatulus | 無帶丁香（台灣物種名錄） |
| 雨傘旗魚 | Istiophorus platypterus | 破雨傘（台灣物種名錄） |
| 黃鰭鮪 | Thunnus albacares | 串仔（台灣物種名錄）；黃奇串（台灣物種名錄） |
| 雷氏充金眼鯛 | Parapriacanthus ransonneti | 大面側仔（台灣物種名錄）；玻璃魚（遊戲原本的名字） |
| 大頭飛魚 | Exocoetus volitans | 飛烏（台灣物種名錄） |
| 裂唇魚 | Labroides dimidiatus | 魚醫生（台灣物種名錄）；漂漂（台灣物種名錄） |
| 長印魚 | Echeneis naucrates | 鮣（台灣物種名錄） |
| 凹吻鮃 | Bothus mancus | 比目魚（台灣物種名錄）；皇帝魚（台灣物種名錄） |
| 尖頭擬鮋 | Scorpaenopsis oxycephala | 石狗公（台灣物種名錄）；虎魚（台灣物種名錄） |
| 旋鰓蟲 | Spirobranchus corniculatus | 聖誕樹管蟲（遊戲原本的名字） |
| 線紋鰻鯰 | Plotosus lineatus | 沙毛（台灣物種名錄）；海土虱（台灣物種名錄） |
| 環紋蓋刺魚 | Pomacanthus annularis | 藍環神仙（台灣物種名錄） |
| 背紋蓋刺魚 | Pomacanthus imperator | 皇后神仙（成魚）（台灣物種名錄）；大花臉（幼魚）（台灣物種名錄） |
| 角蝶魚 | Zanclus cornutus | 角蝶（台灣物種名錄） |
| 粒突箱魨 | Ostracion cubicum | 木瓜（台灣物種名錄）；箱河魨（台灣物種名錄） |
| 密斑二齒魨 | Diodon hystrix | 刺規（台灣物種名錄）；氣瓜仔（台灣物種名錄） |
| 赤鋸鱗魚 | Myripristis murdjan | 鐵甲兵（台灣物種名錄）；大目仔（台灣物種名錄） |
| 寶石大眼鯛 | Priacanthus hamrur | 紅目鰱（台灣物種名錄）；嚴公仔（台灣物種名錄） |
| 安波鞭腕蝦 | Lysmata amboinensis | 清潔蝦（遊戲原本的名字） |
| 大尾虎鯊 | Stegostoma tigrinum | 豹紋鯊（遊戲原本的名字） |
| 路易氏雙髻鯊 | Sphyrna lewini | 紅肉雙髻（台灣物種名錄）；犛頭沙（台灣物種名錄） |
| 翻車魨 | Mola mola | 翻車魚（台灣物種名錄）；曼波（台灣物種名錄） |
| 三棘帶鮋 | Taenianotus triacanthus | 葉魚（遊戲原本的名字） |
| 綠擬鱗魨 | Balistoides viridescens | 黃褐砲彈（台灣物種名錄）；剝皮魚（台灣物種名錄） |
| 中國管口魚 | Aulostomus chinensis | 海龍鬚（台灣物種名錄）；牛鞭（台灣物種名錄） |
| 康氏馬鞭魚 | Fistularia commersonii | 馬戍（台灣物種名錄）；槍管（台灣物種名錄） |
| 萊氏擬烏賊 | Sepioteuthis lessoniana | 軟絲（遊戲原本的名字；台灣物種名錄寫「軟絲仔」）；軟翅仔（台灣物種名錄） |
| 蟬形齒指蝦蛄 | Odontodactylus scyllarus | 雀尾螳螂蝦（中文維基百科） |
| 黑高身雀鯛 | Stegastes nigricans | 厚殼仔（台灣物種名錄） |
| 大藍環章魚 | Hapalochlaena lunulata | 藍環章魚（遊戲原本的名字） |
| 棘冠海星 | Acanthaster cf. solaris | 魔鬼海星（中文維基百科） |
| 絲鰭擬花鮨 | Pseudanthias squamipinnis | 金花鱸（台灣物種名錄）；海金魚（台灣物種名錄） |
| 黃尾梅鯛 | Caesio cuning | 烏尾冬仔（台灣物種名錄）；赤腹烏尾鮗（台灣物種名錄） |
| 四線笛鯛 | Lutjanus kasmira | 四線赤筆（台灣物種名錄）；赤筆仔（台灣物種名錄） |
| 條斑胡椒鯛 | Plectorhinchus vittatus | 六線妞妞（台灣物種名錄）；打鐵婆（台灣物種名錄） |
| 絲鰭圓天竺鯛 | Sphaeramia nematoptera | 大面側仔（台灣物種名錄）；大目側仔（台灣物種名錄） |
| 浪人鰺 | Caranx ignobilis | 牛港鰺（台灣物種名錄）；牛港瓜仔（台灣物種名錄） |
| 玳瑁 | Eretmochelys imbricata | 鷹嘴海龜（台灣物種名錄） |
| 淺海狐鯊 | Alopias pelagicus | 長尾鯊（遊戲原本的名字；台灣物種名錄寫「淺海長尾鯊」） |
| 鏽鬚鯊 | Nebrius ferrugineus | 護士鯊（遊戲原本的名字；台灣物種名錄寫「褐色護士鯊」）；翅沙（台灣物種名錄） |
| 大翅鯨 | Megaptera novaeangliae | 座頭鯨（GBIF） |
| 虎鯨 | Orcinus orca | 殺人鯨（GBIF） |
| 單角鼻魚 | Naso unicornis | 獨角倒吊（台灣物種名錄）；剝皮仔（台灣物種名錄） |
| 血紅六鰓海牛 | Hexabranchus sanguineus | 西班牙舞孃（遊戲原本的名字） |
| 黑星寶螺 | Cypraea tigris | 虎斑寶螺（遊戲原本的名字） |
| 紫偽翼手參 | Pseudocolochirus violaceus | 海蘋果（台灣物種名錄） |
| 白吻雙帶立旗鯛 | Heniochus acuminatus | 白關刀（台灣物種名錄）；馬夫魚（台灣物種名錄） |
| 雙棘甲尻魚 | Pygoplites diacanthus | 帝王神仙（遊戲原本的名字；台灣物種名錄寫「帝王神仙魚」） |
| 巴拉金梭魚 | Sphyraena barracuda | 巴拉庫答（台灣物種名錄）；竹梭（台灣物種名錄） |
| 藍鰭鰺 | Caranx melampygus | 甘仔魚（台灣物種名錄） |
| 無齒鰺 | Gnathanodon speciosus | 虎斑瓜（台灣物種名錄） |
| 白邊鰭真鯊 | Carcharhinus albimarginatus | 尖頭沙（台灣物種名錄）；大沙（台灣物種名錄） |
| 尖齒檸檬鯊 | Negaprion acutidens | 檸檬鯊（台灣物種名錄） |
| 鼬鯊 | Galeocerdo cuvier | 虎鯊（中文維基百科）；虎沙（台灣物種名錄） |
| 月斑蝴蝶魚 | Chaetodon lunula | 月眉蝶（台灣物種名錄） |
| 揚旛蝴蝶魚 | Chaetodon auriga | 人字蝶（台灣物種名錄）；白刺蝶（台灣物種名錄） |
| 黃鑷口魚 | Forcipiger flavissimus | 火箭蝶（台灣物種名錄） |
| 疊波蓋刺魚 | Pomacanthus semicirculatus | 藍紋神仙（台灣物種名錄） |
| 雙棘刺尻魚 | Centropyge bispinosa | 藍閃電（台灣物種名錄）；珊瑚美人（台灣物種名錄） |
| 駝背鱸 | Cromileptes altivelis | 老鼠斑（台灣物種名錄）；觀音鱠（台灣物種名錄） |
| 花斑刺鰓鮨 | Plectropomus leopardus | 東星斑（GBIF）；七星斑（台灣物種名錄） |
| 白斑笛鯛 | Lutjanus bohar | 海豚哥（台灣物種名錄）；紅魚曹（台灣物種名錄） |
| 新月錦魚 | Thalassoma lunare | 青衣（台灣物種名錄）；花衣（台灣物種名錄） |
| 五線笛鯛 | Lutjanus quinquelineatus | 赤筆仔（台灣物種名錄） |
| 克氏雙鋸魚 | Amphiprion clarkii | 小丑魚（台灣物種名錄） |
| 白條雙鋸魚 | Amphiprion frenatus | 紅小丑（台灣物種名錄） |
| 粉紅雙鋸魚 | Amphiprion perideraion | 粉紅小丑（台灣物種名錄）；咖啡小丑（台灣物種名錄） |
| 鞍斑雙鋸魚 | Amphiprion polymnus | 鞍背小丑（台灣物種名錄） |
| 棘頰海葵魚 | Amphiprion biaculeatus | 透紅小丑（中文維基百科） |
| 藍綠光鰓雀鯛 | Chromis viridis | 水銀燈（台灣物種名錄）；厚殼仔（台灣物種名錄） |
| 三帶圓雀鯛 | Dascyllus aruanus | 三間雀（台灣物種名錄）；厚殼仔（台灣物種名錄） |
| 圓尾金翅雀鯛 | Chrysiptera cyanea | 藍魔鬼（台灣物種名錄）；厚殼仔（台灣物種名錄） |
| 線紋刺尾鯛 | Acanthurus lineatus | 彩虹倒吊（台灣物種名錄）；紋倒吊（台灣物種名錄） |
| 擬刺尾鯛 | Paracanthurus hepatus | 藍倒吊（台灣物種名錄） |
| 黑背鼻魚 | Naso lituratus | 剝皮仔（台灣物種名錄）；打鐵婆（台灣物種名錄） |
| 高鰭刺尾鯛 | Zebrasoma velifer | 粗皮魚（台灣物種名錄） |
| 尖吻棘魨 | Rhinecanthus aculeatus | 黑紋砲彈（台灣物種名錄） |
| 星斑叉鼻魨 | Arothron stellatus | 模樣河魨（台灣物種名錄）；規仔（台灣物種名錄） |
| 輻紋叉鼻魨 | Arothron mappa | 條紋規仔（台灣物種名錄）；規仔（台灣物種名錄） |
| 瓦氏尖鼻魨 | Canthigaster valentini | 日本婆河魨（台灣物種名錄）；尖嘴規（台灣物種名錄） |
| 雜色尖嘴魚 | Gomphosus varius | 尖嘴龍（台灣物種名錄）；出角鳥（台灣物種名錄） |
| 鞍帶石斑魚 | Epinephelus lanceolatus | 龍膽石斑（台灣物種名錄）；鴛鴦鱠（台灣物種名錄） |
| 星鱠 | Variola louti | 朱鱠（台灣物種名錄）；過魚（台灣物種名錄） |
| 斑點九刺鮨 | Cephalopholis argus | 油鱠（台灣物種名錄）；青貓（台灣物種名錄） |
| 條紋豆娘魚 | Abudefduf vaigiensis | 厚殼仔（台灣物種名錄）；五線雀鯛（台灣物種名錄） |
| 鞍斑蝴蝶魚 | Chaetodon ephippium | 月光蝶（台灣物種名錄） |
| 華麗蝴蝶魚 | Chaetodon ornatissimus | 斜紋蝶（台灣物種名錄） |
| 金口馬夫魚 | Heniochus chrysostomus | 南洋關刀（台灣物種名錄） |
| 二色刺尻魚 | Centropyge bicolor | 雙色神仙（台灣物種名錄）；黃鸝神仙（台灣物種名錄） |
| 六帶蓋刺魚 | Pomacanthus sexstriatus | 六帶神仙（台灣物種名錄） |
| 縱帶盾齒鳚 | Aspidontus taeniatus | 狗鰷（台灣物種名錄） |
| 尖吻䱵 | Oxycirrhites typus | 尖嘴格（台灣物種名錄）；格仔（台灣物種名錄） |
| 花斑連鰭䲗 | Synchiropus splendidus | 七彩麒麟（中文維基百科）；青蛙（台灣物種名錄） |
| 觸角蓑鮋 | Pteropterus antennatus | 獅子魚（台灣物種名錄）；長獅（台灣物種名錄） |
| 斑馬短鰭蓑鮋 | Dendrochirus zebra | 短獅（台灣物種名錄）；獅子魚（台灣物種名錄） |
| 大斑裸胸鯙 | Gymnothorax favagineus | 花鰻（台灣物種名錄）；錢鰻（台灣物種名錄） |
| 黑身管鼻鯙 | Rhinomuraena quaesita | 五彩鰻（台灣物種名錄）；海龍（台灣物種名錄） |
| 星帶蝮鯙 | Echidna nebulosa | 節仔鰻（台灣物種名錄）；錢鰻（台灣物種名錄） |
| 庫達海馬 | Hippocampus kuda | 海馬（台灣物種名錄） |
| 帶紋矛吻海龍 | Dunckerocampus dactyliophorus | 黑環海龍（台灣物種名錄）；海龍（台灣物種名錄） |
| 玫瑰毒鮋 | Synanceia verrucosa | 石頭魚（台灣物種名錄）；虎魚（台灣物種名錄） |
| 前鰭吻鮋 | Rhinopias frondosa | 石狗公（台灣物種名錄）；虎魚（台灣物種名錄） |
| 多鱗霞蝶魚 | Hemitaurichthys polylepis | 霞蝶（台灣物種名錄） |
| 白口裸胸鯙 | Gymnothorax meleagris | 米鰻（台灣物種名錄）；錢鰻（台灣物種名錄） |
| 康氏馬加鰆 | Scomberomorus commerson | 土魠（台灣物種名錄）；馬加（台灣物種名錄） |
| 裸鰆 | Gymnosarda unicolor | 疏齒（台灣物種名錄）；大梳齒（台灣物種名錄） |
| 無溝雙髻鯊 | Sphyrna mokarran | 犛頭沙（台灣物種名錄）；雙過仔（台灣物種名錄） |
| 邁氏擬條尾魟 | Taeniurops meyeni | 牛屎魴（台灣物種名錄）；烏魴（台灣物種名錄） |
| 圓翅燕魚 | Platax pinnatus | 蝙蝠魚（台灣物種名錄）；圓海燕（台灣物種名錄） |
| 鬼頭刀 | Coryphaena hippurus | 飛烏虎（台灣物種名錄）；鱰魚（台灣物種名錄） |
| 海鱺 | Rachycentron canadum | 海麗仔（台灣物種名錄）；軍曹魚（台灣物種名錄） |
| 博氏孔鯒 | Cymbacephalus beauforti | 牛尾（台灣物種名錄）；竹甲（台灣物種名錄） |
| 角箱魨 | Lactoria cornuta | 牛角（台灣物種名錄）；長牛角（台灣物種名錄） |
| 狐籃子魚 | Siganus vulpinus | 狐面籃子魚（GBIF）；臭肚（台灣物種名錄） |
| 斑胡椒鯛 | Plectorhinchus chaetodonoides | 燕子花旦（台灣物種名錄）；小丑石鱸（台灣物種名錄） |
| 低鰭真鯊 | Carcharhinus leucas | 公牛鯊（GBIF）；大沙（台灣物種名錄） |
| 黃邊鰭裸胸鯙 | Gymnothorax flavimarginatus | 青痣（台灣物種名錄）；錢鰻（台灣物種名錄） |
| 白斑躄魚 | Antennarius pictus | 五腳虎（台灣物種名錄） |
| 東方飛角魚 | Dactyloptena orientalis | 飛角魚（台灣物種名錄）；海胡蠅（台灣物種名錄） |
| 庫柏利多角海牛 | Nembrotha kubaryana | 庫柏利多角海蛞蝓（台灣物種名錄） |
| 奶嘴海葵 | Entacmaea quadricolor | 拳頭海葵（台灣物種名錄） |
| 巴布亞硝水母 | Mastigias papua | 珍珠水母（GBIF） |
| 僧帽水母 | Physalia physalis | 葡萄牙戰艦（中文維基百科） |
| 條紋蛸 | Amphioctopus marginatus | 椰子章魚（遊戲原本的名字）；條紋章魚（台灣物種名錄） |
| 火焰烏賊 | Metasepia pfefferi | 火焰花枝（GBIF） |
| 象鼻岩蝦 | Periclimenes imperator | 帝王蝦（遊戲原本的名字） |
| 油彩蠟膜蝦 | Hymenocera picta | 小丑蝦（中文維基百科）；貴賓蝦（台灣物種名錄） |
| 花紋細螯蟹 | Lybia tessellata | 拳擊蟹（遊戲原本的名字；大紀元寫「拳擊手蟹」） |
| 波紋裸胸鯙 | Gymnothorax undulatus | 青頭仔（台灣物種名錄）；錢鰻（台灣物種名錄） |
| 雙吻前口蝠鱝 | Mobula birostris | 鬼蝠魟（台灣物種名錄）；飛魴仔（台灣物種名錄） |
