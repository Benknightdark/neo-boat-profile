| 指令 | 用途 |
| :--- | :--- |
| `bun install --frozen-lockfile` | 依鎖定檔安裝相依套件；既有部署流程使用此命令。 |
| `bun run dev` | 啟動本機開發伺服器。 |
| `bun run type-check` | 執行 Vue／TypeScript 型別檢查。 |
| `bun run test` | 執行 Vitest 測試。 |
| `bun run test --reporter=dot` | 以精簡 reporter 執行 Vitest；統一驗證使用此命令。 |
| `bun run build` | 先執行 Vue 型別檢查，再產生正式靜態建置。 |
| `bun run verify` | 依序執行測試與正式建置，作為統一驗證入口。 |
| `bun run preview` | 預覽已完成的正式建置。 |
