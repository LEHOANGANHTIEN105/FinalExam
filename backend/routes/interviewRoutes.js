const express = require('express');
const router = express.Router();

const {
  createInterview,
  getMyInterviews,
  getInterviewById,
  confirmInterview,
  updateInterviewStatus
} = require('../controllers/interviewController');

const {
  protect,
  authorize
} = require('../middleware/authMiddleware');

// Danh sách lịch của ứng viên hoặc nhà tuyển dụng
router.get(
  '/my-interviews',
  protect,
  authorize('candidate', 'recruiter'),
  getMyInterviews
);

// Nhà tuyển dụng tạo lịch
router.post(
  '/',
  protect,
  authorize('recruiter'),
  createInterview
);

// Ứng viên xác nhận lịch
router.put(
  '/:id/confirm',
  protect,
  authorize('candidate'),
  confirmInterview
);

// Nhà tuyển dụng cập nhật trạng thái
router.put(
  '/:id/status',
  protect,
  authorize('recruiter'),
  updateInterviewStatus
);

// Xem chi tiết lịch
router.get(
  '/:id',
  protect,
  getInterviewById
);

module.exports = router;