# Nhóm bảng nghiệp vụ và tính năng

Tài liệu mô tả các bảng phục vụ quản lý dự án, bảng công việc, cộng tác, trò chuyện, tệp và thông báo theo `NestJs/prisma/schema.prisma`. `?` nghĩa là trường nullable; PK/FK lần lượt là khóa chính/khóa ngoại. Tên cột DB khác tên field Prisma được ghi trong ngoặc.

## Dự án và thành viên

### `project` — dự án

Lưu thông tin, mục tiêu, trạng thái và chủ sở hữu dự án; tập hợp thành viên, phương pháp làm việc, bảng, phòng chat và tệp.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID nội bộ. |
| `uuid` | `String`, duy nhất, UUID tự sinh | Định danh ngoài. |
| `name` | `String` | Tên dự án. |
| `description` | `String?` | Mô tả dự án. |
| `isDelete` | `Boolean`, mặc định `false` | Cờ xóa mềm. |
| `isSpecial` | `Boolean`, mặc định `false` | Đánh dấu dự án đặc biệt (`is_special`). |
| `createdAt` | `DateTime`, mặc định hiện tại | Thời điểm tạo (`created_at`). |
| `status` | `ProjectStatus`, mặc định `PLANNING` | Trạng thái dự án. |
| `startDate` | `DateTime?` | Ngày bắt đầu (`start_date`). |
| `targetDate` | `DateTime?` | Ngày mục tiêu (`target_date`). |
| `ownerId` | `BigInt?`, FK → `user.id` | Chủ dự án (`owner_id`); khi người dùng bị xóa, đặt rỗng. |
| `goal` | `String?` | Mục tiêu dự án. |
| `scope` | `String?` | Phạm vi dự án. |
| `successCriteria` | `String?` | Tiêu chí thành công (`success_criteria`). |
| `updatedAt` | `DateTime`, tự cập nhật | Lần cập nhật gần nhất (`updated_at`). |
| `globalMethodology` | `Boolean`, mặc định `true` | Dự án dùng phương pháp làm việc chung (`global_methodology`). |

### `project_member` — thành viên dự án

Ghi nhận người dùng tham gia dự án, vai trò và cấu hình quyền dự án. Mỗi cặp dự án/người dùng là duy nhất.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID bản ghi thành viên. |
| `projectId` | `BigInt`, FK → `project.id` | Dự án (`project_id`). |
| `userId` | `BigInt`, FK → `user.id` | Người dùng (`user_id`). |
| `role` | `projectMemberRole`, mặc định `MEMBER` | Vai trò trong dự án. |
| `projectPermissionId` | `Int`, FK → `project_permission.id` | Cấu hình quyền thành viên (`project_permission_id`). |
| `createdAt` | `DateTime`, mặc định hiện tại | Thời điểm tham gia/tạo bản ghi. |

### `methodology` — phương pháp và quy tắc làm việc

Lưu phương pháp quản lý công việc áp dụng cho dự án, bao gồm chế độ luồng, giới hạn, nhịp lập kế hoạch và các điều kiện hoàn thành/review.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID phương pháp. |
| `projectId` | `BigInt`, FK → `project.id` | Dự án sở hữu (`project_id`). |
| `name` | `String` | Tên cấu hình. |
| `description` | `String?` | Mô tả. |
| `type` | `MethodologyType`, mặc định `CUSTOM` | Loại phương pháp như Agile, Scrum, Kanban, Waterfall, Lean, XP, Scrumban hoặc Custom. |
| `workflowMode` | `WorkflowMode`, mặc định `CONTINUOUS_FLOW` | Cách vận hành: luồng liên tục, iteration, theo giai đoạn hoặc hybrid (`workflow_mode`). |
| `maxActiveTasks` | `Int?` | Số công việc đang hoạt động tối đa (`max_active_tasks`). |
| `wipLimit` | `Int?` | Giới hạn công việc đang xử lý (`wip_limit`). |
| `iterationLengthDays` | `Int?` | Độ dài iteration theo ngày (`iteration_length_days`). |
| `releaseCadenceDays` | `Int?` | Chu kỳ phát hành theo ngày (`release_cadence_days`). |
| `estimationUnit` | `String?` | Đơn vị ước lượng (`estimation_unit`). |
| `prioritizationMethod` | `String?` | Cách ưu tiên công việc (`prioritization_method`). |
| `planningCadence` | `String?` | Nhịp lập kế hoạch (`planning_cadence`). |
| `requireDueDate` | `Boolean`, mặc định `false` | Có bắt buộc hạn hoàn thành không. |
| `requireDescription` | `Boolean`, mặc định `false` | Có bắt buộc mô tả không. |
| `requireAcceptanceCriteria` | `Boolean`, mặc định `false` | Có bắt buộc tiêu chí chấp nhận không. |
| `requireEstimation` | `Boolean`, mặc định `false` | Có bắt buộc ước lượng không. |
| `reviewRequired` | `Boolean`, mặc định `false` | Có yêu cầu review không. |
| `approvalRequired` | `Boolean`, mặc định `false` | Có yêu cầu phê duyệt không. |
| `retrospectiveRequired` | `Boolean`, mặc định `false` | Có yêu cầu retrospective không. |
| `allowIterationScopeChanges` | `Boolean`, mặc định `true` | Cho phép thay đổi phạm vi iteration (`allow_iteration_scope_changes`). |
| `definitionOfDone` | `String?` | Định nghĩa tiêu chuẩn hoàn thành (`definition_of_done`). |

## Bảng công việc

### `board` — bảng công việc

Không gian tổ chức công việc bên trong dự án; chứa thành viên, task, cycle, workflow stage và nhật ký hoạt động.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID bảng. |
| `title` | `String` | Tên bảng. |
| `projectId` | `BigInt`, FK → `project.id` | Dự án chứa bảng (`project_id`). |
| `description` | `String?` | Mô tả bảng. |
| `isDelete` | `Boolean`, mặc định `false` | Cờ xóa mềm. |
| `createdAt` | `DateTime`, mặc định hiện tại | Thời điểm tạo. |
| `updatedAt` | `DateTime`, tự cập nhật | Lần cập nhật gần nhất. |
| `useGlobalMethodology` | `Boolean`, mặc định `true` | Dùng phương pháp chung của dự án (`use_global_methodology`). |
| `customMethodologyId` | `BigInt?`, FK → `methodology.id` | Phương pháp tùy chỉnh nếu có (`custom_methodology_id`). |

### `workflow_stage` — cột/trạng thái quy trình

Định nghĩa các giai đoạn workflow theo từng board. Vị trí là duy nhất trong một board.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID giai đoạn. |
| `boardId` | `BigInt`, FK → `board.id` | Board sở hữu (`board_id`). |
| `name` | `String` | Tên giai đoạn. |
| `position` | `Int`, mặc định `0` | Thứ tự hiển thị. |
| `color` | `String?` | Mã/mô tả màu tùy chọn. |
| `isComplete` | `Boolean`, mặc định `false` | Giai đoạn được xem là hoàn tất (`is_complete`). |
| `createdAt`, `updatedAt` | `DateTime` | Thời điểm tạo và cập nhật. |

### `cycle` — chu kỳ/iteration

Nhóm công việc theo một khoảng thời gian trên board; có thể liên kết nhiều task.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID cycle. |
| `title` | `String` | Tên cycle. |
| `position` | `Int`, mặc định `0` | Thứ tự cycle trên board. |
| `status` | `Boolean`, mặc định `true` | Cờ trạng thái đang bật/hoạt động. |
| `startDate`, `endDate` | `DateTime?` | Thời điểm bắt đầu/kết thúc. |
| `boardId` | `BigInt`, FK → `board.id` | Board sở hữu (`board_id`). |
| `createdAt`, `updatedAt` | `DateTime` | Thời điểm tạo và cập nhật. |

### `task` — công việc

Đơn vị công việc chính trên board; có người tạo, người được giao, thành viên, nhãn, nội dung và bình luận.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID nội bộ. |
| `uuid` | `String`, duy nhất, UUID tự sinh | Định danh ngoài. |
| `title` | `String` | Tiêu đề công việc. |
| `position` | `Int` | Thứ tự hiển thị. |
| `description` | `String?` | Mô tả. |
| `estimate` | `Decimal?` | Giá trị ước lượng, tối đa 8 chữ số và 2 chữ số thập phân. |
| `estimateUnit` | `String?` | Đơn vị ước lượng (`estimate_unit`). |
| `acceptanceCriteria` | `String?` | Tiêu chí chấp nhận (`acceptance_criteria`). |
| `isDelete` | `Boolean`, mặc định `false` | Cờ xóa mềm. |
| `priority` | `Int`, mặc định `1` | Mức ưu tiên dạng số. |
| `censorId` | `BigInt?`, FK → `user.id` | Người kiểm duyệt (`censor_id`); xóa người dùng thì đặt rỗng. |
| `createdAt` | `DateTime`, mặc định hiện tại | Thời điểm tạo. |
| `dueDate` | `DateTime?` | Hạn hoàn thành (`due_date`). |
| `updatedAt` | `DateTime`, tự cập nhật | Lần cập nhật gần nhất. |
| `creatorId` | `BigInt`, FK → `user.id` | Người tạo (`creator_id`); xóa người tạo bị chặn (`Restrict`). |
| `cycleId` | `BigInt?`, FK → `cycle.id` | Cycle chứa task (`cycle_id`); xóa cycle thì task được giữ và bỏ liên kết. |
| `workflowStageId` | `BigInt?`, FK → `workflow_stage.id` | Giai đoạn workflow hiện tại (`workflow_stage_id`). |
| `boardId` | `BigInt`, FK → `board.id` | Board chứa task (`board_id`). |

### `assigneeds` — người được giao task

Bảng nối task với người chịu trách nhiệm thực hiện. Một người chỉ được gán một lần cho cùng task.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID bản ghi. |
| `taskId` | `BigInt`, FK → `task.id` | Task (`task_id`). |
| `userId` | `BigInt`, FK → `user.id` | Người được giao (`user_id`). |

### `task_members` — thành viên liên quan task

Gắn người dùng vào task với vai trò thành viên, reviewer hoặc follower; khác với `assigneeds` là bảng này lưu vai trò tham gia.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID bản ghi. |
| `taskId` | `BigInt`, FK → `task.id` | Task (`task_id`). |
| `userId` | `BigInt`, FK → `user.id` | Người tham gia (`user_id`). |
| `role` | `TaskMemberRole`, mặc định `MEMBER` | `MEMBER`, `REVIEWER` hoặc `FOLLOWER`. |
| `createdAt` | `DateTime`, mặc định hiện tại | Thời điểm thêm thành viên. |

### `task_content` — khối nội dung task

Lưu các khối nội dung có thứ tự trong task, hỗ trợ văn bản, liên kết và bản vẽ.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID khối nội dung. |
| `taskId` | `BigInt`, FK → `task.id` | Task sở hữu (`task_id`). |
| `type` | `TaskContentType` | Loại `TEXT`, `LINK` hoặc `DRAWING`. |
| `title` | `String` | Tiêu đề khối. |
| `content` | `String?` | Nội dung dạng text. |
| `data` | `Json?` | Dữ liệu cấu trúc tùy loại khối. |
| `position` | `Int`, mặc định `0` | Thứ tự khối trong task. |
| `createdAt`, `updatedAt` | `DateTime` | Thời điểm tạo/cập nhật. |

### `tags` và `task_tag` — nhãn task

- `tags`: danh mục nhãn. `id` (`String`, PK, UUID tự sinh) là ID nhãn; `name` (`String`) là tên nhãn.
- `task_tag`: bảng nối nhãn với task. Khóa chính ghép `taskId` (`BigInt`, FK → `task.id`) và `tagId` (`String`, FK → `tags.id`); cặp này không thể trùng.

### `comments` — bình luận task

Lưu nội dung bình luận, người gửi và task liên quan.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID bình luận. |
| `content` | `String` | Nội dung. |
| `isDelete` | `Boolean`, mặc định `false` | Cờ xóa mềm. |
| `taskId` | `BigInt`, FK → `task.id` | Task được bình luận (`task_id`). |
| `sendById` | `BigInt`, FK → `user.id` | Người gửi (`send_by_id`). |

### `board_member` — thành viên board

Ghi nhận người dùng tham gia board và vai trò tại board.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID bản ghi. |
| `boardId` | `BigInt`, FK → `board.id` | Board (`board_id`). |
| `userId` | `BigInt`, FK → `user.id` | Người dùng (`user_id`). |
| `role` | `BoardMemberRole`, mặc định `MEMBER` | `OWNER`, `MODERATOR` hoặc `MEMBER`. |
| `createdAt` | `DateTime`, mặc định hiện tại | Thời điểm tham gia. |

### `board_activity` — nhật ký hoạt động board

Ghi nhận hành động trên board cùng tác nhân và dữ liệu chi tiết tùy biến.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID hoạt động. |
| `boardId` | `BigInt`, FK → `board.id` | Board liên quan (`board_id`). |
| `actorId` | `BigInt?`, FK → `user.id` | Người thực hiện (`actor_id`); có thể rỗng. |
| `action` | `String` | Mã/tên hành động. |
| `details` | `Json?` | Chi tiết bổ sung. |
| `createdAt` | `DateTime`, mặc định hiện tại | Thời điểm xảy ra. |

## Tệp

### `files` — metadata tệp

Lưu thông tin tệp được tải lên, vị trí lưu trữ và ngữ cảnh nguồn. Bảng lưu metadata/tham chiếu lưu trữ, không phải nội dung nhị phân.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `String`, PK, UUID tự sinh | ID tệp. |
| `title` | `String` | Tên hiển thị. |
| `mimeType` | `String` | MIME type (`mime_type`). |
| `size` | `Float` | Kích thước tệp. |
| `storageKey` | `String`, duy nhất | Khóa đối tượng lưu trữ (`storage_key`). |
| `bucket` | `String` | Bucket lưu trữ. |
| `provider` | `String?` | Nhà cung cấp lưu trữ nếu có. |
| `createdAt` | `DateTime`, mặc định hiện tại | Thời điểm tạo. |
| `sendById` | `BigInt`, FK → `user.id` | Người tải/gửi (`send_by_id`). |
| `from` | `String` | Loại/ngữ cảnh nguồn. |
| `fromId` | `String` | ID đối tượng nguồn. |
| `projectId` | `BigInt`, FK → `project.id` | Dự án sở hữu (`project_id`). |

## Trò chuyện

### `chat_room` — phòng chat

Tạo phòng chat trong phạm vi dự án, dùng cho hội thoại nhóm hoặc trực tiếp.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `BigInt`, PK, tự tăng | ID phòng. |
| `uuid` | `String`, duy nhất, UUID tự sinh | Định danh ngoài. |
| `name` | `String?` | Tên phòng; có thể rỗng. |
| `isDirect` | `Boolean`, mặc định `false` | Đánh dấu hội thoại trực tiếp (`is_direct`). |
| `projectId` | `BigInt`, FK → `project.id` | Dự án chứa phòng (`project_id`). |

### `chat_room_participant` — người tham gia phòng chat

Bảng nối phòng chat và người dùng; mỗi người chỉ xuất hiện một lần trong một phòng.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `String`, PK, UUID tự sinh | ID bản ghi tham gia. |
| `chatRoomId` | `BigInt`, FK → `chat_room.id` | Phòng chat (`chat_room_id`). |
| `userId` | `BigInt`, FK → `user.id` | Người tham gia (`user_id`). |

### `message` — tin nhắn

Lưu tin nhắn trong phòng chat, người gửi, trạng thái xóa và quan hệ trả lời.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `String`, PK, UUID tự sinh | ID tin nhắn. |
| `content` | `String?` | Nội dung; có thể rỗng. |
| `senderId` | `BigInt`, FK → `user.id` | Người gửi (`sender_id`). |
| `roomId` | `BigInt`, FK → `chat_room.id` | Phòng chat (`room_id`). |
| `replicaId` | `BigInt?` | ID replica tùy chọn (`replica_id`). |
| `isDelete` | `Boolean`, mặc định `false` | Cờ xóa mềm. |
| `createdAt` | `DateTime`, mặc định hiện tại | Thời điểm gửi. |
| `updatedAt` | `DateTime?` | Thời điểm cập nhật (`updated_at`). |
| `replyToId` | `String?`, FK → `message.id` | Tin nhắn được trả lời (`reply_to_id`); xóa tin gốc thì liên kết được bỏ. |

## Thông báo và yêu cầu hành động

### `notification` — thông báo

Lưu nội dung thông báo, loại, thực thể liên quan và metadata. Bản ghi gắn với `actorId` (trong schema là quan hệ tới `user`).

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `String`, PK, UUID tự sinh | ID thông báo. |
| `type` | `NotificationType` | `TASK_ASSIGNED`, `TASK_COMMENTED`, `TASK_UPDATED`, `MEMBER_JOINED`, `MENTIONED` hoặc `SYSTEM`. |
| `actorId` | `BigInt`, FK → `user.id` | Người/đối tượng user gắn với thông báo (`actor_id`). |
| `title` | `String` | Tiêu đề. |
| `message` | `String?` | Nội dung chi tiết. |
| `entityType` | `String?` | Loại đối tượng liên quan. |
| `entityId` | `String?` | ID đối tượng liên quan. |
| `metadata` | `Json?` | Dữ liệu mở rộng. |
| `createdAt` | `DateTime`, mặc định hiện tại | Thời điểm tạo. |

### `receipt` — trạng thái nhận thông báo

Theo dõi thông báo nào đã được gửi tới người nhận và trạng thái đã đọc. Một thông báo chỉ có một receipt cho mỗi người nhận.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `String`, PK, UUID tự sinh | ID receipt. |
| `notificationId` | `String`, FK → `notification.id` | Thông báo (`notification_id`). |
| `recipientId` | `BigInt`, FK → `user.id` | Người nhận (`recipient_id`). |
| `isRead` | `Boolean`, mặc định `false` | Đã đọc hay chưa. |
| `readAt` | `DateTime?` | Thời điểm đọc. |

### `actionrequest` — yêu cầu cần người dùng phản hồi

Lưu lời mời/yêu cầu nghiệp vụ có trạng thái, người gửi, receipt liên quan, đối tượng đích và hạn phản hồi.

| Trường | Kiểu | Ý nghĩa |
|---|---|---|
| `id` | `String`, PK, UUID tự sinh | ID yêu cầu. |
| `type` | `ActionRequestType` | `PROJECT_INVITATION`, `TASK_TRANSFER`, `TASK_APPROVAL` hoặc `MEMBER_JOIN_REQUEST`. |
| `status` | `ActionRequestStatus`, mặc định `PENDING` | `PENDING`, `ACCEPTED`, `REJECTED`, `CANCELLED` hoặc `EXPIRED`. |
| `notificationId` | `String?` | ID thông báo liên quan (`notification_id`); schema chưa khai báo relation FK cho trường này. |
| `senderId` | `BigInt`, FK → `user.id` | Người gửi (`sender_id`). |
| `receiptId` | `String`, relation tới `receipt.id` | Receipt liên quan (`receipt_id`); relation được khai báo nullable ở phía model. |
| `entityType` | `String?` | Loại đối tượng được yêu cầu xử lý. |
| `entityId` | `String?` | ID đối tượng. |
| `title` | `String` | Tiêu đề yêu cầu. |
| `message` | `String?` | Nội dung bổ sung. |
| `metadata` | `Json?` | Dữ liệu mở rộng. |
| `respondedAt` | `DateTime?` | Thời điểm phản hồi. |
| `expiresAt` | `DateTime?` | Thời điểm hết hạn. |
| `createdAt` | `DateTime`, mặc định hiện tại | Thời điểm tạo. |
| `updatedAt` | `DateTime`, tự cập nhật | Lần cập nhật gần nhất. |

## Enum nghiệp vụ

- `ProjectStatus`: `PLANNING`, `ACTIVE`, `ON_HOLD`, `COMPLETED`, `ARCHIVED`.
- `EnumStatus`: `ACTIVE`, `COMPLETED`, `ARCHIVED` (được khai báo trong schema; hiện không thấy field model nào sử dụng trực tiếp).
- `MethodologyType`: `AGILE`, `SCRUM`, `KANBAN`, `WATERFALL`, `LEAN`, `XP`, `SCRUMBAN`, `CUSTOM`.
- `WorkflowMode`: `CONTINUOUS_FLOW`, `ITERATION`, `PHASED`, `HYBRID`.
- `TaskContentType`: `TEXT`, `LINK`, `DRAWING`.
- `NotificationType`: `TASK_ASSIGNED`, `TASK_COMMENTED`, `TASK_UPDATED`, `MEMBER_JOINED`, `MENTIONED`, `SYSTEM`.
- `ActionRequestType`: `PROJECT_INVITATION`, `TASK_TRANSFER`, `TASK_APPROVAL`, `MEMBER_JOIN_REQUEST`.
- `ActionRequestStatus`: `PENDING`, `ACCEPTED`, `REJECTED`, `CANCELLED`, `EXPIRED`.

## Quy tắc xóa và ràng buộc nổi bật

- Xóa dự án sẽ cascade tới thành viên dự án, board, phòng chat và tệp.
- Xóa board sẽ cascade tới task, cycle, workflow stage, thành viên và nhật ký board; task cũng cascade tới nội dung, thành viên task, nhãn nối và bình luận.
- Xóa cycle hoặc workflow stage giữ task nhưng bỏ liên kết tương ứng (`SetNull`).
- Xóa phòng chat sẽ cascade tới tin nhắn và người tham gia; xóa tin nhắn được trả lời sẽ đặt `replyToId` của tin trả lời thành rỗng.
- Xóa thông báo cascade receipt; xóa receipt cascade yêu cầu hành động liên quan.
- Những trường `isDelete` trong project, board, task, comments, message biểu thị cờ xóa mềm; schema không tự xóa bản ghi khi bật cờ.
