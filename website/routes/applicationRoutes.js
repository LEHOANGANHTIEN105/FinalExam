const express = require('express');
const router = express.Router();
const api = require('../config/api');

// ==========================================
// 1. KIỂM TRA ĐĂNG NHẬP
// ==========================================
function requireLogin(req, res, next) {
  if (!req.session) {
    return res.status(500).send('Session chưa được khởi tạo.');
  }

  if (!req.session.token || !req.session.user) {
    return res.redirect('/auth/login');
  }

  next();
}

// ==========================================
// 2. KIỂM TRA QUYỀN ỨNG VIÊN
// ==========================================
function requireCandidate(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.redirect('/auth/login');
  }

  if (req.session.user.role !== 'candidate') {
    return res.status(403).send(
      'Chỉ ứng viên mới được sử dụng chức năng này.'
    );
  }

  next();
}

// ==========================================
// 3. KIỂM TRA QUYỀN NHÀ TUYỂN DỤNG
// ==========================================
function requireRecruiter(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.redirect('/auth/login');
  }

  if (req.session.user.role !== 'recruiter') {
    return res.status(403).send(
      'Chỉ nhà tuyển dụng mới được sử dụng chức năng này.'
    );
  }

  next();
}

// ==========================================
// 4. ỨNG VIÊN XEM DANH SÁCH HỒ SƠ ĐÃ ỨNG TUYỂN
// GET /applications/my-applications
// ==========================================
router.get(
  '/my-applications',
  requireLogin,
  requireCandidate,
  async (req, res) => {
    try {
      const response = await api.get(
        '/applications/my-applications',
        {
          headers: {
            Authorization: `Bearer ${req.session.token}`
          }
        }
      );

      return res.render('pages/my-applications', {
        title: 'Hồ sơ ứng tuyển - Job Connect',
        applications: response.data.data || [],
        error: null
      });

    } catch (error) {
      console.error(
        'MY APPLICATIONS ERROR:',
        error.response?.data || error.message
      );

      return res.status(error.response?.status || 500).render(
        'pages/my-applications',
        {
          title: 'Hồ sơ ứng tuyển - Job Connect',
          applications: [],
          error:
            error.response?.data?.message ||
            'Không thể tải danh sách hồ sơ ứng tuyển.'
        }
      );
    }
  }
);

// ==========================================
// 5. HIỂN THỊ BIỂU MẪU ỨNG TUYỂN
// GET /applications/apply/:jobId
// ==========================================
router.get(
  '/apply/:jobId',
  requireLogin,
  requireCandidate,
  async (req, res) => {
    try {
      const response = await api.get(
        `/jobs/${req.params.jobId}`
      );

      const job = response.data.data;

      if (!job) {
        return res.status(404).send(
          'Không tìm thấy tin tuyển dụng.'
        );
      }

      return res.render('pages/apply', {
        title: 'Ứng tuyển - Job Connect',
        job,
        error: null,
        user: req.session.user
      });

    } catch (error) {
      console.error(
        'APPLY PAGE ERROR:',
        error.response?.data || error.message
      );

      return res.status(error.response?.status || 500).send(
        error.response?.data?.message ||
        'Không thể mở biểu mẫu ứng tuyển.'
      );
    }
  }
);

// ==========================================
// 6. ỨNG VIÊN GỬI HỒ SƠ ỨNG TUYỂN
// POST /applications/apply/:jobId
// ==========================================
router.post(
  '/apply/:jobId',
  requireLogin,
  requireCandidate,
  async (req, res) => {
    try {
      const { coverLetter, cvUrl } = req.body;

      if (!coverLetter || !coverLetter.trim()) {
        const response = await api.get(
          `/jobs/${req.params.jobId}`
        );

        return res.status(400).render('pages/apply', {
          title: 'Ứng tuyển - Job Connect',
          job: response.data.data,
          error: 'Vui lòng nhập thư giới thiệu.',
          user: req.session.user
        });
      }

      await api.post(
        '/applications',
        {
          jobId: req.params.jobId,
          coverLetter: coverLetter.trim(),
          cvUrl: cvUrl ? cvUrl.trim() : ''
        },
        {
          headers: {
            Authorization: `Bearer ${req.session.token}`
          }
        }
      );

      return res.redirect('/applications/my-applications');

    } catch (error) {
      console.error(
        'SUBMIT APPLICATION ERROR:',
        error.response?.data || error.message
      );

      try {
        const response = await api.get(
          `/jobs/${req.params.jobId}`
        );

        return res.status(error.response?.status || 500).render(
          'pages/apply',
          {
            title: 'Ứng tuyển - Job Connect',
            job: response.data.data,
            error:
              error.response?.data?.message ||
              'Không thể gửi hồ sơ. Vui lòng thử lại.',
            user: req.session.user
          }
        );

      } catch (loadError) {
        console.error(
          'LOAD JOB AFTER APPLICATION ERROR:',
          loadError.message
        );

        return res.status(500).send(
          'Không thể xử lý hồ sơ ứng tuyển.'
        );
      }
    }
  }
);

// ==========================================
// 7. NHÀ TUYỂN DỤNG XEM HỒ SƠ THEO TIN TUYỂN DỤNG
// GET /applications/job/:jobId
// ==========================================
router.get(
  '/job/:jobId',
  requireLogin,
  requireRecruiter,
  async (req, res) => {
    try {
      const response = await api.get(
        `/applications/job/${req.params.jobId}`,
        {
          headers: {
            Authorization: `Bearer ${req.session.token}`
          }
        }
      );

      return res.render('pages/recruiter-applications', {
        title: 'Quản lý hồ sơ ứng tuyển - Job Connect',
        applications: response.data.data || [],
        jobId: req.params.jobId,
        error: null
      });

    } catch (error) {
      console.error(
        'RECRUITER APPLICATIONS ERROR:',
        error.response?.data || error.message
      );

      return res.status(error.response?.status || 500).send(
        error.response?.data?.message ||
        'Không thể tải danh sách hồ sơ ứng tuyển.'
      );
    }
  }
);

// ==========================================
// 8. NHÀ TUYỂN DỤNG CẬP NHẬT TRẠNG THÁI HỒ SƠ
// POST /applications/:id/status
// ==========================================
router.post(
  '/:id/status',
  requireLogin,
  requireRecruiter,
  async (req, res) => {
    try {
      const { status, jobId } = req.body;

      if (!['accepted', 'rejected'].includes(status)) {
        return res.status(400).send(
          'Trạng thái hồ sơ không hợp lệ.'
        );
      }

      if (!jobId) {
        return res.status(400).send(
          'Thiếu mã tin tuyển dụng.'
        );
      }

      await api.put(
        `/applications/${req.params.id}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${req.session.token}`
          }
        }
      );

      return res.redirect(
        `/applications/job/${jobId}`
      );

    } catch (error) {
      console.error(
        'UPDATE APPLICATION STATUS ERROR:',
        error.response?.data || error.message
      );

      return res.status(error.response?.status || 500).send(
        error.response?.data?.message ||
        'Không thể cập nhật trạng thái hồ sơ.'
      );
    }
  }
);

module.exports = router;