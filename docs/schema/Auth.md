# Nhóm bảng xác thực và phân quyền

Tài liệu này mô tả các bảng phục vụ tài khoản, phiên đăng nhập, OAuth và phân quyền hệ thống/dự án. Tên kiểu dữ liệu và giá trị mặc định căn cứ theo `NestJs/prisma/schema.prisma`. Các trường quan hệ như `user`, `role` là quan hệ Prisma, không phải cột dữ liệu độc lập.

## `user` — tài khoản người dùng

Lưu thông tin định danh và hồ sơ người dùng; là bảng gốc được liên kết tới thành viên dự án, bảng, công việc, tin nhắn và các hoạt động khác.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID nội bộ của người dùng. |
| `uuid` | `String`, duy nhất, tự sinh | Mã UUID dùng làm định danh ngoài. |
| `name` | `String`, duy nhất | Tên người dùng. |
| `email` | `String`, duy nhất | Email tài khoản. |
| `avatar` | `String?` | Đường dẫn hoặc dữ liệu tham chiếu ảnh đại diện; có thể rỗng. |
| `createdAt` | `DateTime`, mặc định thời điểm hiện tại | Thời điểm tạo tài khoản; tên cột DB là `created_at`. |

## `session` — phiên đăng nhập

Lưu thông tin phiên gắn với người dùng, thời hạn và trạng thái bị cấm. Mỗi người dùng có tối đa một bản ghi phiên theo ràng buộc duy nhất trên `userId`.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID phiên. |
| `userId` | `BigInt`, duy nhất, FK → `user.id` | Người sở hữu phiên; cột DB `user_id`. |
| `createdAt` | `DateTime`, mặc định hiện tại | Thời điểm tạo phiên. |
| `expiredAt` | `DateTime` | Thời điểm phiên hết hạn. |
| `isBanned` | `Boolean`, mặc định `false` | Phiên có bị vô hiệu/cấm hay không. |

## `oauth_account` — tài khoản đăng nhập OAuth

Liên kết một người dùng nội bộ với tài khoản của nhà cung cấp OAuth; cặp nhà cung cấp và ID tài khoản bên ngoài là duy nhất.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `String`, PK, UUID tự sinh | ID bản ghi liên kết. |
| `provider` | `String` | Tên nhà cung cấp OAuth. |
| `providerAccountId` | `String` | ID tài khoản tại nhà cung cấp. |
| `userId` | `BigInt`, FK → `user.id` | Người dùng nội bộ; cột DB `user_id`. |

## `role` — vai trò hệ thống

Định nghĩa các vai trò và trạng thái hoạt động. Vai trò được gán cho người dùng qua `role_user`, quyền của vai trò được khai báo qua `role_permission`.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `Int`, PK, tự tăng | ID vai trò. |
| `roleName` | `String`, duy nhất | Tên vai trò; cột DB `role_name`. |
| `description` | `String` | Mô tả vai trò. |
| `isSystem` | `Boolean`, mặc định `false` | Đánh dấu vai trò hệ thống. |
| `isActive` | `Boolean`, mặc định `true` | Vai trò có đang được sử dụng hay không. |

## `role_user` — gán vai trò cho người dùng

Bảng nối nhiều-nhiều giữa `user` và `role`; một người dùng không thể nhận trùng cùng một vai trò.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID bản ghi gán vai trò. |
| `userId` | `BigInt`, FK → `user.id` | Người dùng; cột DB `user_id`. |
| `roleId` | `Int`, FK → `role.id` | Vai trò; cột DB `role_id`. |

## `permission` — định nghĩa quyền

Khai báo quyền bằng khóa ổn định, mô tả và phạm vi áp dụng. Quyền có thể được nối với vai trò hệ thống hoặc quyền thành viên dự án.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `Int`, PK, tự tăng | ID quyền. |
| `permissionKey` | `String`, duy nhất | Mã quyền; cột DB `permission_key`. |
| `description` | `String` | Mô tả ý nghĩa quyền. |
| `scope` | `PermissionScope` | Phạm vi: `systems` hoặc `projects`. |

## `role_permission` — quyền của vai trò

Bảng nối vai trò với quyền. Khóa chính ghép (`roleId`, `permissionId`) ngăn gán trùng một quyền cho cùng vai trò.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `roleId` | `Int`, FK → `role.id` | Vai trò. |
| `permissionId` | `Int`, FK → `permission.id` | Quyền được cấp. |

## `project_permission` — cấu hình quyền dự án

Tạo một cấu hình quyền dự án tham chiếu tới một quyền trong `permission`; các thành viên dự án có thể được gán cấu hình này. `permissionId` là duy nhất nên mỗi quyền chỉ có tối đa một bản ghi ở bảng này.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `Int`, PK, tự tăng | ID cấu hình quyền dự án. |
| `permissionId` | `Int`, duy nhất, FK → `permission.id` | Quyền được sử dụng trong ngữ cảnh dự án. |

## Enum liên quan

- `PermissionScope`: `systems`, `projects` — phạm vi quyền.
- `projectMemberRole`: `OWNER`, `MODER`, `MEMBER` — vai trò thành viên dự án (`MODER` là tên giá trị hiện có trong schema).
- `BoardMemberRole`: `OWNER`, `MODERATOR`, `MEMBER` — vai trò thành viên bảng.
- `TaskMemberRole`: `MEMBER`, `REVIEWER`, `FOLLOWER` — vai trò thành viên công việc.

## Quan hệ/xóa dữ liệu đáng chú ý

- Xóa người dùng sẽ xóa các liên kết vai trò và OAuth; một số bảng nghiệp vụ cũng khai báo cascade tới người dùng.
- Xóa vai trò hoặc quyền sẽ xóa liên kết tương ứng trong `role_permission`.
- Xóa quyền sẽ xóa cấu hình liên quan trong `project_permission`; thành viên dự án đang tham chiếu cấu hình này dùng `Restrict`, vì vậy cần xử lý liên kết thành viên trước.
- `Session` không khai báo cascade khi xóa người dùng; cần lưu ý ràng buộc FK khi xóa tài khoản.
