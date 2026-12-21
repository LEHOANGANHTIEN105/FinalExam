const express = require('express');
const router = express.Router();

const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');

const {
  protect,
  authorize
} = require('../middleware/authMiddleware');

// Danh sách và chi tiết
router.get('/', getCategories);
router.get('/:id', getCategoryById);

// Chỉ Admin được quản lý danh mục
router.post('/', protect, authorize('admin'), createCategory);
router.put('/:id', protect, authorize('admin'), updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

module.exports = router;