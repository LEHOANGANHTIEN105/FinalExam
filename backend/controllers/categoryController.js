const Category = require('../models/Category');
const Job = require('../models/Job');

// Lấy danh sách danh mục
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      status: 'active'
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách danh mục'
    });
  }
};

// Lấy chi tiết danh mục
exports.getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy danh mục'
      });
    }

    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'ID danh mục không hợp lệ'
    });
  }
};

// Thêm danh mục
exports.createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Tên danh mục không được để trống'
      });
    }

    const existing = await Category.findOne({
      name: name.trim()
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Danh mục đã tồn tại'
      });
    }

    const category = await Category.create({
      name: name.trim(),
      description: description || ''
    });

    res.status(201).json({
      success: true,
      message: 'Thêm danh mục thành công',
      data: category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể thêm danh mục'
    });
  }
};

// Cập nhật danh mục
exports.updateCategory = async (req, res) => {
  try {
    const { name, description, status } = req.body;

    const updates = {};

    if (name !== undefined) updates.name = name.trim();
    if (description !== undefined) updates.description = description;
    if (status !== undefined) updates.status = status;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy danh mục'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật danh mục thành công',
      data: category
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Dữ liệu cập nhật không hợp lệ'
    });
  }
};

// Admin xem tất cả danh mục
exports.getAdminCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách danh mục'
    });
  }
};

// Xóa danh mục nếu chưa được tin tuyển dụng sử dụng
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy danh mục'
      });
    }

    const jobCount = await Job.countDocuments({
      categoryId: category._id
    });

    if (jobCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Không thể xóa danh mục này vì đang được sử dụng bởi ${jobCount} tin tuyển dụng. Hãy chuyển sang trạng thái ngừng hoạt động.`
      });
    }

    await Category.findByIdAndDelete(category._id);

    res.json({
      success: true,
      message: 'Xóa danh mục thành công'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Không thể xóa danh mục'
    });
  }
};