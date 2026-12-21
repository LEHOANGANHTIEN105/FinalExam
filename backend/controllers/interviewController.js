const mongoose = require('mongoose');
const Interview = require('../models/Interview');
const Application = require('../models/Application');
const Job = require('../models/Job');
const Notification = require('../models/Notification');

// 1. Nhà tuyển dụng tạo lịch phỏng vấn
exports.createInterview = async (req, res) => {
  try {
    const {
      applicationId,
      scheduledAt,
      location,
      meetingUrl,
      note
    } = req.body;

    if (
      !applicationId ||
      !mongoose.Types.ObjectId.isValid(applicationId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Mã hồ sơ ứng tuyển không hợp lệ'
      });
    }

    if (!scheduledAt || Number.isNaN(Date.parse(scheduledAt))) {
      return res.status(400).json({
        success: false,
        message: 'Thời gian phỏng vấn không hợp lệ'
      });
    }

    const date = new Date(scheduledAt);

    if (date <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Thời gian phỏng vấn phải ở tương lai'
      });
    }

    const application = await Application.findById(applicationId)
      .populate('jobId');

    if (!application || !application.jobId) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy hồ sơ ứng tuyển'
      });
    }

    const job = application.jobId;

    if (job.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền tạo lịch cho hồ sơ này'
      });
    }

    const interview = await Interview.create({
      applicationId: application._id,
      recruiterId: req.user._id,
      candidateId: application.candidateId,
      scheduledAt: date,
      location: location || '',
      meetingUrl: meetingUrl || '',
      note: note || ''
    });

    // Gửi thông báo cho ứng viên
    try {
      await Notification.create({
        userId: application.candidateId,
        title: 'Lịch phỏng vấn mới',
        message: `Bạn có lịch phỏng vấn cho vị trí ${job.title} vào ${date.toLocaleString('vi-VN')}.`,
        type: 'interview'
      });
    } catch (notificationError) {
      console.error('Lỗi tạo thông báo:', notificationError.message);
    }

    res.status(201).json({
      success: true,
      message: 'Tạo lịch phỏng vấn thành công',
      data: interview
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 2. Xem danh sách lịch phỏng vấn của tài khoản
exports.getMyInterviews = async (req, res) => {
  try {
    const filter = req.user.role === 'recruiter'
      ? { recruiterId: req.user._id }
      : { candidateId: req.user._id };

    const interviews = await Interview.find(filter)
      .populate({
        path: 'applicationId',
        select: 'status coverLetter'
      })
      .populate('candidateId', 'fullName email phone')
      .populate('recruiterId', 'fullName email')
      .sort({ scheduledAt: 1 });

    res.json({
      success: true,
      count: interviews.length,
      data: interviews
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 3. Xem chi tiết lịch phỏng vấn
exports.getInterviewById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Mã lịch phỏng vấn không hợp lệ'
      });
    }

    const interview = await Interview.findById(req.params.id)
      .populate('applicationId')
      .populate('candidateId', 'fullName email phone')
      .populate('recruiterId', 'fullName email');

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch phỏng vấn'
      });
    }

    const isCandidate =
      interview.candidateId._id.toString() === req.user._id.toString();

    const isRecruiter =
      interview.recruiterId._id.toString() === req.user._id.toString();

    if (!isCandidate && !isRecruiter && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xem lịch này'
      });
    }

    res.json({
      success: true,
      data: interview
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 4. Ứng viên xác nhận lịch phỏng vấn
exports.confirmInterview = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Mã lịch phỏng vấn không hợp lệ'
      });
    }

    const interview = await Interview.findOne({
      _id: req.params.id,
      candidateId: req.user._id
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch phỏng vấn của bạn'
      });
    }

    if (interview.status !== 'scheduled') {
      return res.status(400).json({
        success: false,
        message: 'Lịch phỏng vấn không ở trạng thái chờ xác nhận'
      });
    }

    interview.status = 'confirmed';
    await interview.save();

    // Gửi thông báo cho nhà tuyển dụng
    try {
      await Notification.create({
        userId: interview.recruiterId,
        title: 'Ứng viên đã xác nhận lịch phỏng vấn',
        message: 'Ứng viên đã xác nhận tham gia lịch phỏng vấn.',
        type: 'interview'
      });
    } catch (notificationError) {
      console.error('Lỗi tạo thông báo:', notificationError.message);
    }

    res.json({
      success: true,
      message: 'Xác nhận lịch phỏng vấn thành công',
      data: interview
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 5. Nhà tuyển dụng cập nhật trạng thái lịch
exports.updateInterviewStatus = async (req, res) => {
  try {
    const allowedStatuses = ['completed', 'cancelled'];
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái lịch phỏng vấn không hợp lệ'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Mã lịch phỏng vấn không hợp lệ'
      });
    }

    const interview = await Interview.findOne({
      _id: req.params.id,
      recruiterId: req.user._id
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lịch phỏng vấn của bạn'
      });
    }

    if (['completed', 'cancelled'].includes(interview.status)) {
      return res.status(400).json({
        success: false,
        message: 'Lịch phỏng vấn đã kết thúc hoặc bị hủy'
      });
    }

    interview.status = status;
    await interview.save();

    // Gửi thông báo cho ứng viên
    try {
      const message = status === 'completed'
        ? 'Lịch phỏng vấn của bạn đã được hoàn thành.'
        : 'Lịch phỏng vấn của bạn đã bị hủy.';

      await Notification.create({
        userId: interview.candidateId,
        title: 'Cập nhật lịch phỏng vấn',
        message,
        type: 'interview'
      });
    } catch (notificationError) {
      console.error('Lỗi tạo thông báo:', notificationError.message);
    }

    res.json({
      success: true,
      message: 'Cập nhật lịch phỏng vấn thành công',
      data: interview
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};