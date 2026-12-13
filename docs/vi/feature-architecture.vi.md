# Kiến trúc 8 tính năng OpenArms

[English](../en/feature-architecture.md) · [Danh mục tính năng](features/README.vi.md)

**Plan / Build** đã triển khai cho phiên tương tác. Bảy sơ đồ còn lại mô tả thiết kế chưa triển khai. Nhãn trong hình dùng tiếng Anh để hai bản tài liệu dùng chung bộ SVG.

| # | Tính năng | Quan hệ cần nhìn ra |
| --- | --- | --- |
| 01 | [Plan / Build](#01-plan--build) | Điểm chặn nằm ở bước thực thi công cụ. |
| 02 | [Nhiều skill trong một prompt](#02-nhiều-skill-trong-một-prompt) | Yêu cầu của người dùng và các tham chiếu skill được xử lý riêng. |
| 03 | [@single](#03-single) | Implementer và Reviewer dùng chung tiêu chí nhưng nhận brief riêng. |
| 04 | [@parallel](#04-parallel) | Các nhánh hội tụ thành báo cáo, không hợp nhất mã. |
| 05 | [@multitask](#05-multitask) | Các nhánh ghi ở worktree riêng, rồi mới tích hợp và kiểm tra chung. |
| 06 | [Compaction](#06-compaction) | Nội dung ghim nguyên văn được lưu riêng với bản tóm tắt. |
| 07 | [Scope CI](#07-scope-ci) | Phạm vi kiểm tra lần theo quan hệ phụ thuộc, không chỉ thư mục đổi. |
| 08 | [Phân vùng codebase cho sub-agent](#08-phân-vùng-codebase-cho-sub-agent) | Vùng được giao là điểm bắt đầu khảo sát, không phải ranh giới quyền. |

## 01. Plan / Build

![Phiên bắt đầu ở Plan, người dùng đổi mode và dispatcher kiểm tra quyền thực thi](../assets/feature-architecture/plan-build.svg)

[Hành vi hiện tại và giới hạn](architecture.vi.md)

## 02. Nhiều skill trong một prompt

![Prompt và catalog hội tụ ở bước phân giải các tham chiếu skill](../assets/feature-architecture/multi-skill.svg)

[Thiết kế `@skill:name`](features/multi-skill.vi.md)

## 03. @single

![Scout chuyển bằng chứng cho Orchestrator; Implementer và Reviewer kiểm tra theo cùng tiêu chí](../assets/feature-architecture/single-handoffs.svg)

[Thiết kế bàn giao và kiểm chứng độc lập](features/single-handoffs.vi.md)

## 04. @parallel

![Hai nhánh khảo sát chỉ đọc trả bằng chứng về báo cáo Markdown](../assets/feature-architecture/parallel-investigation.svg)

[Thiết kế khảo sát song song](features/parallel-handoff.vi.md)

## 05. @multitask

![Hai worktree trả diff và kết quả test để điều phối viên tích hợp](../assets/feature-architecture/multitask.svg)

[Thiết kế thực thi theo worktree](features/multitask.vi.md)

## 06. Compaction

![Tóm tắt, lượt gần đây và ghim đang bật hợp thành ngữ cảnh cho mô hình](../assets/feature-architecture/compaction.svg)

[Thiết kế ghim ràng buộc qua compaction](features/context-compaction.vi.md)

## 07. Scope CI

![Package thay đổi và package bị ảnh hưởng cùng đi vào bước chọn lệnh kiểm tra](../assets/feature-architecture/scope-ci.svg)

[Thiết kế kiểm thử theo vùng](features/scoped-ci.vi.md)

## 08. Phân vùng codebase cho sub-agent

![Scout nhận câu hỏi và vùng khảo sát, rồi theo bằng chứng sang package khác nếu cần](../assets/feature-architecture/codebase-subagent-splitting.svg)

[Phân vùng workspace](workspace-scopes.vi.md) · [Memory theo vùng](area-memory.vi.md)
