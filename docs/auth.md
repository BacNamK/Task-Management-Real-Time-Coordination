# Auth — API và chức năng

Tài liệu này mô tả chức năng xác thực đang có trong backend NestJS. API HTTP dùng global prefix `/api/v1`; vì vậy các route dưới đây cần gọi kèm prefix.

## HTTP endpoints

### `GET /api/v1/auth/users?email={email}`

Tìm user theo email để Next.js có thể kiểm tra tài khoản trong luồng đăng nhập.

- **Header bắt buộc:** `Authorization: Bearer <service-token>`.
- **Query:** `email` — email cần tìm.
- **Thành công:** `200 OK`, trả về `uuid`, `name`, `email`, `image`, `role`.
- **Không tìm thấy:** `404`, message `USER_NOT_FOUND`.
- **Lưu ý:** Middleware không yêu cầu `User-Uuid` cho route `/auth`, nhưng vẫn yêu cầu Bearer token hợp lệ.

Ví dụ response:

```json
{
  "uuid": "1ac2d3e4-5678-4abc-9def-0123456789ab",
  "name": "Example User",
  "email": "user@example.com",
  "image": null,
  "role": "USER"
}
```

### `POST /api/v1/auth/users/ensure`

Được Next.js gọi để đăng ký/đảm bảo user tồn tại trong backend trong luồng đăng nhập.

- **Header bắt buộc:** `Authorization: Bearer <service-token>`.
- **Body:**

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "picture": "https://example.com/avatar.png"
}
```

- `name`: chuỗi bắt buộc.
- `email`: email hợp lệ, bắt buộc.
- `picture`: chuỗi hoặc `null`, không bắt buộc.
- **Thành công:** trả về `uuid`, `name`, `email`, `image`, `role`.
- **Validation:** body được kiểm tra bởi `ValidationPipe` toàn cục; field không khai báo sẽ bị từ chối.

> **Cần rà soát nghiệp vụ:** repository hiện được gọi là `ensureUser`, nhưng implementation đang tạo user mới trực tiếp. Cần xác nhận hành vi khi email đã tồn tại và việc gán role mặc định trước khi xem đây là thao tác idempotent.

## WebSocket authentication

Backend xác thực kết nối Socket.IO trong namespace `/connect1`.

- Client gửi token qua `handshake.auth.token` (hoặc query `token`).
- Token được kiểm tra chữ ký RS256 bằng public key.
- Token phải có `issuer: nextjs-bff`, `audience: nestjs-websocket`, `tokenUse: websocket`, `userUuid` dạng chuỗi và `sub` trùng với `userUuid`.
- Khi xác thực thành công, payload được lưu vào `socket.data.user`.
- Lỗi có thể trả về: `TOKEN_NOT_FOUND`, `INVALID_TOKEN`, `UNAUTHENTICATED_SOCKET`.

## Quy tắc middleware HTTP hiện tại

- `AuthMiddleware` được áp dụng cho mọi route.
- Mọi HTTP request (ngoại trừ đường dẫn `/socket.io`) cần có Bearer token hợp lệ.
- JWT dịch vụ được xác minh bằng public key, chỉ chấp nhận RS256 và kiểm tra `issuer: nextjs-bff`, `audience: nestjs-api` cùng thời hạn token.
- Các route `/auth/...` không yêu cầu `User-Uuid`; chúng vẫn cần Bearer token hợp lệ.
- Các route còn lại cần header `User-Uuid` chứa UUID công khai. UUID này phải trùng với claim `uuid` trong JWT đã xác minh.
- Sau khi đối chiếu, middleware tra UUID trong database. Nếu không tìm thấy user, request bị từ chối với `401`.
- Middleware gắn ID nội bộ dạng số vào `req.userId`; controller/service tiếp tục dùng ID nội bộ hiện tại. UUID không được dùng thay ID nội bộ trong các nghiệp vụ.
- Token không có hoặc không hợp lệ trả lỗi xác thực `401`.

### Luồng đăng nhập và request

1. Next.js gọi `GET /auth/users?email=...`; nếu user chưa tồn tại, gọi `POST /auth/users/ensure`.
2. Cả hai endpoint trả UUID trong trường `uuid`. Next.js lưu UUID vào session.
3. Khi gọi API nghiệp vụ, Next.js gửi UUID trong header `User-Uuid` và trong service JWT.
4. NestJS xác minh token, so khớp hai UUID, tra user trong database và gắn ID nội bộ vào `req.userId`.
5. Các repository và nghiệp vụ tiếp tục xử lý bằng ID nội bộ; response API không tự động chuyển ID đó thành UUID.

WebSocket dùng cùng UUID trong service token. Sau khi xác minh token WebSocket, NestJS tra UUID và lưu ID nội bộ vào `socket.data.user` để realtime tiếp tục dùng ID nội bộ.

## Session NextAuth và Google OAuth

- Session đăng nhập của ứng dụng do **Next.js/NextAuth** quản lý bằng JWT cookie (`session.strategy: 'jwt'` trong `NextJs/src/lib/auth/auth.config.ts`). NestJS không lưu hoặc quản lý session NextAuth.
- Khi session NextAuth hết hạn hoặc không hợp lệ, Next.js không tiếp tục gửi request nghiệp vụ; người dùng cần đăng nhập lại. NestJS vẫn xác minh service JWT trên từng request và không dựa vào session cookie của trình duyệt.
- Google OAuth access token là token riêng, dùng khi cần gọi Google API. `refreshAccessToken()` trong `NextJs/src/lib/auth/auth.ts` cập nhật access token khi hết hạn; việc refresh này **không nên kéo dài thời điểm đăng nhập ban đầu**.
- `session.maxAge` được cấu hình bằng giây trong `auth.config.ts`. Hiện cấu hình mới đặt `strategy: 'jwt'`, chưa đặt `maxAge` riêng. Nếu yêu cầu đăng nhập lại sau một khoảng thời gian, cần đặt `maxAge`; nếu cần hạn tuyệt đối kể từ lần đăng nhập đầu tiên dù người dùng hoạt động liên tục, lưu mốc đăng nhập ban đầu trong JWT và kiểm tra riêng, không cập nhật mốc này khi refresh Google token.

## Phân chia trách nhiệm trong mã nguồn

```text
NestJs/src/modules/auth/
├── auth-users.controller.ts   # GET users by email, POST ensure user
├── auth-users.module.ts       # Đăng ký controller và UsersRepository
├── auth-users.types.ts        # Kiểu record và response của auth-users
├── ensure-user.dto.ts         # Validation body của endpoint ensure
├── auth.middleware.ts         # Xác thực Bearer token cho HTTP
└── ws.auth.guard.ts           # Xác thực Socket.IO/WebSocket
```

Controller gọi `UsersRepository` trong `modules/users`; thông tin user được đọc/ghi qua Prisma. Next.js gọi hai HTTP endpoint này từ `src/service/authClient.api.ts`.

