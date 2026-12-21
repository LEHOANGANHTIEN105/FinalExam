const express = require('express');
const router = express.Router();
const api = require('../config/api');

// Kiểm tra đăng nhập
function requireLogin(req, res, next) {
  if (!req.session?.token || !req.session?.user) {
    return res.redirect('/auth/login');
  }
  next();
}

// Chỉ Admin được truy cập
function requireAdmin(req, res, next) {
  if (req.session.user.role !== 'admin') {
    return res.status(403).send(
      'Bạn không có quyền truy cập khu vực quản trị.'
    );
  }
  next();
}

// Dùng token phiên đăng nhập để gọi Backend
function apiConfig(req) {
  return {
    headers: {
      Authorization: `Bearer ${req.session.token}`
    }
  };
}

// Tất cả trang quản trị đều yêu cầu Admin
router.use(requireLogin, requireAdmin);

// Trang tổng quan Admin
router.get('/', async (req, res) => {
  try {
    const response = await api.get(
      '/admin/overview',
      apiConfig(req)
    );

    res.render('pages/admin', {
      title: 'Quản trị hệ thống - Job Connect',
      overview: response.data.data || {},
      error: null
    });
  } catch (error) {
    console.error('ADMIN OVERVIEW ERROR:', error.response?.data || error.message);

    res.render('pages/admin', {
      title: 'Quản trị hệ thống - Job Connect',
      overview: {},
      error: error.response?.data?.message ||
        'Không thể tải dữ liệu quản trị.'
    });
  }
});

// Trang quản lý người dùng
router.get('/users', async (req, res) => {
  const filters = {
    keyword: String(req.query.keyword || '').trim(),
    role: String(req.query.role || ''),
    status: String(req.query.status || ''),
    page: Math.max(1, Number(req.query.page) || 1),
    limit: 10
  };

  try {
    const response = await api.get('/admin/users', {
      ...apiConfig(req),
      params: filters
    });

    const result = response.data.data || {};

    res.render('pages/admin-users', {
      title: 'Quản lý người dùng - Job Connect',
      users: result.users || [],
      pagination: result.pagination || {
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0
      },
      filters,
      error: null,
      success: req.query.success || null
    });
  } catch (error) {
    console.error('ADMIN USERS ERROR:', error.response?.data || error.message);

    res.render('pages/admin-users', {
      title: 'Quản lý người dùng - Job Connect',
      users: [],
      pagination: {
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0
      },
      filters,
      error: error.response?.data?.message ||
        'Không thể tải danh sách người dùng.',
      success: null
    });
  }
});

// Khóa hoặc mở khóa tài khoản
router.post('/users/:id/status', async (req, res) => {
  try {
    const isActive = req.body.isActive === 'true';

    await api.patch(
      `/admin/users/${encodeURIComponent(req.params.id)}/status`,
      { isActive },
      apiConfig(req)
    );

    const params = new URLSearchParams();

    if (req.body.keyword) params.set('keyword', req.body.keyword);
    if (req.body.role) params.set('role', req.body.role);
    if (req.body.status) params.set('status', req.body.status);
    if (req.body.page) params.set('page', req.body.page);

    params.set(
      'success',
      isActive ? 'Đã mở khóa tài khoản thành công.' : 'Đã khóa tài khoản thành công.'
    );

    res.redirect(`/admin/users?${params.toString()}`);
  } catch (error) {
    console.error('UPDATE USER STATUS ERROR:', error.response?.data || error.message);

    const params = new URLSearchParams();
    if (req.body.keyword) params.set('keyword', req.body.keyword);
    if (req.body.role) params.set('role', req.body.role);
    if (req.body.status) params.set('status', req.body.status);

    params.set(
      'error',
      error.response?.data?.message || 'Không thể cập nhật trạng thái tài khoản.'
    );

    res.redirect(`/admin/users?${params.toString()}`);
  }
});


// ===============================
// QUẢN LÝ TIN TUYỂN DỤNG
// ===============================

// Danh sách tất cả tin tuyển dụng
router.get('/jobs', async (req, res) => {
  const filters = {
    keyword: String(req.query.keyword || '').trim(),
    status: String(req.query.status || ''),
    page: Math.max(1, Number(req.query.page) || 1),
    limit: 10
  };

  try {
    const response = await api.get('/admin/jobs', {
      ...apiConfig(req),
      params: filters
    });

    const result = response.data.data || {};

    res.render('pages/admin-jobs', {
      title: 'Quản lý việc làm - Job Connect',
      jobs: result.jobs || [],
      pagination: result.pagination || {
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0
      },
      filters,
      error: req.query.error || null,
      success: req.query.success || null
    });
  } catch (error) {
    console.error('ADMIN JOBS ERROR:', error.response?.data || error.message);

    res.render('pages/admin-jobs', {
      title: 'Quản lý việc làm - Job Connect',
      jobs: [],
      pagination: {
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0
      },
      filters,
      error: error.response?.data?.message ||
        'Không thể tải danh sách tin tuyển dụng.',
      success: null
    });
  }
});

// Xóa tin tuyển dụng
router.post('/jobs/:id/delete', async (req, res) => {
  try {
    await api.delete(
      `/admin/jobs/${encodeURIComponent(req.params.id)}`,
      apiConfig(req)
    );

    res.redirect('/admin/jobs?success=' +
      encodeURIComponent('Đã xóa tin tuyển dụng thành công.'));
  } catch (error) {
    console.error('ADMIN DELETE JOB ERROR:', error.response?.data || error.message);

    res.redirect('/admin/jobs?error=' +
      encodeURIComponent(
        error.response?.data?.message ||
        'Không thể xóa tin tuyển dụng.'
      ));
  }
});

// ===============================
// QUẢN LÝ DANH MỤC NGÀNH NGHỀ
// ===============================

// Hiển thị danh sách danh mục
router.get('/categories', async (req, res) => {
  try {
    const response = await api.get(
      '/admin/categories',
      apiConfig(req)
    );

    const categories = response.data.data || [];

    res.render('pages/admin-categories', {
      title: 'Quản lý danh mục - Job Connect',
      categories,
      error: req.query.error || null,
      success: req.query.success || null
    });
  } catch (error) {
    console.error(
      'ADMIN CATEGORIES ERROR:',
      error.response?.data || error.message
    );

    res.render('pages/admin-categories', {
      title: 'Quản lý danh mục - Job Connect',
      categories: [],
      error: error.response?.data?.message ||
        'Không thể tải danh sách danh mục.',
      success: null
    });
  }
});

// Thêm danh mục
router.post('/categories/create', async (req, res) => {
  try {
    await api.post(
      '/categories',
      {
        name: req.body.name,
        description: req.body.description
      },
      apiConfig(req)
    );

    res.redirect('/admin/categories?success=' +
      encodeURIComponent('Thêm danh mục thành công.'));
  } catch (error) {
    res.redirect('/admin/categories?error=' +
      encodeURIComponent(
        error.response?.data?.message ||
        'Không thể thêm danh mục.'
      ));
  }
});

// Cập nhật danh mục
router.post('/categories/:id/update', async (req, res) => {
  try {
    await api.put(
      `/categories/${encodeURIComponent(req.params.id)}`,
      {
        name: req.body.name,
        description: req.body.description,
        status: req.body.status
      },
      apiConfig(req)
    );

    res.redirect('/admin/categories?success=' +
      encodeURIComponent('Cập nhật danh mục thành công.'));
  } catch (error) {
    res.redirect('/admin/categories?error=' +
      encodeURIComponent(
        error.response?.data?.message ||
        'Không thể cập nhật danh mục.'
      ));
  }
});

// Xóa danh mục
router.post('/categories/:id/delete', async (req, res) => {
  try {
    await api.delete(
      `/categories/${encodeURIComponent(req.params.id)}`,
      apiConfig(req)
    );

    res.redirect('/admin/categories?success=' +
      encodeURIComponent('Xóa danh mục thành công.'));
  } catch (error) {
    res.redirect('/admin/categories?error=' +
      encodeURIComponent(
        error.response?.data?.message ||
        'Không thể xóa danh mục.'
      ));
  }
});

module.exports = router;
