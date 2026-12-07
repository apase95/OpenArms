# Phát triển và kiểm chứng

[English](../en/development.md)

## Build và kiểm tra trên Linux

Làm theo [hướng dẫn build từ mã nguồn](../../README.md). Sau khi sửa mã của coding-agent, build lại package trong workspace và chạy các kiểm tra phù hợp với thay đổi:

```sh
npm run build -w @earendil-works/pi-coding-agent
node --test packages/coding-agent/test/openarms-cli.e2e.mjs
python packages/coding-agent/test/openarms-tui.e2e.py
```

Các kiểm tra CLI chạy bản đóng gói với dữ liệu tạm. Script Python cần `pexpect` và dùng PTY Linux để kiểm tra chuyển chế độ, chặn shell và hiển thị transcript đã lưu, bao gồm các lần cập nhật checklist. Script không kiểm chứng kết nối với nhà cung cấp model hay pane Herdr thực tế.

Xem [Kiến trúc](architecture.vi.md) để biết ranh giới thực thi và nơi lưu dữ liệu. Giới hạn thay đổi trong phạm vi OpenArms và tuân theo [quy tắc kỹ thuật (tiếng Anh)](../../RULES.md).
