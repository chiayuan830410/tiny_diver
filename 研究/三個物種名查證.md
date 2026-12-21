# FIX3：三個物種的學名／中文名查證

（只讀 /home/claude/tiny_diver，未修改；查證日期 2026-12-22）

## 1. 白邊鋸鱗魚（遊戲 507，id `f2_blotcheye`，學名 *Myripristis murdjan*）

**查到的事實**
- TaiCOL `scientific_name=Myripristis murdjan` → taxon t0028163，**正式中文名「赤鋸鱗魚」**，別名清單：白邊鋸鱗魚、赤松毬、厚殼仔、金鱗甲……（accepted）。
  https://api.taicol.tw/v2/taxon?scientific_name=Myripristis%20murdjan
- TaiCOL `common_name=白邊鋸鱗魚` → 同一筆 t0028163 *M. murdjan*。「白邊鋸鱗魚」只是 *M. murdjan* 的別名，不是另一個種。
  https://api.taicol.tw/v2/taxon?common_name=白邊鋸鱗魚
- FishBase *M. murdjan*（英名 Pinecone soldierfish）：最大 60 cm TL、常見 18 cm；1～50 m；礁台、淺潟湖、外礁，縫隙洞穴；主要夜行、吃浮游生物（蟹幼生）；隱蔽、懸停在岩棚下和洞穴。體色：紅色，鰓蓋膜和胸鰭腋部深褐到黑，背鰭軟條部、臀鰭、尾鰭、腹鰭前緣白色。SPEC 507 那一列的描述與這一頁一致。
  https://fishbase.se/summary/Myripristis-murdjan.html
- 507 的 id 是 `blotcheye`，但英名 Blotcheye soldierfish 在 FishBase 是 *Myripristis berndti*（https://fishbase.se/summary/4910），而 *M. berndti* 遊戲裡已經有（259 凸頜鋸鱗魚，id `bigscale`）。

**問題**
- 507「白邊鋸鱗魚」和 059「金鱗魚」學名都是 *M. murdjan*（059 的 SPEC 備註已寫「台灣物種名錄的名字：赤鋸鱗魚」）→ 同一種出現兩次。
- 用正式名的話，*M. murdjan* 應叫「赤鋸鱗魚」，不是「白邊鋸鱗魚」。

**建議（由 Ken 決定）**
- 建議 A（較單純）：把 507 併進 059，合併後名字用正式名「赤鋸鱗魚」*M. murdjan*；規則文字兩列擇一（兩列內容一致，只差群性：059 寫群游 5～8 隻，507 寫單獨 ※；FishBase 沒寫群性）。這屬於「跟別的生物是同一種、合併」那一類。
- 建議 B（保留一個新物種名額）：059 改叫正式名「赤鋸鱗魚」*M. murdjan*；507 改成遊戲裡還沒有的另一種鋸鱗魚，候選（TaiCOL 正式名，皆 accepted，都不在 existing.txt）：
  - *Myripristis kuntee* 康德鋸鱗魚（TaiCOL 別名裡就有「金鱗魚」）https://api.taicol.tw/v2/taxon?scientific_name=Myripristis%20kuntee
  - *Myripristis adusta* 焦黑鋸鱗魚 https://api.taicol.tw/v2/taxon?scientific_name=Myripristis%20adusta
  - *Myripristis vittata* 赤鰓鋸鱗魚 https://api.taicol.tw/v2/taxon?scientific_name=Myripristis%20vittata
  換種的話體長、深度、外觀要照該種 FishBase 頁重查（例如 60 cm 是 *M. murdjan* 的數字，不能沿用）。
- 不論哪個方案，「白邊鋸鱗魚」這個名字都不再當顯示名用。

## 2. 黑指紋海兔（遊戲 400，學名 *Aplysia dactylomela*；095「海兔」也是同一學名）

**查到的事實**
- TaiCOL 用 *Aplysia dactylomela* 查 → 回傳 accepted 名 **Aplysia argus**（t0072017），中文名「黑指紋海兔」，別名「環眼海兔」，*A. dactylomela* 列為同物異名。
  https://api.taicol.tw/v2/taxon?scientific_name=Aplysia%20dactylomela
- WoRMS：*Aplysia argus* AphiaID 730434 accepted；*Aplysia dactylomela* AphiaID 138753 也是 accepted —— 兩個都是有效種，不是同物異名，差在分布。
  https://www.marinespecies.org/rest/AphiaRecordsByName/Aplysia%20argus?like=false&marine_only=true
  https://www.marinespecies.org/rest/AphiaRecordsByName/Aplysia%20dactylomela?like=false&marine_only=true
- Australian Faunal Directory：Alexander & Valdés (2013, *Pacific Science* 67: 283–294, "The ring doesn't mean a thing") 發現加勒比海的 *A. dactylomela* 和印度—太平洋的個體在基因和形態上不同；*A. dactylomela* 留給大西洋，印度—太平洋的恢復最早可用的名字 *A. argus*。
  https://biodiversity.org.au/afd/taxa/Aplysia_argus ；論文 DOI https://dx.doi.org/10.2984/67.2.10
- SeaLifeBase *A. dactylomela* 頁現在寫分布：大西洋和地中海。https://www.sealifebase.se/summary/Aplysia-dactylomela.html
- Wikipedia *A. argus*：原生於印度—太平洋（含夏威夷），白天躲在石頭下。https://en.wikipedia.org/wiki/Aplysia_argus

**結論**：是。印度—太平洋（含台灣）的族群有效學名是 ***Aplysia argus* Rüppell & Leuckart, 1830**，中文名維持「黑指紋海兔」。*A. dactylomela* 是大西洋種。

**建議修改**：400 黑指紋海兔學名改成 *Aplysia argus*；095「海兔」學名一樣是 *A. dactylomela* → 同一種重複，依「同一種合併」處理（合併後叫黑指紋海兔 *A. argus*）。習性數字（41 cm、0～20 m、潮間帶、夜間在潮池爬、白天躲石頭下、噴墨）原本引自 SeaLifeBase 的 *A. dactylomela* 頁（當時混了兩洋資料）；*A. argus* 的夜行、白天躲石下有 Wikipedia 佐證，其他數字可保留但標註來源是 *A. dactylomela* 頁。

## 3. 聖誕樹管蟲（遊戲 408，學名 *Spirobranchus giganteus*；050「管蟲」也是同一學名）

**查到的事實**
- TaiCOL *Spirobranchus giganteus* → t0033002，accepted，中文名 **大旋鰓蟲**，別名 **聖誕樹管蟲**。
  https://api.taicol.tw/v2/taxon?scientific_name=Spirobranchus%20giganteus ；`common_name=大旋鰓蟲` 也只對到這一筆。
- TaiCOL *Spirobranchus corniculatus* → t0033001，accepted，中文名 **旋鰓蟲**；同物異名含 *Spirobranchus giganteus corniculatus*、*S. giganteus turbinatus*。台灣名錄兩種都收。
  https://api.taicol.tw/v2/taxon?scientific_name=Spirobranchus%20corniculatus
- WoRMS 相片庫（Komodo 4 m 一張標成 *S. giganteus* 的照片）評論：不可能是 *Sp. giganteus*，該種限於加勒比海，應是印度—太平洋的聖誕樹管蟲 *Sp. corniculatus*（評論者名字未顯示，2018）。
  https://www.marinespecies.org/photogallery.php?pic=134063
- Plazi／Zenodo 的 *S. corniculatus* 分類處理：印度—太平洋以 *S. giganteus* 記錄的多為誤鑑；昆士蘭的 *S. giganteus* sp. A/B/C 對應到 *S. cruciger*、*S. gaymardi*、*S. corniculatus*，依 Willette et al. 2015 併成一個多變的種 *S. corniculatus*。
  https://zenodo.org/records/6108373/files/treatment.html?download=1
- Willette et al. (2015) *Coral Reefs* 34(3)："Christmas tree worms of Indo-Pacific coral reefs: untangling the *Spirobranchus corniculatus* complex"——基因顯示 *S. corniculatus / cruciger / gaymardi* 是中印度—太平洋同一個多變的種（Australian Museum 部落格摘要）。
  https://australian.museum/blog-archive/amri-news/amri-exploring-the-diversity-of-christmas-tree-worms/ ；https://digitalcommons.lmu.edu/es-ce_fac/79（LMU 典藏頁註明該檔已撤下，但論文本身在 Coral Reefs 發表）
- Wikipedia *S. corniculatus*：熱帶印度—太平洋，3～30 m，長在幾乎所有珊瑚上。https://en.wikipedia.org/wiki/Spirobranchus_corniculatus
- 台灣的研究 Dai & Yang (1995, *Zoological Studies* 34: 117–125) 墾丁的聖誕樹管蟲用的名字就是 *S. giganteus corniculatus*（= 現在的 *S. corniculatus*）（引自 https://en.wikipedia.org/wiki/Spirobranchus_giganteus 與 Hoeksema & ten Hove 2016 https://link.springer.com/article/10.1007/s12526-016-0472-7）。
- 但要注意：WoRMS *S. giganteus*（AphiaID 209944，accepted）的分布紀錄仍列了紅海、西印度洋、莫三比克（以及加勒比海各區、地中海和巴西為外來種）；SeaLifeBase 寫 Circumtropical。所以「只在大西洋」不是所有資料庫都一致，但專家意見和 Willette 2015 都指向：西太平洋／台灣的聖誕樹管蟲是 *S. corniculatus*。
  https://www.marinespecies.org/rest/AphiaDistributionsByAphiaID/209944 ；https://www.sealifebase.se/summary/Spirobranchus-giganteus.html

**結論**：*S. giganteus* 的模式產地與確定分布在加勒比海／西大西洋；印度—太平洋（台灣）的聖誕樹管蟲應為 ***Spirobranchus corniculatus* (Grube, 1862)**，TaiCOL 正式中文名「**旋鰓蟲**」。TaiCOL 的「大旋鰓蟲」對到的是 *S. giganteus*（別名聖誕樹管蟲）。

**建議修改**：408 學名改 *Spirobranchus corniculatus*，顯示名用正式名「旋鰓蟲」（遊戲裡沒有重名）；050「管蟲」同為 *S. giganteus* → 同一種重複，依「同一種合併」處理。規則數字如需重查，用 *S. corniculatus* 的 3～30 m 深度、長在多種珊瑚上（Wikipedia／WoRMS）；原本 20 cm、30 年壽命等引自 SeaLifeBase *S. giganteus* 頁，要標來源。

## 附：三題共通發現
三個學名在遊戲裡都各出現兩次（059/507 *M. murdjan*、095/400 *A. dactylomela*、050/408 *S. giganteus*），都屬「跟別的生物是同一種」要合併的那一類。
