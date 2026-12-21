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

// GET /notifications
// Hiển thị danh sách thông báo
router.get('/', requireLogin, async (req, res) => {
  try {
    const response = await api.get('/notifications', {
      headers: {
        Authorization: `Bearer ${req.session.token}`
      }
    });

    res.render('pages/notifications', {
      title: 'Thông báo - Job Connect',
      notifications: response.data.data || [],
      unreadCount: response.data.unreadCount || 0,
      error: null
    });
  } catch (error) {
    console.log(
      'Lỗi lấy thông báo:',
      error.response?.data || error.message
    );

    res.render('pages/notifications', {
      title: 'Thông báo - Job Connect',
      notifications: [],
      unreadCount: 0,
      error: 'Không thể tải danh sách thông báo.'
    });
  }
});

// POST /notifications/:id/read
// Đánh dấu một thông báo đã đọc
router.post('/:id/read', requireLogin, async (req, res) => {
  try {
    await api.put(
      `/notifications/${req.params.id}/read`,
      {},
      {
        headers: {
          Authorization: `Bearer ${req.session.token}`
        }
      }
    );

    res.redirect('/notifications');
  } catch (error) {
    console.log('Lỗi đánh dấu đã đọc:', error.response?.data || error.message);
    res.redirect('/notifications');
  }
});

// POST /notifications/read-all
// Đánh dấu tất cả đã đọc
router.post('/read-all', requireLogin, async (req, res) => {
  try {
    await api.put(
      '/notifications/read-all',
      {},
      {
        headers: {
          Authorization: `Bearer ${req.session.token}`
        }
      }
    );

    res.redirect('/notifications');
  } catch (error) {
    console.log('Lỗi đọc tất cả:', error.response?.data || error.message);
    res.redirect('/notifications');
  }
});

// POST /notifications/:id/delete
// Xóa thông báo
router.post('/:id/delete', requireLogin, async (req, res) => {
  try {
    await api.delete(`/notifications/${req.params.id}`, {
      headers: {
        Authorization: `Bearer ${req.session.token}`
      }
    });

    res.redirect('/notifications');
  } catch (error) {
    console.log('Lỗi xóa thông báo:', error.response?.data || error.message);
    res.redirect('/notifications');
  }
});

module.exports = router;