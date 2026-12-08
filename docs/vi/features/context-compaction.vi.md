# 04. Context window và compaction

[English](../../en/features/context-compaction.md) · [Mục lục](README.vi.md)

**Phạm vi đã chốt, chưa triển khai.** Mốc đầu ưu tiên giữ ràng buộc và tiếp tục đúng phần việc đang dở sau nhiều lần compact và resume.

## Cách triển khai

1. **Đo baseline.** Chạy Pi nguyên bản và OpenArms hiện tại trên 2–3 task dài với cùng model, cấu hình và trạng thái repo ban đầu. Dùng `/compact` để tái lập điểm nén. Giữ ngưỡng auto-compaction và lượng hội thoại gần nhất mà Pi giữ lại.
2. **Ghi nhận ràng buộc được đánh dấu.** Hook xử lý `@pin` lưu nguyên văn từng nội dung ghim vào file Markdown của session. Phần còn lại của prompt vẫn là yêu cầu task, không được chép vào file ghim.
3. **Giữ nguyên văn qua compaction.** Tận dụng cơ chế summary tích lũy của Pi cho mục tiêu, quyết định, tiến độ và bước tiếp theo. Dựng lại các ràng buộc đã đánh dấu từ dữ liệu đã lưu, tách khỏi nội dung do model tóm tắt và chỉ chèn một lần vào context. Giữ lịch sử gốc và quy tắc chọn điểm cắt để không tách cặp tool call/result. Xem [cơ chế compaction hiện tại](../../../packages/coding-agent/docs/compaction.md).
4. **Kiểm tra auto-compaction và resume.** Kiểm chứng `/compact` trước, sau đó kiểm tra đường tự động dùng cùng cách dựng context mà không đổi ngưỡng. Có ít nhất một task compact hai lần rồi thoát và mở lại session.

## Quản lý ghim qua file session

```text
Session trước compact: [lượt cũ] [lượt gần đây]
Session sau compact:   [lượt cũ] [lượt gần đây] [thêm summary]
                                     ▲
                               firstKeptEntryId

@pin ──────────────→ .openarms/sessions/<id>.md
                              │  /reload_pin hoặc compaction
                              ├── [x] → ghim đang bật
                              └── [ ] → chỉ giữ trong file

Context gửi model: [system] [summary] [ghim đang bật] [lượt gần đây]

/compact_new_session → [bàn giao + bản sao ghim đang bật]
                              ├── sẵn sàng → vào phiên mới, chờ prompt
                              └── lỗi       → giữ phiên nguồn
```

Ví dụ cú pháp đã thống nhất:

```text
@pin Không thay đổi định dạng session JSONL.
@pin Không sửa cấu hình Pi trên máy tôi.

Điều tra lỗi resume theo hai ràng buộc trên.
```

Chỉ nhận `@pin <nội dung>` ở đầu dòng trong tin nhắn người dùng, ngoài khối code và đoạn trích dẫn. Nếu thiếu nội dung, báo lỗi và giữ bản nháp để người dùng sửa. OpenArms xác nhận số ràng buộc vừa ghim.

File `<gốc repo>/.openarms/sessions/<session-id>.md` chứa checklist Markdown:

```markdown
- [x] Không thay đổi định dạng session JSONL.
- [ ] Không sửa cấu hình Pi trên máy tôi.
```

- `[x]` là đang áp dụng; `[ ]` là đã tắt nhưng vẫn lưu nguyên văn để tra cứu. Đổi dấu check để bật hoặc tắt. Muốn đổi câu chữ, tắt dòng cũ và gửi `@pin` mới.
- OpenArms đọc trạng thái checklist bằng hook khi chạy `/reload_pin` hoặc trước compaction thủ công hay tự động. Không theo dõi file liên tục. `/reload_pin` chỉ đọc dữ liệu local, không gọi model; thay đổi có hiệu lực ở request tiếp theo sau khi đọc thành công. Request đã gửi vẫn dùng context lúc gửi.
- Mọi nhánh có cùng session ID dùng chung tập ghim. Nếu fork tạo ID mới, phiên mới nhận bản sao riêng của các ghim đang bật. Xem và quản lý ghim trực tiếp trong file.

Danh sách ghim hiện hành quyết định ràng buộc nào còn hiệu lực. Không sao chép ghim vào phần tóm tắt tự do. Tính token của ghim vào ngân sách context; nếu không đủ chỗ để gửi request, báo rõ thay vì tự rút gọn hoặc bỏ ghim.

## Chuyển bản compact sang phiên mới

`/compact_new_session` tạo bản tóm tắt bàn giao và một session mới chỉ nhận bản tóm tắt cùng các ghim đang bật. Bản bàn giao có thể ghi ID phiên nguồn để tra cứu. Hook tạo file `.openarms/sessions/<session-id-mới>.md` riêng. Transcript gốc vẫn nằm trong phiên cũ và có thể mở lại.

Chỉ chuyển phiên khi đã tạo được cả bản bàn giao và file ghim mới. Nếu lỗi, giữ phiên hiện tại và báo bước thất bại. Khi thành công, mở phiên mới và chờ prompt tiếp theo.

## Tiêu chí nghiệm thu

- Với chuỗi ghim → compact → đổi `[x]` thành `[ ]` → `/reload_pin` → resume, ghim đã tắt không còn hiệu lực dù lịch sử hoặc summary cũ vẫn nhắc đến nó. Kiểm tra cả trường hợp compaction đọc lại file mà không chạy `/reload_pin`.

- Sau compaction lặp lại và resume, ghim đang bật vẫn xuất hiện nguyên văn và không trùng. Lịch sử gốc và cặp tool call/result vẫn đầy đủ. Chỉnh file của phiên mới không ảnh hưởng phiên nguồn; nếu tạo file mới thất bại thì không chuyển phiên.
- Agent tuân thủ ràng buộc, tiếp tục đúng bước đang dở và phân biệt **chưa chạy test** với **test đã đạt**. Sự hiện diện của ràng buộc trong context và hành vi thực tế được đánh giá riêng.
- So số task hoàn thành đúng và mức tuân thủ ràng buộc trước. Sau đó ghi thời gian, số lần người dùng phải nhắc lại, token, cache đọc/ghi và chi phí của cả lượt tóm tắt lẫn lượt chạy thường nếu provider có số liệu.

Rút gọn tool output cũ, đổi ngưỡng compact và tự động kế thừa context ngoài `/compact_new_session` là các hướng nghiên cứu sau.
