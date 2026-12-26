# Sơ đồ phân quyền

Tài liệu này mô tả cấu trúc quyền theo schema hiện tại. Phân biệt **vai trò hệ thống** với **vai trò thành viên trong từng dự án**; hai lớp này độc lập nhau.

## Role hệ thống (Role Sys)

Một user có thể được gán nhiều role hệ thống. Mỗi role có thể gom nhiều quyền hệ thống; quyền thực tế của user là các permission được liên kết với những role đã gán.

```mermaid
flowchart LR
    U[User] -->|userId| RU[RoleUserSys<br/>bảng gán user-role]
    RU -->|roleId| R[Role<br/>roleName, isActive, isSystem]
    R -->|roleId| RP[RolePermission<br/>bảng nối role-permission]
    RP -->|permissionId| SP[SystemPermission<br/>permissionKey, description]

    U -. "có thể có nhiều role" .-> RU
    R -. "một role có nhiều permission" .-> RP
```

Ví dụ hình dung:

```text
User Linh
 ├─ Role: ADMIN
 │   ├─ user.read
 │   └─ user.manage
 └─ Role: REPORT_VIEWER
     └─ report.read

Quyền hệ thống của Linh = user.read + user.manage + report.read
```

`ADMIN`, `REPORT_VIEWER` và các permission trong ví dụ chỉ để minh họa; tên role/permission thực tế phụ thuộc dữ liệu được seed hoặc lưu trong database.

## Quan hệ dữ liệu

```mermaid
erDiagram
    USER ||--o{ ROLE_USER : "được gán"
    ROLE ||--o{ ROLE_USER : "gán cho"
    ROLE ||--o{ ROLE_PERMISSION : "bao gồm"
    SYSTEM_PERMISSION ||--o{ ROLE_PERMISSION : "được cấp qua"

    USER ||--o{ PROJECT_MEMBER : "tham gia"
    PROJECT ||--o{ PROJECT_MEMBER : "có thành viên"
    PERMISSION ||--o{ PROJECT_MEMBER : "gắn với"

    USER {
        bigint id PK
        string uuid UK
    }
    ROLE {
        int id PK
        string role_name UK
        boolean is_system
        boolean is_active
    }
    ROLE_USER {
        bigint user_id FK
        int role_id FK
    }
    SYSTEM_PERMISSION {
        int id PK
        string permission_key UK
    }
    ROLE_PERMISSION {
        int role_id FK
        int permission_id FK
    }
    PROJECT {
        bigint id PK
    }
    PROJECT_MEMBER {
        bigint project_id FK
        bigint user_id FK
        int permission_id FK
        string role "OWNER | MODER | MEMBER"
    }
    PERMISSION {
        int id PK
        string name UK
    }
```

## Luồng kiểm tra quyền

```mermaid
flowchart TD
    A[Request từ người dùng] --> B{Bearer token hợp lệ?}
    B -- Không --> X[401 Unauthorized]
    B -- Có --> C{Route /auth?}
    C -- Có --> D[Cho phép xử lý auth<br/>không cần User-Id]
    C -- Không --> E{User-Id UUID khớp claim userId?}
    E -- Không --> X
    E -- Có --> F[Tra User trong database]
    F --> G{Tìm thấy user?}
    G -- Không --> X
    G -- Có --> H[Đổi sang ID nội bộ<br/>gắn req.userId]
    H --> I{Nghiệp vụ cần quyền dự án?}
    I -- Không --> J[Tiếp tục xử lý]
    I -- Có --> K[Đọc projectMember theo<br/>projectId + userId]
    K --> L{Có membership?}
    L -- Không --> M[403 Forbidden]
    L -- Có --> N[Đối chiếu role/permission<br/>với thao tác]
    N --> O{Được phép?}
    O -- Không --> M
    O -- Có --> J
```

## Các lớp quyền hiện có

| Lớp | Dữ liệu | Phạm vi |
|---|---|---|
| Vai trò hệ thống | `Role` → `RoleUserSys` | Gán một hoặc nhiều role cho user; role liên kết với `SystemPermission` qua `RolePermission`. |
| Quyền dự án | `projectMember.role` và `projectMember.permissionId` | Vai trò và permission gắn với một user trong một project cụ thể. Enum hiện có: `OWNER`, `MODER`, `MEMBER`. |
| Xác thực request | Bearer JWT và `User-Id` | Middleware xác minh token; với route nghiệp vụ, UUID trong header phải trùng claim `userId`, sau đó tra user và gắn ID nội bộ vào request. |

> **Lưu ý:** Schema định nghĩa các quan hệ role/permission, nhưng riêng `RoleUserRepository` hiện chỉ truy vấn role của user. Không nên xem việc khai báo schema là bằng chứng rằng mọi endpoint đã kiểm tra permission. Hãy xác minh từng service/controller trước khi coi quyền là đã được áp dụng đầy đủ.
