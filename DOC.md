# DOC.md – PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG JOB CONNECT

# 1. GIỚI THIỆU DỰ ÁN

## 1.1. Tên đề tài

**Job Connect – Hệ thống kết nối tuyển dụng**

## 1.2. Mô tả bài toán thực tế

Hiện nay, nhu cầu tìm kiếm việc làm và tuyển dụng nhân sự ngày càng tăng. Người tìm việc thường phải tìm kiếm thông tin từ nhiều nguồn khác nhau, trong khi doanh nghiệp mất thời gian đăng tin, tiếp nhận hồ sơ, sàng lọc ứng viên và sắp xếp lịch phỏng vấn.

Việc quản lý thông tin tuyển dụng bằng phương pháp thủ công hoặc các công cụ riêng lẻ có thể gây ra một số khó khăn:

- Thông tin tuyển dụng phân tán, khó tìm kiếm và theo dõi.
- Ứng viên khó quản lý các công việc đã ứng tuyển.
- Nhà tuyển dụng mất nhiều thời gian quản lý hồ sơ.
- Việc trao đổi và cập nhật trạng thái phỏng vấn chưa được tập trung.
- Dữ liệu giữa người tìm việc và nhà tuyển dụng chưa được đồng bộ.

Vì vậy, dự án **Job Connect** được xây dựng nhằm tạo ra một hệ thống hỗ trợ kết nối giữa người tìm việc và nhà tuyển dụng thông qua Website và ứng dụng Android.

## 1.3. Đối tượng sử dụng

Hệ thống hướng đến ba nhóm người dùng chính:

- Người tìm việc (Candidate).
- Nhà tuyển dụng (Recruiter).
- Người quản trị hệ thống (Admin).

## 1.4. Lợi ích của hệ thống

**Đối với người tìm việc:**
- Tìm kiếm việc làm theo từ khóa, địa điểm và loại hình công việc.
- Xem thông tin chi tiết của tin tuyển dụng.
- Gửi hồ sơ ứng tuyển trực tuyến.
- Theo dõi trạng thái hồ sơ.
- Theo dõi lịch phỏng vấn.

**Đối với nhà tuyển dụng:**
- Đăng và quản lý tin tuyển dụng.
- Tiếp nhận hồ sơ ứng viên.
- Xem và cập nhật trạng thái hồ sơ.
- Sắp xếp lịch phỏng vấn.
- Theo dõi tình hình tuyển dụng.

**Đối với người quản trị:**
- Quản lý tài khoản người dùng.
- Kiểm soát hoạt động tuyển dụng.
- Theo dõi dữ liệu và thống kê toàn hệ thống.

# 2. XÁC ĐỊNH VAI TRÒ NGƯỜI DÙNG

Hệ thống có ba vai trò chính.

## 2.1. Người tìm việc (Candidate)

Là người có nhu cầu tìm kiếm công việc và gửi hồ sơ ứng tuyển.

Chức năng:
- Đăng ký tài khoản.
- Đăng nhập và đăng xuất.
- Cập nhật thông tin cá nhân.
- Xem danh sách việc làm.
- Tìm kiếm và lọc việc làm.
- Xem chi tiết tin tuyển dụng.
- Gửi hồ sơ ứng tuyển.
- Theo dõi trạng thái hồ sơ.
- Xem lịch phỏng vấn.
- Xác nhận hoặc hủy lịch theo quy định.

## 2.2. Nhà tuyển dụng (Recruiter)

Là doanh nghiệp hoặc cá nhân có nhu cầu tuyển dụng nhân sự.

Chức năng:
- Đăng nhập hệ thống.
- Quản lý thông tin cá nhân.
- Tạo tin tuyển dụng.
- Chỉnh sửa và xóa tin tuyển dụng của mình.
- Xem danh sách hồ sơ ứng tuyển vào các tin tuyển dụng do mình quản lý.
- Xem thông tin ứng viên.
- Cập nhật trạng thái hồ sơ.
- Tạo và quản lý lịch phỏng vấn.
- Theo dõi thống kê tuyển dụng.

## 2.3. Người quản trị (Admin)

Là người quản lý và giám sát toàn bộ hệ thống.

Chức năng:
- Đăng nhập trang quản trị.
- Quản lý tài khoản người dùng.
- Quản lý người tìm việc và nhà tuyển dụng.
- Quản lý danh mục việc làm.
- Theo dõi và kiểm soát tin tuyển dụng.
- Theo dõi hồ sơ ứng tuyển.
- Quản lý hoạt động hệ thống.
- Xem thống kê tổng quan.

**Nguyên tắc phân quyền:** Người dùng chỉ được thực hiện những chức năng phù hợp với vai trò. Việc kiểm tra quyền được thực hiện tại Backend, không chỉ dựa vào giao diện Website hoặc Android.

# 3. MÔ TẢ LUỒNG HOẠT ĐỘNG CỦA HỆ THỐNG

## 3.1. Luồng đăng ký và đăng nhập

1. Người dùng mở Website hoặc ứng dụng Android.
2. Người dùng nhập thông tin đăng ký hoặc đăng nhập.
3. Website/Android gửi yêu cầu đến REST API.
4. Backend kiểm tra và xác thực dữ liệu.
5. Backend truy vấn MongoDB.
6. Nếu thông tin hợp lệ, hệ thống trả về kết quả và mã JWT.
7. Người dùng được chuyển đến giao diện tương ứng với vai trò.

## 3.2. Luồng tìm kiếm và ứng tuyển việc làm

1. Nhà tuyển dụng tạo tin tuyển dụng trên Website.
2. Website gửi dữ liệu đến Backend.
3. Backend kiểm tra dữ liệu và lưu tin tuyển dụng vào MongoDB.
4. Tin tuyển dụng được hiển thị trên hệ thống.
5. Người tìm việc mở ứng dụng Android.
6. Ứng dụng gửi yêu cầu lấy danh sách việc làm từ REST API.
7. Backend truy vấn MongoDB và trả về danh sách phù hợp.
8. Người tìm việc chọn một công việc và gửi hồ sơ ứng tuyển.
9. Backend kiểm tra quyền, dữ liệu và lưu hồ sơ vào MongoDB.
10. Nhà tuyển dụng xem hồ sơ trên Website và cập nhật trạng thái.
11. Người tìm việc theo dõi trạng thái hồ sơ trên Android.

## 3.3. Luồng quản lý phỏng vấn

1. Nhà tuyển dụng xem hồ sơ ứng tuyển.
2. Nhà tuyển dụng lựa chọn ứng viên phù hợp.
3. Nhà tuyển dụng tạo lịch phỏng vấn trên Website.
4. Backend kiểm tra thông tin và lưu lịch vào MongoDB.
5. Ứng dụng Android lấy thông tin lịch phỏng vấn.
6. Ứng viên xem lịch và xác nhận hoặc hủy theo quy định.
7. Backend cập nhật trạng thái và trả kết quả cho ứng dụng.

## 3.4. Luồng dữ liệu tổng quát

**Nhà tuyển dụng trên Website:**

Tạo tin tuyển dụng → Backend tiếp nhận → Kiểm tra dữ liệu → MongoDB lưu trữ → Trả kết quả.

**Người tìm việc trên Android:**

Tìm việc → Backend truy vấn MongoDB → Trả danh sách việc làm → Người dùng xem và ứng tuyển → Backend lưu hồ sơ.

**Quản lý tuyển dụng:**

Nhà tuyển dụng xử lý hồ sơ trên Website → Backend cập nhật dữ liệu → Android lấy trạng thái mới nhất.

# 4. XÁC ĐỊNH CHỨC NĂNG WEBSITE VÀ ANDROID

Website và Android sử dụng chung Backend và MongoDB nhưng được thiết kế với mục đích sử dụng khác nhau.

## 4.1. Chức năng Website

Website tập trung vào quản lý và xử lý nghiệp vụ tuyển dụng.

| STT | Chức năng | Mô tả |
|---|---|---|
| 1 | Đăng nhập | Xác thực tài khoản |
| 2 | Dashboard | Hiển thị thống kê tổng quan |
| 3 | Quản lý việc làm | Thêm, sửa, xóa, xem tin tuyển dụng |
| 4 | Quản lý ứng viên | Xem danh sách hồ sơ |
| 5 | Quản lý hồ sơ | Cập nhật trạng thái ứng tuyển |
| 6 | Quản lý phỏng vấn | Tạo và cập nhật lịch phỏng vấn |
| 7 | Quản lý danh mục | Quản lý danh mục việc làm |
| 8 | Quản lý người dùng | Quản lý tài khoản theo quyền Admin |
| 9 | Thống kê | Theo dõi số lượng việc làm và hồ sơ |

## 4.2. Chức năng ứng dụng Android

Android tập trung vào trải nghiệm tìm kiếm việc làm và theo dõi hồ sơ của ứng viên.

| STT | Màn hình | Chức năng |
|---|---|---|
| 1 | Login | Đăng nhập |
| 2 | Register | Đăng ký tài khoản ứng viên |
| 3 | Home | Trang chủ và thông tin tổng quan |
| 4 | Job List | Danh sách việc làm |
| 5 | Job Detail | Chi tiết việc làm |
| 6 | Application | Gửi và theo dõi hồ sơ |
| 7 | Interview | Xem lịch phỏng vấn |
| 8 | Profile | Quản lý thông tin cá nhân |

Ứng dụng Android sử dụng SecureStore để lưu token đăng nhập an toàn hơn so với lưu token trực tiếp trong mã nguồn hoặc AsyncStorage.

## 4.3. Sự phối hợp giữa Website và Android

| Nghiệp vụ | Website | Android |
|---|---|---|
| Đăng nhập | Có | Có |
| Đăng ký ứng viên | Có thể hỗ trợ | Có |
| Đăng tin tuyển dụng | Có | Không |
| Tìm kiếm việc làm | Có | Có |
| Xem chi tiết việc làm | Có | Có |
| Gửi hồ sơ ứng tuyển | Có thể hỗ trợ | Có |
| Xử lý hồ sơ | Có | Theo dõi |
| Tạo lịch phỏng vấn | Có | Không |
| Xem lịch phỏng vấn | Có | Có |
| Quản lý người dùng | Admin | Không |
| Thống kê tuyển dụng | Có | Thống kê cơ bản |

# 5. TỔ CHỨC DỮ LIỆU TRONG MONGODB

Hệ thống sử dụng MongoDB theo mô hình dữ liệu NoSQL. Các dữ liệu được tổ chức thành những collection có quan hệ tham chiếu với nhau.

## 5.1. Collection users

Lưu thông tin tài khoản.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| _id | ObjectId | Mã tài khoản |
| fullName | String | Họ và tên |
| email | String | Email đăng nhập |
| password | String | Mật khẩu đã mã hóa |
| role | String | Vai trò |
| phone | String | Số điện thoại |
| avatar | String | Ảnh đại diện |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

Vai trò: candidate, recruiter, admin.

## 5.2. Collection jobs

Lưu thông tin tin tuyển dụng.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| _id | ObjectId | Mã việc làm |
| recruiterId | ObjectId | Mã nhà tuyển dụng |
| title | String | Tên công việc |
| company | String | Tên công ty |
| location | String | Địa điểm |
| description | String | Mô tả công việc |
| salaryMin | Number | Lương tối thiểu |
| salaryMax | Number | Lương tối đa |
| employmentType | String | Hình thức làm việc |
| status | String | Trạng thái tin |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

Trạng thái: draft, published, closed.

## 5.3. Collection applications

Lưu hồ sơ ứng tuyển của ứng viên.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| _id | ObjectId | Mã hồ sơ |
| jobId | ObjectId | Mã việc làm |
| candidateId | ObjectId | Mã ứng viên |
| coverLetter | String | Thư giới thiệu |
| cvUrl | String | Đường dẫn CV |
| status | String | Trạng thái hồ sơ |
| createdAt | Date | Ngày ứng tuyển |
| updatedAt | Date | Ngày cập nhật |

Trạng thái:
- pending: Chờ xử lý.
- reviewing: Đang xem xét.
- accepted: Được chấp nhận.
- rejected: Bị từ chối.
- withdrawn: Đã rút hồ sơ.

Một ứng viên không được ứng tuyển trùng lặp vào cùng một tin tuyển dụng.

## 5.4. Collection interviews

Lưu thông tin lịch phỏng vấn.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| _id | ObjectId | Mã lịch |
| applicationId | ObjectId | Mã hồ sơ |
| recruiterId | ObjectId | Mã nhà tuyển dụng |
| candidateId | ObjectId | Mã ứng viên |
| scheduledAt | Date | Thời gian phỏng vấn |
| location | String | Địa điểm |
| meetingUrl | String | Đường dẫn họp trực tuyến |
| note | String | Ghi chú |
| status | String | Trạng thái |
| createdAt | Date | Ngày tạo |

Trạng thái: scheduled, confirmed, completed, cancelled.

## 5.5. Collection categories

Lưu danh mục công việc.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| _id | ObjectId | Mã danh mục |
| name | String | Tên danh mục |
| description | String | Mô tả |
| status | String | Trạng thái |
| createdAt | Date | Ngày tạo |

Ví dụ: Công nghệ thông tin, Kế toán, Kinh doanh, Marketing, Giáo dục.

## 5.6. Collection notifications

Lưu thông báo dành cho người dùng.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| _id | ObjectId | Mã thông báo |
| userId | ObjectId | Người nhận |
| title | String | Tiêu đề |
| message | String | Nội dung |
| type | String | Loại thông báo |
| isRead | Boolean | Đã đọc hay chưa |
| createdAt | Date | Ngày tạo |

## 5.7. Mối quan hệ giữa các collection

- Một User có thể tạo nhiều Job nếu có vai trò Recruiter.
- Một User có thể gửi nhiều Application nếu có vai trò Candidate.
- Một Job có thể nhận nhiều Application.
- Một Application thuộc về một Candidate và một Job.
- Một Application có thể được sắp xếp một hoặc nhiều lịch Interview theo nghiệp vụ.
- Một User có thể nhận nhiều Notification.
- Một Category có thể được liên kết với nhiều Job khi bổ sung trường categoryId cho tin tuyển dụng.

## 5.8. Sơ đồ quan hệ dữ liệu

```mermaid
erDiagram
    USERS ||--o{ JOBS : creates
    USERS ||--o{ APPLICATIONS : submits
    JOBS ||--o{ APPLICATIONS : receives
    APPLICATIONS ||--o{ INTERVIEWS : schedules
    USERS ||--o{ INTERVIEWS : participates
    USERS ||--o{ NOTIFICATIONS : receives
    CATEGORIES ||--o{ JOBS : classifies
```

# 6. THIẾT KẾ REST API

Backend cung cấp REST API để Website và Android sử dụng chung.

Tất cả API sử dụng tiền tố:

`/api`

## 6.1. API xác thực

| Method | Endpoint | Chức năng | Quyền |
|---|---|---|---|
| POST | /auth/register | Đăng ký | Công khai |
| POST | /auth/login | Đăng nhập | Công khai |
| GET | /auth/me | Thông tin tài khoản | Đã đăng nhập |

## 6.2. API việc làm

| Method | Endpoint | Chức năng | Quyền |
|---|---|---|---|
| GET | /jobs | Danh sách việc làm | Đã đăng nhập |
| GET | /jobs/:id | Chi tiết việc làm | Đã đăng nhập |
| POST | /jobs | Tạo tin tuyển dụng | Recruiter/Admin |
| PUT | /jobs/:id | Cập nhật tin | Chủ tin/Admin |
| DELETE | /jobs/:id | Xóa tin | Chủ tin/Admin |

Tham số tìm kiếm dự kiến:

- keyword: từ khóa tìm kiếm.
- location: địa điểm.
- employmentType: hình thức công việc.
- salaryMin: mức lương tối thiểu mong muốn.
- salaryMax: mức lương tối đa mong muốn.

## 6.3. API hồ sơ ứng tuyển

| Method | Endpoint | Chức năng | Quyền |
|---|---|---|---|
| GET | /applications | Danh sách hồ sơ | Theo vai trò |
| POST | /applications | Gửi hồ sơ | Candidate |
| PATCH | /applications/:id/status | Cập nhật trạng thái | Chủ tin/Admin; Candidate chỉ được rút hồ sơ |

## 6.4. API phỏng vấn

| Method | Endpoint | Chức năng | Quyền |
|---|---|---|---|
| GET | /interviews | Danh sách lịch | Theo vai trò |
| POST | /interviews | Tạo lịch | Recruiter/Admin |
| PATCH | /interviews/:id/status | Cập nhật trạng thái | Người tham gia theo quyền |

## 6.5. API Dashboard

| Method | Endpoint | Chức năng | Quyền |
|---|---|---|---|
| GET | /dashboard | Thống kê tổng quan | Đã đăng nhập |

## 6.6. API kiểm tra hệ thống

| Method | Endpoint | Chức năng | Quyền |
|---|---|---|---|
| GET | /health | Kiểm tra trạng thái Backend | Công khai |

## 6.7. Quy tắc dữ liệu đầu vào và đầu ra

Ví dụ đăng nhập:

**Request:**

```json
{
  "email": "candidate@example.com",
  "password": "Pass1234"
}
```

**Response thành công:**

```json
{
  "success": true,
  "token": "JWT_TOKEN",
  "user": {
    "id": "USER_ID",
    "fullName": "Nguyen Van A",
    "email": "candidate@example.com",
    "role": "candidate"
  }
}
```

Ví dụ gửi hồ sơ ứng tuyển:

**Request:**

```json
{
  "jobId": "JOB_ID",
  "coverLetter": "Tôi mong muốn ứng tuyển vị trí này.",
  "cvUrl": ""
}
```

**Response:**

```json
{
  "success": true,
  "message": "Ứng tuyển thành công."
}
```

## 6.8. Quy tắc bảo mật API

- Sử dụng JWT để xác thực người dùng.
- Mật khẩu được mã hóa bằng bcrypt.
- Kiểm tra quyền truy cập theo role.
- Kiểm tra quyền sở hữu tài nguyên ở Backend.
- Kiểm tra dữ liệu đầu vào.
- Kiểm tra ObjectId trước khi truy vấn.
- Không cho phép ứng viên tự thay đổi vai trò tài khoản.
- Không trả về mật khẩu trong dữ liệu phản hồi.
- Không cho phép người dùng truy cập hồ sơ của người khác trái phép.

# 7. THIẾT KẾ GIAO DIỆN

## 7.1. Giao diện Website

Website sử dụng Pug, CSS và JavaScript, thiết kế theo phong cách đơn giản, hiện đại, màu chủ đạo xanh dương và trắng.

Các trang dự kiến:

| Trang | Nội dung |
|---|---|
| Login | Đăng nhập |
| Dashboard | Thống kê tổng quan |
| Jobs | Danh sách tin tuyển dụng |
| Job Form | Thêm và chỉnh sửa tin |
| Applications | Danh sách hồ sơ ứng tuyển |
| Application Detail | Chi tiết hồ sơ |
| Interviews | Quản lý lịch phỏng vấn |
| Categories | Quản lý danh mục |
| Users | Quản lý người dùng dành cho Admin |

## 7.2. Giao diện Android

Ứng dụng sử dụng React Native và Expo, thiết kế theo phong cách hiện đại, dễ sử dụng.

Các màn hình:

| Màn hình | Nội dung |
|---|---|
| LoginScreen | Đăng nhập |
| RegisterScreen | Đăng ký |
| HomeScreen | Trang chủ |
| JobsScreen | Danh sách việc làm |
| JobDetailScreen | Chi tiết việc làm |
| ApplicationsScreen | Hồ sơ ứng tuyển |
| InterviewsScreen | Lịch phỏng vấn |
| ProfileScreen | Tài khoản cá nhân |

## 7.3. Luồng điều hướng Android

```mermaid
flowchart TD
    A[Mở ứng dụng] --> B{Đã đăng nhập?}
    B -->|Chưa| C[Login]
    C --> D[Register nếu cần]
    D --> C
    C --> E[Home]
    B -->|Rồi| E
    E --> F[Danh sách việc làm]
    F --> G[Chi tiết việc làm]
    G --> H[Ứng tuyển]
    E --> I[Hồ sơ ứng tuyển]
    E --> J[Lịch phỏng vấn]
    E --> K[Tài khoản]
```

## 7.4. Nguyên tắc thiết kế

- Giao diện rõ ràng, dễ thao tác.
- Màu sắc đồng nhất giữa các màn hình.
- Có trạng thái đang tải dữ liệu.
- Có thông báo khi thao tác thành công hoặc thất bại.
- Có giao diện khi danh sách dữ liệu trống.
- Hạn chế thao tác phức tạp.
- Tương thích với nhiều kích thước màn hình.

# 8. KIẾN TRÚC HỆ THỐNG

## 8.1. Mô hình kiến trúc tổng thể

Hệ thống được xây dựng theo mô hình Client – Server.

Website và Android sử dụng chung một Backend NodeJS/Express. Backend chịu trách nhiệm xử lý nghiệp vụ, xác thực, phân quyền và truy xuất MongoDB.

```mermaid
flowchart TD
    A[Website - Pug/CSS/JavaScript]
    B[Android - Expo React Native]
    A --> C[REST API - NodeJS/Express]
    B --> C
    C --> D[Authentication - JWT]
    C --> E[Business Logic - MVC]
    E --> F[(MongoDB)]
    F --> E
    E --> C
    C --> A
    C --> B
```

## 8.2. Các thành phần chính

**Website:**
- Giao diện Pug.
- CSS và JavaScript.
- Gửi yêu cầu đến REST API.

**Android:**
- React Native.
- Expo.
- React Navigation.
- Axios.
- Expo SecureStore.

**Backend:**
- NodeJS.
- Express.
- Mô hình MVC.
- REST API.
- JWT.
- bcrypt.

**Database:**
- MongoDB.
- Mongoose.

## 8.3. Nguyên tắc hoạt động

- Website không truy cập MongoDB trực tiếp.
- Android không truy cập MongoDB trực tiếp.
- Mọi thao tác dữ liệu đều thông qua Backend.
- Backend kiểm tra dữ liệu và quyền trước khi xử lý.
- Website và Android sử dụng chung dữ liệu.
- Khi dữ liệu thay đổi, các ứng dụng sẽ nhận được dữ liệu mới khi gọi API.

# 9. KẾ HOẠCH THỰC HIỆN

Dự án được chia thành các giai đoạn để thuận tiện trong quá trình xây dựng và kiểm thử.

| Giai đoạn | Công việc | Kết quả |
|---|---|---|
| 1. Phân tích | Tìm hiểu bài toán, xác định vai trò và nghiệp vụ | Tài liệu phân tích |
| 2. Thiết kế | Thiết kế dữ liệu, API và giao diện | DOC.md, sơ đồ hệ thống |
| 3. Backend | Xây dựng NodeJS, Express và MongoDB | REST API |
| 4. Kiểm thử API | Kiểm tra bằng Postman | API hoạt động |
| 5. Website | Xây dựng giao diện Pug và CSS | Website tuyển dụng |
| 6. Android | Xây dựng ứng dụng Expo | Ứng dụng Android |
| 7. Tích hợp | Kết nối Website và Android với Backend | Đồng bộ dữ liệu |
| 8. Kiểm thử | Kiểm tra chức năng, quyền và lỗi | Báo cáo kiểm thử |
| 9. Triển khai | Đưa Backend lên máy chủ, build APK | Sản phẩm hoàn chỉnh |

## 9.1. Các trường hợp kiểm thử quan trọng

- Đăng ký tài khoản với dữ liệu hợp lệ.
- Đăng ký với email đã tồn tại.
- Đăng nhập sai mật khẩu.
- Truy cập API không có token.
- Ứng viên cố gắng tạo tin tuyển dụng.
- Nhà tuyển dụng cố gắng sửa tin tuyển dụng của người khác.
- Ứng viên ứng tuyển trùng một công việc.
- Truy cập ID không tồn tại hoặc không hợp lệ.
- Website cập nhật hồ sơ và Android nhận được trạng thái mới.
- Android gửi hồ sơ và Website nhận được hồ sơ mới.
- Kiểm tra khi mất kết nối Backend.

## 9.2. Kết quả dự kiến

Sau khi hoàn thành, dự án Job Connect dự kiến cung cấp:

1. Website quản lý tuyển dụng.
2. Ứng dụng Android hỗ trợ tìm việc và theo dõi hồ sơ.
3. Backend REST API dùng chung.
4. Cơ sở dữ liệu MongoDB.
5. Hệ thống đăng nhập và phân quyền.
6. Tài liệu API và bộ kiểm thử Postman.
7. Repository GitHub chứa mã nguồn.
8. File APK để cài đặt và trải nghiệm.

# 10. KẾT LUẬN

Job Connect hướng đến giải quyết nhu cầu kết nối giữa người tìm việc và nhà tuyển dụng trong thực tế.

Thông qua việc xây dựng Website và ứng dụng Android sử dụng chung Backend và MongoDB, hệ thống giúp tập trung dữ liệu tuyển dụng, hỗ trợ quản lý hồ sơ, theo dõi trạng thái ứng tuyển và sắp xếp lịch phỏng vấn.

Dự án cũng là cơ hội để vận dụng kiến thức về NodeJS, Express, MongoDB, REST API, React Native, Expo, thiết kế giao diện, kiểm thử và triển khai phần mềm.

Tài liệu này sẽ tiếp tục được cập nhật trong quá trình phát triển để phản ánh đúng thiết kế và chức năng thực tế của hệ thống.
