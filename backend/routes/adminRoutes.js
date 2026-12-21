const {
  getAdminCategories
} = require('../controllers/categoryController');
const express = require('express');
const router = express.Router();

const {
  getUsers,
  updateUserStatus,
  getOverview,
  getAdminJobs,
  getAdminJobById,
  updateAdminJob,
  deleteAdminJob
} = require('../controllers/adminController');

const {
  protect,
  authorize
} = require('../middleware/authMiddleware');

// Tất cả API bên dưới chỉ dành cho Admin
router.use(protect);
router.use(authorize('admin'));

// Tổng quan và người dùng
router.get('/overview', getOverview);
router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);

// Quản lý tin tuyển dụng
router.get('/jobs', getAdminJobs);
router.get('/jobs/:id', getAdminJobById);
router.put('/jobs/:id', updateAdminJob);
router.delete('/jobs/:id', deleteAdminJob);

// Admin xem tất cả danh mục, kể cả danh mục ngừng hoạt động
router.get('/categories', getAdminCategories);

module.exports = router;
