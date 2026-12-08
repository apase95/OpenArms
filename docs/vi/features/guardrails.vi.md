# 03. Guardrails

```text
Yêu cầu tool → Quyền Plan/Build (lớp ứng dụng)
                  ├── Cho phép → thực thi
                  └── Từ chối  → không thực thi

Câu hỏi thiết kế còn mở:
  Phê duyệt → Thao tác này có được cấp quyền không?
  Cách ly   → Tiến trình thực sự truy cập được những gì?
```

[English](../../en/features/guardrails.md) · [Mục lục](README.vi.md)

**Đang nghiên cứu.** OpenArms hiện có quyền theo Plan/Build ở lớp ứng dụng. Các đề xuất về cách ly tiến trình, phê duyệt thao tác và quyền dành cho tích hợp chưa được duyệt. Xem [ghi chú nghiên cứu guardrails](../guardrails.vi.md) để phân biệt cơ chế hiện có với đề xuất.

**Cần chốt trước khi triển khai:** thao tác nào được phép theo mode, giới hạn nào cần hệ điều hành thực thi và cách kiểm chứng các đường gọi liên quan. Chốt ranh giới cần thiết trước khi cấp quyền ghi cho agent con.
