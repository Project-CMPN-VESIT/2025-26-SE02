import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { View } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from '../store/authStore';
import { BottomTabNavigator } from './BottomTabNavigator';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { SkillsCategoriesScreen } from '../screens/SkillsCategoriesScreen';
import { HealthScreen } from '../screens/HealthScreen';
import { BusinessScreen } from '../screens/BusinessScreen';
import { CustomDrawer } from '../components/CustomDrawer';
import { LanguageSelectionScreen } from '../screens/LanguageSelectionScreen';
import { BusinessInsightsScreen } from '../screens/BusinessInsightsScreen';
import { LessonPlayerScreen } from '../screens/LessonPlayerScreen';
import { BecomeSellerScreen } from '../screens/BecomeSellerScreen';
import { AddProductScreen } from '../screens/AddProductScreen';
import { MarketplaceScreen } from '../screens/MarketplaceScreen';

const Stack = createStackNavigator();

export const RootNavigator = () => {
  const { isAuthenticated, isGuest } = useAuthStore();

  return (
    <NavigationContainer>
      <View style={{ flex: 1 }}>
        <Stack.Navigator id="root" screenOptions={{ headerShown: false }}>
          {!isAuthenticated && !isGuest ? (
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
              <Stack.Screen name="BusinessInsights" component={BusinessInsightsScreen} />
              <Stack.Screen name="LessonPlayer" component={LessonPlayerScreen} />
              <Stack.Screen name="BecomeSeller" component={BecomeSellerScreen} />
              <Stack.Screen name="AddProduct" component={AddProductScreen} />
              <Stack.Screen name="MarketplaceBrowse" component={MarketplaceScreen} />
            </>
          )}
        </Stack.Navigator>
        
        {/* Render CustomDrawer over everything if logged in/guest */}
        {(isAuthenticated || isGuest) && <CustomDrawer />}
      </View>
    </NavigationContainer>
  );
};
