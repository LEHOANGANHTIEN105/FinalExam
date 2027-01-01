# JOB CONNECT – HỆ THỐNG KẾT NỐI TUYỂN DỤNG

## 1. Thông tin đề tài

| Nội dung | Thông tin |
|---|---|
| Tên đề tài | Job Connect – Hệ thống kết nối tuyển dụng |
| Sinh viên thực hiện | LÊ HOÀNG ANH TIÊN |
| Lớp | CĐ - CNTT18A |
| MSSV | CDCNTT18A26 |
| Trường | Trường Cao Đẳng Kỹ Thuật Công Nghệ Nha Trang |
| Công nghệ chính | Node.js, Express, MongoDB, Pug, React Native, Expo |

## 2. Giới thiệu

Job Connect là hệ thống hỗ trợ kết nối ứng viên và nhà tuyển dụng. Hệ thống gồm website, ứng dụng Android và REST API dùng chung. Người dùng được phân quyền theo ba vai trò: `candidate`, `recruiter` và `admin`.

## 3. Chức năng chính

### Ứng viên (candidate)
- Đăng ký, đăng nhập và xem/cập nhật thông tin cá nhân.
- Xem danh sách việc làm đã được đăng công khai và xem chi tiết.
- Gửi hồ sơ ứng tuyển, theo dõi trạng thái và rút hồ sơ khi đủ điều kiện.
- Xem lịch phỏng vấn và xác nhận lịch.
- Xem, đánh dấu đã đọc và xóa thông báo.

### Nhà tuyển dụng (recruiter)
- Đăng nhập và quản lý thông tin tài khoản.
- Tạo, xem, cập nhật và xóa tin tuyển dụng của mình.
- Theo dõi hồ sơ ứng tuyển vào tin tuyển dụng của mình.
- Cập nhật trạng thái hồ sơ.
- Tạo lịch phỏng vấn, theo dõi lịch và cập nhật trạng thái phỏng vấn.
- Xem thống kê hoạt động tuyển dụng.

### Quản trị viên (admin)
- Xem tổng quan hệ thống.
- Quản lý trạng thái tài khoản người dùng.
- Xem và quản lý tin tuyển dụng.
- Xem danh mục và quản lý danh mục thông qua API danh mục.
- Theo dõi số liệu tổng quan.

## 4. Kiến trúc hệ thống

```mermaid
flowchart TD
    C[Ứng viên] --> W[Website Pug]
    R[Nhà tuyển dụng] --> W
    A[Quản trị viên] --> W
    M[Ứng dụng Android - Expo / React Native] --> API[REST API - Express]
    W --> API
    API --> AUTH[JWT Authentication & Role Authorization]
    AUTH --> DB[(MongoDB Atlas)]
    API --> DB
    API --> HOST[Render - Backend Hosting]
    W --> WHOST[Render - Website Hosting]
```

Website và ứng dụng Android gọi REST API dùng chung. Backend xử lý nghiệp vụ, xác thực JWT, phân quyền và truy xuất dữ liệu MongoDB.

## 5. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Backend | Node.js, Express 5, Mongoose, JWT, bcryptjs |
| Website | Express, Pug, Axios, express-session |
| Mobile | React Native, Expo, React Navigation, Axios, Expo SecureStore |
| Cơ sở dữ liệu | MongoDB Atlas |
| Triển khai | Render |
| Kiểm thử API | Postman |

## 6. Cấu trúc thư mục

```text
FinalExam/
├── backend/       # REST API, model, controller, middleware, routes
├── website/       # Website sử dụng Express và Pug
├── mobile/        # Ứng dụng Android sử dụng Expo/React Native
├── docs/          # Tài liệu dự án và ảnh minh họa
├── postman/       # Postman Collection
├── README.md
└── DOC.md
```

## 7. Yêu cầu môi trường

- Node.js 20 trở lên (website khai báo `engines.node >=20`).
- npm.
- MongoDB Atlas hoặc MongoDB tương thích.
- Expo Go/thiết bị Android hoặc Android Emulator để chạy ứng dụng mobile.
- Postman để kiểm thử REST API.

## 8. Cài đặt và chạy dự án

### 8.1. Backend

Mở PowerShell tại thư mục dự án:

```powershell
cd D:\FinalExam\backend
npm install
```

Tạo file `.env` trong thư mục `backend` theo cấu hình môi trường của dự án:

```env
PORT=5000
MONGO_URI=<MONGODB_CONNECTION_STRING>
JWT_SECRET=<LONG_RANDOM_SECRET>
JWT_EXPIRES_IN=7d
```

Thay các giá trị placeholder bằng cấu hình riêng của bạn. Không commit `.env`, URI cơ sở dữ liệu hoặc JWT secret lên GitHub.

Chạy backend:

```powershell
npm run dev
```

Hoặc:

```powershell
npm start
```

Kiểm tra API local: `http://localhost:5000/api/health`.

### 8.2. Website

Mở một cửa sổ PowerShell khác:

```powershell
cd D:\FinalExam\website
npm install
```

Website cần được cấu hình URL API backend theo cấu hình hiện có trong mã nguồn/deployment. Khi chạy local, API backend thường là `http://localhost:5000/api`; khi triển khai, website đang sử dụng backend Render ở mục 9.

Chạy website:

```powershell
npm run dev
```

Hoặc:

```powershell
npm start
```

Mặc định website của dự án được kiểm tra tại `http://localhost:3000` trong môi trường local. Nếu cổng được cấu hình khác trong `.env` hoặc `app.js`, hãy dùng cổng đã cấu hình.

### 8.3. Mobile (Expo)

Mở PowerShell khác:

```powershell
cd D:\FinalExam\mobile
npm install
npx expo start
```

Dùng Expo Go/thiết bị Android hoặc Android Emulator để mở ứng dụng. Kiểm tra cấu hình API trong mã nguồn mobile trước khi chạy; môi trường local trên điện thoại thật không thể dùng `localhost` để trỏ về máy tính. Khi chạy bản đã triển khai, ứng dụng sử dụng backend URL được cấu hình trong dự án.

## 9. Liên kết triển khai

| Thành phần | Địa chỉ |
|---|---|
| Website | https://job-connect-website.onrender.com |
| Backend API | https://job-connect-backend-p8pc.onrender.com |
| API Health | https://job-connect-backend-p8pc.onrender.com/api/health |
| API Base URL | https://job-connect-backend-p8pc.onrender.com/api |
| GitHub | https://github.com/LEHOANGANHTIEN105/FinalExam |
| EAS Android Build | https://expo.dev/accounts/anhtien_105/projects/job-connect/builds/9a720e1a-5f5f-4337-9199-d9bf30b00c98 |

**Lưu ý APK:** liên kết EAS ở trên là trang build. Mở trang build để kiểm tra trạng thái và tải artifact APK nếu artifact còn được lưu trữ; đây không phải liên kết tải APK trực tiếp.

**Hosting miễn phí:** backend và website được triển khai trên Render. Gói miễn phí, chính sách ngủ dịch vụ và giới hạn của nhà cung cấp có thể thay đổi theo thời gian.

## 10. Tài khoản demo

Tài khoản mẫu được dùng trong quá trình kiểm thử:

| Vai trò | Tài khoản / tên hiển thị |
|---|---|
| Ứng viên | `anhient15@gmail.com` |
| Nhà tuyển dụng | Nhà tuyển dụng mẫu |
| Quản trị viên | Quản trị viên mẫu |

Mật khẩu không được ghi trong tài liệu công khai. Sử dụng mật khẩu demo do người quản lý dự án cung cấp riêng. Không đưa mật khẩu, token hoặc thông tin đăng nhập thật vào GitHub.

## 11. Ảnh minh họa

Các ảnh dưới đây được chụp từ website và ứng dụng Android Job Connect.

### 11.1. Giao diện website

#### 1. Danh sách việc làm

![Danh sách việc làm](docs/images/website-jobs.png)

#### 2. Dashboard ứng viên

![Dashboard ứng viên](docs/images/candidate-dashboard.png)

#### 3. Quản lý tin tuyển dụng

![Quản lý tin tuyển dụng](docs/images/recruiter-dashboard.png)

#### 4. Giao diện quản trị viên

![Giao diện quản trị viên](docs/images/admin-dashboard.png)

#### 5. Quản lý lịch phỏng vấn

![Quản lý lịch phỏng vấn](docs/images/interview-management.png)

### 11.2. Giao diện ứng dụng Android

#### 6. Trang chủ ứng viên

![Trang chủ Android](docs/images/mobile-home.jpg)

#### 7. Lịch phỏng vấn

![Lịch phỏng vấn Android](docs/images/mobile-interviews.jpg)

#### 8. Hồ sơ cá nhân

![Hồ sơ cá nhân Android](docs/images/mobile-profile.jpg)

## 12. Kiểm thử API bằng Postman

1. Mở Postman.
2. Chọn **Import** và chọn `postman/Job-Connect.postman_collection.json`.
3. Mở collection, cập nhật biến `baseUrl` nếu muốn kiểm thử local.
4. Gọi `Auth > Login` bằng tài khoản demo được cấp. Script trong collection tự lưu JWT vào biến `token` khi phản hồi có trường `token`.
5. Với endpoint cần đăng nhập, collection gửi `Authorization: Bearer {{token}}`.
6. Thực hiện các request theo thứ tự nghiệp vụ: đăng nhập → danh mục/việc làm → ứng tuyển → phỏng vấn → thông báo.
7. Thay các biến ID bằng ID thực tế nếu script chưa tự lưu được.

Chi tiết database và API Contract nằm trong [DOC.md](DOC.md).

---