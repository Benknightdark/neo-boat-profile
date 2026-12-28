# 將標準 QR Code 放置於「登船成員」名牌卡右上角

建立時間：2026-12-28 17:13:22（本地時間）
狀態：已完成

## 目的與可觀察成果

1. 啟用既有的 `src/utils/qrCode.ts`（ISO/IEC 18004 Byte Mode、Level H、Version 4、`33 × 33` 模組，導向 `https://neo-map.vercel.app/`），於整張白色「登船成員」名牌卡右上角繪製 `127 × 127 px` 獨立標準 QR Code 郵戳框（`x = 860..987, y = 1146..1273`，完整 4 模組 `12 px` 純白靜默區、`2 px` 深海墨藍整數填色邊框、`3 × 3 px` 模組，內框起始偶數座標 `(862, 1148)`）。
2. 完全保留放大約 2 倍的純淨 `840 × 840 px` 方形航海相框、真實姓名顯眼紅色警示與未填防呆、五大艦隊（南部、雲嘉、中部、萌獸 `10-16歲`、支援 `其他區`），以及名牌內「`登 船 成 員`」標題與「`船員 / CREW`」印記。
3. 在 Playwright E2E 恢復 `jsQR` 掃碼斷言，驗證初始預覽、下載 PNG（`1080 × 1920`）與 `50%` 縮小版（`540 × 960`）皆能穩定解碼出 `https://neo-map.vercel.app/`。

## 相關路徑

- `src/utils/crewCardRenderer.ts`
- `e2e/crew-pass.spec.ts`
- `.neo_harness/ARCHITECTURE.md`

## 發現與修正紀錄

- 初始設定 `NAMEPLATE_QR_BORDER = 3`（內框 `(863, 1149)` 為奇數座標）時，完整 `1080×1920` 預覽與下載 PNG 皆可解碼，但經 Chromium `drawImage` 雙線性縮小至 `50%`（`540×960`）時因像素相位偏移而無法解碼。
- 經實測調整為 `NAMEPLATE_QR_BORDER = 2`（總尺寸 `127 × 127 px`，內框偶數座標 `(862, 1148)`）後，Chromium `100%`、`75%`、`60%` 與 `50%` 縮放皆穩定解碼出 `https://neo-map.vercel.app/`。

## 工作步驟與進度

- [x] 建立執行計畫
- [x] 在 `crewCardRenderer.ts` 匯入 `getCrewCardQrMatrix`、匯出 `NAMEPLATE_QR_*` 常數並新增 `drawNameplateQrBadge()`
- [x] 在 `e2e/crew-pass.spec.ts` 恢復 `jsQR` 掃碼驗證（保留 `10-16歲` 斷言）
- [x] 同步 `.neo_harness/ARCHITECTURE.md`
- [x] 執行 `bun run verify`、`git diff --check` 與 `jsqr` 隔離檢查
- [x] 擷取並檢視成品樣張 PNG，歸檔計畫並更新 walkthrough

## 驗證命令與結果

- `bun run verify`：退出碼 `0`
  - Vitest：`Test Files 6 passed (6)`、`Tests 22 passed (22)`。
  - `vue-tsc --noEmit && vite build`：零錯誤（`dist/assets/index-BKs0Izx2.js` `148.26 kB`）。
  - Playwright Chromium E2E：`1 passed (3.6s)`，驗證初始預覽、下載之 `萌獸艦隊-E2E 測試船員.png`（`1080×1920`）及 `540×960` 縮小版皆解碼為 `https://neo-map.vercel.app/`，無 `pageerror`。
- `git diff --check`：通過，無格式異常。
- `jsqr` 隔離檢查：`dist/` 與正式 `src/`（排除 `__tests__`）皆未引用 `jsqr`。
- 視覺檢視：確認 `127 × 127 px` QR 郵戳貼附於名牌右上角，與相框、波浪飾紋、標題與「真實姓名」欄皆零重疊。

## 剩餘事項

- 實機手機相機／LINE 掃碼器於螢幕反光下的名牌右上角 QR Code（`127 × 127 px`）實掃表現，建議使用者於本機啟動 `bun run dev` 後實際測試；若未來需在極小縮圖（40% 以下）或高壓縮環境進一步提升容錯，可再放寬至 `moduleSize = 4`（約 `152 × 152 px`）。
