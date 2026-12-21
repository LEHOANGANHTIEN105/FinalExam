const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Category = require('../models/Category');
const Interview = require('../models/Interview');

// Lấy danh sách người dùng
exports.getUsers = async (req, res) => {
  try {
    const {
      keyword = '',
      role = '',
      status = '',
      page = 1,
      limit = 10
    } = req.query;

    const filter = {};

    if (keyword.trim()) {
      filter.$or = [
        { fullName: { $regex: keyword.trim(), $options: 'i' } },
        { email: { $regex: keyword.trim(), $options: 'i' } }
      ];
    }

    if (['candidate', 'recruiter', 'admin'].includes(role)) {
      filter.role = role;
    }

    if (status === 'active') filter.isActive = true;
    if (status === 'locked') filter.isActive = false;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize),
      User.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: currentPage,
          limit: pageSize,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách người dùng'
    });
  }
};

// Khóa hoặc mở khóa tài khoản
exports.updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const { id } = req.params;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái tài khoản không hợp lệ'
      });
    }

    if (String(req.user._id) === id) {
      return res.status(400).json({
        success: false,
        message: 'Không thể tự khóa hoặc thay đổi trạng thái tài khoản của mình'
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng'
      });
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Không thể thay đổi trạng thái tài khoản quản trị viên'
      });
    }

    user.isActive = isActive;
    await user.save();

    res.json({
      success: true,
      message: isActive
        ? 'Đã mở khóa tài khoản'
        : 'Đã khóa tài khoản'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể cập nhật trạng thái tài khoản'
    });
  }
};

// Lấy tổng quan hệ thống
exports.getOverview = async (req, res) => {
  try {
    const [
      totalUsers,
      totalCandidates,
      totalRecruiters,
      activeUsers,
      lockedUsers,
      totalJobs,
      publishedJobs,
      totalApplications,
      totalInterviews,
      totalCategories
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'candidate' }),
      User.countDocuments({ role: 'recruiter' }),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'published' }),
      Application.countDocuments(),
      Interview.countDocuments(),
      Category.countDocuments({ status: 'active' })
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalCandidates,
        totalRecruiters,
        activeUsers,
        lockedUsers,
        totalJobs,
        publishedJobs,
        totalApplications,
        totalInterviews,
        totalCategories
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy thống kê hệ thống'
    });
  }
};

// Lấy danh sách tất cả tin tuyển dụng
exports.getAdminJobs = async (req, res) => {
  try {
    const {
      keyword = '',
      status = '',
      page = 1,
      limit = 10
    } = req.query;

    const filter = {};

    if (keyword.trim()) {
      filter.$or = [
        { title: { $regex: keyword.trim(), $options: 'i' } },
        { company: { $regex: keyword.trim(), $options: 'i' } },
        { location: { $regex: keyword.trim(), $options: 'i' } }
      ];
    }

    if (['draft', 'published', 'closed'].includes(status)) {
      filter.status = status;
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate('categoryId', 'name')
        .populate('recruiterId', 'fullName email')
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize),
      Job.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          total,
          page: currentPage,
          limit: pageSize,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách tin tuyển dụng'
    });
  }
};

// Xem chi tiết tin tuyển dụng, bao gồm mọi trạng thái
exports.getAdminJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('categoryId', 'name')
      .populate('recruiterId', 'fullName email');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tin tuyển dụng'
      });
    }

    res.json({
      success: true,
      data: job
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Mã tin tuyển dụng không hợp lệ'
    });
  }
};

// Admin cập nhật tin tuyển dụng
exports.updateAdminJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tin tuyển dụng'
      });
    }

    const {
      categoryId,
      title,
      company,
      location,
      description,
      salaryMin,
      salaryMax,
      employmentType,
      status
    } = req.body;

    if (categoryId !== undefined) {
      const category = await Category.findOne({
        _id: categoryId,
        status: 'active'
      });

      if (!category) {
        return res.status(400).json({
          success: false,
          message: 'Danh mục không tồn tại hoặc đã ngừng hoạt động'
        });
      }

      job.categoryId = categoryId;
    }

    const textFields = {
      title,
      company,
      location,
      description
    };

    for (const [field, value] of Object.entries(textFields)) {
      if (value !== undefined) {
        if (typeof value !== 'string' || !value.trim()) {
          return res.status(400).json({
            success: false,
            message: `Trường ${field} không được để trống`
          });
        }

        job[field] = value.trim();
      }
    }

    if (salaryMin !== undefined || salaryMax !== undefined) {
      const min = Number(salaryMin ?? job.salaryMin);
      const max = Number(salaryMax ?? job.salaryMax);

      if (
        !Number.isFinite(min) ||
        !Number.isFinite(max) ||
        min < 0 ||
        max < 0 ||
        (max > 0 && max < min)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Mức lương không hợp lệ'
        });
      }

      job.salaryMin = min;
      job.salaryMax = max;
    }

    if (employmentType !== undefined) {
      const allowedTypes = [
        'full-time',
        'part-time',
        'internship',
        'remote'
      ];

      if (!allowedTypes.includes(employmentType)) {
        return res.status(400).json({
          success: false,
          message: 'Hình thức làm việc không hợp lệ'
        });
      }

      job.employmentType = employmentType;
    }

    if (status !== undefined) {
      const allowedStatuses = ['draft', 'published', 'closed'];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Trạng thái tin tuyển dụng không hợp lệ'
        });
      }

      job.status = status;
    }

    await job.save();

    res.json({
      success: true,
      message: 'Cập nhật tin tuyển dụng thành công',
      data: job
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Không thể cập nhật tin tuyển dụng'
    });
  }
};

// Admin xóa tin tuyển dụng
exports.deleteAdminJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tin tuyển dụng'
      });
    }

    const applicationCount = await Application.countDocuments({
      jobId: job._id
    });

    if (applicationCount > 0) {
      return res.status(409).json({
        success: false,
        message: 'Tin tuyển dụng đã có hồ sơ ứng tuyển. Vui lòng đóng tin thay vì xóa.'
      });
    }

    await Job.findByIdAndDelete(job._id);

    res.json({
      success: true,
      message: 'Xóa tin tuyển dụng thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể xóa tin tuyển dụng'
    });
  }
};