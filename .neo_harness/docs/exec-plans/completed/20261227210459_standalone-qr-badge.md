# 移除照片 QR 融合並改置右上角獨立標準 QR Code

建立時間：2026-12-27 21:04:59（本地時間）
狀態：已完成

## 目的與可觀察成果

1. 保留放大約 2 倍的方形航海相框（外框 `864 × 864 px`，內部純淨照片區 `840 × 840 px`，邊長為原 `400 px` 圓窗的 `2.1×`），移除照片上的 QR 點陣與白色靜默區，恢復完整高畫質人像（支援拖曳、縮放與色調濾鏡）。
2. 移除 `src/utils/artisticQrRenderer.ts` 與 `src/utils/__tests__/artisticQrRenderer.spec.ts`。
3. 保留 `src/utils/qrCode.ts`（Version 4 Level H，`https://neo-map.vercel.app/`）與 `devDependencies.jsqr`，改在船員證右上角留白處（`x = 874..1046, y = 84..256`，與左上角水手帽左右呼應、零遮擋）繪製獨立小型標準 QR Code 郵戳框（`172 × 172 px`，含完整 4 模組純白靜默區）。
4. 保留真實姓名顯眼紅色警示／未填禁止下載與五大艦隊（南部、雲嘉、中部、萌獸 15-16歲、支援 其他區）。

## 相關路徑

- `src/utils/artisticQrRenderer.ts`（刪除）
- `src/utils/__tests__/artisticQrRenderer.spec.ts`（刪除）
- `src/utils/crewCardRenderer.ts`
- `src/components/CrewCardPreview.vue`
- `src/components/CrewFormPanel.vue`
- `src/components/CrewCardStudio.vue`
- `e2e/crew-pass.spec.ts`
- `.neo_harness/ARCHITECTURE.md`

## 工作步驟與進度

- [x] 建立執行計畫並刪除 `artisticQrRenderer.ts` 與 `artisticQrRenderer.spec.ts`
- [x] 更新 `crewCardRenderer.ts`：`drawPhotoFrame()` 與 `drawCornerQrBadge()`
- [x] 更新 `CrewCardPreview.vue`、`CrewFormPanel.vue`、`CrewCardStudio.vue` 文案與熱區
- [x] 更新 `e2e/crew-pass.spec.ts` 與 `.neo_harness/ARCHITECTURE.md`
- [x] 執行 `bun run verify` 與 `git diff --check`
- [x] 擷取並檢視成品 PNG 樣張（含上傳模擬人像與未上傳佔位圖），更新 walkthrough 並歸檔計畫

## 驗證命令與結果

- `bun run verify`：退出碼 `0`
  - Vitest：`Test Files 6 passed (6)`、`Tests 22 passed (22)`。
  - `vue-tsc --noEmit && vite build`：零錯誤完成正式建置（`dist/assets/index-DgrQihun.js` `148.22 kB`）。
  - Playwright Chromium E2E：`1 passed (3.9s)`，驗證初始預覽、真實姓名防呆、五大艦隊切換，以及匯出之 `萌獸艦隊-E2E 測試船員.png`（`1080×1920`）與 `540×960` 縮小版右上角獨立 QR Code 皆解碼為 `https://neo-map.vercel.app/`，無 `pageerror`。
- `git diff --check`：通過，無格式異常。
- 視覺檢視：確認主相框照片完全純淨無 QR 點陣、右上角獨立 QR 郵戳與左上角水手帽平衡且零重疊、未上傳佔位插畫清晰。

## 剩餘事項

- 實機手機相機／LINE 掃碼器於螢幕反光下的右上角小型 QR Code（`172 × 172 px`）實掃表現，建議使用者以 `bun run dev` 實際測試。
