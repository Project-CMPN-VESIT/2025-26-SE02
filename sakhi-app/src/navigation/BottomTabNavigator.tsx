import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { HomeScreen } from '../screens/HomeScreen';
import { MarketplaceScreen } from '../screens/MarketplaceScreen';
import { CommunityScreen } from '../screens/CommunityScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { AdminDashboardScreen } from '../screens/AdminDashboardScreen';
import { useAuthStore } from '../store/authStore';

const Tab = createBottomTabNavigator();

export const BottomTabNavigator = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const isAdmin = user?.role?.toUpperCase() === 'ADMIN';

  return (
    <Tab.Navigator
      id="bottomTab"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: any;
          if (route.name === 'Home') {
            if (isAdmin) iconName = focused ? 'shield-checkmark' : 'shield-checkmark-outline';
            else iconName = focused ? 'home' : 'home-outline';
          }
          else if (route.name === 'Marketplace') iconName = focused ? 'cart' : 'cart-outline';
          else if (route.name === 'Community') iconName = focused ? 'people' : 'people-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: isAdmin ? '#8B5CF6' : Colors.primary,
        tabBarInactiveTintColor: Colors.grey,
        headerShown: false,
        tabBarStyle: { height: 60, paddingBottom: 10 },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={isAdmin ? AdminDashboardScreen : HomeScreen} 
        options={{ tabBarLabel: isAdmin ? 'Dashboard' : t('home') }} 
      />
      <Tab.Screen name="Marketplace" component={MarketplaceScreen} options={{ tabBarLabel: t('marketplace') }} />
      <Tab.Screen name="Community" component={CommunityScreen} options={{ tabBarLabel: t('community') }} />
      {!isAdmin && <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: t('profile') }} />}
    </Tab.Navigator>
  );
};
