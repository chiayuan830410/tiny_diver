{'title': '第二十一批生物：裂唇魚、帆鰭鮋、蛇鯙、石斑（這一輪只查到 4 種）',
 'intro': '查法同前（FishBase 物種頁）。**中文名都還沒核對。** 這一輪 8 筆查詢成功 4 筆（其餘被抓取服務的流量限制擋下）。只加單獨或成對的種類，出現機率用一半（一般 2%、沙地 6%）。',
 'notes': ['FishBase 沒寫單獨或成群的（多帶蛇鯙）先做成單獨，標 ※。',
           '沒做的習性：背帶帆鰭鮋是夜行的；花點石斑魚在某些地區有熱帶魚毒（吃了才有事，跟摸無關）。',
           '這一輪沒查到的：擬態革魨、眼斑豹鰨、四斑擬鱸、點紋鈍塘鱧（都是第二次失敗）。'],
 'species': [
 ('pectoralcleaner','胸斑裂唇魚','Labroides pectoralis',1,'最大 6 公分；珊瑚茂盛的外礁和清澈的潟湖礁，0～30 公尺；單獨或成對；吃其他魚身上的甲殼類寄生蟲和黏液；有固定的清潔站，別的魚會過來給牠清','1～2 隻守在珊瑚旁的清潔站；會幫經過的大魚清潔；前半身黃色、後半身黑色、胸鰭基部一個黑點',"move: 'hover', react: 'flee', cleaner: true, spawn: { at: 'coral', p: 0.02, n: [1, 2], r: 5 }",['.yyykkk','eykykkw','.yyykk.'],{'y':'#f0d030','k':'#111','w':'#e8f0f8','e':'#000'}),
 ('waspfish','背帶帆鰭鮋','Ablabys taenianotus',3,'最大 15 公分；淺的潮下帶、沙和碎石和藻類的地方，1～78 公尺；單獨或成對；身體很扁，會隨著浪湧在底上前後搖晃；夜行','1～2 隻趴在沙地上、有偽裝，像落葉一樣前後搖晃；褐色、從頭頂開始的高高背鰭像帆',"move: 'still', react: 'flee', fleeSpeed: 8, camo: true, bottom: true, spawn: { at: 'sand', p: 0.06, n: [1, 2], dy: [1, 2] }",['nnnnnnn..','nnnnnnnn.','ewnnnnnnt','.nnnnnn..'],{'n':'#7a5030','w':'#f0e8d8','t':'#5a3818','e':'#000'}),
 ('barredmoray','多帶蛇鯙','Echidna polyzona',3,'最大 80 公分；礁台、清澈的淺潟湖和外礁，0～20 公尺；主要吃小型甲殼類，白天晚上都吃。單獨或成群：FishBase 沒寫','單獨從礁石的洞裡探出頭（單獨是 Claude 訂的 ※），只出現在 20 公尺以淺；被摸就縮回去；白底、很多條深褐色寬橫帶',"move: 'still', react: 'hide', hideT: 5, spawn: { at: 'rock', p: 0.02, n: [1, 1], dy: [2, 4], maxY: 188 }",['.wnwnwnwn','ewnwnwnwn','.wnwnwnwn'],{'w':'#f0e8d8','n':'#4a3020','e':'#000'}),
 ('highfin','花點石斑魚','Epinephelus maculatus',3,'最大 61 公分；成魚在潟湖和外礁孤立的珊瑚丘，2～100 公尺；單獨，常在開闊的沙地和礁石的底部；主要吃住在沙裡的魚和甲殼類，有時吃章魚','單獨趴在礁石底部靠沙地的地方；會吞掉很近的小魚；淺褐色、滿身深褐色圓點、背上兩塊白斑',"move: 'still', react: 'flee', fleeSpeed: 20, prey: { keys: ['goby', 'goat'], range: 14, speed: 140, cd: [12, 20] }, spawn: { at: 'rock', p: 0.02, n: [1, 1], dy: [1, 2], minY: 29 }",['..nwnnwnn...','.nknknknkn..','enknknknknkt','.nknknknkn..','..wwwwww....'],{'n':'#b89868','k':'#4a3020','w':'#f4f0e8','t':'#8a7048','e':'#000'}),
 ]}
