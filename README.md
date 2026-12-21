# JOB CONNECT – Hệ thống kết nối tuyển dụng

> Dự án học phần NodeJS và Lập trình di động. Website và ứng dụng Android sử dụng chung Backend REST API.

## 1. Thông tin sinh viên

| Nội dung | Thông tin |
|---|---|
| Họ và tên | LÊ HOÀNG ANH TIÊN |
| Lớp | CĐ - CNTT18A |
| MSSV | CDCNTT18A26 |
| Tên dự án | Job Connect – Hệ thống kết nối tuyển dụng |

## 2. Giới thiệu dự án

Job Connect hỗ trợ kết nối ứng viên với nhà tuyển dụng. Người dùng có thể tìm kiếm tin tuyển dụng, gửi hồ sơ ứng tuyển và theo dõi tiến trình. Nhà tuyển dụng quản lý tin đăng, hồ sơ ứng viên và lịch phỏng vấn. Quản trị viên quản lý danh mục và dữ liệu hệ thống.

### Công nghệ sử dụng

- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt.
- **Website:** Pug, CSS, JavaScript.
- **Android:** React Native, Expo.
- **Kiểm thử API:** Postman.
- **Quản lý mã nguồn:** Git và GitHub.

## 3. Chức năng chính

### Website
- Đăng ký, đăng nhập và đăng xuất.
- Dashboard tổng quan theo vai trò.
- Xem, tìm kiếm và lọc tin tuyển dụng.
- Nhà tuyển dụng tạo, cập nhật và xóa tin của mình.
- Quản lý đơn ứng tuyển và trạng thái xử lý.
- Quản lý lịch phỏng vấn.
- Quản trị danh mục và dữ liệu theo quyền Admin.

### Ứng dụng Android
- Đăng nhập và đăng ký tài khoản.
- Xem danh sách, tìm kiếm và xem chi tiết công việc.
- Gửi đơn ứng tuyển.
- Theo dõi trạng thái ứng tuyển.
- Xem lịch phỏng vấn và thông báo.
- Quản lý thông tin cá nhân.
- Lưu thông tin xác thực an toàn trên thiết bị.

### Backend/API
- REST API dùng chung cho Website và Android.
- Xác thực JWT và phân quyền Candidate, Recruiter, Admin.
- Mã hóa mật khẩu bằng bcrypt.
- CRUD dữ liệu, tìm kiếm, lọc và thống kê.
- Kiểm tra dữ liệu đầu vào và quyền sở hữu tài nguyên.

## 4. Sơ đồ hệ thống

![Sơ đồ kiến trúc hệ thống](docs/images/system-architecture.png)

```text
┌──────────────────────┐       ┌──────────────────────┐
│   Website (Pug/JS)   │       │ Android (Expo/RN)    │
└──────────┬───────────┘       └──────────┬───────────┘
           │                              │
           └──────────────┬───────────────┘
                          │ HTTPS / REST API (JSON)
                 ┌────────▼─────────┐
                 │ Node.js + Express│
                 │ Auth / Business  │
                 │ Logic / Validate │
                 └────────┬─────────┘
                          │ Mongoose
                 ┌────────▼─────────┐
                 │     MongoDB      │
                 └──────────────────┘
```

## 5. Cấu trúc thư mục

```text
FinalExam/
├── backend/                 # Node.js + Express API
├── website/                 # Website Pug/CSS/JavaScript
├── mobile/                  # Expo React Native
├── postman/
│   └── Job-Connect.postman_collection.json
├── docs/
│   └── images/              # Ảnh minh chứng và sơ đồ
├── DOC.md                   # Phân tích, thiết kế DB và API Contract
└── README.md                # Hướng dẫn và thông tin nộp bài
```

## 6. Cài đặt và chạy dự án

### 6.1. Yêu cầu

- Node.js phiên bản LTS.
- npm.
- MongoDB local hoặc MongoDB Atlas.
- Git.
- Expo Go hoặc Android Studio (để chạy ứng dụng Android).
- Postman (để kiểm thử API).

### 6.2. Chạy Backend

Mở Terminal tại thư mục dự án:

```bash
cd backend
npm install
```

Tạo file `.env` trong thư mục `backend` dựa trên `.env.example`, sau đó cập nhật cấu hình phù hợp:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/job_connect
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

Không đưa file `.env` hoặc secret thật lên GitHub.

Chạy môi trường phát triển:

```bash
npm run dev
```

Hoặc nếu dự án không khai báo script `dev`:

```bash
npm start
```

Kiểm tra API:

```text
http://localhost:5000/api/health
```

### 6.3. Chạy Website

Mở terminal khác:

```bash
cd website
npm install
```

Tạo/cập nhật file cấu hình môi trường theo hướng dẫn của website, ví dụ:

```env
API_BASE_URL=http://localhost:5000/api
```

Chạy website bằng script đã khai báo trong `website/package.json`, ví dụ:

```bash
npm run dev
```

Nếu dự án dùng script `start`, chạy `npm start`. Mở địa chỉ local được terminal hiển thị.

### 6.4. Chạy Android (Expo)

Mở terminal khác:

```bash
cd mobile
npm install
npx expo start
```

Cập nhật địa chỉ API trong file cấu hình của ứng dụng:
- Android Emulator: thường dùng `http://10.0.2.2:5000/api`.
- Điện thoại thật: dùng địa chỉ LAN của máy tính, ví dụ `http://192.168.1.10:5000/api`, khi cả hai thiết bị cùng mạng Wi-Fi.
- Bản phát hành: dùng URL HTTPS của Backend đã triển khai.

Không dùng `localhost` làm địa chỉ API trên điện thoại thật vì `localhost` trỏ về chính điện thoại.

### 6.5. Kiểm thử API bằng Postman

1. Mở Postman → Import.
2. Chọn `postman/Job-Connect.postman_collection.json`.
3. Đặt biến `baseUrl` theo URL Backend.
4. Đăng ký/đăng nhập để lấy JWT và cập nhật biến `token`.
5. Thay các ID mẫu bằng ID thật trả về từ API.
6. Chạy các request và kiểm tra cả trường hợp thành công, lỗi xác thực và lỗi phân quyền.

## 7. Liên kết triển khai

> Thay các nội dung trong ngoặc vuông bằng URL thật sau khi triển khai. Không để nguyên placeholder khi nộp bài.

| Thành phần | Liên kết |
|---|---|
| GitHub Repository | [Dán link GitHub tại đây](https://github.com/) |
| Website | `[Dán URL Website đã deploy]` |
| Backend API | `[Dán URL Backend đã deploy]` |
| API Health Check | `[Backend URL]/api/health` |
| Postman Collection | `postman/Job-Connect.postman_collection.json` |
| Tải APK Android | `[Dán link tải APK đã build và upload]` |

### Free hosting cho Backend Node.js

Có thể triển khai Backend Express trên **Render**: https://render.com/

Các bước tổng quát:
1. Đẩy mã nguồn Backend lên GitHub.
2. Tạo Web Service mới trên Render và kết nối repository.
3. Chọn đúng thư mục gốc (Root Directory) là `backend` nếu Backend nằm trong thư mục con.
4. Build Command: `npm install`.
5. Start Command: `npm start` (điều chỉnh theo script thực tế).
6. Thêm các Environment Variables như `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`.
7. Deploy và kiểm tra endpoint `/api/health`.

**Lưu ý:** Gói miễn phí và chính sách hosting có thể thay đổi; dịch vụ miễn phí có thể ngủ khi không hoạt động, khởi động lại chậm hoặc có giới hạn tài nguyên. Kiểm tra điều kiện hiện hành của nhà cung cấp trước khi demo. Dùng MongoDB Atlas hoặc MongoDB được host riêng cho môi trường triển khai; không dùng địa chỉ MongoDB local trên hosting.

## 8. APK Android

- **File APK:** `mobile/build/JobConnect.apk` (đường dẫn minh họa; cập nhật theo vị trí file APK thực tế).
- **Link tải APK:** `[Dán link tải APK sau khi build và upload]`.

Có thể tạo bản Android bằng EAS Build theo cấu hình Expo của dự án. Sau khi build thành công, tải file APK từ trang build và đưa lên nơi lưu trữ phù hợp; cập nhật đường dẫn ở trên. Không ghi link APK giả hoặc link build chưa hoàn tất.

## 9. Tài khoản trình diễn

Các tài khoản dưới đây là **dữ liệu giả lập minh họa**. Chỉ sử dụng khi đã tạo đúng các tài khoản này trong cơ sở dữ liệu demo. Không dùng mật khẩu thật hoặc tài khoản cá nhân.

| Vai trò | Email demo | Mật khẩu demo |
|---|---|---|
| Candidate | `candidate.demo@example.com` | `DemoCandidate123!` |
| Recruiter | `recruiter.demo@example.com` | `DemoRecruiter123!` |
| Admin | `admin.demo@example.com` | `DemoAdmin123!` |

**Lưu ý bảo mật:** Tạo các tài khoản demo riêng, chỉ chứa dữ liệu giả lập. Không bật đăng ký Admin công khai và không sử dụng các mật khẩu này cho tài khoản thật. Nếu chưa seed/tạo tài khoản, hãy thay bảng trên bằng tài khoản demo đã được chuẩn bị thực tế.

## 10. Ảnh minh chứng

Lưu ảnh chụp màn hình vào `docs/images/` và cập nhật tên file nếu khác.

| STT | Ảnh cần chụp | Tên file đề xuất |
|---:|---|---|
| 1 | Sơ đồ kiến trúc hệ thống | `system-architecture.png` |
| 2 | Trang đăng nhập Website | `01-web-login.png` |
| 3 | Dashboard Website | `02-web-dashboard.png` |
| 4 | Danh sách tin tuyển dụng Website | `03-web-jobs.png` |
| 5 | Quản lý đơn ứng tuyển Website | `04-web-applications.png` |
| 6 | Trang chủ Android | `05-mobile-home.png` |
| 7 | Chi tiết công việc Android | `06-mobile-job-detail.png` |
| 8 | Màn hình ứng tuyển Android | `07-mobile-application.png` |
| 9 | Lịch phỏng vấn Android | `08-mobile-interviews.png` |
| 10 | Kết quả kiểm thử Postman | `09-postman-tests.png` |

Ví dụ chèn ảnh:

```markdown
![Dashboard Website](docs/images/02-web-dashboard.png)
```

Chỉ đưa ảnh chụp từ ứng dụng đã chạy thực tế; không dùng ảnh minh họa thay cho ảnh minh chứng.

## 11. Kiểm thử tích hợp

- Đăng nhập cùng tài khoản trên Website và Android.
- Tạo/cập nhật tin tuyển dụng trên Website và kiểm tra dữ liệu ở Android.
- Ứng tuyển trên Android và kiểm tra đơn ở Website.
- Kiểm tra token hết hạn hoặc không hợp lệ.
- Kiểm tra Candidate không thể truy cập dữ liệu của Candidate khác.
- Kiểm tra Recruiter không thể sửa tin hoặc xử lý đơn không thuộc quyền quản lý.
- Kiểm tra trạng thái mạng lỗi và dữ liệu rỗng.

## 12. Tài liệu liên quan

- [`DOC.md`](DOC.md): phân tích bài toán, thiết kế MongoDB, API Contract và quy trình kiểm thử.
- [`Postman Collection`](postman/Job-Connect.postman_collection.json): bộ request API có thể import vào Postman.

---

**Job Connect – Kết nối cơ hội, phát triển tương lai.**
