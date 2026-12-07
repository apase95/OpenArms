# Phân vùng workspace: sub-agent, skill và CI/CD

[English](../en/workspace-scopes.md) · [Lộ trình](roadmap.vi.md)

Ghi chú này lưu lại hướng đã thống nhất và những câu hỏi thiết kế còn mở. Có thể đánh giá ba phần độc lập: giúp sub-agent khảo sát có ngữ cảnh hơn, giảm nhiễu khi chọn skill và rút ngắn thời gian phản hồi từ test. Không cần hoàn thành cả ba cùng lúc.

## Ranh giới chung: vùng do package quản lý

Dùng package để quản lý các vùng trách nhiệm. Chia vùng dựa trên độ lớn của thư mục, mức độ liên quan giữa các thư mục và dependency thực tế. Một nhóm thư mục nhỏ có liên quan có thể chung một vùng; một thư mục lớn có thể cần chia thành nhiều vùng. Không cố định theo độ sâu thư mục hay quy tắc một thư mục cho một agent.

Đây là **ranh giới mềm** để định tuyến và xác định nơi chịu trách nhiệm. Sub-agent bắt đầu ở vùng được giao rồi có thể lần theo bằng chứng sang package khác khi cần. Nêu phạm vi tìm kiếm ban đầu và lý do mở rộng, thay vì mặc định dò cả repo. Quyền tool vẫn theo mode hiện có; nhãn vùng không cấp quyền ghi trong Plan.

Dùng chung một bản đồ package làm điểm xuất phát cho khảo sát, chọn skill và chọn test. Phạm vi thực tế có thể khác nhau: sub-agent lần theo bằng chứng, skill chung có thể phục vụ nhiều vùng, còn test lần theo tác động của thay đổi.

## 1. Chọn nhiều skill trong cùng prompt

Trong checkout hiện tại, [`_expandSkillCommand`](../../packages/coding-agent/src/core/agent-session.ts#L2391) chỉ nhận `/skill:` ở đầu input. Hàm mở rộng một tên skill rồi xem phần còn lại là đối số. Đây là giới hạn của cú pháp slash để chỉ định skill; model vẫn có thể tìm skill khác trong khi xử lý task.

Thiết kế đầu đã thống nhất hỗ trợ nhiều tham chiếu trực tiếp như `@skill:diagnosing-bugs` và `@skill:tdd` trong cùng prompt, đồng thời giữ lệnh slash gọi một skill. Orchestrator đọc frontmatter và giao từng skill cho agent phụ trách công việc; agent đó đọc nội dung đầy đủ. Đối chiếu tên với catalog và quy tắc phân vùng, bỏ tên lặp và giữ nguyên nội dung yêu cầu của người dùng. Việc suy ra skill từ lời văn và cách xử lý skill thiếu hoặc xung đột vẫn chưa chốt.

## 2. Skill: tra cứu rộng, nạp có chọn lọc

- **Main-agent:** có thể tra cứu và gọi mọi skill trong catalog. Tối ưu frontmatter cho việc chọn skill: mô tả ngắn khi nào áp dụng và vùng phụ trách nếu hữu ích. Không nạp toàn bộ nội dung skill theo mặc định.
- **Sub-agent:** bắt đầu với skill liên quan đến vùng và các skill chung cần cho nhiệm vụ. Khi giao việc cần skill, main-agent gửi tham chiếu để sub-agent đọc đầy đủ hướng dẫn rồi làm theo trong context riêng. Main-agent vẫn có thể tự đọc hướng dẫn khi cần trực tiếp thực hiện hoặc điều phối.
- **Đi qua ranh giới mềm:** nếu cần skill của package khác, sub-agent có thể báo tên skill và lý do cho main-agent. Main-agent có thể bổ sung skill ở lượt tiếp theo hoặc chuyển câu hỏi sang vùng đó. Nhiều vùng có thể tham chiếu cùng một skill chung mà không sao chép nội dung.

Còn mở: các trường frontmatter tối thiểu, cách gắn skill chung với vùng và cách xử lý skill chồng lấn hoặc mâu thuẫn. Đánh giá cả độ đúng khi chọn skill, context tiêu thụ và chi phí giao việc nếu main-agent vốn có thể tự xử lý.

## 3. Test và CI/CD: lần theo tác động liên package

| Tình huống | Hướng kiểm chứng đã thống nhất |
|---|---|
| Sửa local ở vùng đã biết | Chạy lệnh kiểm tra do vùng khai báo. Agent ở local và CI dùng cùng lệnh và quy tắc chọn test cho phạm vi đó. |
| Thay đổi ảnh hưởng vùng khác | Lần theo dependency liên quan, chạy kiểm tra ở vùng đã đổi và các vùng bị ảnh hưởng. Đường dẫn sở hữu chỉ là điểm bắt đầu để xác định phạm vi. |
| Sửa cấu hình dùng chung, lockfile hoặc chưa rõ tác động | Mở rộng kiểm tra thay vì mặc định bộ test của một package là đủ. Cơ chế tracing và phạm vi dự phòng cụ thể vẫn để mở. |
| Release mới hoặc deployment | Phải chạy đầy đủ quy trình kiểm chứng CI/CD của OpenArms. Kết quả đạt ở các vùng bị ảnh hưởng chưa đủ để phát hành hoặc triển khai. |

Pipeline đầy đủ bao phủ sản phẩm OpenArms. Nếu lỗi trong phần mã kế thừa từ Pi ảnh hưởng đến OpenArms, bổ sung test hồi quy vào bộ test OpenArms. Các app upstream không liên quan và các kiểm tra riêng của Pi nằm ngoài phạm vi release.

Ví dụ, đổi một giao diện trong `packages/tui` có thể cần chạy cả test TUI lẫn test của `packages/coding-agent` có dùng giao diện đó. Kết quả mong muốn của tracing là danh sách kiểm tra có lý do: vùng nào đổi, bên phụ thuộc nào bị ảnh hưởng và vì sao cần mở rộng. Cần chốt cách tạo danh sách đó và phạm vi pipeline đầy đủ trước khi chuyển hướng này thành cấu hình CI.

## 4. Agent và sub-agent

### Quy trình đã thống nhất

Mỗi sub-agent phải đọc lại memory của vùng được giao và kiểm tra bằng chứng liên quan trong vùng trước khi đi sang package khác. Quy tắc này cũng áp dụng khi nhiều sub-agent khảo sát các hướng khác nhau.

1. **Biết vùng cần xem:** main-agent giao một câu hỏi cụ thể và package có khả năng liên quan cho một sub-agent chỉ đọc. Nêu rõ điều cần xác minh trong lời giao việc.
2. **Chưa biết vùng:** nếu có nhiều nguồn khả dĩ, main-agent có thể gọi nhiều sub-agent để kiểm tra các hướng khác nhau. Mỗi agent trả một báo cáo riêng gồm nguyên nhân khả dĩ, file và symbol liên quan, bằng chứng ủng hộ hoặc phản bác, và điều chưa xác minh.
3. **Tổng hợp và giao việc tiếp theo:** main-agent chịu trách nhiệm về báo cáo tổng hợp và quyết định ai kiểm tra từng vấn đề còn mở. Main-agent loại trùng, phân biệt kết luận có bằng chứng với giả thuyết và đối chiếu code hoặc giao một lượt kiểm tra hẹp khi các báo cáo mâu thuẫn. Kết quả liên package nên nêu lý do vì sao sub-agent đi theo mối liên hệ đó.

### Đề xuất nghiên cứu: code is memory

Sub-agent mới nhận một bản tóm tắt nhỏ gắn với mã nguồn cần khảo sát, kèm câu hỏi cụ thể từ main-agent. Mã nguồn vẫn là nguồn sự thật. Tóm tắt nên tái tạo được từ code, tránh tích lũy nhận định từ các hội thoại không liên quan hoặc báo cáo cũ của agent.

- **Nội dung dự kiến, chưa chốt:** trách nhiệm của vùng, điểm vào, giao diện với package khác và file hoặc symbol để kiểm chứng. Tóm tắt giúp định hướng; sub-agent vẫn đọc code liên quan trước khi kết luận.
- **Cách làm mới dự kiến, chưa chốt:** đánh dấu tóm tắt đã cũ khi code liên quan thay đổi và làm mới khi vùng được giao lần tiếp theo. Cân nhắc cả thay đổi giao diện ở dependency mà vùng sử dụng. Nhánh khác hoặc sửa đổi chưa commit cũng có thể làm tóm tắt lỗi thời dù tên package không đổi.
- **Thử nghiệm đầu:** giao cùng một câu hỏi khảo sát chỉ đọc trong hai trường hợp có và không có tóm tắt. So độ đúng, tham chiếu tới code, số file đã đọc và thời gian; tính cả chi phí làm mới tóm tắt.

Còn mở: nơi lưu và định dạng tóm tắt, thay đổi nào làm mất hiệu lực, cách xử lý nếu chưa làm mới được, và khi nào dừng hoặc mở rộng cuộc khảo sát song song.

### Luồng đơn: bốn vai trò

Luồng đơn là một luồng điều phối task với bốn vai trò. **Orchestrator** giao câu hỏi cho **Scout**, đối chiếu bằng chứng và tổng hợp báo cáo. Sau đó Orchestrator giao yêu cầu triển khai cho **Implementer** và gửi riêng mô tả hành vi mong đợi cùng tiêu chí nghiệm thu cho **Reviewer**.

Hai vai trò nhận cùng một phiên bản mô tả hành vi và tiêu chí nghiệm thu. Implementer nhận thêm phát hiện kỹ thuật từ Scout. Reviewer có thể đọc revision nền, tài liệu, test sẵn có và giao diện công khai, nhưng không xem kế hoạch triển khai hay diff của Implementer trước khi bàn giao test đầu tiên. Orchestrator phụ trách bàn giao và kiểm chứng kết quả đã ghép.

### Điều phối song song và quyền sở hữu worktree

Đề xuất điều tra song song riêng vẫn có ba tầng: **điều phối chính → điều phối nhánh → scout**. Mô hình bốn vai trò ở trên hiện chỉ áp dụng cho task chạy luồng đơn.

- Điều phối chính giao mục tiêu cho mỗi nhánh, tổng hợp kết quả giữa các nhánh và quyết định bước tiếp theo. Khi giao việc, điều phối chính để nhánh tự chọn scout, đặt câu hỏi và chọn cách khảo sát.
- Mỗi điều phối nhánh chọn scout, soạn câu hỏi và tổng hợp bằng chứng trong phạm vi được giao. Scout khảo sát và báo cáo, không giao việc xuống tầng khác.
- Dùng một giới hạn chạy đồng thời cho cả cây, tính các điều phối nhánh và scout đang chạy. Điều phối đang chờ agent con nhường suất chạy rồi quay lại hàng đợi khi có kết quả. Con số cụ thể vẫn chưa chốt.
- Worktree thuộc về task. Mỗi thời điểm chỉ một agent chịu trách nhiệm ghi; scout khác có thể đọc. Khi bàn giao, chuyển trách nhiệm ghi trên cùng checkout của task. Các phương án sửa cạnh tranh dùng worktree riêng. Điều phối chính tích hợp kết quả và kiểm chứng hành vi bị ảnh hưởng trên bản đã ghép.

### Báo cáo và xử lý nhánh bị gián đoạn

Mẫu báo cáo nhánh tạm thời gồm ba phần: kết luận, bằng chứng trỏ tới file hoặc symbol, và những câu hỏi chưa xác minh. Điều phối chính dùng báo cáo để đối chiếu các nhánh và giao việc tiếp theo mà không cần đọc toàn bộ hội thoại của từng scout. Có thể điều chỉnh mẫu sau lần thử đầu tiên.

Nếu một nhánh lỗi hoặc hết thời gian, giữ lại các báo cáo đã hoàn tất và đánh dấu phần việc bị gián đoạn. Điều phối chính quyết định có chạy lại hay giao lại đúng câu hỏi đó không. Nếu bằng chứng còn lại đã đủ, có thể tiếp tục và nêu rõ phần chưa xác minh.

### Chọn cách chạy

Chọn cách chạy bằng chỉ thị ở đầu prompt. Nếu không có chỉ thị cơ chế, giữ hành vi hiện tại. Chỉ thị áp dụng cho task đang gửi và công việc được giao từ task đó, không trở thành mặc định của session.

| Chỉ thị | Cơ chế |
|---|---|
| `@direct(model)` | Một agent tự xử lý, không giao việc. |
| `@single(scout, orchestrator, implementer, reviewer)` | Một luồng điều phối với bốn vai trò tùy theo task. |
| `@parallel(mainOrchestrator, orchestrator, scout)` | Điều tra issue qua nhiều nhánh chỉ đọc và xuất contract bàn giao. |
| `@multitask(mainOrchestrator, orchestrator, scout, implementer, reviewer)` | Thực hiện các task độc lập song song. Mỗi task cần ghi sở hữu worktree của mình. |

Cả hai cơ chế song song đều tách cấu hình điều phối chính và điều phối nhánh; mọi nhánh dùng cùng cấu hình theo vai trò. Chỉ thị không có ngoặc dùng cấu hình mặc định. Mỗi ô nhận `model:effort`, chỉ `model` để giữ effort của preset, hoặc `_` để giữ cả hai giá trị mặc định. Ví dụ: `@parallel(Sol:high, Sol, _) Đối chiếu hai nguyên nhân`. Báo trước khi chạy nếu model không hỗ trợ effort đã chọn. Chỉ gọi vai trò đã cấu hình khi task thực sự cần.

Nếu dùng ngoặc, phải ghi đủ số ô, kể cả `_` ở cuối. Chỉ nhận tên model ngắn khi xác định được duy nhất; nếu mơ hồ, yêu cầu ghi `provider/model`.

Thứ tự ưu tiên là `@parallel` > `@multitask` > `@single` > `@direct`. Nếu cơ chế thắng xuất hiện nhiều lần, dùng lần xuất hiện đầu tiên của cơ chế đó. Nếu cơ chế đã chọn không thể chạy, báo lý do và không tự đổi sang cơ chế khác. Chỉ thị cơ chế chọn cách điều phối, `@skill:tên` chọn hướng dẫn, còn Plan/Build quyết định quyền tool.

Chọn chỉ thị thắng trước khi kiểm tra model và effort; bỏ qua cấu hình của chỉ thị không thắng. `@parallel` không tự chuyển sang sửa; người dùng cần gửi prompt riêng.

Điều phối chính ghi bản bàn giao Markdown vào `<gốc repo>/.openarms/handoff/parallel/`, để mỗi repo giữ báo cáo riêng và scout vẫn chỉ đọc. Tên file theo dạng `phút-giờ-ngày-tháng-năm.md`, ví dụ `05-14-08-12-2026.md`. Nếu trùng tên, thêm `-02`, `-03`… trước `.md` để không ghi đè báo cáo cũ. Mỗi file ghi câu hỏi điều tra, revision đã khảo sát, kết luận, bằng chứng và phần chưa xác minh.

### Chọn model và effort

Cho phép chọn model và mức suy luận trước khi chạy task. Preset có thể đặt model và effort riêng cho điều phối chính, điều phối nhánh và scout; người dùng có thể ghi đè từng thiết lập theo vai trò trước khi bắt đầu. GPT-6.2 Sol cho điều phối và GPT-6.1 Terra cho scout là ứng viên, chưa phải mặc định cố định. Giá trị cụ thể của preset vẫn còn mở.

### Đề xuất: agent viết test độc lập

Với mỗi task luồng đơn thay đổi sản phẩm, giao cho **Reviewer** độc lập như mô tả ở trên. Tính độc lập đến từ context và bàn giao riêng: Reviewer và Implementer không thấy cách làm của nhau trước khi hoàn thành phần việc độc lập. Dùng model hoặc nhà cung cấp khác là tùy chọn do người dùng quyết định.

Với bugfix, tái hiện lỗi trên revision nền trước khi khả thi. Với thay đổi khác, hai bên có thể viết test và triển khai độc lập từ cùng mô tả. Chọn lớp test thấp nhất vẫn chứng minh được hành vi; dùng E2E cho luồng có tác động lớn hoặc lỗi chỉ xuất hiện khi nhiều thành phần chạy cùng nhau.

Contract giữa Orchestrator và Reviewer phải đủ cụ thể để viết test mà không cần xem cách triển khai. Với mỗi hành vi, nêu điều kiện ban đầu, đầu vào, cách tái hiện qua giao diện liên quan và kết quả mong đợi có thể quan sát được. Với bugfix, bổ sung kết quả sai đã quan sát và các bước tái hiện nếu đã biết. Nếu mô tả chưa đủ, Reviewer hỏi lại Orchestrator trước khi viết assertion. Chỉ ghi tên cụ thể khi tên đó thuộc hợp đồng cần kiểm tra, chẳng hạn tên export công khai hoặc khóa cấu hình.

Trước khi viết test mới, Reviewer hoặc Scout tìm các ca hiện có và gửi cho Orchestrator đường dẫn file, tên ca và hành vi được bao phủ. Dùng lại test nếu đã bao phủ tiêu chí nghiệm thu, kể cả khi chỉ sửa nội bộ. Bổ sung ca kiểm thử tập trung cho hành vi cần xác minh nhưng chưa được bao phủ.

Nếu không thể chạy Reviewer riêng, Orchestrator có thể tự viết test từ mô tả hành vi trước khi xem chi tiết triển khai. Ghi rõ đây là test do Orchestrator viết và chưa có review độc lập. Khi test thất bại, Orchestrator đối chiếu tiêu chí nghiệm thu rồi phân công: Implementer sửa hành vi sai, Reviewer sửa assertion sai, hoặc cả hai nhận mô tả đã được làm rõ.
