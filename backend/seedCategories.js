require('dotenv').config();

const mongoose = require('mongoose');
const Category = require('./models/Category');

const categories = [
  {
    name: 'Công nghệ thông tin',
    description: 'Lập trình, phần mềm, mạng máy tính và dữ liệu'
  },
  {
    name: 'Kế toán - Kiểm toán',
    description: 'Kế toán doanh nghiệp và kiểm toán'
  },
  {
    name: 'Marketing',
    description: 'Marketing, truyền thông và quảng cáo'
  },
  {
    name: 'Kinh doanh',
    description: 'Kinh doanh, bán hàng và phát triển thị trường'
  },
  {
    name: 'Thiết kế đồ họa',
    description: 'Thiết kế hình ảnh và nhận diện thương hiệu'
  },
  {
    name: 'Du lịch - Nhà hàng',
    description: 'Du lịch, khách sạn và dịch vụ nhà hàng'
  },
  {
    name: 'Nhân sự',
    description: 'Quản lý nhân sự và tuyển dụng'
  },
  {
    name: 'Giáo dục',
    description: 'Giảng dạy và đào tạo'
  }
];

const seedCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    for (const item of categories) {
      await Category.updateOne(
        { name: item.name },
        { $setOnInsert: item },
        { upsert: true }
      );
    }

    const count = await Category.countDocuments();

    console.log('Đã nạp danh mục mẫu thành công!');
    console.log('Tổng số danh mục:', count);

  } catch (error) {
    console.error('Lỗi:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedCategories();