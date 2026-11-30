<p align="center">
  <img src="assets/OpenArms_Logo_Colored.svg" alt="" width="192" align="absmiddle">
</p>
<p align="center">
  <img src="docs/assets/openarms-logo.svg" alt="OpenArms logo" width="560">
</p>

[![Docs](https://img.shields.io/badge/docs-OpenArms-blue?style=for-the-badge)](docs/README.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](#license)

**OpenArms bổ sung menu quản lý skill, rút gọn tool output và xem Git diff ngay trong [OpenCode](https://opencode.ai/).**

<p align="center">
  <img src="assets/openarms-dialog.png" alt="OpenArms UI" width="560">
</p>

## Tính năng

| Khi bạn muốn… | Dùng | Kết quả |
|---|---|---|
| Bật/tắt hoặc yêu cầu một skill | `/arms-skills` → **Skills management** | Duyệt catalog native và chọn **ON**, **OFF** hoặc **REQUEST** theo project. |
| Đọc kết quả build hoặc test mà không phải cuộn qua toàn bộ log | `/arms-skills` → **Output compaction** | Tool output được hỗ trợ có thể được rút gọn; khi có thay đổi, OpenArms giữ bản gốc để tra lại nếu lưu thành công. |
| Kiểm tra thay đổi so với một nhánh | `/files-changed` | So **Workspace** (gồm chỉnh sửa local và file untracked không bị ignore) hoặc **HEAD commit** (chỉ snapshot đã commit). Không fetch, checkout hay gọi model. |
| Bật/tắt chức năng theo project | `/arms-skills` → **Features** | Quản lý Skills management, Output compaction và Compact transcript nếu host hỗ trợ. Menu vẫn mở được khi mọi tính năng đều tắt. |


## Cài đặt

Cần OpenCode có TUI và native skill API tương thích. Để cài dependencies và chạy kiểm tra, dùng Node.js theo [yêu cầu trong `package.json`](package.json). Nếu đang dùng OpenArms 0.1, đọc [Migration](docs/migration.md) trước khi thay runtime.

**1. Clone nhánh chứa các tính năng trong README này và in đường dẫn plugin**

```bash
git clone --branch refactor/openarms-v0.2 https://github.com/apase95/OpenArms.git
cd OpenArms
npm ci
node scripts/opencode-link.mjs
```

Giữ checkout ở một vị trí ổn định. Lệnh `opencode-link.mjs` **chỉ in JSON**; không sửa config, cài plugin hoặc deploy.

**2. Thêm từng fragment vào đúng config OpenCode**

| File config | Entry cần thêm vào `plugin` |
|---|---|
| `opencode.json` | `file:///…/OpenArms/plugins/skill-router-server.ts` |
| `tui.json` | `file:///…/OpenArms/plugins/skill-router-tui.tsx` |

Dùng URL tuyệt đối từ output và merge từng fragment vào file tương ứng. Giữ các plugin hiện có; không dán cả object output vào một file và không redirect output đè config. Với tính năng quản lý skill, server và TUI cần dùng chung filesystem cục bộ.

**3. Khởi động lại OpenCode**

Restart client và server đang nạp plugin. OpenCode đọc plugin trực tiếp từ checkout: đổi branch hoặc sửa source có thể đổi code được nạp ở lần restart sau. Xem [cách tháo nối và rollback](docs/migration.md#checkout-link) khi cần.

<a id="dung-ngay"></a>
## Dùng ngay

1. **Thử Git diff:** trong một Git worktree, chạy `/files-changed` → chọn **HEAD commit** → chọn nhánh đích. Nếu muốn xem cả file đang sửa trên máy, chọn **Workspace**.
2. **Duyệt skill:** cài skill theo [hướng dẫn native](docs/skills.md#library), rồi mở `/arms-skills` → **Skills management**. **REQUEST** chỉ thêm yêu cầu vào draft; đọc lại rồi tự gửi. **ON** không cấp quyền mới hay gỡ quyền từ chối của OpenCode.
3. **Kiểm tra output:** khi tool output được rút gọn, dùng [hướng dẫn đọc marker và log](docs/output.md) để tìm bản gốc. Log có thể chứa dữ liệu nhạy cảm; không chia sẻ hoặc commit raw artifacts.

OpenCode vẫn sở hữu model, agent loop, cách nạp skill và quyền native. OpenArms không tự gửi prompt hay quản lý hội thoại.

## Đọc tiếp

- [Features](docs/features.md) — công tắc theo project, Git diff và phím điều hướng.
- [Skills](docs/skills.md) · [Output](docs/output.md) — quyền, draft, output và lưu trữ log.
- [Architecture](docs/architecture.md) · [Verification](docs/verification.md) — ranh giới host/plugin và cách kiểm tra.
- [Migration](docs/migration.md) — nâng cấp, tháo nối và rollback.

## License

OpenArms dùng giấy phép [MIT](LICENSE). Skill cài riêng không đi kèm repository và giữ giấy phép riêng.
