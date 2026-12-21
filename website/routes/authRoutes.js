const express = require('express');
const router = express.Router();
const api = require('../config/api');

// ==========================================
// 1. TRANG ĐĂNG NHẬP
// GET /auth/login
// ==========================================
router.get('/login', (req, res) => {
  if (req.session?.token && req.session?.user) {
    return res.redirect(
      req.session.user.role === 'admin' ? '/admin' : '/'
    );
  }

  return res.render('pages/login', {
    title: 'Đăng nhập - Job Connect',
    error: null
  });
});

// ==========================================
// 2. XỬ LÝ ĐĂNG NHẬP
// POST /auth/login
// ==========================================
router.post('/login', async (req, res) => {
  try {
    const email = req.body.email?.trim();
    const password = req.body.password;

    // Kiểm tra dữ liệu
    if (!email || !password) {
      return res.status(400).render('pages/login', {
        title: 'Đăng nhập - Job Connect',
        error: 'Vui lòng nhập email và mật khẩu.'
      });
    }

    // Gọi API Backend
    const response = await api.post('/auth/login', {
      email,
      password
    });

    // Nhận dữ liệu từ Backend
    const { success, token, user } = response.data || {};

    if (!success || !token || !user) {
      console.error('LOGIN RESPONSE INVALID:', response.data);

      return res.status(500).render('pages/login', {
        title: 'Đăng nhập - Job Connect',
        error: 'Dữ liệu đăng nhập từ máy chủ không hợp lệ.'
      });
    }

    // Tạo Session mới
    req.session.regenerate((err) => {
      if (err) {
        console.error('SESSION REGENERATE ERROR:', err);

        return res.status(500).render('pages/login', {
          title: 'Đăng nhập - Job Connect',
          error: 'Không thể tạo phiên đăng nhập.'
        });
      }

      // Lưu thông tin đăng nhập
      req.session.token = token;
      req.session.user = user;
      console.log('USER ROLE:', req.session.user.role);

      // Lưu Session
      req.session.save((saveError) => {
        if (saveError) {
          console.error('SESSION SAVE ERROR:', saveError);

          return res.status(500).render('pages/login', {
            title: 'Đăng nhập - Job Connect',
            error: 'Không thể lưu phiên đăng nhập.'
          });
        }

        console.log('LOGIN SUCCESS:', user.email);

        return res.redirect(
          user.role === 'admin' ? '/admin' : '/'
        );
      });
    });

  } catch (error) {
    console.error(
      'LOGIN ERROR:',
      error.response?.data || error.message
    );

    return res.status(error.response?.status || 500).render(
      'pages/login',
      {
        title: 'Đăng nhập - Job Connect',
        error:
          error.response?.data?.message ||
          'Đăng nhập thất bại. Vui lòng kiểm tra email và mật khẩu.'
      }
    );
  }
});

// ==========================================
// 3. TRANG ĐĂNG KÝ
// GET /auth/register
// ==========================================
router.get('/register', (req, res) => {
  if (req.session?.token && req.session?.user) {
    return res.redirect(
      req.session.user.role === 'admin' ? '/admin' : '/'
    );
  }

  return res.render('pages/register', {
    title: 'Đăng ký - Job Connect',
    error: null,
    success: null
  });
});

// ==========================================
// 4. XỬ LÝ ĐĂNG KÝ
// POST /auth/register
// ==========================================
router.post('/register', async (req, res) => {
  try {
    const fullName = req.body.fullName?.trim();
    const email = req.body.email?.trim();
    const password = req.body.password;

    // Kiểm tra dữ liệu
    if (!fullName || !email || !password) {
      return res.status(400).render('pages/register', {
        title: 'Đăng ký - Job Connect',
        error: 'Vui lòng nhập đầy đủ thông tin.',
        success: null
      });
    }

    // Đồng bộ điều kiện với Backend
    if (password.length < 8) {
      return res.status(400).render('pages/register', {
        title: 'Đăng ký - Job Connect',
        error: 'Mật khẩu phải có ít nhất 8 ký tự.',
        success: null
      });
    }

    // Gọi API Backend
    const response = await api.post('/auth/register', {
      fullName,
      email,
      password
    });

    if (!response.data?.success) {
      return res.status(400).render('pages/register', {
        title: 'Đăng ký - Job Connect',
        error: response.data?.message || 'Đăng ký thất bại.',
        success: null
      });
    }

    return res.render('pages/register', {
      title: 'Đăng ký - Job Connect',
      error: null,
      success: 'Đăng ký thành công! Vui lòng đăng nhập.'
    });

  } catch (error) {
    console.error(
      'REGISTER ERROR:',
      error.response?.data || error.message
    );

    return res.status(error.response?.status || 500).render(
      'pages/register',
      {
        title: 'Đăng ký - Job Connect',
        error:
          error.response?.data?.message ||
          'Đăng ký thất bại. Vui lòng thử lại.',
        success: null
      }
    );
  }
});

// ==========================================
// 5. ĐĂNG XUẤT
// GET /auth/logout
// ==========================================
router.get('/logout', (req, res) => {
  if (!req.session) {
    return res.redirect('/');
  }

  req.session.destroy((err) => {
    if (err) {
      console.error('LOGOUT ERROR:', err);

      return res.status(500).send(
        'Không thể đăng xuất. Vui lòng thử lại.'
      );
    }

    res.clearCookie('connect.sid');
    return res.redirect('/');
  });
});

module.exports = router;