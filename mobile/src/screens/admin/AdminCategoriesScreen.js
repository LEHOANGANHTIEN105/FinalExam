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
  Modal,
  Switch,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Keyboard,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import api from '../../api/api';
import colors from '../../theme/colors';

export default function AdminCategoriesScreen() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data?.data || []);
    } catch (error) {
      Alert.alert(
        'Lỗi',
        error.response?.data?.message ||
          'Không thể tải danh sách danh mục.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCategories();
    }, [])
  );

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setActive(true);
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setName(item.name || '');
    setDescription(item.description || '');
    setActive(item.status !== 'inactive');
    setModalVisible(true);
  };

  const saveCategory = async () => {
    if (!name.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập tên danh mục.');
      return;
    }

    try {
      setSaving(true);
      Keyboard.dismiss();

      const data = {
        name: name.trim(),
        description: description.trim(),
      };

      if (editingId) {
        data.status = active ? 'active' : 'inactive';

        await api.put(`/categories/${editingId}`, data);
      } else {
        await api.post('/categories', data);
      }

      setModalVisible(false);

      Alert.alert(
        'Thành công',
        editingId
          ? 'Cập nhật danh mục thành công.'
          : 'Thêm danh mục thành công.'
      );

      await loadCategories();
    } catch (error) {
      Alert.alert(
        'Không thành công',
        error.response?.data?.message ||
          'Không thể lưu danh mục.'
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = (item) => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc muốn xóa danh mục "${item.name}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/categories/${item._id}`);
              Alert.alert('Thành công', 'Đã xóa danh mục.');
              loadCategories();
            } catch (error) {
              Alert.alert(
                'Lỗi',
                error.response?.data?.message ||
                  'Không thể xóa danh mục.'
              );
            }
          },
        },
      ]
    );
  };

  const renderCategory = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.categoryIcon}>
          <Ionicons
            name="grid-outline"
            size={23}
            color={colors.primary}
          />
        </View>

        <View style={styles.categoryInfo}>
          <Text style={styles.categoryName}>
            {item.name}
          </Text>

          <Text style={styles.description}>
            {item.description || 'Chưa có mô tả'}
          </Text>
        </View>
      </View>

      <View style={styles.statusRow}>
        <Text style={styles.label}>Trạng thái</Text>

        <Text
          style={[
            styles.status,
            item.status === 'inactive'
              ? styles.inactive
              : styles.active,
          ]}
        >
          {item.status === 'inactive'
            ? 'Ngừng hoạt động'
            : 'Đang hoạt động'}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.editButton}
          onPress={() => openEdit(item)}
        >
          <Ionicons
            name="create-outline"
            size={17}
            color="#FFFFFF"
          />
          <Text style={styles.buttonText}>
            Chỉnh sửa
          </Text>
        </Pressable>

        <Pressable
          style={styles.deleteButton}
          onPress={() => deleteCategory(item)}
        >
          <Ionicons
            name="trash-outline"
            size={17}
            color="#FFFFFF"
          />
          <Text style={styles.buttonText}>
            Xóa
          </Text>
        </Pressable>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />
        <Text style={styles.loadingText}>
          Đang tải danh mục...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.headingTitle}>
            Danh mục ngành nghề
          </Text>

          <Text style={styles.headingSubtitle}>
            Tổng số: {categories.length} danh mục
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={openAdd}
        >
          <Ionicons
            name="add"
            size={21}
            color="#FFFFFF"
          />
          <Text style={styles.addText}>Thêm</Text>
        </Pressable>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item) => item._id}
        renderItem={renderCategory}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadCategories();
            }}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            Chưa có danh mục ngành nghề.
          </Text>
        }
      />

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => {
          Keyboard.dismiss();
          setModalVisible(false);
        }}
      >
        <KeyboardAvoidingView
          style={styles.overlay}
          behavior={
            Platform.OS === 'ios' ? 'padding' : 'height'
          }
          keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}
        >
          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalScrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.modal}>
              <Text style={styles.modalTitle}>
                {editingId
                  ? 'Chỉnh sửa danh mục'
                  : 'Thêm danh mục'}
              </Text>

              <Text style={styles.inputLabel}>
                Tên danh mục *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Ví dụ: Công nghệ thông tin"
                placeholderTextColor={colors.secondaryText}
                value={name}
                onChangeText={setName}
                returnKeyType="next"
              />

              <Text style={styles.inputLabel}>
                Mô tả
              </Text>

              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Nhập mô tả danh mục..."
                placeholderTextColor={colors.secondaryText}
                value={description}
                onChangeText={setDescription}
                multiline
                textAlignVertical="top"
              />

              {editingId && (
                <View style={styles.switchRow}>
                  <Text style={styles.inputLabel}>
                    Hoạt động
                  </Text>

                  <Switch
                    value={active}
                    onValueChange={setActive}
                    trackColor={{
                      true: colors.primary,
                    }}
                  />
                </View>
              )}

              <View style={styles.modalActions}>
                <Pressable
                  style={styles.cancelButton}
                  onPress={() => {
                    Keyboard.dismiss();
                    setModalVisible(false);
                  }}
                  disabled={saving}
                >
                  <Text style={styles.cancelText}>
                    Hủy
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.saveButton}
                  onPress={saveCategory}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>
                      Lưu danh mục
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },

  loadingText: {
    marginTop: 10,
    color: colors.secondaryText,
  },

  heading: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headingTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.text,
  },

  headingSubtitle: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: 5,
  },

  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 10,
  },

  addText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 4,
  },

  list: {
    paddingHorizontal: 14,
    paddingBottom: 25,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
  },

  categoryInfo: {
    flex: 1,
    marginLeft: 12,
  },

  categoryName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text,
  },

  description: {
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 5,
  },

  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 11,
    marginTop: 13,
  },

  label: {
    color: colors.secondaryText,
    fontSize: 12,
  },

  status: {
    fontSize: 12,
    fontWeight: 'bold',
  },

  active: {
    color: '#16834A',
  },

  inactive: {
    color: '#C0392B',
  },

  actions: {
    flexDirection: 'row',
    marginTop: 13,
    gap: 9,
  },

  editButton: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: 10,
    borderRadius: 9,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },

  deleteButton: {
    flex: 1,
    backgroundColor: '#B94452',
    padding: 10,
    borderRadius: 9,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },

  empty: {
    textAlign: 'center',
    color: colors.secondaryText,
    marginTop: 45,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  modalScroll: {
    flex: 1,
  },

  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 25,
  },

  modal: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 18,
  },

  modalTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 18,
  },

  inputLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 7,
  },

  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    color: colors.text,
    marginBottom: 15,
    fontSize: 13,
  },

  textArea: {
    height: 85,
  },

  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15,
  },

  cancelButton: {
    flex: 1,
    backgroundColor: colors.blush,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },

  cancelText: {
    color: colors.primary,
    fontWeight: 'bold',
  },

  saveButton: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
});