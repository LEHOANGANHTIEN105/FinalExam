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

// Chỉ nhà tuyển dụng và quản trị viên
function requireDashboardRole(req, res, next) {
  const role = req.session.user.role;

  if (role !== 'recruiter' && role !== 'admin') {
    return res.status(403).send(
      'Bạn không có quyền truy cập Dashboard.'
    );
  }

  next();
}

// Trang Dashboard
router.get('/', requireLogin, requireDashboardRole, async (req, res) => {
  try {
    const response = await api.get('/dashboard/stats', {
      headers: {
        Authorization: `Bearer ${req.session.token}`
      }
    });

    res.render('pages/dashboard', {
      title: 'Dashboard - Job Connect',
      stats: response.data.data || {},
      user: req.session.user,
      error: null
    });

  } catch (error) {
    console.error(
      'DASHBOARD ERROR:',
      error.response?.data || error.message
    );

    res.render('pages/dashboard', {
      title: 'Dashboard - Job Connect',
      stats: {},
      user: req.session.user,
      error: error.response?.data?.message ||
        'Không thể tải dữ liệu Dashboard.'
    });
  }
});

module.exports = router;