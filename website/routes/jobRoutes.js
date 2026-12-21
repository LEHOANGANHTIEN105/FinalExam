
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

// Kiểm tra quyền nhà tuyển dụng
function requireRecruiter(req, res, next) {
  if (req.session.user.role !== 'recruiter') {
    return res.status(403).send('Chỉ nhà tuyển dụng mới được sử dụng chức năng này.');
  }
  next();
}

function authConfig(req) {
  return {
    headers: {
      Authorization: `Bearer ${req.session.token}`
    }
  };
}

async function getCategories() {
  const response = await api.get('/categories');
  return response.data.data || [];
}

// Danh sách tin tuyển dụng của nhà tuyển dụng
router.get('/my-jobs', requireLogin, requireRecruiter, async (req, res) => {
  try {
    const response = await api.get('/jobs/my-jobs', authConfig(req));

    res.render('pages/my-jobs', {
      title: 'Tin tuyển dụng của tôi - Job Connect',
      jobs: response.data.data || [],
      error: req.query.error || null
    });
  } catch (error) {
    console.error('MY JOBS ERROR:', error.response?.data || error.message);

    res.status(error.response?.status || 500).render('pages/my-jobs', {
      title: 'Tin tuyển dụng của tôi - Job Connect',
      jobs: [],
      error: error.response?.data?.message || 'Không thể tải danh sách tin tuyển dụng.'
    });
  }
});

// Hiển thị form tạo tin
router.get('/create', requireLogin, requireRecruiter, async (req, res) => {
  try {
    const categories = await getCategories();

    res.render('pages/job-form', {
      title: 'Đăng tin tuyển dụng - Job Connect',
      job: null,
      categories,
      error: null
    });
  } catch (error) {
    console.error('CREATE JOB FORM ERROR:', error.message);

    res.status(500).render('pages/job-form', {
      title: 'Đăng tin tuyển dụng - Job Connect',
      job: null,
      categories: [],
      error: 'Không thể tải danh mục ngành nghề.'
    });
  }
});

// Xử lý tạo tin
router.post('/create', requireLogin, requireRecruiter, async (req, res) => {
  try {
    await api.post('/jobs', req.body, authConfig(req));
    return res.redirect('/jobs/my-jobs');
  } catch (error) {
    console.error('CREATE JOB ERROR:', error.response?.data || error.message);

    let categories = [];
    try {
      categories = await getCategories();
    } catch (categoryError) {
      console.error('LOAD CATEGORIES ERROR:', categoryError.message);
    }

    return res.status(error.response?.status || 400).render('pages/job-form', {
      title: 'Đăng tin tuyển dụng - Job Connect',
      job: req.body,
      categories,
      error: error.response?.data?.message || 'Không thể tạo tin tuyển dụng.'
    });
  }
});

// Hiển thị form chỉnh sửa
router.get('/:id/edit', requireLogin, requireRecruiter, async (req, res) => {
  try {
    const [jobsResponse, categories] = await Promise.all([
      api.get('/jobs/my-jobs', authConfig(req)),
      getCategories()
    ]);

    const jobs = jobsResponse.data.data || [];
    const job = jobs.find(item => String(item._id) === String(req.params.id));

    if (!job) {
      return res.status(404).send('Không tìm thấy tin tuyển dụng của bạn.');
    }

    return res.render('pages/job-form', {
      title: 'Chỉnh sửa tin tuyển dụng - Job Connect',
      job,
      categories,
      error: null
    });
  } catch (error) {
    console.error('EDIT JOB FORM ERROR:', error.response?.data || error.message);
    return res.status(500).send('Không thể tải thông tin tin tuyển dụng.');
  }
});

// Xử lý chỉnh sửa tin
router.post('/:id/edit', requireLogin, requireRecruiter, async (req, res) => {
  try {
    await api.put(`/jobs/${req.params.id}`, req.body, authConfig(req));
    return res.redirect('/jobs/my-jobs');
  } catch (error) {
    console.error('UPDATE JOB ERROR:', error.response?.data || error.message);

    let categories = [];
    let job = { ...req.body, _id: req.params.id };

    try {
      categories = await getCategories();

      const jobsResponse = await api.get('/jobs/my-jobs', authConfig(req));
      const jobs = jobsResponse.data.data || [];
      const existingJob = jobs.find(item => String(item._id) === String(req.params.id));

      if (existingJob) {
        job = { ...existingJob, ...req.body };
      }
    } catch (loadError) {
      console.error('LOAD JOB ERROR:', loadError.message);
    }

    return res.status(error.response?.status || 400).render('pages/job-form', {
      title: 'Chỉnh sửa tin tuyển dụng - Job Connect',
      job,
      categories,
      error: error.response?.data?.message || 'Không thể cập nhật tin tuyển dụng.'
    });
  }
});

// Cập nhật trạng thái tin
router.post('/:id/status', requireLogin, requireRecruiter, async (req, res) => {
  try {
    await api.put(
      `/jobs/${req.params.id}`,
      { status: req.body.status },
      authConfig(req)
    );

    return res.redirect('/jobs/my-jobs');
  } catch (error) {
    console.error('UPDATE JOB STATUS ERROR:', error.response?.data || error.message);

    return res.redirect(
      `/jobs/my-jobs?error=${encodeURIComponent(
        error.response?.data?.message || 'Không thể cập nhật trạng thái tin.'
      )}`
    );
  }
});

// Xóa tin tuyển dụng
router.post('/:id/delete', requireLogin, requireRecruiter, async (req, res) => {
  try {
    await api.delete(`/jobs/${req.params.id}`, authConfig(req));
    return res.redirect('/jobs/my-jobs');
  } catch (error) {
    console.error('DELETE JOB ERROR:', error.response?.data || error.message);

    return res.redirect(
      `/jobs/my-jobs?error=${encodeURIComponent(
        error.response?.data?.message || 'Không thể xóa tin tuyển dụng.'
      )}`
    );
  }
});

// Danh sách việc làm công khai
router.get('/', async (req, res) => {
  try {
    const { keyword, location, categoryId } = req.query;

    const [jobsResponse, categoriesResponse] = await Promise.all([
      api.get('/jobs', { params: { keyword, location, categoryId } }),
      api.get('/categories')
    ]);

    return res.render('pages/jobs', {
      title: 'Việc làm - Job Connect',
      jobs: jobsResponse.data.data || [],
      categories: categoriesResponse.data.data || [],
      filters: req.query,
      error: null
    });
  } catch (error) {
    console.error('JOBS ERROR:', error.response?.data || error.message);

    return res.status(error.response?.status || 500).render('pages/jobs', {
      title: 'Việc làm - Job Connect',
      jobs: [],
      categories: [],
      filters: req.query,
      error: 'Không thể tải danh sách việc làm.'
    });
  }
});

// Chi tiết việc làm công khai
router.get('/:id', async (req, res) => {
  try {
    const response = await api.get(`/jobs/${req.params.id}`);

    return res.render('pages/job-detail', {
      title: 'Chi tiết việc làm - Job Connect',
      job: response.data.data,
      error: null
    });
  } catch (error) {
    console.error('JOB DETAIL ERROR:', error.response?.data || error.message);
    return res.status(error.response?.status || 404).send('Không tìm thấy tin tuyển dụng.');
  }
});

module.exports = router;
