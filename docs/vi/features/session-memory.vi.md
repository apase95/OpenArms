# 05. Context và memory của session

```text
Phiên nguồn
  ├── resume ─────────────────→ lịch sử của cùng phiên
  ├── fork có ID mới ─────────→ bản sao riêng của ghim đang bật
  └── /compact_new_session ───→ bản bàn giao + ghim đang bật

Kế thừa context tự động rộng hơn: chưa chốt.
Memory theo vùng của Scout: riêng, tạo từ code.
```

[English](../../en/features/session-memory.md) · [Mục lục](README.vi.md)

**Đang nghiên cứu.** Giữ định dạng và cơ chế resume của Pi. Chưa chốt session mới hoặc fork sẽ nhận context từ phiên gốc, hướng dẫn hệ thống hay nguồn khác. Quyết định sau khi có kết quả từ [nghiên cứu compaction](context-compaction.vi.md).

[Thiết kế compaction](context-compaction.vi.md) quy định cách chuyển chủ động bằng `/compact_new_session` và sao chép ghim đang bật khi fork tạo session ID mới. Việc tự động kế thừa context rộng hơn vẫn chưa chốt.

**Cần chốt:** nguồn nào được kế thừa, khi nào cần người dùng chỉ định và cách xem hoặc bỏ context đã chọn. [Bản đồ code của Scout](../area-memory.vi.md) là tài liệu riêng theo vùng, không phải context kế thừa giữa các session.
