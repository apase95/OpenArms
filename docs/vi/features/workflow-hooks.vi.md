# 02. Hook quy trình

```text
Tool kết thúc → tool_execution_end → ghi kết quả quan sát
                                            │
Lượt kết thúc → agent_settled ───────────────┘
                       │
                       ├── Trạng thái lượt: Finished / Stopped
                       └── Kiểm tra: đạt / thất bại / chưa xác minh
```

[English](../../en/features/workflow-hooks.md) · [Mục lục](README.vi.md)

**Đề xuất.** Thử một luồng ghi nhận kiểm tra thực tế bằng sự kiện Pi. `tool_execution_end` cung cấp kết quả cuối của tool; `agent_settled` là điểm tổng hợp khi lượt chạy đã kết thúc, kể cả sau retry. Giữ `Finished` là trạng thái lượt chạy và báo riêng kết quả kiểm tra.

**Cần chốt:** cách xác định một thao tác là kiểm thử và bằng chứng tối thiểu để báo đạt. Kiểm thử chưa chạy, bị chặn hoặc không rõ kết quả không được báo đạt. Hook đánh dấu memory cũ có thiết kế riêng trong [memory theo vùng](../area-memory.vi.md).
