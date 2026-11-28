| 指令 | 用途 |
| :--- | :--- |
| `bun install --frozen-lockfile` | 依鎖定檔安裝相依套件；既有部署流程使用此命令。 |
| `bun run dev` | 啟動本機開發伺服器。 |
| `bun run type-check` | 執行 Vue／TypeScript 型別檢查。 |
| `bun run test` | 執行 Vitest 測試。 |
| `bun run test --reporter=dot` | 以精簡 reporter 執行 Vitest；統一驗證使用此命令。 |
| `bun run e2e:install` | 安裝本機 Chromium 測試瀏覽器。 |
| `bunx playwright install --with-deps chromium` | 在 Linux CI 安裝 Chromium 與系統相依項目。 |
| `bun run e2e` | 建置網站並執行 Chromium E2E。 |
| `bun run build` | 先執行 Vue 型別檢查，再產生正式靜態建置。 |
| `bun run verify` | 依序執行 unit tests、E2E 與正式建置，作為統一驗證入口。 |
| `bun run preview` | 預覽已完成的正式建置。 |
