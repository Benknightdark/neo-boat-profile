# 架構

## 系統概觀

這是由瀏覽器執行的 Vue 單頁應用程式。`src/main.ts` 載入全域樣式並掛載 `src/App.vue`；根元件組合主視覺、船員證工作區與頁尾。網站以 Vite 建置靜態輸出，既有部署流程發布 `dist/`。

## 主要元件

| 元件 | 責任 | 允許依賴（目前可見） | 禁止依賴／檢查狀態 | 證據 |
| :--- | :--- | :--- | :--- | :--- |
| 應用程式入口與根元件 | 掛載應用、載入全域樣式、組合頁面區塊 | `src/main.ts` 載入 `App.vue` 與樣式；`App.vue` 載入頁面元件 | 沒有已確認的禁止依賴清單或機械檢查 | `src/main.ts`、`src/App.vue` |
| 船員證工作區 | 協調表單、預覽、拍照視窗、狀態與下載／分享 | 元件、`useCrewCardState`、檔名工具 | 沒有已確認的禁止依賴清單或機械檢查 | `src/components/CrewCardStudio.vue` |
| 介面元件 | 顯示表單、Canvas 預覽、相機視窗、主視覺（含「下載登島地圖QR Code」按鈕）與裝飾 SVG | 型別、艦隊設定、`mapQrRenderer`、工作區傳入的 props 與事件 | 沒有已確認的禁止依賴清單或機械檢查 | `src/components/` |
| Composables | 管理船員證反應式狀態、照片生命週期與相機串流 | Vue、`src/types/`、`src/utils/` 及瀏覽器媒體 API | 沒有已確認的禁止依賴清單或機械檢查 | `src/composables/` |
| 領域工具與設定 | 產生編號／日期／檔名、ISO/IEC 18004 Level H QR Code 矩陣、繪製獨立登島地圖 QR 圖卡（`960 × 1120 px`，文字「掃描我，去登島」）、繪製插圖與純淨船員證 Canvas（放大約 2 倍之 `840 × 840 px` 方形航海相框）、定義艦隊與資料型別 | `src/types/`、`src/constants/` 和 Canvas 瀏覽器 API | 沒有已確認的禁止依賴清單或機械檢查 | `src/utils/`（含 `qrCode.ts`、`mapQrRenderer.ts`、`crewCardRenderer.ts`）、`src/constants/`、`src/types/` |
| 測試與建置設定 | 執行 unit tests（含 `jsqr` 對 `qrCode.ts` 解碼驗證）、瀏覽器 E2E（含匯出 PNG 掃碼驗證）、型別檢查與靜態建置 | Vitest、Vue Test Utils、Playwright、`jsqr`（僅 `devDependencies`）、Vite 設定 | 無獨立架構檢查器 | `package.json`、`vite.config.ts`、`playwright.config.ts`、`src/**/__tests__/`、`e2e/` |

依賴方向是由目前匯入關係整理而成的文件描述；專案尚無可執行的依賴邊界檢查，不應把表格當成機械保證。

## 資料與控制流程

1. `App.vue` 將主視覺、船員證工作區與頁尾組合成頁面。
2. 工作區透過 `useCrewCardState` 管理姓名、艦隊、編號、日期、照片與構圖狀態；表單元件以 props／事件和工作區互動。真實姓名為必填，空白時表單會停用下載／分享並於工作區二次阻擋。
3. 照片可來自檔案選擇或使用者開啟的相機視窗。相機 Composable 取得影像串流並以 Canvas 擷取 Blob；照片狀態載入圖片供預覽及船員證繪製。
4. Canvas renderer 將純淨使用者照片放大繪製於 `840 × 840 px` 方形航海相框（船員證本身不含 QR Code），輸出完整 `1080 × 1920` 船員證（支援南部、雲嘉、中部、萌獸與支援五大艦隊）PNG Blob 供下載或原生分享。主視覺的「下載登島地圖QR Code」按鈕則呼叫 `mapQrRenderer.ts` 搭配 `qrCode.ts` 匯出 `960 × 1120 px` 獨立 QR Code PNG 圖卡（`https://neo-map.vercel.app/`，下方含文字「掃描我，去登島」）。`devDependencies.jsqr` 僅供單元測試與 E2E 掃碼驗證，不進入正式建置輸出。
5. 程式會在相機視窗關閉／卸載時停止串流，並在照片替換、清除或卸載時釋放對應 Object URL。

## 執行邊界

- 應用程式執行於瀏覽器，使用 DOM、Canvas、Blob、Object URL、檔案選擇及相機媒體 API。
- 即時相機功能需要瀏覽器提供 `navigator.mediaDevices.getUserMedia`；程式有相機不可用時的檔案上傳替代流程。實際瀏覽器支援範圍未文件化。
- 既有建置指令先執行 Vue 型別檢查，再產生 Vite 靜態輸出；部署 workflow 使用 `dist/`。
- 在 `src/` 搜尋未發現直接網路請求或瀏覽器持久化 API 呼叫；這不涵蓋依賴套件、瀏覽器或託管環境的行為。

## 不變量與機械驗證

| 不變量 | 狀態 | 驗證方式 |
| :--- | :--- | :--- |
| TypeScript 應用程式啟用 strict 檢查 | 可執行規則 | `bun run type-check` 或 `bun run build` |
| Unit tests、瀏覽器 E2E 與正式建置通過 | 可執行規則 | `bun run verify` |
| 匯入邊界符合本文件描述 | 文件規則；無架構檢查器 | 審查 `src/` 匯入與本文件 |

## 未確認事項

- 支援的瀏覽器與裝置版本未指定。
- 託管平台的權限、網域與部署保護設定不由此程式庫確認。
- 原生分享後，作業系統或接收應用程式如何處理檔案不在此程式碼控制範圍。
