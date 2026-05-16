import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import OnBoardingScreen from '../screens/OnBoardingScreen';
import DashboardScreen from '../screens/DashboardScreen';
import AuthScreen from '../screens/AuthScreen';
import AddTransactionScreen from '../screens/AddTransactionScreen';
import TransactionHistoryScreen from '../screens/TransactionHistoryScreen';
import StatsScreen from '../screens/StatsScreen';
import SavingScreen from '../screens/SavingScreen';
import AddSavingGoalScreen from '../screens/AddSavingGoalScreen';
import MobileMoneyScreen from '../screens/MobileMoneyScreen';
import BottomTabBar from '../components/dashboard/BottomTabBar';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
      />

      <Tab.Screen
        name="Statistics"
        component={StatsScreen}
      />

      <Tab.Screen
        name="TransactionHistory"
        component={TransactionHistoryScreen}
      />

      <Tab.Screen
        name="Saving"
        component={SavingScreen}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>

        <Stack.Screen
          name="OnBoarding"
          component={OnBoardingScreen}
        />

        <Stack.Screen
          name="Auth"
          component={AuthScreen}
        />

        <Stack.Screen
          name="MainApp"
          component={MainTabs}
        />

        <Stack.Screen
          name="AddTransaction"
          component={AddTransactionScreen}
        />

        <Stack.Screen
          name="AddSavingGoal"
          component={AddSavingGoalScreen}
        />

        <Stack.Screen 
        name="MobileMoney" 
        component={MobileMoneyScreen} 
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}