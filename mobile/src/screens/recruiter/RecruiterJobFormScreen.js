import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

const employmentTypes = [
  { label: 'Toàn thời gian', value: 'full-time' },
  { label: 'Bán thời gian', value: 'part-time' },
  { label: 'Thực tập', value: 'internship' },
  { label: 'Từ xa', value: 'remote' },
];

export default function RecruiterJobFormScreen({ navigation, route }) {
  const jobId = route?.params?.jobId;
  const isEditing = Boolean(jobId);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [employmentType, setEmploymentType] = useState('full-time');
  const [categoryId, setCategoryId] = useState('');

  useEffect(() => {
    loadFormData();
  }, []);

  const loadFormData = async () => {
    try {
      const categoryResponse = await api.get('/categories');

      const categoryData = categoryResponse.data.data || [];
      const activeCategories = categoryData.filter(
        (item) => item.status === 'active'
      );

      setCategories(activeCategories);

      if (isEditing) {
        const jobResponse = await api.get(`/jobs/${jobId}`);
        const job = jobResponse.data.data;

        if (!job) {
          throw new Error('Không tìm thấy tin tuyển dụng.');
        }

        setTitle(job.title || '');
        setCompany(job.company || '');
        setLocation(job.location || '');
        setDescription(job.description || '');
        setSalaryMin(job.salaryMin ? String(job.salaryMin / 1000000) : '');
        setSalaryMax(job.salaryMax ? String(job.salaryMax / 1000000) : '');
        setEmploymentType(job.employmentType || 'full-time');

        const selectedCategory =
          job.categoryId?._id || job.categoryId || '';

        setCategoryId(String(selectedCategory));
      } else if (activeCategories.length > 0) {
        setCategoryId(String(activeCategories[0]._id));
      }
    } catch (error) {
      Alert.alert(
        'Lỗi',
        error.response?.data?.message ||
          error.message ||
          'Không thể tải dữ liệu biểu mẫu.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (
      !title.trim() ||
      !company.trim() ||
      !location.trim() ||
      !description.trim() ||
      !categoryId
    ) {
      Alert.alert(
        'Thiếu thông tin',
        'Vui lòng nhập đầy đủ thông tin và chọn ngành nghề.'
      );
      return;
    }

    const min = salaryMin.trim() ? Number(salaryMin) : 0;
    const max = salaryMax.trim() ? Number(salaryMax) : 0;

    if (
      (salaryMin.trim() && (!Number.isFinite(min) || min < 0)) ||
      (salaryMax.trim() && (!Number.isFinite(max) || max < 0))
    ) {
      Alert.alert('Lỗi', 'Mức lương phải là số hợp lệ.');
      return;
    }

    if (min > 0 && max > 0 && min > max) {
      Alert.alert('Lỗi', 'Lương tối thiểu không được lớn hơn lương tối đa.');
      return;
    }

    const jobData = {
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      description: description.trim(),
      categoryId,
      salaryMin: min * 1000000,
      salaryMax: max * 1000000,
      employmentType,
    };

    try {
      setSaving(true);

      if (isEditing) {
        await api.put(`/jobs/${jobId}`, jobData);
        Alert.alert('Thành công', 'Đã cập nhật tin tuyển dụng.', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        await api.post('/jobs', jobData);
        Alert.alert(
          'Thành công',
          'Đã tạo tin tuyển dụng. Tin mới đang ở trạng thái bản nháp.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
    } catch (error) {
      Alert.alert(
        'Không thể lưu',
        error.response?.data?.message || 'Đã xảy ra lỗi. Vui lòng thử lại.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.helper}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  const renderInput = (
    label,
    value,
    onChangeText,
    placeholder,
    options = {}
  ) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          options.multiline && styles.multiline,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#A9979D"
        multiline={options.multiline || false}
        keyboardType={options.keyboardType || 'default'}
        textAlignVertical={options.multiline ? 'top' : 'center'}
      />
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.heading}>
        <Text style={styles.title}>
          {isEditing ? 'Chỉnh sửa tin tuyển dụng' : 'Đăng tin tuyển dụng'}
        </Text>
        <Text style={styles.subtitle}>
          Nhập thông tin vị trí công việc cần tuyển.
        </Text>
      </View>

      {renderInput(
        'Tên vị trí *',
        title,
        setTitle,
        'Ví dụ: Nhân viên lập trình React Native'
      )}

      {renderInput(
        'Tên công ty *',
        company,
        setCompany,
        'Nhập tên công ty'
      )}

      {renderInput(
        'Địa điểm làm việc *',
        location,
        setLocation,
        'Ví dụ: Nha Trang, Khánh Hòa'
      )}

      <View style={styles.field}>
        <Text style={styles.label}>Ngành nghề *</Text>

        {categories.length === 0 ? (
          <Text style={styles.helper}>
            Chưa có ngành nghề đang hoạt động. Vui lòng kiểm tra danh mục.
          </Text>
        ) : (
          <View style={styles.categoryList}>
            {categories.map((category) => (
              <Pressable
                key={category._id}
                style={[
                  styles.categoryItem,
                  categoryId === String(category._id) &&
                    styles.categorySelected,
                ]}
                onPress={() => setCategoryId(String(category._id))}
              >
                <Text
                  style={[
                    styles.categoryText,
                    categoryId === String(category._id) &&
                      styles.categoryTextSelected,
                  ]}
                >
                  {category.name}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Loại hình công việc</Text>

        <View style={styles.typeList}>
          {employmentTypes.map((item) => (
            <Pressable
              key={item.value}
              style={[
                styles.typeItem,
                employmentType === item.value && styles.typeSelected,
              ]}
              onPress={() => setEmploymentType(item.value)}
            >
              <Text
                style={[
                  styles.typeText,
                  employmentType === item.value && styles.typeTextSelected,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Text style={styles.label}>Mức lương (triệu đồng/tháng)</Text>

      <View style={styles.salaryRow}>
        <View style={styles.salaryInput}>
          {renderInput(
            'Tối thiểu',
            salaryMin,
            setSalaryMin,
            'Ví dụ: 8',
            { keyboardType: 'decimal-pad' }
          )}
        </View>

        <View style={styles.salaryInput}>
          {renderInput(
            'Tối đa',
            salaryMax,
            setSalaryMax,
            'Ví dụ: 12',
            { keyboardType: 'decimal-pad' }
          )}
        </View>
      </View>

      {renderInput(
        'Mô tả công việc *',
        description,
        setDescription,
        'Nhập nội dung công việc, yêu cầu và quyền lợi...',
        { multiline: true }
      )}

      <Pressable
        style={[styles.saveButton, saving && styles.disabledButton]}
        onPress={handleSave}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <>
            <Ionicons
              name="save-outline"
              size={20}
              color="#FFFFFF"
            />
            <Text style={styles.saveText}>
              {isEditing ? 'Lưu thay đổi' : 'Tạo tin tuyển dụng'}
            </Text>
          </>
        )}
      </Pressable>

      <Pressable
        style={styles.cancelButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.cancelText}>Quay lại</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 18,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  heading: {
    marginBottom: 22,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 6,
  },
  field: {
    marginBottom: 17,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8D9DD',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 13,
    color: colors.text,
  },
  multiline: {
    minHeight: 125,
    paddingTop: 12,
  },
  helper: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 8,
  },
  categoryList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryItem: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8D9DD',
    backgroundColor: '#FFFFFF',
  },
  categorySelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  categoryTextSelected: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  typeList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeItem: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E8D9DD',
  },
  typeSelected: {
    backgroundColor: '#F4E9EC',
    borderColor: colors.primary,
  },
  typeText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  typeTextSelected: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  salaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 5,
  },
  salaryInput: {
    flex: 1,
  },
  saveButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 11,
    paddingVertical: 15,
    marginTop: 12,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  cancelButton: {
    alignItems: 'center',
    padding: 14,
    marginTop: 5,
  },
  cancelText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
});