const express = require('express');
const router = express.Router();

const {
  createApplication,
  getMyApplications,
  getApplicationById,
  withdrawApplication,
  getJobApplications,
  updateApplicationStatus
} = require('../controllers/applicationController');

const {
  protect,
  authorize
} = require('../middleware/authMiddleware');

// Ứng viên
router.post(
  '/',
  protect,
  authorize('candidate'),
  createApplication
);

router.get(
  '/my-applications',
  protect,
  authorize('candidate'),
  getMyApplications
);

router.put(
  '/:id/withdraw',
  protect,
  authorize('candidate'),
  withdrawApplication
);

// Nhà tuyển dụng
router.get(
  '/job/:jobId',
  protect,
  authorize('recruiter'),
  getJobApplications
);

router.put(
  '/:id/status',
  protect,
  authorize('recruiter'),
  updateApplicationStatus
);

// Chi tiết hồ sơ
router.get(
  '/:id',
  protect,
  getApplicationById
);

module.exports = router;