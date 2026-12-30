const express = require('express');
const router = express.Router();

const {
  register,
  login,
  getMe,
  updateMe
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

// Đăng ký tài khoản ứng viên
router.post('/register', register);

// Đăng nhập
router.post('/login', login);

// Lấy thông tin người dùng đang đăng nhập
router.get('/me', protect, getMe);

// Cập nhật thông tin người dùng đang đăng nhập
router.put('/me', protect, updateMe);

module.exports = router;