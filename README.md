# tiny_diver — 偷摸海洋生物

多人連線的像素風網頁小遊戲：教練帶著潛水員下水，趁教練沒看到偷摸海洋生物。

在教練的眼皮子底下偷摸魚會更高分

玩：https://chiayuan830410.github.io/tiny_diver/

- 規格：[SPEC.md](SPEC.md)
- 原始碼在 `src/`（TypeScript）；`npm run build` 把整個網站產生在 `dist/`（不進 repo），瀏覽器載入的是 `dist/js/`
- 需要 Node 26（目前最新的長期支援版）以上（測試、工具、build 腳本都是 `.ts`，由 Node 直接執行，不用先轉換）
- `npm install` → `npm run check`（型別檢查）→ `npm test`（規則測試）→ `npm run e2e`（連線測試，需要 Chrome）
