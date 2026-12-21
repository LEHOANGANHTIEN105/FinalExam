const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const User = require('../models/User');
const Category = require('../models/Category');

// Thống kê Dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';

    let jobFilter = {};
    let applicationFilter = {};
    let interviewFilter = {};

    // Nhà tuyển dụng chỉ xem dữ liệu của mình
    if (!isAdmin) {
      jobFilter = {
        recruiterId: req.user._id
      };

      interviewFilter = {
        recruiterId: req.user._id
      };

      const myJobs = await Job.find(jobFilter).select('_id');
      const jobIds = myJobs.map(job => job._id);

      applicationFilter = {
        jobId: { $in: jobIds }
      };
    }

    const [
      totalJobs,
      publishedJobs,
      totalApplications,
      pendingApplications,
      acceptedApplications,
      rejectedApplications,
      totalInterviews,
      upcomingInterviews,
      totalCandidates,
      totalRecruiters,
      totalCategories
    ] = await Promise.all([
      Job.countDocuments(jobFilter),

      Job.countDocuments({
        ...jobFilter,
        status: 'published'
      }),

      Application.countDocuments(applicationFilter),

      Application.countDocuments({
        ...applicationFilter,
        status: 'pending'
      }),

      Application.countDocuments({
        ...applicationFilter,
        status: 'accepted'
      }),

      Application.countDocuments({
        ...applicationFilter,
        status: 'rejected'
      }),

      Interview.countDocuments(interviewFilter),

      Interview.countDocuments({
        ...interviewFilter,
        scheduledAt: { $gte: new Date() },
        status: { $in: ['scheduled', 'confirmed'] }
      }),

      isAdmin
        ? User.countDocuments({ role: 'candidate' })
        : Application.distinct('candidateId', applicationFilter)
            .then(items => items.length),

      isAdmin
        ? User.countDocuments({ role: 'recruiter' })
        : Promise.resolve(0),

      isAdmin
        ? Category.countDocuments({ status: 'active' })
        : Promise.resolve(0)
    ]);

    res.json({
      success: true,
      message: 'Lấy thống kê Dashboard thành công',
      data: {
        totalJobs,
        publishedJobs,
        totalApplications,
        pendingApplications,
        acceptedApplications,
        rejectedApplications,
        totalInterviews,
        upcomingInterviews,
        totalCandidates,
        totalRecruiters,
        totalCategories
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};