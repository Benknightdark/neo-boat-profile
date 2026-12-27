# 縮減 QR 外部空白框（80px → 24px）並新增萌獸艦隊與支援艦隊

建立時間：2026-12-27 20:24:54（本地時間）
狀態：已完成

## 目的與可觀察成果

1. **Part A — 縮減 QR 外部空白框並放大照片區**：將純白靜默區由 `4` 模組（`80 px`）縮減 70% 至 `1` 模組（`24 px`），模組邊長放大為 `24 px`，使內部彩色照片融合區放大至 **`792 × 792 px`**（原 400px 圓窗的 1.98× 邊長），深海墨藍外框收細為四邊等寬 `12 px`（`864 × 864 px`）。
2. **Part B — 新增兩個艦隊選項**：擴充型別、設定、專屬航海郵戳徽章、表單格線（桌面 6 欄：上排 3 格各佔 2 欄、下排 2 格各佔 3 欄；手機單欄）、主視覺標語、HTML meta 與測試，加入：
   - **萌獸艦隊（15-16歲）**：`id: 'mengshou'`、`englishLabel: 'MENGSHOU FLEET'`、`tagline: '青春無畏'`、`accentColor: '#B5823E'`、`emblemType: 'paw'`
   - **支援艦隊（其他區）**：`id: 'support'`、`englishLabel: 'SUPPORT FLEET'`、`tagline: '並肩護航'`、`accentColor: '#6B5E8A'`、`emblemType: 'lifebuoy'`

## 相關路徑

- `src/utils/artisticQrRenderer.ts`
- `src/utils/crewCardRenderer.ts`
- `src/components/CrewCardPreview.vue`
- `src/types/crew.ts`
- `src/constants/fleets.ts`
- `src/utils/cardIllustrations.ts`
- `src/components/CrewFormPanel.vue`
- `src/components/TheHeroOcean.vue`
- `index.html`
- `src/utils/__tests__/artisticQrRenderer.spec.ts`
- `src/components/__tests__/CrewFormPanel.spec.ts`
- `src/utils/__tests__/downloadFilename.spec.ts`
- `e2e/crew-pass.spec.ts`
- `.neo_harness/ARCHITECTURE.md`

## 工作步驟與進度

- [x] 建立執行計畫
- [x] Part A：更新 QR 靜默區、外框尺寸、側邊資訊、水手帽與預覽拖曳熱區
- [x] Part B：擴充 `FleetId` / `FleetEmblemType`、`FLEET_OPTIONS`、`drawFleetEmblem()`、五艦隊格線與文案
- [x] 更新單元測試、E2E 與 `.neo_harness/ARCHITECTURE.md`
- [x] 執行 `bun run verify` 與 `git diff --check`
- [x] 擷取並檢視成品樣張（萌獸艦隊、支援艦隊、五艦隊表單畫面），更新 walkthrough 並歸檔計畫

## 驗證命令與結果

- `bun run verify`：退出碼 `0`
  - Vitest：`Test Files 7 passed (7)`、`Tests 26 passed (26)`（涵蓋 `840×840` / `420×420` 尺寸斷言、12px `#1A3A52` 深海墨藍外框包圍 `24px` 1 模組白邊之 100% 與 50% `jsQR` 解碼驗證、五大艦隊標籤與切換及檔名測試）。
  - `vue-tsc --noEmit && vite build`：零錯誤完成正式建置（`dist/assets/index-BkRbUQIV.js` `148.95 kB`）。
  - Playwright Chromium E2E：`1 passed (4.0s)`，驗證萌獸艦隊／支援艦隊可見與切換，並確認匯出之 `萌獸艦隊-E2E 測試船員.png`（`1080×1920`）與 `540×960` 縮小版皆解碼為 `https://neo-map.vercel.app/`，無 `pageerror`。
- `git diff --check`：通過，無格式問題。
- 視覺檢視：確認縮窄後 `24 px` 白邊俐落對稱、照片放大至 `792 × 792 px`、掌印與救生圈郵戳清晰且不與帆船重疊、五艦隊桌面 6 欄排版無缺角。

## 剩餘事項

- 實機手機相機／LINE 掃碼器於螢幕反光與真實人像照片下的 `1` 模組精簡白邊實掃體驗，建議使用者於本機啟動 `bun run dev` 後實際測試。
