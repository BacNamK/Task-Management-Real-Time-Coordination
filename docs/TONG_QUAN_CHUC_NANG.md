# Tổng quan chức năng dự án

Tài liệu này mô tả các chức năng ở góc nhìn người dùng, dùng làm danh sách tổng thể để tiếp tục hoàn thiện sản phẩm. Đây là phạm vi chức năng cần rà soát và thực hiện; không đồng nghĩa mọi mục đều chưa có trong mã nguồn.

## 1. Tài khoản và hồ sơ người dùng

- Đăng nhập và đăng xuất.
- Duy trì phiên đăng nhập và bảo vệ các trang cần xác thực.
- Tạo hoặc cập nhật hồ sơ người dùng: tên, email, ảnh đại diện.
- Xem và chỉnh sửa thông tin cá nhân.
- Xử lý trường hợp phiên hết hạn hoặc tài khoản không còn hợp lệ.

## 2. Dự án

- Xem danh sách dự án người dùng có quyền truy cập.
- Tạo dự án với tên và mô tả.
- Xem tổng quan và thông tin chi tiết dự án.
- Chỉnh sửa thông tin dự án.
- Lưu trữ, khôi phục hoặc xóa dự án theo quyền.
- Tìm kiếm, lọc và sắp xếp danh sách dự án.
- Hiển thị trạng thái dự án và các hoạt động liên quan.

## 3. Thành viên và quyền truy cập

- Xem danh sách thành viên và vai trò trong dự án.
- Mời hoặc thêm người dùng vào dự án.
- Chấp nhận hoặc từ chối lời mời tham gia, nếu áp dụng.
- Thay đổi vai trò hoặc quyền của thành viên.
- Loại thành viên khỏi dự án hoặc cho phép họ rời dự án.
- Giới hạn thao tác theo quyền (chủ sở hữu, quản lý, thành viên).
- Bảo vệ dữ liệu để người không thuộc dự án không thể truy cập.

## 4. Board và quy trình công việc

- Xem các board thuộc dự án.
- Tạo, đổi tên, chỉnh sửa và xóa board theo quyền.
- Tổ chức quy trình bằng các cột trạng thái.
- Thêm, sửa, xóa và sắp xếp thứ tự cột.
- Xem và quản lý cycle trên board.
- Tạo, đổi tên, sắp xếp, kích hoạt hoặc đóng cycle.
- Di chuyển task giữa các cột hoặc cycle.
- Giữ lại dữ liệu và vị trí task khi thay đổi cấu hình board.

## 5. Task

- Tạo task trên board/cycle.
- Xem task theo board, cột, cycle và danh sách việc cá nhân.
- Xem trang chi tiết task.
- Chỉnh sửa tiêu đề, mô tả và các thuộc tính task.
- Đặt hoặc thay đổi trạng thái, mức độ ưu tiên và thời hạn.
- Giao task cho một hoặc nhiều thành viên; cập nhật người được giao.
- Sắp xếp hoặc di chuyển task giữa các cột/cycle.
- Bình luận và theo dõi trao đổi trên task.
- Đính kèm và xem tệp liên quan, nếu được hỗ trợ.
- Lưu trữ, khôi phục hoặc xóa task theo quyền.
- Tìm kiếm và lọc task theo người thực hiện, trạng thái, ưu tiên và thời hạn.

## 6. Việc cá nhân

- Xem các task được giao cho người dùng.
- Lọc việc theo dự án, trạng thái, mức ưu tiên và thời hạn.
- Mở task từ danh sách để xem hoặc cập nhật chi tiết.
- Nhận biết việc quá hạn và việc sắp đến hạn.

## 7. Chat và cộng tác trực tiếp

- Xem danh sách phòng chat của dự án.
- Mở phòng chat và xem lịch sử tin nhắn.
- Gửi và nhận tin nhắn trực tiếp.
- Hiển thị trạng thái gửi/nhận và cập nhật tin nhắn mới không cần tải lại trang.
- Hiển thị thành viên đang trực tuyến hoặc hoạt động.
- Kiểm soát quyền truy cập phòng chat theo thành viên dự án.
- Xử lý mất kết nối và kết nối lại mà không làm mất nội dung đã lưu.

## 8. Thông báo

- Xem danh sách thông báo cá nhân.
- Nhận thông báo về thay đổi task, phân công, bình luận và hoạt động dự án.
- Mở thông báo để đi đến nội dung liên quan.
- Đánh dấu một thông báo hoặc tất cả thông báo là đã đọc.
- Hiển thị số thông báo chưa đọc và cập nhật trực tiếp.
- Cho phép người dùng quản lý loại thông báo nhận được, nếu cần.

## 9. Tệp và nội dung đính kèm

- Tải lên, xem và tải xuống tệp gắn với dự án hoặc task.
- Hiển thị thông tin tệp và người tải lên.
- Kiểm soát quyền xem và thao tác trên tệp.
- Xử lý giới hạn dung lượng, định dạng và lỗi tải lên.

## 10. Trải nghiệm và trạng thái giao diện

- Hiển thị trạng thái đang tải, danh sách rỗng và lỗi có hướng dẫn xử lý.
- Xác nhận trước các thao tác xóa hoặc thay đổi quan trọng.
- Thông báo kết quả thành công/thất bại sau thao tác.
- Hỗ trợ giao diện trên máy tính và thiết bị di động.
- Đảm bảo các danh sách lớn có phân trang hoặc tải thêm phù hợp.

## Thứ tự triển khai tổng thể đề xuất

1. Hoàn thiện đăng nhập, hồ sơ và bảo vệ quyền truy cập.
2. Hoàn thiện vòng đời dự án và quản lý thành viên/quyền.
3. Hoàn thiện board, cột trạng thái và cycle.
4. Hoàn thiện tạo, phân công, cập nhật và lọc task.
5. Hoàn thiện danh sách việc cá nhân.
6. Hoàn thiện chat và trạng thái hiện diện thời gian thực.
7. Hoàn thiện thông báo và trạng thái đã đọc.
8. Bổ sung tệp đính kèm, tìm kiếm, lọc và các trạng thái giao diện.

## Cách sử dụng danh sách

Với từng mục, nhóm phát triển nên ghi nhận trạng thái:

- **Chưa có**: chưa có luồng sử dụng hoàn chỉnh.
- **Một phần**: đã có giao diện hoặc xử lý nhưng còn thiếu trường hợp sử dụng.
- **Hoàn tất**: người dùng có thể thực hiện đầy đủ, có kiểm tra quyền và xử lý lỗi phù hợp.

