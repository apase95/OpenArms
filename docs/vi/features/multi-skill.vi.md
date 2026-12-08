# 01. Nhiều skill trong một prompt

[English](../../en/features/multi-skill.md) · [Mục lục](README.vi.md)

**Thiết kế đã chốt, chưa triển khai.** Nhận nhiều tham chiếu `@skill:tên` trong một prompt, giữ nguyên nội dung task và tương thích với `/skill:tên`. Ví dụ: `Điều tra lỗi resume với @skill:diagnosing-bugs rồi kiểm chứng bằng @skill:tdd`.

Tra cứu qua catalog, bỏ tham chiếu trùng và chỉ nạp nội dung đầy đủ khi cần. Bản đầu có thể kiểm chứng trong luồng một agent; định tuyến skill theo vai trò thuộc các mốc sau. Cách xử lý tên thiếu, skill xung đột và suy ra skill từ lời văn vẫn để mở.

**Kiểm chứng dự kiến:** hai tham chiếu hợp lệ chọn đúng hai skill, tên lặp không nạp hai lần và lệnh slash cũ vẫn hoạt động.

```text
Prompt
  ├── nội dung task ─────────────────────────────┐
  └── @skill:a + @skill:b → catalog → bỏ tên lặp ┤
                                                 ▼
                                     Task + hướng dẫn đã chọn

/skill:a → luồng gọi một skill hiện có
```
