# Hướng dẫn terminal OpenArms

[English](terminal.md)

## Build và cấu hình

Làm theo [hướng dẫn build từ mã nguồn](../README.md). Lệnh `openarms` có thể dùng song song với `pi`; OpenArms lưu cấu hình và session tại `~/.openarms/agent/`. Dùng `/settings` để chọn theme `dark` tích hợp, hoặc đặt `"theme": "dark"` trong `~/.openarms/agent/settings.json` để dùng bảng màu OpenArms cố định. Màn hình khởi động hiện logo khuôn mặt và dòng `OpenArms v0.1.0`. Trong theme tối, chữ thường trắng dịu, còn chữ đậm Markdown và điểm nhấn giao diện dùng xanh dương `#5095E8`.

## Làm việc trong Plan hoặc Build

Phiên TUI mới và phiên mở lại bắt đầu ở **Plan**. Dùng `/plan`, `/build` hoặc `Alt+M` khi ô nhập có focus. Footer hiện chế độ hiện tại; Plan chỉ cho agent dùng các tool đọc tích hợp và chặn lệnh shell tương tác. Chuyển sang Build để sửa tệp hoặc dùng công cụ checklist. Xem [kiến trúc](architecture.vi.md) để biết ranh giới thực thi.

## Đọc transcript

| Phần | Nội dung hiển thị |
|---|---|
| Footer | Số token context đã dùng/giới hạn, ví dụ `15k/1M (auto)`, cùng các số liệu sử dụng, model và chế độ khi có. `?` nghĩa là chưa biết số token context. |
| Prompt | Khung nền xám đậm, viền xanh bên trái và có lề trong theme tối. |
| Tiến độ | `Working…` kèm thời gian đã chạy, cùng dòng tên tool và đồng hồ riêng. Khối suy luận và ảnh terminal được ẩn mặc định. |
| Todos | Khi agent gọi công cụ checklist trong Build, mỗi lượt làm việc hiện một khung trong transcript. `[ ]` là chưa làm, `[•]` màu xanh là đang làm, `[✓]` là đã xong. Các lần cập nhật sửa cùng khung; khi mở lại session, khung hiện trạng thái đã lưu mới nhất. |
| Kết quả tool | `edit` và `write` thành công chỉ hiện đường dẫn thay vì diff. Hầu hết output tool khác được ẩn trong transcript, lỗi vẫn hiển thị và CodeMode giữ renderer riêng. |
| Hoàn tất | `▣ Finished · model · thời lượng · giờ địa phương`, hoặc `Stopped` nếu hủy lượt chạy. Dòng này được lưu trong session. |

Chế độ hiển thị gọn chỉ thay đổi giao diện; tool result vẫn có trong context của agent. OpenArms không có lệnh `/files-changed`. Khi chạy trong Herdr, TUI gửi trạng thái `working` và `idle` qua socket local của pane. Kiểm thử PTY Linux chưa xác nhận việc nhận sự kiện trên pane Herdr thực tế.

## Kiểm tra local

Sau khi build, chạy các kiểm tra CLI và PTY Linux từ thư mục gốc repo. Script PTY cần Python và `pexpect`.

```sh
node --test packages/coding-agent/test/openarms-cli.e2e.mjs
python packages/coding-agent/test/openarms-tui.e2e.py
```

Fixture PTY xác nhận khi mở lại session có nhiều lần cập nhật, chỉ một khung checklist và dòng hoàn tất đã lưu được hiển thị.
