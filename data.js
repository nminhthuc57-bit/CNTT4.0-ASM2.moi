// =========================================================
// DATA.JS - Dữ liệu mẫu (10 ghi chú ý nghĩa trải dài 7 ngày)
// =========================================================

function getPastISOString(daysAgo, hour = 9, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

const SAMPLE_NOTES = [
  {
    id: "note-101",
    title: "Lộ trình ôn thi môn Lập trình JavaScript cơ bản (WEB1043)",
    category: "Học tập",
    content:
      "- Ôn tập DOM Manipulation, Event Listener và xử lý Form Validation.
- Thực hành lưu trữ dữ liệu mảng Object bằng localStorage & JSON.stringify.
- Hoàn thiện bài Assignment giai đoạn 2 trước thứ Sáu tuần này.
- Xem lại slide bài 6 & bài 7 trên hệ thống LMS FPT Polytechnic.",
    pinned: true,
    createdAt: getPastISOString(6, 8, 30),
    updatedAt: getPastISOString(1, 20, 15),
  },
  {
    id: "note-102",
    title: "Kế hoạch bảo vệ dự án nhóm Xưởng thực hành",
    category: "Công việc",
    content:
      "- Phân công thành viên thuyết trình từng module giao diện và chức năng.
- Kiểm tra lại toàn bộ responsive trên màn hình điện thoại 375px.
- Chuẩn bị kịch bản demo trực tiếp (đăng nhập, CRUD ghi chú, trợ lý AI).
- Nộp file nén ZIP mã nguồn lên CMS đúng hạn trước 17:00.",
    pinned: true,
    createdAt: getPastISOString(5, 14, 10),
    updatedAt: getPastISOString(0, 18, 45),
  },
  {
    id: "note-103",
    title: "Ghi chép bài giảng Cơ sở dữ liệu SQL Server (COM2012)",
    category: "Học tập",
    content:
      "- Phân biệt khóa chính (Primary Key) và khóa ngoại (Foreign Key).
- Luyện tập truy vấn INNER JOIN, LEFT JOIN kết hợp GROUP BY và HAVING.
- Lưu ý đặt tên bảng và cột theo chuẩn quy tắc đặt tên của giảng viên hướng dẫn.",
    pinned: false,
    createdAt: getPastISOString(5, 9, 20),
    updatedAt: getPastISOString(4, 16, 0),
  },
  {
    id: "note-104",
    title: "Chi tiêu cá nhân tuần này của sinh viên",
    category: "Cá nhân",
    content:
      "- Tiền ăn trưa & tối tại căng tin trường: 350.000đ.
- Đổ xăng & gửi xe tháng: 120.000đ.
- Mua sách tham khảo & in tài liệu ôn tập: 85.000đ.
- Mục tiêu tiết kiệm cuối tuần để mua bàn phím cơ phục vụ code.",
    pinned: false,
    createdAt: getPastISOString(4, 19, 40),
    updatedAt: getPastISOString(4, 19, 40),
  },
  {
    id: "note-105",
    title: "Checklist chuẩn bị thực tập doanh nghiệp kỳ tới",
    category: "Công việc",
    content:
      "- Cập nhật CV cá nhân theo mẫu chuẩn IT (đưa link GitHub và các đồ án FPoly).
- Đẩy toàn bộ bài Lab HTML/CSS/JS lên GitHub Repository công khai.
- Luyện tập phỏng vấn các câu hỏi cơ bản về HTML5, CSS Flexbox/Grid và ES6.",
    pinned: false,
    createdAt: getPastISOString(3, 15, 10),
    updatedAt: getPastISOString(2, 11, 25),
  },
  {
    id: "note-106",
    title: "Từ vựng Tiếng Anh chuyên ngành CNTT - Level 2",
    category: "Học tập",
    content:
      "- Repository: Kho lưu trữ mã nguồn.
- Authentication: Xác thực người dùng.
- Responsive Design: Thiết kế web tương thích đa thiết bị.
- Deployment: Triển khai ứng dụng lên môi trường thực tế.",
    pinned: false,
    createdAt: getPastISOString(3, 8, 0),
    updatedAt: getPastISOString(3, 8, 0),
  },
  {
    id: "note-107",
    title: "Lịch chạy bộ buổi chiều & rèn luyện sức khỏe",
    category: "Cá nhân",
    content:
      "- Thứ 2, Thứ 4, Thứ 6: Chạy bộ 3km quanh công viên lúc 17:30.
- Uống đủ 2 lít nước mỗi ngày, hạn chế thức khuya sau 23:30 khi không có deadline gấp.
- Giãn cơ 10 phút sau mỗi 2 tiếng ngồi lập trình trước màn hình laptop.",
    pinned: false,
    createdAt: getPastISOString(2, 17, 50),
    updatedAt: getPastISOString(2, 17, 50),
  },
  {
    id: "note-108",
    title: "Tổng hợp phím tắt VS Code giúp code nhanh hơn",
    category: "Học tập",
    content:
      "- Alt + Shift + F: Tự động định dạng (Format) code cho đẹp.
- Ctrl + D: Chọn nhanh các từ giống nhau để sửa đồng loạt.
- Alt + Mũi tên lên/xuống: Di chuyển nhanh dòng code.
- Ctrl + /: Bật/tắt comment nhanh cho dòng hiện tại.",
    pinned: false,
    createdAt: getPastISOString(2, 10, 15),
    updatedAt: getPastISOString(1, 9, 40),
  },
  {
    id: "note-109",
    title: "Họp nhóm CLB Tin học FPT Polytechnic",
    category: "Công việc",
    content:
      "- Lên ý tưởng workshop hướng dẫn tân sinh viên sử dụng Git & GitHub.
- Thiết kế poster truyền thông tông màu tím - trắng năng động.
- Gửi danh sách ban tổ chức cho phòng Công tác sinh viên duyệt trước thứ Tư.",
    pinned: false,
    createdAt: getPastISOString(1, 13, 30),
    updatedAt: getPastISOString(1, 13, 30),
  },
  {
    id: "note-110",
    title: "Danh sách việc cần làm cuối tuần này",
    category: "Cá nhân",
    content:
      "- Dọn dẹp góc học tập và vệ sinh bàn phím laptop.
- Gọi điện về hỏi thăm gia đình tối Chủ nhật.
- Xem lại toàn bộ ghi chú tuần qua trên NoteSpace để tổng kết tiến độ học tập.",
    pinned: false,
    createdAt: getPastISOString(0, 8, 15),
    updatedAt: getPastISOString(0, 8, 15),
  },
];
