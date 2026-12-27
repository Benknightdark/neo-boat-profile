# 船員證 2× 方形照片 QR Code 融合與真實姓名必填警示

建立時間：2026-12-27 19:38:05（本地時間）
狀態：已完成

## 目的與可觀察成果

1. 將船員證（`1080 × 1920 px`）的使用者上傳照片區由原本直徑 `400 px` 圓形船艙窗，放大並重新設計為邊長放大約 2 倍的方形航海 QR 頭像框（含 ISO/IEC 18004 四模組白色靜默區 `820 × 820 px`，外框 `852 × 880 px`，內部照片融合區 `660 × 660 px`）。
2. 參考 `x-hw/amazing-qr` 彩色融合（`-c`）演算法，在瀏覽器端以零執行期依賴實作 ISO/IEC 18004 Byte Mode + Error Correction Level H QR Code（連結 `https://neo-map.vercel.app/`），並保護定位圖案、白色分隔線、時序線、校正圖案、格式資訊與暗模組。
3. 姓名輸入欄位改為「真實姓名（必填）」，加上高對比紅色顯眼警示說明，提醒使用者務必輸入正確的人名；未填寫姓名時停用下載與分享並提供一鍵聚焦引導。
4. 新增純 JS 開發測試依賴 `jsqr`（僅 `devDependencies`），於 Vitest 與 Playwright E2E 直接掃描驗證匯出之 `1080 × 1920` 船員證 PNG 與縮小版可正確解碼出 `https://neo-map.vercel.app/`。

## 背景、限制與決策

- 執行期依賴（`dependencies`）維持零新增，無外部網路連線與持久化儲存。
- `jsqr@1.4.0` 僅安裝於 `devDependencies`，經檢查不存在於 `dist/` 與正式 `src/`。
- `https://neo-map.vercel.app/` 為 27 bytes UTF-8，在 Level H 容錯下選用 Version 4（`33 × 33` 模組，上限 34 bytes）；校正圖案僅位於右下角 `(26, 26)`，中央人臉不被校正方塊遮擋。
- 每個資料模組為 `20 × 20 px`，中央對稱 `8 × 8 px`（佔寬度 40%、面積 16%）繪製純黑／純白核心點，其餘 84% 面積完整呈現高解析彩色照片，並對極端純黑／純白背景做 `[24, 232]` 輕微動態範圍緩衝。
- 欄位一由「姓名 / 暱稱」改為「真實姓名」，未填名時畫布顯示淡色提示「請輸入正確人名」且表單阻擋下載／分享；`downloadFilename.ts` 的底層預設回退工具保持相容。
- 視覺檢視階段發現右側下方 `SET SAIL · 夢想艦隊` 原 `#3D6E8C` 與深海背景撞色，已調整為 `rgba(246, 242, 233, 0.90)` 確保清晰對比並重跑驗證。

## 相關路徑

- `package.json`、`bun.lock`
- `src/utils/qrCode.ts`（新增）
- `src/utils/artisticQrRenderer.ts`（新增）
- `src/utils/crewCardRenderer.ts`
- `src/components/CrewFormPanel.vue`
- `src/components/CrewCardPreview.vue`
- `src/components/CrewCardStudio.vue`
- `src/utils/__tests__/qrCode.spec.ts`（新增）
- `src/utils/__tests__/artisticQrRenderer.spec.ts`（新增）
- `src/components/__tests__/CrewFormPanel.spec.ts`
- `e2e/crew-pass.spec.ts`
- `.neo_harness/ARCHITECTURE.md`

## 工作步驟與進度

- [x] 建立本執行計畫並安裝開發測試依賴 `jsqr@1.4.0`
- [x] 實作純 TypeScript ISO/IEC 18004 QR 編碼器 `src/utils/qrCode.ts`
- [x] 實作 `amazing-qr` 彩色融合渲染器 `src/utils/artisticQrRenderer.ts`
- [x] 重新設計 `1080 × 1920` 船員證 Canvas 構圖 `src/utils/crewCardRenderer.ts`
- [x] 更新 `CrewFormPanel.vue`、`CrewCardPreview.vue` 與 `CrewCardStudio.vue`
- [x] 撰寫 `jsQR` 單元測試、表單警示測試與 E2E 真實 PNG 掃碼驗證
- [x] 同步 `.neo_harness/ARCHITECTURE.md`、安裝 Playwright Chromium、通過 `bun run verify`、視覺檢視成品樣張並修正側邊文字對比

## 驗證命令與結果

- `bun run e2e:install`：成功下載 Playwright Chromium v1255（`mac-arm64`）。
- `bun run verify`（對比修正後最終執行）：退出碼 `0`
  - Vitest：`Test Files 7 passed (7)`、`Tests 25 passed (25)`（涵蓋 Version 4／短網址／Version 7+ QR 解碼、模擬人像／全黑／全白／高頻格紋／50% 縮小取樣解碼，以及真實姓名警示與停用防呆測試）。
  - `vue-tsc --noEmit && vite build`：零錯誤完成正式建置（`dist/assets/index-C-DmStFp.js 148.45 kB`）。
  - Playwright E2E：`1 passed (3.8s)`，驗證姓名警示與空名停用、初始預覽畫布解碼、上傳 `400×400` 彩色模擬人像後下載之 `1080×1920` PNG 及 `540×960` 縮小版皆解碼為 `https://neo-map.vercel.app/`，且無 `pageerror`。
- `jsqr` 隔離檢查：確認 `dist/` 與正式 `src/`（排除 `__tests__`）均未引用 `jsqr`。

## 剩餘事項與限制

- 實機各廠牌手機相機與 LINE 內建掃碼器於螢幕反光或不同距離下之實掃體驗，需由使用者於本機啟動 `bun run dev` 上傳真實自拍照後手動複測。
