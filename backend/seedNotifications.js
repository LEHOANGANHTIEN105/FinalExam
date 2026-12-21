require('dotenv').config();

const mongoose = require('mongoose');
const Notification = require('./models/Notification');
const User = require('./models/User');

const seedNotifications = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const candidate = await User.findOne({
      email: 'anhient15@gmail.com'
    });

    if (!candidate) {
      console.log('Không tìm thấy tài khoản ứng viên.');
      return;
    }

    await Notification.deleteMany({
      userId: candidate._id
    });

    await Notification.insertMany([
      {
        userId: candidate._id,
        title: 'Ứng tuyển thành công',
        message: 'Bạn đã ứng tuyển vị trí Nhân viên lập trình React Native.',
        type: 'application',
        isRead: false
      },
      {
        userId: candidate._id,
        title: 'Lịch phỏng vấn mới',
        message: 'Bạn có lịch phỏng vấn tại Job Connect Technology.',
        type: 'interview',
        isRead: false
      },
      {
        userId: candidate._id,
        title: 'Chào mừng đến Job Connect',
        message: 'Cảm ơn bạn đã tham gia hệ thống Job Connect.',
        type: 'system',
        isRead: true
      }
    ]);

    console.log('Đã tạo 3 thông báo mẫu!');
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedNotifications();