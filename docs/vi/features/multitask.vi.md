# 10. Thực thi bằng `@multitask`

```text
Điều phối chính → các task độc lập
  ├── Task A → worktree A → một agent ghi → diff + test A ─┐
  └── Task B → worktree B → một agent ghi → diff + test B ─┤
                                                          ▼
                                         Review và ghép theo dependency
                                                          │
                                                          ▼
                                                Kiểm thử bản đã ghép
```

[English](../../en/features/multitask.md) · [Mục lục](README.vi.md)

**Thiết kế, chưa triển khai.** Chạy song song các task có đầu ra độc lập. Mỗi task cần ghi sở hữu worktree riêng, với một agent chịu trách nhiệm ghi tại một thời điểm. Điều phối chính kiểm tra diff, tích hợp theo phụ thuộc và kiểm thử bản đã ghép. Cấu hình năm vai trò và ưu tiên chỉ thị nằm trong [phân vùng workspace](../workspace-scopes.vi.md).

**Bước đầu:** sau khi các mốc [`@single`](single-handoffs.vi.md) và [`@parallel`](parallel-handoff.vi.md) ổn định, thử hai task ghi độc lập. Kiểm chứng việc ghép và test liên vùng, kể cả khi Git không báo conflict. Chính sách dọn worktree và xử lý task gián đoạn cần chốt trước triển khai.
