# 08. Scout và `@single`: bàn giao và kiểm chứng độc lập

```text
Scout → bằng chứng → Orchestrator → contract nghiệm thu chung
                                          │
                     ┌────────────────────┴───────────────────┐
                     ▼                                        ▼
           Implementer: brief kỹ thuật         Reviewer: brief hành vi
                     │                                        │
                     └── bản sửa ─→ Orchestrator ←── test ────┘
                                        │
                                        ▼
                                Kiểm chứng bản đã ghép

Reviewer chưa xem bản sửa trước lần bàn giao test đầu tiên.
```

[English](../../en/features/single-handoffs.md) · [Memory theo vùng](../area-memory.vi.md)

**Thiết kế, chưa triển khai.** Orchestrator quản lý contract nghiệm thu chung và giao brief riêng cho Implementer và Reviewer. Dùng các trường dưới đây để biết cần bàn giao gì; ghi rõ những điểm liên quan còn chưa biết.

| Bàn giao | Nội dung |
|---|---|
| Scout → Orchestrator | Câu hỏi, vùng và revision; kết luận đã xác nhận và giả thuyết; bằng chứng theo file/symbol; kết quả tái hiện nếu đã thử; test hiện có và khoảng trống; lý do đọc sang vùng khác. |
| Orchestrator → Implementer | Contract chung, revision nền, phạm vi và ràng buộc tương thích, bằng chứng của Scout, điểm bắt đầu đọc code và đầu ra cần bàn giao. |
| Implementer → Orchestrator | Diff, revision hoặc worktree; hành vi và file đã đổi; tiêu chí đã xử lý; lệnh kiểm tra thực sự đã chạy và kết quả; phần còn dở. |
| Orchestrator → Reviewer | Cùng phiên bản contract nghiệm thu: điều kiện ban đầu, đầu vào, thao tác qua giao diện công khai, kết quả mong đợi và ca biên đã biết; kèm revision nền, fixture và test liên quan. Chưa gửi kế hoạch sửa, diff hay báo cáo Implementer trước lần bàn giao test đầu tiên. |
| Reviewer → Orchestrator | Tiêu chí và ca test được bao phủ hoặc dùng lại, file test, lệnh và kết quả quan sát. Nếu lỗi, ghi revision, fixture hoặc môi trường, cách tái hiện, mong đợi so với thực tế, kết quả trên bản nền và bản đã ghép nếu đã kiểm tra, cùng phần chưa chắc. |

Reviewer được đọc revision nền và dùng lại test đã đủ bao phủ. Chọn lớp test nhỏ nhất vẫn chứng minh được hành vi; tái hiện lỗi trên revision nền khi khả thi. Sau lần bàn giao test đầu tiên, Reviewer có thể xem diff để chẩn đoán lỗi. Orchestrator ghi rõ test nào viết độc lập, test nào chỉnh sau khi xem diff, rồi quyết định sửa hành vi, sửa test hay làm rõ contract.

Lưu contract chung và kết quả nghiệm thu cuối. Chỉ xuất các brief riêng thành file khi người dùng cần xem lại hoặc tiếp tục ở phiên khác. Bố trí lưu trữ vẫn chưa chốt. Khi đổi tiêu chí nghiệm thu, Orchestrator cập nhật phiên bản contract và gửi cùng bản mới cho cả hai vai trò.
