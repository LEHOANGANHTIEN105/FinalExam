import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

const ROLES = [
  { label: 'Tất cả', value: '' },
  { label: 'Ứng viên', value: 'candidate' },
  { label: 'Nhà tuyển dụng', value: 'recruiter' },
  { label: 'Admin', value: 'admin' },
];

const ROLE_LABELS = {
  candidate: 'Ứng viên',
  recruiter: 'Nhà tuyển dụng',
  admin: 'Quản trị viên',
};

export default function AdminUsersScreen() {
  const [users, setUsers] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadUsers = async (nextPage = 1) => {
    try {
      setError('');

      const response = await api.get('/admin/users', {
        params: {
          keyword: keyword.trim(),
          role,
          status,
          page: nextPage,
          limit: 10,
        },
      });

      const result = response.data?.data || {};

      setUsers(result.users || []);
      setPage(result.pagination?.page || 1);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách người dùng.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadUsers(1);
    }, [role, status])
  );

  const searchUsers = () => {
    setLoading(true);
    loadUsers(1);
  };

  const changeStatus = (item) => {
    if (item.role === 'admin') {
      Alert.alert(
        'Không thể thực hiện',
        'Không thể thay đổi trạng thái tài khoản Admin.'
      );
      return;
    }

    const nextStatus = !item.isActive;

    Alert.alert(
      nextStatus ? 'Mở khóa tài khoản' : 'Khóa tài khoản',
      `Bạn có chắc muốn ${
        nextStatus ? 'mở khóa' : 'khóa'
      } tài khoản ${item.fullName}?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xác nhận',
          onPress: async () => {
            try {
              await api.patch(
                `/admin/users/${item._id}/status`,
                { isActive: nextStatus }
              );

              Alert.alert(
                'Thành công',
                nextStatus
                  ? 'Đã mở khóa tài khoản.'
                  : 'Đã khóa tài khoản.'
              );

              loadUsers(page);
            } catch (err) {
              Alert.alert(
                'Lỗi',
                err.response?.data?.message ||
                'Không thể cập nhật tài khoản.'
              );
            }
          },
        },
      ]
    );
  };

  const renderUser = ({ item }) => (
    <View style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.avatar}>
          <Ionicons
            name="person-outline"
            size={25}
            color={colors.primary}
          />
        </View>

        <View style={styles.userInfo}>
          <Text style={styles.userName}>
            {item.fullName}
          </Text>
          <Text style={styles.email}>
            {item.email}
          </Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Vai trò</Text>
        <Text style={styles.value}>
          {ROLE_LABELS[item.role] || item.role}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Số điện thoại</Text>
        <Text style={styles.value}>
          {item.phone || 'Chưa cập nhật'}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Trạng thái</Text>
        <Text
          style={[
            styles.status,
            item.isActive ? styles.active : styles.locked,
          ]}
        >
          {item.isActive ? 'Đang hoạt động' : 'Đã khóa'}
        </Text>
      </View>

      {item.role !== 'admin' && (
        <Pressable
          style={[
            styles.actionButton,
            item.isActive
              ? styles.lockButton
              : styles.unlockButton,
          ]}
          onPress={() => changeStatus(item)}
        >
          <Ionicons
            name={
              item.isActive
                ? 'lock-closed-outline'
                : 'lock-open-outline'
            }
            size={17}
            color="#FFFFFF"
          />

          <Text style={styles.actionText}>
            {item.isActive ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
          </Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons
          name="search-outline"
          size={21}
          color={colors.secondaryText}
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Tìm theo tên hoặc email..."
          placeholderTextColor={colors.secondaryText}
          value={keyword}
          onChangeText={setKeyword}
          onSubmitEditing={searchUsers}
          returnKeyType="search"
        />

        <Pressable onPress={searchUsers}>
          <Ionicons
            name="arrow-forward-circle"
            size={27}
            color={colors.primary}
          />
        </Pressable>
      </View>

      <Text style={styles.filterTitle}>Lọc theo vai trò</Text>

      <View style={styles.filterRow}>
        {ROLES.map((item) => (
          <Pressable
            key={item.value}
            style={[
              styles.filterButton,
              role === item.value && styles.filterSelected,
            ]}
            onPress={() => setRole(item.value)}
          >
            <Text
              style={[
                styles.filterText,
                role === item.value && styles.filterTextSelected,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.filterRow}>
        {[
          { label: 'Tất cả trạng thái', value: '' },
          { label: 'Hoạt động', value: 'active' },
          { label: 'Đã khóa', value: 'locked' },
        ].map((item) => (
          <Pressable
            key={item.value}
            style={[
              styles.filterButton,
              status === item.value && styles.filterSelected,
            ]}
            onPress={() => setStatus(item.value)}
          >
            <Text
              style={[
                styles.filterText,
                status === item.value && styles.filterTextSelected,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={styles.loader}
        />
      ) : error ? (
        <View style={styles.empty}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => loadUsers(1)}>
            <Text style={styles.retry}>Thử lại</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <FlatList
            data={users}
            keyExtractor={(item) => item._id}
            renderItem={renderUser}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  loadUsers(1);
                }}
                colors={[colors.primary]}
              />
            }
            ListEmptyComponent={
              <Text style={styles.empty}>
                Không tìm thấy người dùng.
              </Text>
            }
          />

          <View style={styles.pagination}>
            <Pressable
              disabled={page <= 1}
              onPress={() => loadUsers(page - 1)}
              style={styles.pageButton}
            >
              <Text style={styles.pageText}>Trước</Text>
            </Pressable>

            <Text style={styles.pageNumber}>
              Trang {page}/{totalPages}
            </Text>

            <Pressable
              disabled={page >= totalPages}
              onPress={() => loadUsers(page + 1)}
              style={styles.pageButton}
            >
              <Text style={styles.pageText}>Sau</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 12,
  },
  searchBox: {
    marginHorizontal: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 13,
    paddingHorizontal: 9,
    color: colors.text,
    fontSize: 13,
  },
  filterTitle: {
    marginHorizontal: 16,
    marginTop: 17,
    marginBottom: 9,
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.text,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    marginBottom: 5,
  },
  filterButton: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    margin: 3,
  },
  filterSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.secondaryText,
    fontSize: 11,
  },
  filterTextSelected: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  loader: {
    marginTop: 45,
  },
  list: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 12,
  },
  userCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
    marginLeft: 11,
  },
  userName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: 'bold',
  },
  email: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderTopWidth: 1,
    borderTopColor: '#F3EAED',
  },
  label: {
    color: colors.secondaryText,
    fontSize: 12,
  },
  value: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  status: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  active: {
    color: '#16834A',
  },
  locked: {
    color: '#C0392B',
  },
  actionButton: {
    marginTop: 13,
    padding: 11,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
  },
  lockButton: {
    backgroundColor: '#A94452',
  },
  unlockButton: {
    backgroundColor: '#287A55',
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  pagination: {
    padding: 13,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pageButton: {
    padding: 9,
    backgroundColor: colors.blush,
    borderRadius: 8,
  },
  pageText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 12,
  },
  pageNumber: {
    color: colors.text,
    fontWeight: 'bold',
    fontSize: 12,
  },
  empty: {
    textAlign: 'center',
    color: colors.secondaryText,
    marginTop: 35,
    padding: 15,
  },
  errorText: {
    color: '#B42318',
    textAlign: 'center',
  },
  retry: {
    color: colors.primary,
    textAlign: 'center',
    marginTop: 10,
    fontWeight: 'bold',
  },
});