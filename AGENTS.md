# Forever Young Crew Pass 專案規範

這是以 Vue 單頁應用程式呈現的船員證製作網站。使用者可填寫船員資料、選擇艦隊、拍攝或上傳照片，預覽並匯出船員證。

## 開始工作

1. 閱讀 `.neo_harness/ARCHITECTURE.md`，再查看任務涉及的程式碼、設定與測試。
2. 開始修改前檢查 `git status`、目前行為與驗收條件；保留既有及未相關變更。
3. 跨元件、多階段、遷移、陌生領域或可能跨工作階段的任務，依 `.neo_harness/PLANS.md` 建立或更新執行計畫。
4. 只記錄可由程式碼、設定或文件驗證的事實；未知事項標示為未知，不以猜測補齊。

## 專案知識

| 主題 | 來源 |
| :--- | :--- |
| 架構與資料流程 | [`.neo_harness/ARCHITECTURE.md`](.neo_harness/ARCHITECTURE.md) |
| 安全與照片處理邊界 | [`.neo_harness/SECURITY.md`](.neo_harness/SECURITY.md) |
| 執行計畫規範與目錄 | [`.neo_harness/PLANS.md`](.neo_harness/PLANS.md)、`.neo_harness/docs/exec-plans/` |
| 完整命令清單 | [`.neo_harness/docs/scripts.md`](.neo_harness/docs/scripts.md) |

## 驗證

統一驗證命令：`bun run verify`。它會依序執行 unit tests、E2E 與正式建置；建置包含 Vue 型別檢查。

## 工作規則

- 優先採用最小且可審查的變更；不得新增未要求的依賴、服務或外部連線。
- 驗證失敗時保留原始錯誤，修正根因後重跑；不得隱藏失敗狀態或宣稱未執行的檢查已通過。
- 命令優先使用精簡輸出選項；沒有可驗證命令時明確說明，不得建立假命令。
- Commit 訊息遵守 Conventional Commits 1.0.0：type 使用小寫；描述採使用者偏好語言、直接明確且不加句號；每個 commit 聚焦單一變更。提交前確認不包含未要求或既有的無關變更。

## 完成條件

- 要求的可觀察行為已完成，相關文件與計畫依需要同步。
- `bun run verify` 成功，並檢查 `git diff` 及 `git diff --check`。
- 交付內容說明變更、驗證命令與結果，以及尚未解決的限制。
