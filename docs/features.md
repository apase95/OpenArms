# Features — bật/tắt chức năng OpenArms theo project

[← Mục lục](README.md)

Trang này sở hữu menu chính và feature flags. ON/OFF từng skill nằm ở
[Skills](skills.md#project-switches); parsing/log artifacts nằm ở [Output](output.md).

## 1. Menu chính

Sau khi restart cả client/server để nạp cùng checkout, gõ **`/arms-skills`** hoặc chọn
**OpenArms** trong command palette:

```text
OpenArms
  Skills management
  Output compaction
  Files Changed
  Features
```

- **Skills management** mở catalog names → ON/OFF/REQUEST nếu feature đang ON.
- **Output compaction** mở thông tin trạng thái; đây là pipeline tự chạy, không command runner.
- **Features** luôn nằm cuối và luôn truy cập được, kể cả mọi chức năng khác đã OFF.

Trong **Features**, chọn tên chức năng để mở bảng có title `Tên · ON/OFF` và chỉ hai dòng:

```text
ON
OFF
```

Không REQUEST, preview hoặc auto-submit trong feature controls. Back/Done nằm trái/phải
ở footer mọi dialog; Back về tầng trước, ở menu chính thì đóng. Done/Esc đóng, không hoàn
tác lựa chọn đã lưu. Phím tắt footer: Alt+← / Alt+Enter. Không sửa UI native của OpenCode.

`/arms-skills` luôn mở menu tổng, không có shortcut riêng cho catalog. Skills management
vẫn tôn trọng feature OFF. `/skills` thuộc OpenCode, hoạt động theo native permissions.

<a id="files-changed"></a>
### `/files-changed`

Mở trực tiếp bằng `/files-changed` hoặc từ `/arms-skills` → **Files Changed**.
Cả hai mở cùng chức năng trong worktree Git cục bộ. Nếu vào từ `/arms-skills`,
**Back** ở màn hình đầu của Files Changed quay lại menu OpenArms. Chọn **Workspace** (mặc định) hoặc **HEAD commit**,
rồi lọc và chọn nhánh local hoặc remote-tracking. Upstream được chọn sẵn nếu có.
Nếu local và remote-tracking cùng tên nhánh và cùng commit, menu chỉ hiện tên
local (ví dụ `dev`, không thêm `· origin/dev`). Dòng gộp vẫn được đánh dấu
`(upstream)` nếu ref ẩn là upstream. Nếu lệch commit hoặc không có nhánh local
tương ứng, remote-tracking vẫn hiện riêng.
Chọn nhánh là mở ngay preview cuộn được, sát bốn
mép pane khi host có bản vá OpenArms (bản gốc dùng dialog `xlarge`). Các file xếp
nối tiếp trong cùng màn hình, mỗi file có khung và tiêu đề riêng; không có bước chọn file. **Back** đổi nhánh, **Page Up** hoặc **Esc** đóng preview mà
không rời phiên chat.

Nhãn `A`/`M`/`D` lần lượt là xanh lá, vàng và đỏ. Diff dùng bảng màu lấy cảm hứng
GitHub, chọn bản sáng/tối theo OpenCode: nền xanh lá cho dòng thêm, đỏ cho dòng xóa.
Cú pháp được tô cục bộ theo đuôi file (ví dụ Java, Kotlin, XML, TypeScript); file
không hỗ trợ vẫn hiện dạng văn bản thường. Màu vàng đánh dấu file sửa, không tô
vàng các dòng ngữ cảnh.
Cả hai chế độ so trực tiếp với tip nhánh đích, không dùng merge-base. Tiêu đề
hiện chế độ và short SHA của commit được dùng.

- **Workspace**: so file đang có trên đĩa với snapshot của nhánh đích, gồm cả
  khác biệt đã commit và chỉnh sửa local. Nếu một file đã stage rồi lại sửa
  tiếp, preview dùng nội dung hiện tại, không hiện riêng bản staged. File mới
  untracked được tính nếu không bị ignore. Nếu cùng đường dẫn vừa bị Git coi là
  xóa vừa tồn tại dưới dạng untracked, preview hiện hai đoạn xóa/thêm.
- **HEAD commit**: so snapshot đã commit ở HEAD với snapshot của nhánh đích,
  bỏ qua staged, unstaged và untracked. Nếu hai snapshot giống nhau, kết quả
  là 0 file dù workspace có chỉnh sửa. Kết quả không cho biết hai nhánh có cùng
  lịch sử hay không.
Theo cách trình bày [Files changed của GitHub](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/reviewing-proposed-changes-in-a-pull-request), mỗi file chỉ hiện các hunk và tối đa ba dòng ngữ cảnh quanh mỗi vùng thay đổi ([`git diff --unified=3`](https://git-scm.com/docs/git-diff)). File thêm/xóa có thể hiện cả nội dung vì mọi dòng đều thay đổi. File binary không có diff theo dòng. Preview có giới hạn 100 file, 180 dòng mỗi file, 1.800 dòng tổng và 256 KiB mỗi lệnh diff; báo khi nội dung bị rút gọn.

Không gọi model, không fetch, không checkout, không sửa index. Các nhánh remote-tracking
phản ánh lần fetch gần nhất. Worktree có thể tiếp tục thay đổi giữa lúc liệt kê và mở diff.

## 2. Công tắc tính năng trong runtime

| Feature / ID | ON (mặc định) | OFF |
|---|---|---|
| Skills management / `skills-management` | Browser, project skill switches, request và skill deny hooks hoạt động | Không mở browser/toggle/request qua OpenArms; config hook không thêm skill deny mới, before-hook không enforce opt-outs của OpenArms |
| Output compaction / `output-compaction` | Supported tool text đi qua compaction, lưu observed original nếu thay đổi | Passthrough nguyên output/title/metadata; không normalize, cap, lưu artifact hay prune logs từ lần hook tiếp theo |
| Compact transcript / `compact-transcript` | Tool call hiện một dòng khi chạy; giữ đường dẫn file đã sửa và ẩn Thought | Khôi phục renderer mặc định của OpenCode |

**Compact transcript** chỉ có tác dụng trên OpenCode chạy với [bản vá host](architecture.md#compact-transcript-bản-vá-host-tùy-chọn). Gõ `/arms-skills` → **Features** → **Compact transcript** → **ON** hoặc **OFF**. Bản vá đọc lại lựa chọn của dự án đang mở khoảng mỗi giây; không cần restart sau khi đổi. Todos, câu hỏi tương tác và dữ liệu phiên không đổi.

Log cutting, normalization và raw-output artifacts thuộc **một pipeline**, không tách
thành các flags giả hoặc cho phép cắt output mà âm thầm mất evidence. Không có flag cho
Features: luôn giữ đường để bật lại các chức năng khác.

### Phân biệt feature OFF và skill OFF

**Feature Skills management OFF sẽ ngừng áp dụng opt-outs của OpenArms**, không phải deny
tất cả skills. OpenCode vẫn được dùng native skills theo quyền gốc của nó. Các deny đã
nạp vào permission cache trước khi OFF có thể còn hiệu lực: **restart host** để dựng lại
config, không tự sửa/cấp allow. Native deny/ask của người dùng không bị gỡ.

Không xóa `.openarms/skills.json`. Khi ON lại feature, choices từng skill được áp dụng
lại. Không xóa skill instructions đã load hoặc hủy tool đang chạy. Toggle là checkpoint
cho những lần kiểm tra tiếp theo, không transaction/cancel toàn bộ pipeline in-flight.

Output OFF không xóa log cũ hoặc thay đổi phần output đã được publish trước đó. Host vẫn
có giới hạn native riêng; passthrough không bảo đảm host phục hồi bytes đã truncate.

## 3. Phạm vi và persistence

Feature flags theo **project/worktree**, không global. Chỉ hỗ trợ TUI/server local cùng
filesystem, cùng checkout; remote attach tách filesystem chưa được hỗ trợ. Cần cả hai
plugins active, UI cập nhật flag không chứng minh backend cũ đã reload đúng code.

File `<projectRoot>/.openarms/features.json`:

```json
{
  "version": 1,
  "disabled": ["output-compaction"]
}
```

Root là worktree khác `/`, nếu không dùng directory. Cùng worktree/subdirectory dùng chung
flags; project khác độc lập. Missing file mặc định mọi feature ON, đọc mặc định không ghi
file. Không tự tạo config global, thay model, sửa host DB hoặc migrate legacy state.

Private store dùng directory 0700/file 0600, kiểm tra symlink và schema, exclusive lock
`.features.lock`, temp write/fsync/rename; không chmod, sửa `.gitignore`, auto-retry hoặc
xóa stale lock. Không cho đổi flags tại `/`, home hoặc global OpenCode config directory.
Đây là owner-controlled workspace, không bảo đảm chống hostile concurrent mutation.
Root protection/storage dùng chung implementation với skill preferences nhưng hai files
và locks độc lập, không ghi đè choices của nhau.

## 4. Lỗi và navigation

- Không đọc được/JSON sai/version hoặc ID lạ: không giả định tất cả ON. UI báo
  `FEATURE_STATE_UNAVAILABLE`, không hiển thị ON/OFF giả hoặc tự reset state.
- Server không xác định được feature state: **output passthrough, không lưu raw text**;
  native skill calls fail closed với `SKILL_POLICY_UNAVAILABLE`. Các tool khác không bị
  chặn bởi skill guard. Review preferences thay vì suy ra runtime đang ON.
- `FEATURE_WRITE_UNCONFIRMED`: review project path/private permissions/lock, refresh
  trước retry vì save có thể đã commit; không có success giả hoặc raw error body.
- `FEATURE_TARGET_CHANGED`: mở lại `/arms-skills` ở đúng project/session; callback cũ không bắt đầu
  save mới. Save đã in-flight vẫn có thể hoàn tất tại project ban đầu.
- Back/Done/Esc hoặc dispose vô hiệu callbacks cũ; completion không reopen/clear dialog mới.
  Đóng menu không tự hủy save/append đã gửi và không hoàn tác lựa chọn đã lưu.

**Tiếp theo:** [Skills](skills.md), [Output](output.md), [Verification](verification.md).
