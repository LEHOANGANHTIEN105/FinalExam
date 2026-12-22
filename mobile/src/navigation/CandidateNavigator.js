import React from 'react';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import colors from '../theme/colors';

import CandidateHomeScreen from '../screens/candidate/CandidateHomeScreen';
import JobListScreen from '../screens/candidate/JobListScreen';
import JobDetailScreen from '../screens/candidate/JobDetailScreen';
import MyApplicationsScreen from '../screens/candidate/MyApplicationsScreen';
import CandidateInterviewsScreen from '../screens/candidate/CandidateInterviewsScreen';
import NotificationScreen from '../screens/candidate/NotificationScreen';
import ProfileScreen from '../screens/candidate/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function CandidateTabs({ user, onLogout }) {
  return (
    <Tab.Navigator
      sceneContainerStyle={{
        backgroundColor: colors.background,
      }}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 7,
          backgroundColor: colors.white,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: {
          fontSize: 9,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, size, focused }) => {
          const icons = {
            TrangChu: focused ? 'home' : 'home-outline',
            ViecLam: focused ? 'briefcase' : 'briefcase-outline',
            HoSo: focused ? 'document-text' : 'document-text-outline',
            PhongVan: focused ? 'calendar' : 'calendar-outline',
            ThongBao: focused ? 'notifications' : 'notifications-outline',
            CaNhan: focused ? 'person' : 'person-outline',
          };

          return (
            <Ionicons
              name={icons[route.name]}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen name="TrangChu" options={{ title: 'Trang chủ' }}>
        {(props) => <CandidateHomeScreen {...props} user={user} />}
      </Tab.Screen>

      <Tab.Screen name="ViecLam" options={{ title: 'Việc làm' }}>
        {(props) => <JobListScreen {...props} />}
      </Tab.Screen>

      <Tab.Screen name="HoSo" options={{ title: 'Hồ sơ' }}>
        {(props) => <MyApplicationsScreen {...props} />}
      </Tab.Screen>

      <Tab.Screen
        name="PhongVan"
        component={CandidateInterviewsScreen}
        options={{ title: 'Phỏng vấn' }}
      />

      <Tab.Screen name="ThongBao" options={{ title: 'Thông báo' }}>
        {(props) => <NotificationScreen {...props} />}
      </Tab.Screen>

      <Tab.Screen name="CaNhan" options={{ title: 'Cá nhân' }}>
        {(props) => (
          <ProfileScreen
            {...props}
            user={user}
            onLogout={onLogout}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function CandidateNavigator({ user, onLogout }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CandidateTabs">
        {(props) => (
          <CandidateTabs
            {...props}
            user={user}
            onLogout={onLogout}
          />
        )}
      </Stack.Screen>

      <Stack.Screen
        name="JobDetail"
        component={JobDetailScreen}
      />
    </Stack.Navigator>
  );
}