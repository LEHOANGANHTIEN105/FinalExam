# DOC – DATABASE DESIGN & API CONTRACT
## Dự án Job Connect – Hệ thống kết nối tuyển dụng

## 1. Tổng quan

Backend cung cấp REST API tại tiền tố `/api`. Website và ứng dụng Android sử dụng chung API. Backend được xây dựng bằng Express và Mongoose, dữ liệu lưu trong MongoDB.

### 1.1. Xác thực và phân quyền

- Endpoint công khai không yêu cầu token.
- Endpoint yêu cầu đăng nhập sử dụng header:
  `Authorization: Bearer <JWT_TOKEN>`
- JWT được xác minh bằng `JWT_SECRET`; tài khoản không tồn tại hoặc bị khóa sẽ bị từ chối.
- Vai trò: `candidate`, `recruiter`, `admin`.
- HTTP `401`: chưa đăng nhập/token không hợp lệ/tài khoản không hoạt động.
- HTTP `403`: đã đăng nhập nhưng không đủ quyền.

### 1.2. Quy ước phản hồi

Phản hồi thành công thường có `success: true`; dữ liệu nằm trong `data`, `user` hoặc trường thống kê tùy endpoint. Lỗi thường có `success: false` và `message`. Các status code chi tiết được mô tả ở từng nghiệp vụ.

## 2. Thiết kế cơ sở dữ liệu

MongoDB sử dụng sáu collection nghiệp vụ: `users`, `categories`, `jobs`, `applications`, `interviews`, `notifications`. Mongoose bật `timestamps`, vì vậy các collection có `createdAt` và `updatedAt`.

### 2.1. Collection `users`

| Trường | Kiểu | Ràng buộc / mặc định | Ý nghĩa |
|---|---|---|---|
| `_id` | ObjectId | MongoDB tự tạo | Khóa chính |
| `fullName` | String | required, trim | Họ tên |
| `email` | String | required, unique, lowercase, trim | Email đăng nhập |
| `password` | String | required, select:false | Mật khẩu đã băm |
| `role` | String | candidate / recruiter / admin; mặc định candidate | Vai trò |
| `phone` | String | mặc định chuỗi rỗng | Số điện thoại |
| `avatar` | String | mặc định chuỗi rỗng | Ảnh đại diện |
| `isActive` | Boolean | mặc định true | Trạng thái tài khoản |
| `createdAt`, `updatedAt` | Date | timestamps | Thời gian tạo/cập nhật |

### 2.2. Collection `categories`

| Trường | Kiểu | Ràng buộc / mặc định | Ý nghĩa |
|---|---|---|---|
| `_id` | ObjectId | MongoDB tự tạo | Khóa chính |
| `name` | String | required, unique, trim | Tên danh mục |
| `description` | String | mặc định `''` | Mô tả |
| `status` | String | active / inactive; mặc định active | Trạng thái danh mục |
| `createdAt`, `updatedAt` | Date | timestamps | Thời gian |

### 2.3. Collection `jobs`

| Trường | Kiểu | Ràng buộc / mặc định | Ý nghĩa |
|---|---|---|---|
| `_id` | ObjectId | MongoDB tự tạo | Khóa chính |
| `recruiterId` | ObjectId → User | required | Nhà tuyển dụng sở hữu tin |
| `categoryId` | ObjectId → Category | required | Danh mục |
| `title` | String | required, trim | Tiêu đề |
| `company` | String | required, trim | Công ty |
| `location` | String | required | Địa điểm |
| `description` | String | required | Mô tả công việc |
| `salaryMin` | Number | min 0, mặc định 0 | Lương tối thiểu |
| `salaryMax` | Number | min 0, mặc định 0 | Lương tối đa |
| `employmentType` | String | full-time / part-time / internship / remote; mặc định full-time | Hình thức |
| `status` | String | draft / published / closed; mặc định draft | Trạng thái tin |
| `createdAt`, `updatedAt` | Date | timestamps | Thời gian |

### 2.4. Collection `applications`

| Trường | Kiểu | Ràng buộc / mặc định | Ý nghĩa |
|---|---|---|---|
| `_id` | ObjectId | MongoDB tự tạo | Khóa chính |
| `jobId` | ObjectId → Job | required | Tin tuyển dụng |
| `candidateId` | ObjectId → User | required | Ứng viên |
| `coverLetter` | String | mặc định `''` | Thư ứng tuyển |
| `cvUrl` | String | mặc định `''` | Đường dẫn CV |
| `status` | String | pending / reviewing / accepted / rejected / withdrawn; mặc định pending | Trạng thái hồ sơ |
| `createdAt`, `updatedAt` | Date | timestamps | Thời gian |

Có unique compound index `{ jobId: 1, candidateId: 1 }` để ngăn một ứng viên nộp trùng hồ sơ cho cùng một tin.

### 2.5. Collection `interviews`

| Trường | Kiểu | Ràng buộc / mặc định | Ý nghĩa |
|---|---|---|---|
| `_id` | ObjectId | MongoDB tự tạo | Khóa chính |
| `applicationId` | ObjectId → Application | required | Hồ sơ liên quan |
| `recruiterId` | ObjectId → User | required | Nhà tuyển dụng |
| `candidateId` | ObjectId → User | required | Ứng viên |
| `scheduledAt` | Date | required | Thời gian phỏng vấn |
| `location` | String | mặc định `''` | Địa điểm |
| `meetingUrl` | String | mặc định `''` | Link họp trực tuyến |
| `note` | String | mặc định `''` | Ghi chú |
| `status` | String | scheduled / confirmed / completed / cancelled; mặc định scheduled | Trạng thái |
| `createdAt`, `updatedAt` | Date | timestamps | Thời gian |

### 2.6. Collection `notifications`

| Trường | Kiểu | Ràng buộc / mặc định | Ý nghĩa |
|---|---|---|---|
| `_id` | ObjectId | MongoDB tự tạo | Khóa chính |
| `userId` | ObjectId → User | required | Người nhận |
| `title` | String | required | Tiêu đề |
| `message` | String | required | Nội dung |
| `type` | String | application / interview / system; mặc định system | Loại thông báo |
| `isRead` | Boolean | mặc định false | Đã đọc hay chưa |
| `createdAt`, `updatedAt` | Date | timestamps | Thời gian |

## 3. Quan hệ dữ liệu

```mermaid
erDiagram
    USERS ||--o{ JOBS : recruiterId
    CATEGORIES ||--o{ JOBS : categoryId
    JOBS ||--o{ APPLICATIONS : jobId
    USERS ||--o{ APPLICATIONS : candidateId
    APPLICATIONS ||--o{ INTERVIEWS : applicationId
    USERS ||--o{ INTERVIEWS : recruiterId
    USERS ||--o{ INTERVIEWS : candidateId
    USERS ||--o{ NOTIFICATIONS : userId
```

- Một nhà tuyển dụng có thể tạo nhiều tin tuyển dụng.
- Một danh mục có thể được sử dụng bởi nhiều tin tuyển dụng.
- Một tin tuyển dụng có thể nhận nhiều hồ sơ ứng tuyển.
- Một ứng viên có thể ứng tuyển nhiều tin, nhưng chỉ một hồ sơ cho mỗi tin.
- Một hồ sơ có thể liên kết với lịch phỏng vấn.
- Một người dùng có thể nhận nhiều thông báo.

## 4. API Contract

**Base URL production:** `https://job-connect-backend-p8pc.onrender.com/api`

Các request body dưới đây dùng JSON trừ khi có ghi chú khác. `{id}` là MongoDB ObjectId thực tế.

### 4.1. Health check

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/health` | Công khai | Kiểm tra trạng thái API |

### 4.2. Authentication – `/auth`

| Method | Endpoint | Quyền | Body / Query | Mô tả |
|---|---|---|---|---|
| POST | `/auth/register` | Công khai | `fullName`, `email`, `password`, `phone?` | Đăng ký ứng viên |
| POST | `/auth/login` | Công khai | `email`, `password` | Đăng nhập, nhận JWT |
| GET | `/auth/me` | Đã đăng nhập | — | Lấy thông tin tài khoản hiện tại |
| PUT | `/auth/me` | Đã đăng nhập | `phone` (string) | Cập nhật số điện thoại |

Ví dụ đăng ký:

```json
{
  "fullName": "Nguyen Van A",
  "email": "candidate@example.com",
  "password": "YOUR_PRIVATE_PASSWORD",
  "phone": "0900000000"
}
```

Ví dụ đăng nhập:

```json
{
  "email": "candidate@example.com",
  "password": "YOUR_PRIVATE_PASSWORD"
}
```

Ghi chú:
- Đăng ký luôn tạo vai trò `candidate`; không gửi role để tự nâng quyền.
- Mật khẩu tối thiểu 8 ký tự.
- Cập nhật profile hiện tại yêu cầu trường `phone` dạng chuỗi; chuỗi rỗng dùng để xóa số điện thoại.

### 4.3. Categories – `/categories`

| Method | Endpoint | Quyền | Body / Query | Mô tả |
|---|---|---|---|---|
| GET | `/categories` | Công khai | — | Danh sách danh mục active |
| GET | `/categories/{id}` | Công khai | — | Chi tiết danh mục |
| POST | `/categories` | Admin | `name`, `description?` | Tạo danh mục |
| PUT | `/categories/{id}` | Admin | `name?`, `description?`, `status?` | Cập nhật danh mục |
| DELETE | `/categories/{id}` | Admin | — | Xóa nếu chưa được tin tuyển dụng sử dụng |

Trạng thái danh mục: `active`, `inactive`. Nếu danh mục đang được sử dụng, API từ chối xóa (409); có thể chuyển sang inactive.

### 4.4. Jobs – `/jobs`

| Method | Endpoint | Quyền | Body / Query | Mô tả |
|---|---|---|---|---|
| GET | `/jobs` | Công khai | `keyword?`, `categoryId?`, `location?`, `employmentType?`, `minSalary?`, `maxSalary?` | Tìm tin đã publish |
| GET | `/jobs/my-jobs` | Recruiter | — | Danh sách tin của nhà tuyển dụng hiện tại |
| POST | `/jobs` | Recruiter | `categoryId`, `title`, `company`, `location`, `description`, `salaryMin?`, `salaryMax?`, `employmentType?` | Tạo tin, mặc định draft |
| GET | `/jobs/{id}` | Công khai | — | Chi tiết tin đã publish |
| PUT | `/jobs/{id}` | Recruiter sở hữu tin | Các trường tin tuyển dụng được phép cập nhật, gồm `status?` | Cập nhật tin |
| DELETE | `/jobs/{id}` | Recruiter sở hữu tin | — | Xóa tin |

`employmentType`: `full-time`, `part-time`, `internship`, `remote`.
`status`: `draft`, `published`, `closed`.
Tin mới tạo mặc định `draft`, không xuất hiện trong danh sách công khai cho đến khi được chuyển sang `published`.

Ví dụ tạo tin:

```json
{
  "categoryId": "REPLACE_WITH_CATEGORY_OBJECT_ID",
  "title": "Nhân viên lập trình",
  "company": "Example Technology",
  "location": "Nha Trang, Khánh Hòa",
  "description": "Mô tả công việc và yêu cầu ứng viên.",
  "salaryMin": 8000000,
  "salaryMax": 12000000,
  "employmentType": "full-time"
}
```

### 4.5. Applications – `/applications`

| Method | Endpoint | Quyền | Body / Query | Mô tả |
|---|---|---|---|---|
| POST | `/applications` | Candidate | `jobId`, `coverLetter?`, `cvUrl?` | Ứng tuyển tin đã publish |
| GET | `/applications/my-applications` | Candidate | — | Hồ sơ của ứng viên hiện tại |
| PUT | `/applications/{id}/withdraw` | Candidate sở hữu hồ sơ | — | Rút hồ sơ khi trạng thái còn pending |
| GET | `/applications/job/{jobId}` | Recruiter sở hữu tin | — | Danh sách ứng viên ứng tuyển vào tin |
| PUT | `/applications/{id}/status` | Recruiter sở hữu tin | `status` | Cập nhật trạng thái hồ sơ |
| GET | `/applications/{id}` | Chủ hồ sơ / recruiter của tin / admin | — | Chi tiết hồ sơ |

Trạng thái có thể cập nhật bởi recruiter: `reviewing`, `accepted`, `rejected`.
Trạng thái hồ sơ tổng thể: `pending`, `reviewing`, `accepted`, `rejected`, `withdrawn`.
Ứng viên không thể nộp trùng một tin; hồ sơ đã rút không thể rút lại theo luồng hiện tại.

Ví dụ ứng tuyển:

```json
{
  "jobId": "REPLACE_WITH_PUBLISHED_JOB_OBJECT_ID",
  "coverLetter": "Tôi mong muốn được ứng tuyển vị trí này.",
  "cvUrl": "https://example.com/cv.pdf"
}
```

Ví dụ cập nhật trạng thái:

```json
{
  "status": "accepted"
}
```

### 4.6. Interviews – `/interviews`

| Method | Endpoint | Quyền | Body / Query | Mô tả |
|---|---|---|---|---|
| GET | `/interviews/my-interviews` | Candidate / Recruiter | — | Lịch phỏng vấn của người hiện tại |
| POST | `/interviews` | Recruiter sở hữu tin | `applicationId`, `scheduledAt`, `location?`, `meetingUrl?`, `note?` | Tạo lịch phỏng vấn |
| PUT | `/interviews/{id}/confirm` | Candidate được mời | — | Xác nhận lịch scheduled |
| PUT | `/interviews/{id}/status` | Recruiter sở hữu lịch | `status` | Đánh dấu completed/cancelled |
| GET | `/interviews/{id}` | Candidate liên quan / recruiter liên quan / admin | — | Chi tiết lịch |

Trạng thái: `scheduled`, `confirmed`, `completed`, `cancelled`.
`scheduledAt` phải là thời điểm hợp lệ trong tương lai khi tạo lịch.
Candidate xác nhận lịch bằng endpoint `/confirm`; recruiter chỉ cập nhật trạng thái thành `completed` hoặc `cancelled`.

Ví dụ tạo lịch:

```json
{
  "applicationId": "REPLACE_WITH_APPLICATION_OBJECT_ID",
  "scheduledAt": "2030-01-15T02:00:00.000Z",
  "location": "Văn phòng công ty",
  "meetingUrl": "",
  "note": "Phỏng vấn vòng đầu"
}
```

### 4.7. Notifications – `/notifications`

Tất cả endpoint đều yêu cầu đăng nhập và chỉ thao tác trên thông báo của người hiện tại.

| Method | Endpoint | Quyền | Body | Mô tả |
|---|---|---|---|---|
| GET | `/notifications` | Đã đăng nhập | — | Danh sách, số chưa đọc |
| PUT | `/notifications/read-all` | Đã đăng nhập | — | Đánh dấu tất cả đã đọc |
| GET | `/notifications/{id}` | Chủ thông báo | — | Chi tiết thông báo |
| PUT | `/notifications/{id}/read` | Chủ thông báo | — | Đánh dấu đã đọc |
| DELETE | `/notifications/{id}` | Chủ thông báo | — | Xóa thông báo |

### 4.8. Dashboard – `/dashboard`

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/dashboard/stats` | Recruiter / Admin | Thống kê tuyển dụng |

Dữ liệu thống kê gồm các trường như `totalJobs`, `publishedJobs`, `totalApplications`, `pendingApplications`, `acceptedApplications`, `rejectedApplications`, `totalInterviews`, `upcomingInterviews`, `totalCandidates`, `totalRecruiters`, `totalCategories`. Số liệu recruiter được giới hạn theo dữ liệu của recruiter; admin xem số liệu toàn hệ thống.

### 4.9. Admin – `/admin`

Tất cả endpoint yêu cầu vai trò `admin`.

| Method | Endpoint | Body / Query | Mô tả |
|---|---|---|---|
| GET | `/admin/overview` | — | Tổng quan toàn hệ thống |
| GET | `/admin/users` | `keyword?`, `role?`, `status?`, `page?`, `limit?` | Danh sách người dùng có phân trang |
| PATCH | `/admin/users/{id}/status` | `isActive` (boolean) | Khóa/mở khóa người dùng |
| GET | `/admin/jobs` | `keyword?`, `status?`, `page?`, `limit?` | Danh sách tin có phân trang |
| GET | `/admin/jobs/{id}` | — | Chi tiết tin, gồm mọi trạng thái |
| PUT | `/admin/jobs/{id}` | Các trường tin tuyển dụng được phép cập nhật | Cập nhật tin |
| DELETE | `/admin/jobs/{id}` | — | Xóa tin nếu chưa có hồ sơ ứng tuyển |
| GET | `/admin/categories` | — | Danh sách tất cả danh mục |

`status` lọc người dùng: `active` hoặc `locked`.
`status` lọc tin: `draft`, `published`, `closed`.
Admin không thể tự thay đổi trạng thái tài khoản của mình hoặc thay đổi trạng thái tài khoản admin khác theo controller hiện tại. Tin đã có hồ sơ ứng tuyển không thể xóa bằng API admin; nên đóng tin thay thế.

## 5. Các luồng nghiệp vụ tiêu biểu

### 5.1. Ứng tuyển
1. Ứng viên đăng nhập.
2. Lấy danh sách tin công khai `GET /jobs`.
3. Gửi hồ sơ `POST /applications`.
4. Nhà tuyển dụng xem hồ sơ `GET /applications/job/{jobId}`.
5. Nhà tuyển dụng cập nhật trạng thái `PUT /applications/{id}/status`.
6. Hệ thống tạo thông báo cho bên liên quan.

### 5.2. Phỏng vấn
1. Nhà tuyển dụng tạo lịch `POST /interviews`.
2. Ứng viên xem lịch `GET /interviews/my-interviews`.
3. Ứng viên xác nhận `PUT /interviews/{id}/confirm`.
4. Nhà tuyển dụng cập nhật `completed` hoặc `cancelled`.

## 6. Kiểm thử bằng Postman

Import file `postman/Job-Connect.postman_collection.json`.

Biến collection:
- `baseUrl`: mặc định URL API production.
- `token`: JWT sau khi đăng nhập.
- `categoryId`, `jobId`, `applicationId`, `interviewId`, `notificationId`: ID tài nguyên để truyền giữa các request.

Để kiểm thử local, đổi `baseUrl` thành `http://localhost:5000/api`.
Các endpoint có bảo vệ sử dụng `Authorization: Bearer {{token}}`. Hãy đăng nhập đúng vai trò trước khi chạy request yêu cầu quyền tương ứng.

## 7. Lưu ý bảo mật và vận hành

- Không lưu mật khẩu dạng rõ; model User dùng trường password không select mặc định và backend băm mật khẩu.
- Không chia sẻ JWT, `JWT_SECRET`, MongoDB URI hoặc file `.env`.
- API chỉ cấp role candidate khi đăng ký công khai; role recruiter/admin được cấp/quản lý riêng.
- Không dùng dữ liệu cá nhân thật trong môi trường demo nếu không cần thiết.
- Các endpoint và mô tả trong tài liệu được tổng hợp theo routes/controllers/models đã kiểm tra; nếu thay đổi mã nguồn, cần cập nhật API Contract và Postman Collection tương ứng.
