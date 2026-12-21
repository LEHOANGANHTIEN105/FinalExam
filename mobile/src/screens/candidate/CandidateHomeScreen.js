import React, { useEffect, useState } from 'react';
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

export default function CandidateHomeScreen({ user, navigation }) {
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setError('');

      const [jobResponse, categoryResponse] = await Promise.all([
        api.get('/jobs'),
        api.get('/categories'),
      ]);

      setJobs(jobResponse.data.data || []);

      setCategories(
        (categoryResponse.data.data || []).filter(
          (item) => item.status === 'active'
        )
      );
    } catch (err) {
      console.log('HOME ERROR:', err.message);

      setError(
        err.response?.data?.message ||
        'Không thể tải dữ liệu. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatSalary = (min, max) => {
    if (!min && !max) return 'Thỏa thuận';

    const format = (value) =>
      `${(value / 1000000).toLocaleString('vi-VN')} triệu`;

    if (min && max) return `${format(min)} - ${format(max)}`;
    if (min) return `Từ ${format(min)}`;
    return `Đến ${format(max)}`;
  };

  const searchJobs = () => {
    navigation.navigate('ViecLam', {
      keyword: keyword.trim(),
    });
  };

  const openJobsByCategory = (categoryId) => {
    navigation.navigate('ViecLam', {
      categoryId,
    });
  };

  const openJob = (job) => {
    navigation.navigate('JobDetail', {
      jobId: job._id,
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.welcome}>XIN CHÀO,</Text>
              <Text style={styles.name}>
                {user?.fullName || 'Ứng viên'} 👋
              </Text>
            </View>

            <View style={styles.logoBox}>
              <Text style={styles.logoText}>JC</Text>
            </View>
          </View>

          <Text style={styles.headerDescription}>
            Khám phá cơ hội nghề nghiệp dành cho bạn.
          </Text>

          <View style={styles.searchBox}>
            <Ionicons
              name="search-outline"
              size={21}
              color={colors.textSecondary}
            />

            <TextInput
              style={styles.searchInput}
              placeholder="Tìm công việc, công ty..."
              placeholderTextColor={colors.textSecondary}
              value={keyword}
              onChangeText={setKeyword}
              onSubmitEditing={searchJobs}
              returnKeyType="search"
            />

            <Pressable onPress={searchJobs}>
              <Ionicons
                name="arrow-forward-circle"
                size={27}
                color={colors.primary}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Danh mục nghề nghiệp</Text>
            <Text style={styles.sectionHint}>Khám phá</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          >
            {categories.map((category) => (
              <Pressable
                key={category._id}
                style={styles.categoryCard}
                onPress={() => openJobsByCategory(category._id)}
              >
                <View style={styles.categoryIcon}>
                  <Ionicons
                    name="briefcase-outline"
                    size={23}
                    color={colors.primary}
                  />
                </View>

                <Text style={styles.categoryName} numberOfLines={2}>
                  {category.name}
                </Text>
              </Pressable>
            ))}

            {!loading && categories.length === 0 && (
              <Text style={styles.emptyText}>
                Chưa có danh mục nghề nghiệp.
              </Text>
            )}
          </ScrollView>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Việc làm mới nhất</Text>

            <Pressable
              onPress={() => navigation.navigate('ViecLam')}
            >
              <Text style={styles.seeAll}>Xem tất cả →</Text>
            </Pressable>
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color={colors.primary}
              style={styles.loader}
            />
          ) : error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>

              <Pressable style={styles.retryButton} onPress={loadData}>
                <Text style={styles.retryText}>Thử lại</Text>
              </Pressable>
            </View>
          ) : jobs.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons
                name="briefcase-outline"
                size={35}
                color={colors.secondary}
              />
              <Text style={styles.emptyText}>
                Chưa có việc làm đang tuyển dụng.
              </Text>
            </View>
          ) : (
            jobs.slice(0, 5).map((job) => (
              <Pressable
                key={job._id}
                style={styles.jobCard}
                onPress={() => openJob(job)}
              >
                <View style={styles.jobTop}>
                  <View style={styles.companyIcon}>
                    <Ionicons
                      name="business-outline"
                      size={23}
                      color={colors.primary}
                    />
                  </View>

                  <View style={styles.jobInfo}>
                    <Text style={styles.jobTitle} numberOfLines={2}>
                      {job.title}
                    </Text>

                    <Text style={styles.company}>
                      {job.company}
                    </Text>
                  </View>
                </View>

                <View style={styles.jobMeta}>
                  <View style={styles.metaItem}>
                    <Ionicons
                      name="location-outline"
                      size={15}
                      color={colors.textSecondary}
                    />
                    <Text style={styles.metaText} numberOfLines={1}>
                      {job.location}
                    </Text>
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
                </View>

                <View style={styles.jobBottom}>
                  <Text style={styles.categoryTag}>
                    {job.categoryId?.name || 'Việc làm'}
                  </Text>

                  <Text style={styles.detailText}>
                    Xem chi tiết →
                  </Text>
                </View>
              </Pressable>
            ))
          )}
        </View>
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
    paddingBottom: 28,
    borderBottomLeftRadius: 27,
    borderBottomRightRadius: 27,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcome: {
    color: colors.blush,
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: '600',
  },
  name: {
    color: colors.white,
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 5,
  },
  logoBox: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: colors.white,
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerDescription: {
    color: colors.blush,
    fontSize: 13,
    marginTop: 18,
  },
  searchBox: {
    backgroundColor: colors.white,
    borderRadius: 13,
    height: 53,
    marginTop: 20,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
  },
  content: {
    padding: 20,
    paddingBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 8,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: 'bold',
  },
  sectionHint: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  categoryList: {
    paddingBottom: 18,
    gap: 11,
  },
  categoryCard: {
    width: 112,
    minHeight: 110,
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 13,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: colors.blush,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 9,
  },
  categoryName: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  seeAll: {
    color: colors.primaryLight,
    fontSize: 12,
    fontWeight: '600',
  },
  loader: {
    marginVertical: 35,
  },
  jobCard: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 16,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: colors.border,
  },
  jobTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  companyIcon: {
    width: 47,
    height: 47,
    borderRadius: 13,
    backgroundColor: colors.blush,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  jobInfo: {
    flex: 1,
  },
  jobTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: 'bold',
  },
  company: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },
  jobMeta: {
    marginTop: 15,
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: 12,
    flexShrink: 1,
  },
  jobBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  categoryTag: {
    color: colors.primary,
    backgroundColor: colors.blush,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 7,
    fontSize: 11,
    fontWeight: '600',
  },
  detailText: {
    color: colors.primaryLight,
    fontSize: 12,
    fontWeight: '600',
  },
  emptyBox: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  errorBox: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 12,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 9,
  },
  retryText: {
    color: colors.white,
    fontWeight: 'bold',
  },
});