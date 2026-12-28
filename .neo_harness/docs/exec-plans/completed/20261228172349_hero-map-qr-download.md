# 移除船員證 QR Code 並於主視覺新增「下載登島地圖QR Code」按鈕

建立時間：2026-12-28 17:23:49（本地時間）
狀態：已完成

## 目的與可觀察成果

1. 自 `src/utils/crewCardRenderer.ts` 移除名牌卡右上角 QR Code，讓船員證維持純淨 `840 × 840 px` 放大照片、真實姓名顯眼警示防呆與五大艦隊（含 `10-16歲` 萌獸艦隊與 `其他區` 支援艦隊）。
2. 在主視覺 `src/components/TheHeroOcean.vue` 的「打造我的船員證」右側並排新增按鈕 **`下載登島地圖QR Code`**。
3. 新增 `src/utils/mapQrRenderer.ts`，點擊按鈕後匯出 `960 × 1120 px` 獨立 QR Code PNG（檔名 `登島地圖-QRCode.png`，連結 `https://neo-map.vercel.app/`，內含 ISO 4 模組靜默區與 `18 px` 整數模組），下方置中顯示文字 **「`掃描我，去登島`」**。

## 相關路徑

- `src/utils/crewCardRenderer.ts`
- `src/utils/mapQrRenderer.ts`（新增）
- `src/components/TheHeroOcean.vue`
- `src/components/__tests__/TheHeroOcean.spec.ts`（新增）
- `e2e/crew-pass.spec.ts`
- `.neo_harness/ARCHITECTURE.md`

## 工作步驟與進度

- [x] 建立執行計畫
- [x] 移除 `crewCardRenderer.ts` 的 `drawNameplateQrBadge()` 與相關常數
- [x] 新增 `mapQrRenderer.ts` 繪製與匯出 `960 × 1120 px` 登島地圖 QR Code 圖卡
- [x] 在 `TheHeroOcean.vue` 新增並列按鈕、錯誤提示與 Object URL 釋放
- [x] 新增 `TheHeroOcean.spec.ts`、更新 `e2e/crew-pass.spec.ts` 與 `.neo_harness/ARCHITECTURE.md`
- [x] 執行 `bun run verify`、`git diff --check` 與 `jsqr` 隔離檢查
- [x] 擷取並檢視登島地圖 QR PNG、主視覺桌面／手機截圖與純淨船員證 PNG，歸檔計畫並更新 walkthrough

## 驗證命令與結果

- `bun run verify`：退出碼 `0`
  - Vitest：`Test Files 7 passed (7)`、`Tests 25 passed (25)`（含新增 `TheHeroOcean.spec.ts` 3 項互動／下載／錯誤提示測試）。
  - `vue-tsc --noEmit && vite build`：零錯誤（`dist/assets/index-DhcaRLuH.js` `151.10 kB`）。
  - Playwright Chromium E2E：`1 passed (3.3s)`，驗證下載之 `登島地圖-QRCode.png`（`960×1120` 與 `480×560`）皆解碼為 `https://neo-map.vercel.app/`，且船員證 PNG（`萌獸艦隊-E2E 測試船員.png`）已不含 QR Code（`jsQR` 回傳 `undefined`），無 `pageerror`。
- `git diff --check`：通過，無格式異常。
- `jsqr` 隔離檢查：`dist/` 與正式 `src/`（排除 `__tests__`）皆未引用 `jsqr`。
- 視覺檢視：確認 `map-qr-card.png` 下方清晰印出「`掃描我，去登島`」且 QR 模組銳利、`hero-desktop.png` 兩顆按鈕對齊並排、`hero-mobile.png` 自動換行無爆版、`sample-crew-pass.png` 名牌右上角乾淨無 QR Code。

## 剩餘事項

- 實機手機相機／LINE 掃碼器對 `登島地圖-QRCode.png` 實掃表現，建議使用者於本機啟動 `bun run dev` 後下載實測。
- 觀察到 `390 px` 手機版既有的五大艦隊列 `.hero-fleet-badges` 最後一字「隊」換行（非本次變更範圍，若需調整可另案加上分隔點換行）。
