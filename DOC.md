# JOB CONNECT – DOC.md

## 1. Tổng quan
Job Connect là hệ thống kết nối tuyển dụng gồm Website và Android. Hai client sử dụng chung REST API viết bằng Node.js/Express; Backend xác thực, phân quyền, xử lý nghiệp vụ và truy cập MongoDB. Client không kết nối trực tiếp MongoDB.

## 2. Vai trò
- **Candidate:** xem tin công khai, quản lý thông tin cá nhân, ứng tuyển và theo dõi đơn/lịch phỏng vấn/thông báo của mình.
- **Recruiter:** quản lý tin do mình tạo, xem và xử lý đơn ứng tuyển thuộc tin của mình, tạo lịch phỏng vấn.
- **Admin:** quản lý người dùng, danh mục và dữ liệu toàn hệ thống.

Bảo mật: JWT Bearer Token; mật khẩu băm bcrypt; tài khoản đăng ký công khai mặc định là `candidate`; không trả password hash; Backend kiểm tra role và quyền sở hữu tài nguyên ở từng API.

## 3. Thiết kế MongoDB

### 3.1 `users`
| Trường | Kiểu | Ràng buộc / ý nghĩa |
|---|---|---|
| `_id` | ObjectId | Khóa chính |
| `fullName` | String | Bắt buộc |
| `email` | String | Bắt buộc, unique, lowercase |
| `passwordHash` | String | Bắt buộc, bcrypt |
| `role` | String | `candidate`, `recruiter`, `admin` |
| `phone` | String | Tùy chọn |
| `avatar` | String | Tùy chọn |
| `isActive` | Boolean | Mặc định true |
| `createdAt`, `updatedAt` | Date | Timestamps |

### 3.2 `categories`
`_id: ObjectId`, `name: String (required, unique)`, `description: String`, `isActive: Boolean`, `createdAt`, `updatedAt`.

### 3.3 `jobs`
`_id: ObjectId`, `recruiterId: ObjectId -> users`, `categoryId: ObjectId -> categories`, `title: String`, `company: String`, `location: String`, `description: String`, `requirements: String`, `salaryMin: Number`, `salaryMax: Number`, `employmentType: String`, `status: String`, `createdAt`, `updatedAt`.
- `employmentType`: `full-time`, `part-time`, `internship`, `remote`.
- `status`: `draft`, `published`, `closed`.
- Index gợi ý: `recruiterId`, `categoryId`, `status`, `createdAt`; text index trên `title`, `company`, `description`.

### 3.4 `applications`
`_id: ObjectId`, `jobId: ObjectId -> jobs`, `candidateId: ObjectId -> users`, `coverLetter: String`, `cvUrl: String`, `status: String`, `createdAt`, `updatedAt`.
- `status`: `pending`, `reviewing`, `accepted`, `rejected`, `withdrawn`.
- Unique compound index `{ jobId: 1, candidateId: 1 }` để ngăn ứng tuyển trùng.

### 3.5 `interviews`
`_id: ObjectId`, `applicationId: ObjectId -> applications`, `recruiterId: ObjectId -> users`, `candidateId: ObjectId -> users`, `scheduledAt: Date`, `location: String`, `meetingUrl: String`, `note: String`, `status: String`, `createdAt`, `updatedAt`.
- `status`: `scheduled`, `confirmed`, `completed`, `cancelled`.

### 3.6 `notifications`
`_id: ObjectId`, `userId: ObjectId -> users`, `title: String`, `message: String`, `type: String`, `isRead: Boolean`, `createdAt`.

### 3.7 Quan hệ
- User (recruiter) 1–N Jobs.
- Category 1–N Jobs.
- User (candidate) 1–N Applications.
- Job 1–N Applications.
- Application 1–N Interviews.
- User 1–N Notifications.

## 4. API Contract

**Base URL local:** `http://localhost:5000/api`  
**Content-Type:** `application/json`  
**API riêng tư:** `Authorization: Bearer <JWT>`  
**Response thành công đề xuất:** `{ "success": true, "message": "...", "data": {} }`  
**Response lỗi đề xuất:** `{ "success": false, "message": "...", "errors": [] }`

| # | Method | Endpoint | Quyền | Mục đích |
|---:|---|---|---|---|
| 1 | POST | `/auth/register` | Public | Đăng ký Candidate |
| 2 | POST | `/auth/login` | Public | Đăng nhập, nhận JWT |
| 3 | GET | `/auth/me` | Đã đăng nhập | Tài khoản hiện tại |
| 4 | GET | `/jobs` | Public | Tin đã công khai, tìm kiếm/lọc |
| 5 | GET | `/jobs/:id` | Public | Chi tiết tin công khai |
| 6 | POST | `/jobs` | Recruiter | Tạo tin |
| 7 | PUT | `/jobs/:id` | Chủ tin/Admin | Cập nhật tin |
| 8 | DELETE | `/jobs/:id` | Chủ tin/Admin | Xóa tin |
| 9 | GET | `/applications` | Candidate/Recruiter/Admin | Danh sách theo quyền |
| 10 | POST | `/applications` | Candidate | Ứng tuyển |
| 11 | GET | `/applications/:id` | Chủ đơn/Recruiter liên quan/Admin | Chi tiết đơn |
| 12 | PATCH | `/applications/:id/status` | Recruiter liên quan/Admin | Cập nhật trạng thái đơn |
| 13 | GET | `/interviews` | Candidate/Recruiter/Admin | Danh sách lịch theo quyền |
| 14 | POST | `/interviews` | Recruiter | Tạo lịch phỏng vấn |
| 15 | PUT | `/interviews/:id` | Recruiter liên quan/Admin | Cập nhật lịch |
| 16 | PATCH | `/interviews/:id/status` | Recruiter liên quan/Admin | Cập nhật trạng thái |
| 17 | GET | `/categories` | Public | Danh sách danh mục |
| 18 | POST | `/categories` | Admin | Tạo danh mục |
| 19 | PUT | `/categories/:id` | Admin | Sửa danh mục |
| 20 | DELETE | `/categories/:id` | Admin | Xóa/ngừng danh mục |
| 21 | GET | `/notifications` | Đã đăng nhập | Thông báo của mình |
| 22 | PATCH | `/notifications/:id/read` | Chủ thông báo | Đánh dấu đã đọc |
| 23 | GET | `/dashboard` | Đã đăng nhập | Thống kê theo vai trò |
| 24 | GET | `/health` | Public | Kiểm tra API |

### Ví dụ request

Đăng nhập `POST /api/auth/login`:
```json
{ "email": "candidate@example.com", "password": "YourPassword123" }
```

Ứng tuyển `POST /api/applications`:
```json
{
  "jobId": "675000000000000000000010",
  "coverLetter": "Tôi mong muốn ứng tuyển vị trí này.",
  "cvUrl": "https://example.com/cv.pdf"
}
```

### HTTP status
- `200`: thành công; `201`: tạo mới.
- `400`: dữ liệu không hợp lệ; `401`: chưa đăng nhập/token sai.
- `403`: không đủ quyền; `404`: không tìm thấy.
- `409`: dữ liệu trùng/xung đột; `500`: lỗi máy chủ.

## 5. Postman Collection

File đi kèm: `Job-Connect.postman_collection.json` (Postman Collection v2.1).

Cách sử dụng:
1. Mở Postman → **Import** → chọn file JSON collection.
2. Trong Collection Variables, đặt `baseUrl` thành `http://localhost:5000/api`.
3. Chạy `Health check`, sau đó `Register candidate` và `Login`.
4. Sao chép JWT từ response đăng nhập vào biến `token`.
5. Thay `jobId`, `applicationId`, `interviewId`, `categoryId`, `notificationId` bằng ID thật từ dữ liệu đã tạo.
6. Chạy các request còn lại. Request cần đăng nhập đã gắn Bearer token từ biến `{{token}}`.

Kịch bản kiểm thử: health check; đăng ký/đăng nhập; gọi API riêng tư không token (phải 401); Candidate xem tin và ứng tuyển; chặn Candidate tạo tin (403); Recruiter sửa tin của người khác (403); kiểm tra ứng tuyển trùng; tạo/cập nhật lịch phỏng vấn; Candidate chỉ xem dữ liệu của mình; Admin CRUD danh mục; người dùng chỉ xem thông báo của mình.

## 6. Kiến trúc và lưu ý
```text
Website (Pug/JS) ───┐
                    ├── REST API (Node.js + Express) ── MongoDB
Android (Expo RN) ──┘
```
Bảng API là hợp đồng thiết kế; cần đồng bộ chính xác với routes/controllers thực tế. Không ghi endpoint vào tài liệu nếu Backend chưa triển khai. Luôn kiểm tra dữ liệu, ObjectId, JWT, role và quyền sở hữu ở phía máy chủ.
