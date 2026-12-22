require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Job = require('./models/Job');

const seedJobs = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Đã kết nối MongoDB');

    const recruiter = await User.findOne({
      email: 'recruiter.demo@jobconnect.local',
      role: 'recruiter'
    });

    if (!recruiter) {
      throw new Error('Không tìm thấy tài khoản nhà tuyển dụng.');
    }

    const category = await Category.findOne({
      name: 'Công nghệ thông tin'
    });

    if (!category) {
      throw new Error('Không tìm thấy danh mục Công nghệ thông tin.');
    }

    const jobData = {
      recruiterId: recruiter._id,
      categoryId: category._id,
      title: 'Nhân viên lập trình React Native',
      company: 'Job Connect Technology',
      location: 'Nha Trang, Khánh Hòa',
      description: `
MÔ TẢ CÔNG VIỆC:
- Tham gia phát triển ứng dụng di động bằng React Native.
- Xây dựng giao diện người dùng cho Android.
- Kết nối ứng dụng với REST API.
- Phối hợp với nhóm Backend và kiểm thử phần mềm.
- Sửa lỗi và cải thiện hiệu năng ứng dụng.

YÊU CẦU:
- Có kiến thức cơ bản về JavaScript và React Native.
- Biết sử dụng REST API.
- Có kiến thức về Git và quy trình phát triển phần mềm.
- Có tinh thần học hỏi và trách nhiệm trong công việc.

QUYỀN LỢI:
- Mức lương từ 8 đến 12 triệu đồng/tháng.
- Được hướng dẫn và đào tạo chuyên môn.
- Có cơ hội tham gia các dự án thực tế.
- Môi trường làm việc thân thiện.

THÔNG TIN:
- Công ty: Job Connect Technology.
- Địa điểm: Nha Trang, Khánh Hòa.
- Hình thức: Toàn thời gian.
      `.trim(),
      salaryMin: 8000000,
      salaryMax: 12000000,
      employmentType: 'full-time',
      status: 'published'
    };

    const existingJob = await Job.findOne({
      recruiterId: recruiter._id,
      title: jobData.title,
      company: jobData.company
    });

    if (existingJob) {
      console.log('Tin tuyển dụng đã tồn tại:', existingJob._id);
      console.log('Không tạo bản ghi trùng lặp.');
    } else {
      const job = await Job.create(jobData);
      console.log('Đã tạo tin tuyển dụng thành công!');
      console.log('Job ID:', job._id);
    }

    const jobs = await Job.find({
      recruiterId: recruiter._id
    }).select('title company location salaryMin salaryMax status');

    console.log('\n===== TIN TUYỂN DỤNG CỦA NHÀ TUYỂN DỤNG =====');
    console.log(JSON.stringify(jobs, null, 2));

  } catch (error) {
    console.error('Lỗi:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedJobs();
