# 07. Test và CI/CD theo vùng

```text
File đã đổi → package sở hữu → package phụ thuộc bị ảnh hưởng
                                         │
                                         ▼
                              Cùng lệnh kiểm tra: local + CI

Thay đổi dùng chung hoặc chưa rõ tác động → mở rộng kiểm tra
Release hoặc deployment                  → chạy đủ pipeline OpenArms
```

[English](../../en/features/scoped-ci.md) · [Mục lục](README.vi.md)

**Thiết kế, chưa triển khai.** Dùng cùng lệnh kiểm tra ở local và CI. Lần theo dependency để kiểm tra vùng đã đổi và bên phụ thuộc bị ảnh hưởng. Mở rộng phạm vi khi đổi cấu hình chung, lockfile hoặc chưa xác định được tác động. Release và deployment chạy đầy đủ pipeline của sản phẩm OpenArms.

**Bước đầu:** chọn một package, khai báo lệnh và thử một thay đổi giao diện có bên tiêu thụ. Báo rõ vì sao từng kiểm tra được chọn. Cơ chế tracing và danh sách kiểm tra bắt buộc vẫn cần chốt; xem [phạm vi workspace](../workspace-scopes.vi.md).
