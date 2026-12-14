# NoteSpace – Quản lý ghi chú cá nhân dành cho sinh viên FPT Polytechnic

**NoteSpace** là ứng dụng web quản lý ghi chú cá nhân hiện đại, thiết kế với tông màu **Tím – Trắng**, tích hợp **LocalStorage** và **Trợ lý AI (Google Gemini API / Chế độ Demo)** giúp sinh viên FPT Polytechnic lưu trữ bài giảng, theo dõi deadline và sắp xếp công việc hiệu quả.

---

## 1. Cấu trúc thư mục dự án

```text
NoteSpace/
├── login.html      # Trang đăng nhập riêng biệt
├── index.html      # Trang chủ quản lý ghi chú & Trợ lý AI
├── style.css       # Giao diện chuẩn Responsive (Tím & Trắng)
├── login.js        # Xử lý xác thực đăng nhập & điều hướng
├── data.js         # 10 ghi chú mẫu thực tế trải dài 7 ngày
├── app.js          # Logic CRUD ghi chú, tìm kiếm, LocalStorage & Trợ lý AI
└── README.md       # Tài liệu hướng dẫn sử dụng & mô tả hệ thống
```

---

## 2. Hướng dẫn cài đặt & chạy bằng VS Code + Live Server

1. **Giải nén** thư mục dự án `NoteSpace.zip` vào máy tính.
2. Mở phần mềm **Visual Studio Code (VS Code)** → Chọn **File > Open Folder...** → Chọn thư mục `NoteSpace`.
3. Cài đặt tiện ích mở rộng **Live Server** (tác giả: *Ritwick Dey*) trong mục Extensions (`Ctrl + Shift + X`) nếu chưa có.
4. Nhấp chuột phải vào file `login.html` → Chọn **Open with Live Server**.
5. Trình duyệt tự động mở trang đăng nhập. Nhập thông tin:
   - **Tài khoản:** `minhthuc123@`
   - **Mật khẩu:** `1234`
   *(Hoặc bấm nút **"Điền nhanh"** trên màn hình đăng nhập).*

---

## 3. Các chức năng chính đã hoàn thiện

- **Xác thực người dùng:** Kiểm tra tài khoản/mật khẩu, báo lỗi rõ ràng khi nhập sai, lưu phiên đăng nhập và hỗ trợ đăng xuất an toàn.
- **Quản lý ghi chú (CRUD):** Thêm mới, xem chi tiết, chỉnh sửa, xóa và ghim ghi chú quan trọng lên đầu danh sách.
- **Phân loại & Tìm kiếm:** Lọc nhanh theo 3 danh mục (**Học tập**, **Cá nhân**, **Công việc**), tìm kiếm theo từ khóa tiêu đề/nội dung, sắp xếp theo ngày tạo hoặc thời gian cập nhật.
- **Lưu trữ bền vững:** Toàn bộ ghi chú tự động lưu vào `localStorage` của trình duyệt; có nút khôi phục 10 ghi chú mẫu bất cứ lúc nào.
- **Trợ lý AI thông minh:** Hỗ trợ **Tóm tắt ghi chú**, **Đề xuất công việc cần làm**, và **Sắp xếp công việc theo mức ưu tiên**. Hỗ trợ kết nối **Google Gemini API** thật hoặc chạy **Chế độ Demo** phân tích trực tiếp dữ liệu khi chưa có API Key.
