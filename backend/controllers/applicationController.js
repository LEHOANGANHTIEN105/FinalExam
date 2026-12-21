const mongoose = require('mongoose');
const Application = require('../models/Application');
const Job = require('../models/Job');
const Notification = require('../models/Notification');

// 1. Ứng viên gửi hồ sơ ứng tuyển
exports.createApplication = async (req, res) => {
  try {
    const { jobId, coverLetter, cvUrl } = req.body;

    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: 'Mã tin tuyển dụng không hợp lệ'
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      status: 'published'
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Tin tuyển dụng không tồn tại hoặc đã đóng'
      });
    }

    const existing = await Application.findOne({
      jobId,
      candidateId: req.user._id
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Bạn đã ứng tuyển tin tuyển dụng này'
      });
    }

    const application = await Application.create({
      jobId,
      candidateId: req.user._id,
      coverLetter: coverLetter || '',
      cvUrl: cvUrl || ''
    });

    // Thông báo cho nhà tuyển dụng
    await Notification.create({
      userId: job.recruiterId,
      title: 'Có hồ sơ ứng tuyển mới',
      message: `${req.user.fullName} vừa ứng tuyển vị trí ${job.title}.`,
      type: 'application'
    });

    res.status(201).json({
      success: true,
      message: 'Ứng tuyển thành công',
      data: application
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Bạn đã ứng tuyển tin tuyển dụng này'
      });
    }

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 2. Ứng viên xem danh sách hồ sơ của mình
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      candidateId: req.user._id
    })
      .populate({
        path: 'jobId',
        select: 'title company location salaryMin salaryMax status'
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 3. Xem chi tiết hồ sơ
exports.getApplicationById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Mã hồ sơ không hợp lệ'
      });
    }

    const application = await Application.findById(req.params.id)
      .populate('candidateId', 'fullName email phone')
      .populate({
        path: 'jobId',
        select: 'title company location recruiterId'
      });

    if (!application || !application.jobId) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy hồ sơ ứng tuyển'
      });
    }

    const isCandidate =
      application.candidateId._id.toString() === req.user._id.toString();

    const isRecruiter =
      application.jobId.recruiterId.toString() === req.user._id.toString();

    if (!isCandidate && !isRecruiter && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xem hồ sơ này'
      });
    }

    res.json({
      success: true,
      data: application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 4. Ứng viên rút hồ sơ
exports.withdrawApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      candidateId: req.user._id
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy hồ sơ của bạn'
      });
    }

    if (application.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ có thể rút hồ sơ đang chờ xét duyệt'
      });
    }

    application.status = 'withdrawn';
    await application.save();

    res.json({
      success: true,
      message: 'Đã rút hồ sơ ứng tuyển',
      data: application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 5. Nhà tuyển dụng xem hồ sơ ứng tuyển
exports.getJobApplications = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.jobId)) {
      return res.status(400).json({
        success: false,
        message: 'Mã tin tuyển dụng không hợp lệ'
      });
    }

    const job = await Job.findOne({
      _id: req.params.jobId,
      recruiterId: req.user._id
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tin tuyển dụng của bạn'
      });
    }

    const applications = await Application.find({
      jobId: job._id
    })
      .populate('candidateId', 'fullName email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 6. Nhà tuyển dụng cập nhật trạng thái hồ sơ
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      'reviewing',
      'accepted',
      'rejected'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái hồ sơ không hợp lệ'
      });
    }

    const application = await Application.findById(req.params.id)
      .populate('jobId');

    if (!application || !application.jobId) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy hồ sơ ứng tuyển'
      });
    }

    if (
      application.jobId.recruiterId.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền cập nhật hồ sơ này'
      });
    }

    if (application.status === 'withdrawn') {
      return res.status(400).json({
        success: false,
        message: 'Hồ sơ đã được ứng viên rút'
      });
    }

    application.status = status;
    await application.save();

    // Thông báo cho ứng viên
    const statusMessages = {
      reviewing: 'Hồ sơ của bạn đang được nhà tuyển dụng xem xét.',
      accepted: 'Chúc mừng! Hồ sơ ứng tuyển của bạn đã được chấp nhận.',
      rejected: 'Rất tiếc! Hồ sơ ứng tuyển của bạn chưa được chấp nhận.'
    };

    await Notification.create({
      userId: application.candidateId,
      title: 'Cập nhật hồ sơ ứng tuyển',
      message: `${application.jobId.title}: ${statusMessages[status]}`,
      type: 'application'
    });

    res.json({
      success: true,
      message: 'Cập nhật trạng thái hồ sơ thành công',
      data: application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};