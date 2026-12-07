# Biện pháp bảo vệ cho OpenArms cá nhân

[English](../en/guardrails.md)

Giữ cơ chế kiểm soát công cụ của Plan tại thời điểm thực thi. Dùng cơ chế cô lập của hệ điều hành khi chạy mã không được phép sửa workspace gốc. Ghi chú này dựa trên việc đọc mã nguồn và tài liệu ngày 07/12/2026; chưa kiểm chứng bằng chạy thử.

## Đã quyết định và hiện có

- **Đã quyết định:** [Quy tắc OpenArms](../../RULES.md#cli-and-modes) yêu cầu phiên mới và phiên được mở lại bắt đầu ở Plan, chỉ chuyển sang Build khi người dùng chủ động yêu cầu. Nếu kiểm thử hoặc build trong Plan cần ghi dữ liệu, phải dùng bản sao cô lập dùng một lần, không có quyền ghi vào workspace gốc.
- **Hiện có trong mã nguồn đang xem:** [TUI](../../packages/coding-agent/src/modes/interactive/interactive-mode.ts#L2183) đặt Plan nếu phiên chưa có chế độ. Trong Plan, [`AgentSession`](../../packages/coding-agent/src/core/agent-session.ts#L1600) chỉ cho chọn các định nghĩa công cụ tích hợp đủ điều kiện: `read`, `grep`, `find` và `ls`. Phiên [kiểm tra lại trước khi thực thi](../../packages/coding-agent/src/core/agent-session.ts#L739), trước các trình xử lý `tool_call` của extension. Cả [đường chạy shell của TUI](../../packages/coding-agent/src/modes/interactive/interactive-mode.ts#L7244) và [bộ thực thi shell của phiên](../../packages/coding-agent/src/core/agent-session.ts#L4098) đều từ chối lệnh shell trong Plan.
- **Giới hạn:** Đây là kiểm soát ở tầng ứng dụng. Danh sách cho phép kiểm tra định danh công cụ, không giới hạn phạm vi truy cập hệ thống tệp. Khi chưa đặt chế độ, phiên giữ hành vi lập trình của Pi; không nên suy ra mặc định của TUI áp dụng cho print, JSON hoặc RPC. Chưa có [bộ chạy cô lập cho Plan](architecture.vi.md).

## Kết luận từ nguồn chính thức

- [Pi v1.8.0: Run Pi safely](https://raw.githubusercontent.com/earendil-works/pi/v1.8.0/packages/coding-agent/docs/security.md): Công cụ và extension có thể hoạt động với quyền của tài khoản khởi chạy Pi. Quyết định tin cậy dự án kiểm soát việc nạp phần lớn tài nguyên dự án, không cô lập việc thực thi công cụ. [Ví dụ permission-gate](https://raw.githubusercontent.com/earendil-works/pi/v1.8.0/packages/coding-agent/examples/extensions/permission-gate.ts) minh họa cách hook `tool_call` hỏi hoặc chặn lệnh khớp một số mẫu, kể cả chặn khi không có giao diện xác nhận.
- [OpenAI Codex: Agent approvals & security](https://developers.openai.com/codex/agent-approvals-security#sandbox-and-approvals): Sandbox do hệ điều hành thực thi giới hạn những gì tiến trình có thể làm; chính sách phê duyệt quyết định khi nào cần hỏi. Quyền truy cập mạng của lệnh và quyền của trình kết nối là hai cơ chế riêng.
- [MCP 2025-11-25: Security Best Practices](https://modelcontextprotocol.io/specification/2025-11-25/basic/security_best_practices#local-mcp-server-compromise): Khi thiết lập máy chủ cục bộ bằng một thao tác, phải xin phép trước khi thực thi, hiển thị đầy đủ lệnh khởi chạy và cho phép hủy. Đặc tả khuyến nghị cô lập máy chủ cục bộ với quyền tối thiểu và [bắt đầu với phạm vi ủy quyền hẹp](https://modelcontextprotocol.io/specification/2025-11-25/basic/security_best_practices#scope-minimization).

## Đề xuất cho OpenArms

1. **Áp dụng giới hạn tại thời điểm thực thi.** Giữ danh sách công cụ đọc tích hợp của Plan và kiểm tra phạm vi workspace dự kiến. Kiểm chứng cả lời gọi trực tiếp và lời gọi qua công cụ khác (gồm CodeMode và MCP) theo cùng chính sách. Đặt chính sách riêng, rõ ràng cho print, JSON và RPC; từ chối thao tác cần phê duyệt khi không có người xác nhận.
2. **Ưu tiên cô lập kiểm tra cần ghi trong Plan trên Linux.** Chạy trên bản sao dùng một lần với giới hạn do hệ điều hành thực thi. Không cấp quyền ghi vào workspace gốc, không cấp thông tin xác thực không cần thiết và mặc định tắt mạng. Trước khi công bố khả năng cô lập, kiểm chứng thao tác ghi vô hại thành công trên bản sao và bị từ chối trên bản gốc.
3. **Giới hạn phạm vi phê duyệt trong Build.** Chuyển sang Build chỉ là đổi chế độ, không phải cấp quyền chung. Hỏi người dùng về thao tác và đích cụ thể trước khi mở rộng quyền hoặc thực hiện thay đổi đáng kể trên hệ thống bên ngoài. Yêu cầu người dùng chủ động cho phép khởi chạy máy chủ MCP, hiển thị đầy đủ lệnh với máy chủ cục bộ và giới hạn quyền của máy chủ độc lập với quyền shell.
