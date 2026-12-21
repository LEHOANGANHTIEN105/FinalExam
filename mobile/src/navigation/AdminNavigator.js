import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import colors from '../theme/colors';

import AdminHomeScreen from '../screens/admin/AdminHomeScreen';
import AdminUsersScreen from '../screens/admin/AdminUsersScreen';
import AdminCategoriesScreen from '../screens/admin/AdminCategoriesScreen';
import AdminProfileScreen from '../screens/admin/AdminProfileScreen';

const Tab = createBottomTabNavigator();

export default function AdminNavigator({ user, onLogout }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#9A858D',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: colors.border,
          height: 62,
          paddingBottom: 7,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, size }) => {
          let iconName = 'home-outline';

          if (route.name === 'AdminHome') {
            iconName = 'grid-outline';
          }

          if (route.name === 'AdminUsers') {
            iconName = 'people-outline';
          }

          if (route.name === 'AdminCategories') {
            iconName = 'albums-outline';
          }

          if (route.name === 'AdminProfile') {
            iconName = 'person-outline';
          }

          return (
            <Ionicons
              name={iconName}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="AdminHome"
        options={{ title: 'Tổng quan' }}
      >
        {(props) => (
          <AdminHomeScreen {...props} user={user} />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="AdminUsers"
        component={AdminUsersScreen}
        options={{ title: 'Người dùng' }}
      />

      <Tab.Screen
        name="AdminCategories"
        component={AdminCategoriesScreen}
        options={{ title: 'Danh mục' }}
      />

      <Tab.Screen
        name="AdminProfile"
        options={{ title: 'Tài khoản' }}
      >
        {(props) => (
          <AdminProfileScreen
            {...props}
            user={user}
            onLogout={onLogout}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}