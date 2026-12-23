# tiny_diver 開發守則

給在這個 repo 工作的 Claude。每一條都是 Ken 定的規則或這個專案的既有做法。
有衝突或不確定時：停下來問人，不要自己選一個做。

## 動手之前
- 有疑問先問，不要先做。沒有疑問，也要先講做法、等對方確認再動手。
- 你的想法一律標成「建議」，由人決定。不要把沒被要求的新點子當成已定案做進去。
- 回答「這是什麼、為什麼這樣」之前，先比對程式和 SPEC.md，不要憑印象。
  沒查證、沒測試、只是推測的，要明講。

## 規格先於程式
- 任何改動：先改 SPEC.md，再寫程式。
- 生物：先查真實習性 → 寫進 SPEC 第 8 節 → 再改程式。
  資料不限中文，用有資料的語言查。所有物種都用精確的種，不用「代表種」。
- SPEC 當成一整份文件維護：每條規則放回它所屬的章節，不在文件尾巴打補丁。
  新功能需要新欄位就加欄位，並把整張表補齊。
- 被指出漏了一個案例時，把整份清單同類的情況都盤點一次，一起補。

## 分支、提交、上線
- 不直接推 main。開分支 → 發 PR → 合併。
- 分支名稱：
  - `feature/簡短英文名`：新功能、新規則
  - `bug/簡短英文名`：修正錯誤
  - `hotfix/簡短英文名`：線上壞掉、要馬上修的
- 一個功能一個 PR、一個 commit，要能單獨 revert。不相干的修正分開。
- GitHub 上的三項檢查全過（綠燈），開發的人或 AI 可以自己合併；有一項沒過就不能合併。
- commit 訊息：`做了什麼`（中文，講效果不講過程）。不用寫版本號。
  版本號是 build 時自動算的：前兩碼在 package.json 的 `release`（要進位先問 Ken），
  最後一碼是 main 的 commit 數。合併進 main 後 GitHub 自動 build 上線，那時才知道是哪一版。
- commit 的作者填「負責這次工作的人」，不要用環境預設的 Claude，並在訊息最後加註 AI 協作。
  這樣 GitHub 上看得出每個改動是誰那邊做的，也看得出是 AI 寫的：
      git -c user.name="那個人的名字" -c user.email="他 GitHub 帳號綁定的 email" commit ...
      （訊息最後空一行，再加）Co-Authored-By: Claude <noreply@anthropic.com>
  不知道該填誰、或不知道 email：先問人，不要猜。
- 合併上線後，告訴人「哪一版上線了、改了什麼、哪些驗證過、哪些沒有」。

## PR 檢查必須全過
每個 PR，GitHub 都會自動跑這三項（.github/workflows/check.yml，檢查名稱 `checks`）：
    npm run check    # 型別檢查
    npm test         # build + 規則測試
    npm run e2e      # build + 開真的瀏覽器測連線
- 推上去之後，開發的人或 AI 一定要回來看這個 PR 的檢查結果，不能推完就當作完成。
- 紅燈：回去看是哪一項沒過，修好再推，GitHub 會重跑。
- 綠燈才能合併，開發的人或 AI 都可以合併。
- 偶爾才失敗也算沒過：找出原因修掉，不要按重跑到過為止。
- 改了規則就要有對應的測試；修 bug 要先有一條會重現它的測試。
- 新功能一律測過再上。

## 程式寫法
- 所有手寫的程式都用 TypeScript：遊戲程式、測試、工具、build 腳本都是。
  不新增手寫的 .js／.mjs 檔。
- Node 用 26（最新的長期支援版）以上：測試、工具、build 腳本的 .ts 是 Node 直接執行的。
  版本寫在 package.json 的 engines 和 .github/workflows/ 的兩個檔，要換版本三個地方一起改。
- KISS、DRY、YAGNI、SOLID。
- 物種的屬性用資料定義（species.ts 的欄位），不要用中文名字比對。
- 可調的數字（距離、秒數、機率、罰金）放 src/rules.ts，並註明單位，不寫死在邏輯裡。
- 房主和加入的人都要用到的邏輯，放在 src/sim/ 共用一份，不要兩邊各寫一次。
- 註解用繁體中文，寫「為什麼」，不寫「做了什麼」。

## 專案結構
- SPEC.md：所有規則的唯一依據。
- sim-data/：跑模擬量到的數字。spawn-rates.md 是最新的出現機率表，`v版本號*.md` 是各版本的量測。
- research/：查習性留下的資料。
- 檔案和資料夾一律用英文命名（內容可以是中文）。
- src/rules.ts：所有可調的數字。src/species.ts：1,000 種生物的資料和圖。
- src/sim/：遊戲規則（房主算的）。coach 教練、creatures 生物、boids 魚群、
  touch 摸魚、dive 潛水流程、spawn 生成、snapshot 傳給玩家的畫面資料。
- src/client/：畫面和連線。render 畫圖、net 連線、predict 本地先動、hud 介面。
- dist/：`npm run build` 產生的整個網站（dist/js/ 是轉好的程式），不進 repo、不要手改。
  上線的版本由 GitHub 在合併進 main 時自己 build。網站多了新的靜態檔（圖、字型）要加進 build.ts 的 STATIC。
- index.html：網頁本身，build 不會改它（版本號是寫進 dist/ 裡那一份）。
- test/sim.test.ts：規則測試。test/e2e.ts：瀏覽器測試。
- tools/：整理物種資料、量連線的工具。
