# 09. `@parallel`: bàn giao kết quả điều tra

```text
Điều phối chính
  ├── Nhánh A → Scout chỉ đọc → bằng chứng A ─┐
  └── Nhánh B → Scout chỉ đọc → bằng chứng B ─┤
                                             ▼
                                 Đối chiếu và tổng hợp
                                             │
                                             ▼
                            .openarms/handoff/parallel/*.md

Điều tra dừng ở bản bàn giao → gửi prompt riêng để sửa.
```

[English](../../en/features/parallel-handoff.md) · [Phân vùng workspace](../workspace-scopes.vi.md)

**Thiết kế, chưa triển khai.** Điều phối chính giao mục tiêu điều tra cho các điều phối nhánh. Mỗi nhánh tự chọn Scout và đặt câu hỏi. Scout dùng [memory theo vùng](../area-memory.vi.md) và [mẫu báo cáo Scout](single-handoffs.vi.md). Điều phối nhánh tổng hợp bằng chứng, giữ lại các điểm bất đồng; điều phối chính quyết định có cần một lượt kiểm tra hẹp hơn hay không.

Điều phối chính lưu một báo cáo Markdown vào `<gốc repo>/.openarms/handoff/parallel/`. Đặt tên dạng `phút-giờ-ngày-tháng-năm.md`, ví dụ `05-14-08-12-2026.md`; nếu trùng, thêm `-02`, `-03`… Báo cáo ghi câu hỏi điều tra, revision và thay đổi chưa commit có liên quan, kết luận, tham chiếu mã nguồn, kết quả mâu thuẫn và phần chưa xác minh. Phân biệt quan sát với giả thuyết.

Scout chỉ đọc và lượt điều tra dừng sau khi bàn giao. Người dùng gửi prompt riêng để bắt đầu triển khai. Nếu báo cáo dựa trên revision cũ, đối chiếu lại bằng chứng liên quan trước khi dùng để giao task tiếp theo.
