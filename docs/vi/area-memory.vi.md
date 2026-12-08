# Memory và contract theo vùng

[English](../en/area-memory.md) · [Phân vùng workspace](workspace-scopes.vi.md)

**Thiết kế, chưa triển khai.** Memory giúp Scout mới biết nên đọc ở đâu. Contract ghi trách nhiệm của vùng và thông tin cần bàn giao giữa các vai trò. Đây là ranh giới mềm: khi bằng chứng dẫn sang vùng khác, Scout có thể đọc tiếp và ghi rõ lý do.

Mỗi vùng có hai file riêng: bản đồ từ code theo định dạng có sẵn và mẫu contract báo cáo đơn giản do người quản lý repo sở hữu. OpenArms chỉ làm mới bản đồ. Trước khi giao việc, Orchestrator có thể bổ sung câu hỏi hoặc bằng chứng cần trả vào bản contract gửi cho Scout. Scout đọc bản đồ và contract, khảo sát rồi gửi một báo cáo riêng theo mẫu đó. Tên file cụ thể vẫn chưa chốt.

| Phần | Nội dung |
|---|---|
| Định danh và độ mới | ID vùng, các đường dẫn được bao phủ, revision nguồn và bản tóm tắt có dựa trên thay đổi chưa commit hay không. |
| Contract do repo quản lý | Trách nhiệm, giao diện liên vùng, hành vi mong đợi, điểm chạy kiểm tra và thông tin cần bàn giao. |
| Bản đồ code | Điểm vào, file và symbol quan trọng, cùng lý do hoặc tình huống cần đọc. |
| Luồng chính và dependency | Các luồng đầu vào → xử lý → kết quả, vùng liên quan và lý do cần đọc sang. |
| Bản đồ test và điểm chưa rõ | Test hiện có theo hành vi, lệnh kiểm tra và phạm vi bản tóm tắt chưa bao phủ. |

Scout đọc memory của vùng trước nếu có, rồi đối chiếu code và test liên quan trước khi kết luận về hành vi. Nếu bản đồ thiếu hoặc đã cũ, Scout tiếp tục từ code và ghi rõ chưa xác minh được bản đồ. Nếu hành vi trái contract, ghi nhận sai lệch.

## Chính sách làm mới đã chốt

1. Khi task kết thúc, hook đánh dấu bản đồ của vùng bị ảnh hưởng là đã cũ dựa trên các file liên quan đã đổi, kể cả thay đổi chưa commit. Hook không gọi model và không tạo lại bản đồ. Nếu không đổi file liên quan, giữ nguyên bản đồ.
2. Khi giao việc cho Scout, kiểm tra lại độ mới vì code có thể đổi bên ngoài OpenArms. Bản đồ cũ hoặc thiếu không chặn việc khảo sát.
3. Dùng `@update_memory` như một task riêng để tạo lại bản đồ của các vùng được chọn đang thiếu hoặc đã cũ. Chỉ làm mới bản đồ từ code, giữ nguyên mẫu contract báo cáo.

Bản đầu của tính năng không tự tạo lại bản đồ sau mỗi task. Chi phí và lợi ích của việc tự động làm mới chưa được đo.
