# Kiến trúc và thiết kế chế độ làm việc

[English](architecture.md)

**Thiết kế đã chốt, chưa triển khai.** Tái sử dụng coding-agent, bộ máy quản lý session, MCP và CodeMode của Pi. Thay đổi trước ở lệnh CLI, đường dẫn tài nguyên và TUI. Ưu tiên điểm mở rộng sẵn có của Pi; nếu phải sửa lõi, giữ thay đổi nhỏ và ghi rõ lý do.

| Ranh giới | Hành vi dự kiến |
|---|---|
| Dữ liệu người dùng | OpenArms sở hữu `~/.openarms/`; không tự tìm hay đồng bộ dữ liệu riêng của Pi. |
| Dữ liệu dự án | Dùng `<repo>/.openarms/` cho cấu hình OpenArms theo dự án. |
| Session | Giữ định dạng và hành vi resume của Pi. Chỉ nhập session khi người dùng chủ động. Tách memory xuyên phiên khỏi transcript và context gửi model. |
| Plan và Build | Phiên mới và phiên resume bắt đầu ở Plan. `/plan` và `/build` chuyển chế độ. Nhãn `[PLAN]` hoặc `[BUILD]` trong footer phản ánh quyền thực thi. Plan chặn thao tác ghi vào workspace thật. Test hoặc build phát sinh file phải chạy trong bản sao tạm được cô lập. |

## Phím chuyển chế độ

[Tài liệu phím tắt của Pi v1.8.0](https://github.com/earendil-works/pi/blob/v1.8.0/packages/coding-agent/docs/keybindings.md) dùng `Tab` cho nhập liệu/gợi ý và `Shift+Tab` để đổi mức suy luận. Giữ cả hai. **Đề xuất:** cho phép dùng `Alt+M` để chuyển mode; danh sách mặc định của Pi không có tổ hợp này. Trước mắt dùng `/plan` và `/build`. Trước khi đặt mặc định, kiểm tra phím chuyển mode trên terminal Linux, multiplexer và danh sách `/hotkeys` thực tế.
