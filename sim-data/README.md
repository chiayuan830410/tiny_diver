# sim-data：跑模擬量到的數字

這裡放的是「自己跑程式量出來的數字」：模擬幾局、量到什麼。規則本身寫在 `SPEC.md`；這裡的數字會隨程式改動而過期。

- `spawn-rates.md`：每一種生物一局出現的機率，**最新的一份**。由 `npm run stats` 重新產生。
- `v版本號-spawn-rates.md`：同一張表在那個版本的留底（`npm run stats` 每跑一次留一份）。
- `v版本號.md`：那個版本做的其他量測。新的量測寫進當時版本號的檔案。
- `before-versions.md`：還沒標版本號時的舊記錄。
- `terrain-contrast.md`：小生物在岩石前面看不看得清楚。由 `npm run contrast` 重新產生。
