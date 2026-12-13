# OpenArms

<p align="center">
  <img src="assets/OpenArms_Sigil_Colored.svg" alt="Biểu tượng OpenArms" width="128"><br>
  <img src="assets/OpenArms_Logo_Font_Colored.svg" alt="Chữ OpenArms" width="500">
</p>

---

[English](README.md) · [Tài liệu](docs/README.vi.md) · [Các bản phát hành](https://github.com/apase95/OpenArms/releases)

## Introduction

**OpenArms** là Harness CLI, phát triển trên nền [Pi v1.8.0](https://github.com/earendil-works/pi/releases/tag/v1.8.0). Bạn có thể dùng OpenArms để tìm hiểu mã nguồn, lên kế hoạch, rồi chủ động cho phép agent sửa file và chạy lệnh. Cấu hình và phiên làm việc được lưu trên máy, yêu cầu gửi đến mô hình vẫn có thể đi qua nhà cung cấp bạn chọn.


## Key features

Plan / Build đã có trong CLI tương tác; bảy mục còn lại là [thiết kế chưa triển khai](docs/vi/features/README.vi.md).

| Tính năng | Mô tả |
| --- | --- |
| [`/plan`, `/build`](docs/vi/terminal.vi.md) | Phiên tương tác bắt đầu ở Plan: agent có thể đọc mã nhưng không sửa file hoặc chạy lệnh shell. Dùng `/build` để cho phép thực thi kế hoạch và `/plan` để quay lại chế độ chỉ đọc. |
| [`@skill:name`](docs/vi/features/multi-skill.vi.md) | Chọn nhiều skill trong một prompt, ví dụ `@skill:diagnosing-bugs` để tìm nguyên nhân và `@skill:tdd` để kiểm chứng bản sửa. Vẫn giữ cú pháp `/skill:name`. |
| [`@single`](docs/vi/features/single-handoffs.vi.md) | Điều phối một nhiệm vụ: Scout đọc mã và tìm bằng chứng, Implementer thực hiện thay đổi, Reviewer chuẩn bị cách kiểm chứng theo tiêu chí nghiệm thu trước khi xem diff. |
| [`@parallel`](docs/vi/features/parallel-handoff.vi.md) | Khảo sát song song nhiều câu hỏi hoặc giả thuyết bằng các Scout chỉ đọc. Agent điều phối tổng hợp kết quả để bàn giao, không tự bắt đầu sửa mã. |
| [`@multitask`](docs/vi/features/multitask.vi.md) | Thực thi song song các nhiệm vụ sửa mã độc lập. Mỗi nhiệm vụ ghi vào Git worktree riêng; agent điều phối xem diff, ghép thay đổi và kiểm tra kết quả sau khi ghép. |
| [`compaction`](docs/vi/features/context-compaction.vi.md) | Mở rộng cơ chế rút gọn ngữ cảnh của Pi để giữ nguyên các ràng buộc đã ghim và ghi lại phần việc còn dở, giúp agent tiếp tục đúng chỗ sau khi rút gọn hoặc mở lại phiên. |
| [`scope-ci`](docs/vi/features/scoped-ci.vi.md) | Chạy kiểm tra theo package thay đổi và các package bị ảnh hưởng. Dùng cùng cách chọn test trên máy và CI; vẫn chạy đầy đủ trước khi phát hành. |
| [`codebase-subagent-splitting`](docs/vi/workspace-scopes.vi.md) | Giao cho mỗi sub-agent một câu hỏi và vùng mã nguồn ban đầu theo package hoặc quan hệ phụ thuộc. Chỉ mở rộng sang vùng khác khi có bằng chứng cần theo dõi, thay vì mặc định quét cả repo. |

### Design Pattern

Xem [sơ đồ kiến trúc và chú thích](docs/vi/feature-architecture.vi.md).

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/plan-build.svg" alt="Plan chỉ có công cụ đọc; Build khôi phục bộ công cụ đã cấu hình">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/multi-skill.svg" alt="Luồng chọn nhiều skill từ một prompt">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/single-handoffs.svg" alt="Luồng bàn giao giữa Scout, Orchestrator, Implementer và Reviewer">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/parallel-investigation.svg" alt="Các Scout chỉ đọc trả bằng chứng về điều phối viên để tổng hợp thành báo cáo Markdown">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/multitask.svg" alt="Một nhánh multitask gồm điều phối viên, Scout, Implementer và Reviewer">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/compaction.svg" alt="Ngữ cảnh sau compaction gồm tóm tắt, các lượt gần đây và ràng buộc đã ghim">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/scope-ci.svg" alt="Chọn kiểm thử theo package thay đổi và package bị ảnh hưởng">
</p>

<p align="center">
  <img width="640" src="docs/assets/feature-architecture/codebase-subagent-splitting.svg" alt="Scout bắt đầu ở một vùng mã nguồn và mở rộng khảo sát khi có bằng chứng">
</p>


## Architechture

OpenArms dùng TypeScript và Node.js trong monorepo quản lý bằng npm workspaces. Dự án xây dựng trên runtime agent, cơ chế quản lý phiên và các thành phần terminal của Pi.

| Package | Vai trò |
| --- | --- |
| [`coding-agent`](packages/coding-agent) | CLI, vòng đời phiên, cấu hình dự án và kiểm soát Plan/Build tại điểm thực thi công cụ. |
| [`tui`](packages/tui) | Hiển thị terminal, xử lý nhập liệu và các thành phần giao diện. |
| [`agent`](packages/agent) và [`ai`](packages/ai) | Vòng lặp agent, tích hợp nhà cung cấp mô hình và nhận phản hồi theo luồng. |
| [`mcp`](packages/mcp) và [`codemode`](packages/codemode) | Tích hợp MCP và kết hợp các công cụ bằng mã. |


## How to use?

### Build từ mã nguồn trên Linux


```sh
git clone https://github.com/apase95/OpenArms.git
cd OpenArms
npm ci --ignore-scripts
npm run hydrate:model-data
npm run build:offline
./packages/coding-agent/dist/bundle/cli.js --help
```

Từ thư mục mã nguồn OpenArms, tạo liên kết tượng trưng trong thư mục có trên `PATH`:

```sh
mkdir -p "$HOME/.local/bin"
ln -s "$PWD/packages/coding-agent/dist/bundle/cli.js" "$HOME/.local/bin/openarms"
```

Đảm bảo `~/.local/bin` có trong `PATH`. Dùng liên kết này để chạy `openarms` song song với `pi` vì hai dự án vẫn dùng chung tên package npm của Pi.

### Bắt đầu phiên làm việc

```sh
cd /path/to/your/project
openarms
```

1. Nếu chưa cấu hình nhà cung cấp, dùng `/login` để kết nối một nhà cung cấp được hỗ trợ, rồi dùng `/model` để chọn mô hình.
2. Bắt đầu trong **Plan**. Ví dụ: “Đọc repo này và đề xuất thay đổi nhỏ nhất để sửa ca kiểm thử đang lỗi.”
3. Xem lại kế hoạch và gõ `/build` khi muốn cho phép sửa file và chạy lệnh. Dùng `/plan` để quay lại.


## Contact

- [GitHub Issues](https://github.com/apase95/OpenArms/issues) — báo lỗi và đề xuất tính năng.
- **Hồ Đặng Thái Duy** — [GitHub](https://github.com/apase95) · [Email](mailto:hodtduy.work@gmail.com) · [LinkedIn](https://www.linkedin.com/in/duy-ho-dang-thai-a33159383/).


## License

OpenArms phát hành theo [giấy phép MIT](LICENSE) và giữ nguyên các thông báo bản quyền MIT từ Pi.
