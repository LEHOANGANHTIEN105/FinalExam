const express = require('express');
const router = express.Router();

const {
  getJobs,
  getJobById,
  getMyJobs,
  createJob,
  updateJob,
  deleteJob
} = require('../controllers/jobController');

const {
  protect,
  authorize
} = require('../middleware/authMiddleware');

// Công khai
router.get('/', getJobs);

// Nhà tuyển dụng
// Đặt /my-jobs trước /:id
router.get(
  '/my-jobs',
  protect,
  authorize('recruiter'),
  getMyJobs
);

router.post(
  '/',
  protect,
  authorize('recruiter'),
  createJob
);

// Chi tiết công việc
router.get('/:id', getJobById);

router.put(
  '/:id',
  protect,
  authorize('recruiter'),
  updateJob
);

router.delete(
  '/:id',
  protect,
  authorize('recruiter'),
  deleteJob
);

module.exports = router;