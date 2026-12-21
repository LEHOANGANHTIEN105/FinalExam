const Job = require('../models/Job');
const Category = require('../models/Category');
const mongoose = require('mongoose');

// Lấy danh sách tin tuyển dụng + tìm kiếm + lọc
exports.getJobs = async (req, res) => {
  try {
    const {
      keyword,
      categoryId,
      location,
      employmentType,
      minSalary,
      maxSalary
    } = req.query;

    const filter = { status: 'published' };

    if (keyword) {
      filter.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { company: { $regex: keyword, $options: 'i' } }
      ];
    }

    if (categoryId && mongoose.Types.ObjectId.isValid(categoryId)) {
      filter.categoryId = categoryId;
    }

    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }

    if (employmentType) {
      filter.employmentType = employmentType;
    }

    if (minSalary || maxSalary) {
      filter.salaryMin = { $gte: Number(minSalary) || 0 };
      if (maxSalary) {
        filter.salaryMax = { $lte: Number(maxSalary) };
      }
    }

    const jobs = await Job.find(filter)
      .populate('categoryId', 'name')
      .populate('recruiterId', 'fullName')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: jobs.length,
      data: jobs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Xem chi tiết tin tuyển dụng
exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('categoryId', 'name')
      .populate('recruiterId', 'fullName');

    if (!job || job.status !== 'published') {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tin tuyển dụng'
      });
    }

    res.json({ success: true, data: job });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Nhà tuyển dụng lấy tin của mình
exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      recruiterId: req.user._id
    })
      .populate('categoryId', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: jobs.length,
      data: jobs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Nhà tuyển dụng tạo tin
exports.createJob = async (req, res) => {
  try {
    const {
      categoryId,
      title,
      company,
      location,
      description,
      salaryMin,
      salaryMax,
      employmentType
    } = req.body;

    if (
      !categoryId ||
      !title?.trim() ||
      !company?.trim() ||
      !location?.trim() ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ thông tin bắt buộc'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({
        success: false,
        message: 'Mã danh mục không hợp lệ'
      });
    }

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

    const min = Number(salaryMin || 0);
    const max = Number(salaryMax || 0);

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

    const job = await Job.create({
      recruiterId: req.user._id,
      categoryId,
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      description: description.trim(),
      salaryMin: min,
      salaryMax: max,
      employmentType: employmentType || 'full-time',
      status: 'draft'
    });

    res.status(201).json({
      success: true,
      message: 'Tạo tin tuyển dụng thành công',
      data: job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Nhà tuyển dụng cập nhật tin của mình
exports.updateJob = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Mã tin tuyển dụng không hợp lệ'
      });
    }

    const job = await Job.findOne({
      _id: req.params.id,
      recruiterId: req.user._id
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tin tuyển dụng của bạn'
      });
    }

    const allowedFields = [
      'categoryId',
      'title',
      'company',
      'location',
      'description',
      'salaryMin',
      'salaryMax',
      'employmentType',
      'status'
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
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
      message: error.message
    });
  }
};

// Nhà tuyển dụng xóa tin của mình
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      recruiterId: req.user._id
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tin tuyển dụng của bạn'
      });
    }

    res.json({
      success: true,
      message: 'Xóa tin tuyển dụng thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};