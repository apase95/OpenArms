# 06. Catalog và skill theo vùng

```text
Toàn bộ catalog ── frontmatter ──→ Điều phối chính
                                         │ chọn theo task và vùng
                                         ▼
                                  Agent được giao việc
                                         │
                                         └── đọc toàn bộ skill đã chọn
```

[English](../../en/features/scoped-skills.md) · [Mục lục](README.vi.md)

**Thiết kế, chưa triển khai.** Điều phối chính tra cứu toàn bộ catalog qua frontmatter ngắn. Agent được giao việc đọc nội dung đầy đủ của skill liên quan. Vùng package là điểm xuất phát; skill chung có thể phục vụ nhiều vùng và agent có thể đề nghị thêm skill khi cần. Xem [quy tắc phân vùng](../workspace-scopes.vi.md).

**Bước đầu:** thử frontmatter và ánh xạ trên một package. Đo độ đúng khi chọn skill và context tiêu thụ. Các trường metadata tối thiểu và cách xử lý chồng lấn vẫn để mở.
