# Kiến trúc và thiết kế chế độ làm việc

[English](../en/architecture.md)

OpenArms tái sử dụng coding-agent, bộ máy quản lý session, MCP và CodeMode của Pi; đồng thời thay đổi lệnh CLI, đường dẫn tài nguyên và TUI. Session kiểm tra quyền theo chế độ khi điều phối tool, thay vì chỉ ẩn tool khỏi model.

| Ranh giới | Hành vi dự kiến |
|---|---|
| Dữ liệu người dùng | OpenArms sở hữu `~/.openarms/`; không tự tìm hay đồng bộ dữ liệu riêng của Pi. |
| Dữ liệu dự án | Dùng `<repo>/.openarms/` cho cấu hình OpenArms theo dự án. |
| Session | Giữ định dạng và hành vi resume của Pi. Chỉ nhập session khi người dùng chủ động. Tách memory xuyên phiên khỏi transcript và context gửi model. |
| Plan và Build | Phiên TUI mới và phiên resume bắt đầu ở Plan. `/plan` và `/build` chuyển chế độ. Footer mặc định hiển thị `[PLAN]` hoặc `[BUILD]`. Plan chỉ cho phép các tool đọc tích hợp đang bật và chặn shell tương tác. Chưa có trình chạy cô lập để chạy test phát sinh file trong Plan. |

## Phím chuyển chế độ

`Alt+M` đổi chế độ khi ô nhập đang có focus. Dùng `/plan` hoặc `/build` nếu terminal giữ tổ hợp phím này. `Tab` và `Shift+Tab` giữ [hành vi của Pi](https://github.com/earendil-works/pi/blob/v1.8.0/packages/coding-agent/docs/keybindings.md).
