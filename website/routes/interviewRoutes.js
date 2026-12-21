const express = require('express');
const router = express.Router();
const api = require('../config/api');

// Kiểm tra đăng nhập
function requireLogin(req, res, next) {
  if (!req.session || !req.session.token || !req.session.user) {
    return res.redirect('/auth/login');
  }
  next();
}

// Chỉ nhà tuyển dụng
function requireRecruiter(req, res, next) {
  if (req.session.user.role !== 'recruiter') {
    return res.status(403).send('Chỉ nhà tuyển dụng mới được sử dụng chức năng này.');
  }
  next();
}

// Chỉ ứng viên
function requireCandidate(req, res, next) {
  if (req.session.user.role !== 'candidate') {
    return res.status(403).send('Chỉ ứng viên mới được sử dụng chức năng này.');
  }
  next();
}

// GET /interviews
// Danh sách lịch phỏng vấn
router.get('/', requireLogin, async (req, res) => {
  try {
    const response = await api.get('/interviews/my-interviews', {
      headers: {
        Authorization: `Bearer ${req.session.token}`
      }
    });

    res.render('pages/interviews', {
      title: 'Lịch phỏng vấn - Job Connect',
      interviews: response.data.data || [],
      error: null
    });
  } catch (error) {
    console.log('Lỗi lấy lịch phỏng vấn:', error.response?.data || error.message);

    res.render('pages/interviews', {
      title: 'Lịch phỏng vấn - Job Connect',
      interviews: [],
      error: 'Không thể tải danh sách lịch phỏng vấn.'
    });
  }
});

// GET /interviews/create?applicationId=...
// Form tạo lịch
router.get(
  '/create',
  requireLogin,
  requireRecruiter,
  (req, res) => {
    res.render('pages/interview-form', {
      title: 'Tạo lịch phỏng vấn - Job Connect',
      applicationId: req.query.applicationId || '',
      error: null
    });
  }
);

// POST /interviews/create
// Nhà tuyển dụng tạo lịch
router.post(
  '/create',
  requireLogin,
  requireRecruiter,
  async (req, res) => {
    try {
      const {
        applicationId,
        scheduledAt,
        location,
        meetingUrl,
        note
      } = req.body;

      await api.post('/interviews', {
        applicationId,
        scheduledAt: new Date(scheduledAt).toISOString(),
        location,
        meetingUrl,
        note
      }, {
        headers: {
          Authorization: `Bearer ${req.session.token}`
        }
      });

      res.redirect('/interviews');
    } catch (error) {
      console.log('Lỗi tạo lịch:', error.response?.data || error.message);

      res.render('pages/interview-form', {
        title: 'Tạo lịch phỏng vấn - Job Connect',
        applicationId: req.body.applicationId || '',
        error: error.response?.data?.message || 'Không thể tạo lịch phỏng vấn.'
      });
    }
  }
);

// POST /interviews/:id/confirm
// Ứng viên xác nhận lịch
router.post(
  '/:id/confirm',
  requireLogin,
  requireCandidate,
  async (req, res) => {
    try {
      await api.put(
        `/interviews/${req.params.id}/confirm`,
        {},
        {
          headers: {
            Authorization: `Bearer ${req.session.token}`
          }
        }
      );

      res.redirect('/interviews');
    } catch (error) {
      console.log('Lỗi xác nhận lịch:', error.response?.data || error.message);
      res.redirect('/interviews');
    }
  }
);

// POST /interviews/:id/status
// Nhà tuyển dụng cập nhật trạng thái
router.post(
  '/:id/status',
  requireLogin,
  requireRecruiter,
  async (req, res) => {
    try {
      const { status } = req.body;

      await api.put(
        `/interviews/${req.params.id}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${req.session.token}`
          }
        }
      );

      res.redirect('/interviews');
    } catch (error) {
      console.log('Lỗi cập nhật lịch:', error.response?.data || error.message);
      res.redirect('/interviews');
    }
  }
);

module.exports = router;