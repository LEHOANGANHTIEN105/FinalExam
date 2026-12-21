import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

const employmentTypes = [
  { label: 'Tất cả', value: '' },
  { label: 'Toàn thời gian', value: 'full-time' },
  { label: 'Bán thời gian', value: 'part-time' },
  { label: 'Thực tập', value: 'internship' },
  { label: 'Từ xa', value: 'remote' },
];

export default function JobListScreen({ route, navigation }) {
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);

  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [employmentType, setEmploymentType] = useState('');

  const [minSalary, setMinSalary] = useState('');
  const [maxSalary, setMaxSalary] = useState('');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const formatSalary = (min, max) => {
    const format = (value) =>
      `${(value / 1000000).toLocaleString('vi-VN')} triệu`;

    if (!min && !max) return 'Thỏa thuận';
    if (min && max) return `${format(min)} - ${format(max)}`;
    if (min) return `Từ ${format(min)}`;
    return `Đến ${format(max)}`;
  };

  const loadCategories = async () => {
    try {
      const response = await api.get('/categories');

      setCategories(
        (response.data.data || []).filter(
          (item) => item.status === 'active'
        )
      );
    } catch (err) {
      console.log('CATEGORY ERROR:', err.message);
    }
  };

  const loadJobs = async (filters = {}) => {
    try {
      setError('');

      const params = {};

      const values = {
        keyword,
        location,
        categoryId,
        employmentType,
        minSalary,
        maxSalary,
        ...filters,
      };

      Object.entries(values).forEach(([key, value]) => {
        if (value !== undefined && value !== null && String(value).trim()) {
          if (key === 'minSalary' || key === 'maxSalary') {
            const salary = Number(value);
            if (Number.isFinite(salary) && salary >= 0) {
              params[key] = salary * 1000000;
            }
          } else {
            params[key] = value;
          }
        }
      });

      const response = await api.get('/jobs', { params });

      setJobs(response.data.data || []);
    } catch (err) {
      console.log('JOB LIST ERROR:', err.message);

      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách việc làm.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCategories();
    loadJobs({
      keyword: route.params?.keyword || '',
      categoryId: route.params?.categoryId || '',
    });
  }, []);

  useEffect(() => {
    if (route.params?.keyword !== undefined) {
      setKeyword(route.params.keyword);
      loadJobs({
        keyword: route.params.keyword,
        categoryId: '',
      });
    }

    if (route.params?.categoryId !== undefined) {
      setCategoryId(route.params.categoryId);
      loadJobs({
        keyword: '',
        categoryId: route.params.categoryId,
      });
    }
  }, [route.params?.keyword, route.params?.categoryId]);

  const applyFilters = () => {
    loadJobs();
  };

  const resetFilters = () => {
    setKeyword('');
    setLocation('');
    setCategoryId('');
    setEmploymentType('');
    setMinSalary('');
    setMaxSalary('');

    loadJobs({
      keyword: '',
      location: '',
      categoryId: '',
      employmentType: '',
      minSalary: '',
      maxSalary: '',
    });
  };

  const openJob = (job) => {
    navigation.navigate('JobDetail', {
      jobId: job._id,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Khám phá việc làm</Text>
        <Text style={styles.headerSubtitle}>
          Tìm kiếm cơ hội phù hợp với bạn
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadJobs();
            }}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={20}
            color={colors.textSecondary}
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Tên công việc hoặc công ty..."
            placeholderTextColor={colors.textSecondary}
            value={keyword}
            onChangeText={setKeyword}
            returnKeyType="search"
            onSubmitEditing={applyFilters}
          />
        </View>

        <View style={styles.searchBox}>
          <Ionicons
            name="location-outline"
            size={20}
            color={colors.textSecondary}
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Địa điểm làm việc..."
            placeholderTextColor={colors.textSecondary}
            value={location}
            onChangeText={setLocation}
            onSubmitEditing={applyFilters}
          />
        </View>

        <Text style={styles.sectionTitle}>Danh mục</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipList}
        >
          <Pressable
            style={[
              styles.chip,
              !categoryId && styles.chipActive,
            ]}
            onPress={() => setCategoryId('')}
          >
            <Text
              style={[
                styles.chipText,
                !categoryId && styles.chipTextActive,
              ]}
            >
              Tất cả
            </Text>
          </Pressable>

          {categories.map((category) => (
            <Pressable
              key={category._id}
              style={[
                styles.chip,
                categoryId === category._id && styles.chipActive,
              ]}
              onPress={() => setCategoryId(category._id)}
            >
              <Text
                style={[
                  styles.chipText,
                  categoryId === category._id && styles.chipTextActive,
                ]}
              >
                {category.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Hình thức làm việc</Text>

        <View style={styles.typeList}>
          {employmentTypes.map((type) => (
            <Pressable
              key={type.value}
              style={[
                styles.typeButton,
                employmentType === type.value && styles.typeButtonActive,
              ]}
              onPress={() => setEmploymentType(type.value)}
            >
              <Text
                style={[
                  styles.typeText,
                  employmentType === type.value && styles.typeTextActive,
                ]}
              >
                {type.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Mức lương (triệu VNĐ)</Text>

        <View style={styles.salaryRow}>
          <TextInput
            style={styles.salaryInput}
            placeholder="Từ"
            placeholderTextColor={colors.textSecondary}
            value={minSalary}
            onChangeText={setMinSalary}
            keyboardType="numeric"
          />

          <Text style={styles.salarySeparator}>đến</Text>

          <TextInput
            style={styles.salaryInput}
            placeholder="Đến"
            placeholderTextColor={colors.textSecondary}
            value={maxSalary}
            onChangeText={setMaxSalary}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.filterActions}>
          <Pressable style={styles.resetButton} onPress={resetFilters}>
            <Text style={styles.resetText}>Đặt lại</Text>
          </Pressable>

          <Pressable style={styles.applyButton} onPress={applyFilters}>
            <Ionicons name="search" size={17} color={colors.white} />
            <Text style={styles.applyText}>Tìm việc</Text>
          </Pressable>
        </View>

        <View style={styles.resultHeader}>
          <Text style={styles.sectionTitle}>Kết quả tìm kiếm</Text>
          <Text style={styles.resultCount}>{jobs.length} việc làm</Text>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginVertical: 30 }}
          />
        ) : error ? (
          <View style={styles.emptyBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable style={styles.applyButton} onPress={applyFilters}>
              <Text style={styles.applyText}>Thử lại</Text>
            </Pressable>
          </View>
        ) : jobs.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons
              name="search-outline"
              size={38}
              color={colors.secondary}
            />
            <Text style={styles.emptyTitle}>Không tìm thấy việc làm</Text>
            <Text style={styles.emptyDescription}>
              Hãy thử thay đổi từ khóa hoặc bộ lọc.
            </Text>
          </View>
        ) : (
          jobs.map((job) => (
            <Pressable
              key={job._id}
              style={styles.jobCard}
              onPress={() => openJob(job)}
            >
              <View style={styles.jobHeader}>
                <View style={styles.companyIcon}>
                  <Ionicons
                    name="business-outline"
                    size={23}
                    color={colors.primary}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.jobTitle}>{job.title}</Text>
                  <Text style={styles.company}>{job.company}</Text>
                </View>
              </View>

              <View style={styles.metaItem}>
                <Ionicons
                  name="location-outline"
                  size={15}
                  color={colors.textSecondary}
                />
                <Text style={styles.metaText}>{job.location}</Text>
              </View>

              <View style={styles.metaItem}>
                <Ionicons
                  name="cash-outline"
                  size={15}
                  color={colors.textSecondary}
                />
                <Text style={styles.metaText}>
                  {formatSalary(job.salaryMin, job.salaryMax)}
                </Text>
              </View>

              <View style={styles.jobFooter}>
                <Text style={styles.categoryTag}>
                  {job.categoryId?.name || 'Việc làm'}
                </Text>

                <Text style={styles.detailText}>Chi tiết →</Text>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.primary,
    paddingTop: 58,
    paddingHorizontal: 22,
    paddingBottom: 25,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    color: colors.white,
    fontSize: 23,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: colors.blush,
    fontSize: 13,
    marginTop: 7,
  },
  content: {
    padding: 18,
    paddingBottom: 30,
  },
  searchBox: {
    height: 49,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
    gap: 9,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 10,
  },
  chipList: {
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  chipTextActive: {
    color: colors.white,
    fontWeight: 'bold',
  },
  typeList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeButton: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeButtonActive: {
    backgroundColor: colors.blush,
    borderColor: colors.primaryLight,
  },
  typeText: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  typeTextActive: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  salaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  salaryInput: {
    flex: 1,
    height: 45,
    backgroundColor: colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    color: colors.text,
  },
  salarySeparator: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  filterActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15,
  },
  resetButton: {
    flex: 1,
    height: 45,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  applyButton: {
    flex: 1,
    height: 45,
    backgroundColor: colors.primary,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  applyText: {
    color: colors.white,
    fontWeight: 'bold',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  resultCount: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  jobCard: {
    backgroundColor: colors.white,
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  jobHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  companyIcon: {
    width: 45,
    height: 45,
    backgroundColor: colors.blush,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  jobTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: 'bold',
  },
  company: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    marginTop: 5,
  },
  categoryTag: {
    color: colors.primary,
    backgroundColor: colors.blush,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 7,
    fontSize: 11,
  },
  detailText: {
    color: colors.primaryLight,
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyBox: {
    backgroundColor: colors.white,
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10,
    gap: 9,
  },
  emptyTitle: {
    color: colors.text,
    fontWeight: 'bold',
    fontSize: 15,
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
  },
  errorText: {
    color: colors.danger,
    textAlign: 'center',
    marginBottom: 12,
  },
});