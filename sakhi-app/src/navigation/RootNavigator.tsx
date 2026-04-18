import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { View, StyleSheet, Text } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from '../store/authStore';
import { BottomTabNavigator } from './BottomTabNavigator';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { SkillsCategoriesScreen } from '../screens/SkillsCategoriesScreen';
import { HealthScreen } from '../screens/HealthScreen';
import { BusinessScreen } from '../screens/BusinessScreen';
import { SchemesScreen } from '../screens/SchemesScreen';
import { CustomDrawer } from '../components/CustomDrawer';
import { LanguageSelectionScreen } from '../screens/LanguageSelectionScreen';
import { BusinessInsightsScreen } from '../screens/BusinessInsightsScreen';
import { LessonPlayerScreen } from '../screens/LessonPlayerScreen';
import { BecomeSellerScreen } from '../screens/BecomeSellerScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { AddProductScreen } from '../screens/AddProductScreen';
import { OrdersScreen } from '../screens/OrdersScreen';
import { MarketplaceScreen } from '../screens/MarketplaceScreen';
import { CertificateViewScreen } from '../screens/CertificateViewScreen';
import { AdminDashboardScreen } from '../screens/AdminDashboardScreen';
import { AdminAddCategoryScreen } from '../screens/AdminAddCategoryScreen';
import { AdminAddCourseScreen } from '../screens/AdminAddCourseScreen';
import { AdminAddHealthCategoryScreen } from '../screens/AdminAddHealthCategoryScreen';
import { AdminAddLessonScreen, AdminAddHealthArticleScreen, AdminAddSchemeScreen, AdminManageUsersScreen, AdminSellerApprovalsScreen } from '../screens/AdminScreens';
import { AdminManageContentScreen } from '../screens/AdminManageContentScreen';
import { SchemeDetailScreen } from '../screens/SchemeDetailScreen';

import { useNetInfo } from '@react-native-community/netinfo';
import { Colors } from '../constants/colors';

const Stack = createStackNavigator();

export const RootNavigator = () => {
  const { isAuthenticated } = useAuthStore();
  const netInfo = useNetInfo();

  return (
    <NavigationContainer>
      <View style={{ flex: 1 }}>
        {!netInfo.isConnected && netInfo.type !== 'unknown' && (
          <View style={styles.offlineBanner}>
            <Text style={styles.offlineText}>No Internet Connection - Offline Mode Active</Text>
          </View>
        )}
        <Stack.Navigator id="root" screenOptions={{ headerShown: false }}>
          {!isAuthenticated ? (
            <>
              <Stack.Screen name="Onboarding" component={OnboardingScreen} />
              <Stack.Screen name="Auth" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreen} />
            </>
          ) : (
            <>
              <Stack.Screen name="LanguageSelection" component={LanguageSelectionScreen} />
              <Stack.Screen name="Main" component={BottomTabNavigator} />
              <Stack.Screen name="Skills" component={SkillsCategoriesScreen} />
              <Stack.Screen name="Health" component={HealthScreen} />
              <Stack.Screen name="Business" component={BusinessScreen} />
              <Stack.Screen name="Schemes" component={SchemesScreen} />
              <Stack.Screen name="BusinessInsights" component={BusinessInsightsScreen} />
              <Stack.Screen name="LessonPlayer" component={LessonPlayerScreen} />
              <Stack.Screen name="BecomeSeller" component={BecomeSellerScreen} />
              <Stack.Screen name="Orders" component={OrdersScreen} />
              <Stack.Screen name="AddProduct" component={AddProductScreen} />
              <Stack.Screen name="MarketplaceBrowse" component={MarketplaceScreen} />
              <Stack.Screen name="CertificateView" component={CertificateViewScreen} />
              <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
              <Stack.Screen name="AdminManageContent" component={AdminManageContentScreen} />
              <Stack.Screen name="AdminAddCategory" component={AdminAddCategoryScreen} />
              <Stack.Screen name="AdminAddCourse" component={AdminAddCourseScreen} />
              <Stack.Screen name="AdminAddHealthCategory" component={AdminAddHealthCategoryScreen} />
              <Stack.Screen name="AdminAddLesson" component={AdminAddLessonScreen} />
              <Stack.Screen name="AdminAddHealthArticle" component={AdminAddHealthArticleScreen} />
              <Stack.Screen name="AdminAddScheme" component={AdminAddSchemeScreen} />
              <Stack.Screen name="AdminManageUsers" component={AdminManageUsersScreen} />
              <Stack.Screen name="AdminSellerApprovals" component={AdminSellerApprovalsScreen} />
              <Stack.Screen name="SchemeDetail" component={SchemeDetailScreen} />
            </>
          )}
        </Stack.Navigator>
        
        {/* Render CustomDrawer over everything if logged in */}
        {isAuthenticated && <CustomDrawer />}
      </View>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  offlineBanner: {
    backgroundColor: '#FF3B30',
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
