# Lộ trình

[English](../en/roadmap.md)

| Mốc | Trạng thái | Nghiệm thu |
|---|---|---|
| Chuẩn bị repo | Đã triển khai | Mã cũ còn trong snapshot rollback; tài liệu hiện tại có bản tiếng Anh và tiếng Việt. |
| Nhập Pi v1.8.0 | Đã build local | Worktree tích hợp giữ thông báo bản quyền MIT và build được từ mã nguồn đã pin. |
| CLI/TUI OpenArms độc lập | Đã build local | Kiểm tra trên Linux bao gồm nhận diện khởi động, dữ liệu riêng, resume qua RPC và cấu hình MCP. |
| Plan và Build | Đã build local | Kiểm tra qua PTY Linux bao gồm chuyển mode, footer, phiên mới và chặn shell. Kiểm thử với model giả lập xác nhận Plan cho đọc và chặn ghi. Trình chạy test cô lập chưa có. |

## Thứ tự triển khai đề xuất

Bắt đầu với các thay đổi có thể kiểm chứng trong luồng một agent hiện tại. Để điều phối và giao việc cho agent con ở các mốc cuối. Đây là đề xuất về thứ tự; các quyết định thiết kế và tiêu chí nghiệm thu chưa chốt vẫn để mở.

| Thứ tự | Hạng mục | Bắt đầu từ |
|---|---|---|
| 1 | Nhiều skill trong một prompt | Thêm cách chọn rõ ràng qua `@skill:tên`, vẫn giữ `/skill:tên`. |
| 2 | Hook quy trình | Thử một hook quan sát để ghi nhận các kiểm tra thực sự đã chạy. |
| 3 | Guardrails | Nghiên cứu riêng và chốt các ranh giới thực thi cần thiết trước khi giao quyền ghi cho agent con. |
| 4 | Context window và compaction | Đo Pi nguyên bản trước; thử từng thay đổi trên phiên dài và khi resume. |
| 5 | Context và memory của session | Chốt phiên mới hoặc phiên fork kế thừa gì sau khi có bằng chứng từ phần context. |
| 6 | Catalog và skill theo vùng | Cải thiện frontmatter, gắn skill với package và giữ toàn bộ catalog cho main-agent. |
| 7 | Test và CI/CD theo vùng | Dùng chung lệnh kiểm tra cho local và CI, rồi lần theo các vùng phụ thuộc bị ảnh hưởng. Release và deployment vẫn chạy đầy đủ kiểm tra OpenArms. |
| 8 | Scout chỉ đọc và `@single` | Thử trên một package với tóm tắt từ code, rồi bổ sung bàn giao riêng cho Implementer và Reviewer. |
| 9 | Điều tra bằng `@parallel` | Thêm điều phối các nhánh chỉ đọc và contract bàn giao Markdown theo repo. |
| 10 | Thực thi bằng `@multitask` | Thêm các task ghi độc lập, worktree thuộc về task và kiểm chứng kết quả sau tích hợp. |

Đưa `@direct` vào cùng cơ chế chọn cách chạy để có lựa chọn một agent. Bổ sung preset model và effort theo task khi từng cơ chế có thể sử dụng.

## Hạng mục nghiên cứu

Đây là các hướng cần tìm hiểu. Phạm vi, thiết kế và tiêu chí nghiệm thu vẫn chưa chốt.

| Hạng mục | Câu hỏi cần tìm hiểu |
|---|---|
| Nhiều skill trong một prompt | Làm sao chọn nhiều skill trong cùng prompt mà vẫn giữ tương thích với lệnh slash hiện tại? |
| Hooks | Bước lặp lại nào trong quy trình làm việc đáng chuẩn hóa bằng hook vòng đời? |
| Trình xem `/diff` trong terminal | Bắt đầu bằng chế độ chỉ đọc so sánh `HEAD` với workspace Git hiện tại, có danh sách tệp và phần xem patch. So sánh theo nhánh hoặc theo lượt hội thoại là hướng mở rộng. |
| Guardrails | Những cơ chế kiểm soát nào phù hợp với một harness CLI cá nhân? |
| Context window và compaction | OpenArms nên quản lý context gửi cho model như thế nào? |
| Context và memory của session | Phiên mới hoặc phiên fork nên nhận context gì, nếu có? |
| Skills | OpenArms nên chọn và nạp skill như thế nào? |
| Skill theo vùng workspace | Làm sao để sub-agent khởi đầu với các skill liên quan đến vùng của mình, trong khi main-agent vẫn gọi được toàn bộ thư viện? |
| Test và CI/CD theo vùng workspace | Kiểm tra theo vùng có rút ngắn thời gian phản hồi mà vẫn bao phủ các vùng phụ thuộc bị ảnh hưởng và thay đổi dùng chung không? |
| Sub-agent | Bản tóm tắt ngắn từ code của một vùng workspace có giúp sub-agent khảo sát khởi đầu với đủ ngữ cảnh không? |
| Reviewer viết test độc lập | Agent riêng có giúp kiểm tra thay đổi với ít điểm mù chung hơn không? |

### Hướng nghiên cứu chung: phân vùng workspace

Xem [Phân vùng workspace](workspace-scopes.vi.md) để tra các hướng đã thống nhất, đề xuất và câu hỏi còn mở về sub-agent, skill và CI/CD.

Xem mỗi vùng workspace như một đơn vị có thể dùng chung để khảo sát code, tìm skill và chọn kiểm tra. Theo giả thuyết **code is memory**, mã nguồn là nguồn sự thật; bản tóm tắt ngắn có thể làm mới giúp sub-agent mới biết điểm vào và nơi đọc bằng chứng. Mỗi lần giao việc vẫn cần một câu hỏi cụ thể. Thử nghiệm đầu có thể so sánh cùng một sub-agent chỉ đọc trong hai trường hợp: có và không có bản tóm tắt.

Xem [mục lục tính năng](features/README.vi.md) để tra cứu mười hạng mục triển khai. [Thiết kế memory theo vùng](area-memory.vi.md) ghi chính sách làm mới đã chốt; cơ chế xác định độ mới, cách kế thừa skill và cách chọn test liên vùng vẫn để mở.

Xem [kiến trúc](architecture.vi.md) để biết phần cần giữ khi nhập Pi. Chỉ công bố hướng dẫn cài đặt sau khi đã chạy thử.

Xem [bản phát hành v0.1.1](https://github.com/apase95/OpenArms/releases/tag/v0.1.1) để lấy mã nguồn đã phát hành và [hướng dẫn phát triển](development.vi.md) để kiểm tra ở local.
