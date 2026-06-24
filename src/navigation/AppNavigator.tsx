import React from 'react';
import {Platform, Pressable, StyleSheet, Text, Vibration, View} from 'react-native';
import {
  NavigationContainer,
  DarkTheme,
  getFocusedRouteNameFromRoute,
} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import type {NativeStackNavigationOptions} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors, shadow, spacing} from '../constants/theme';
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import HomeScreen from '../screens/HomeScreen';
import GuestPassScreen from '../screens/GuestPassScreen';
import {
  ServiceDetailScreen,
  ServicesScreen,
} from '../screens/RoomRequestsScreen';
import {
  EventDetailScreen,
  EventReserveScreen,
  EventsScreen,
  EventSuccessScreen,
} from '../screens/EventsScreen';
import {
  ParkingDetailsScreen,
  ParkingReserveScreen,
  ParkingScreen,
} from '../screens/ParkingScreen';
import {
  DiningScreen,
  FoodDetailScreen,
} from '../screens/DiningScreen';
import type {
  DiningStackParamList,
  EventsStackParamList,
  HomeStackParamList,
  MainTabParamList,
  ParkingStackParamList,
  RootStackParamList,
  ServicesStackParamList,
} from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const ServicesStack = createNativeStackNavigator<ServicesStackParamList>();
const EventsStack = createNativeStackNavigator<EventsStackParamList>();
const ParkingStack = createNativeStackNavigator<ParkingStackParamList>();
const DiningStack = createNativeStackNavigator<DiningStackParamList>();

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.black,
    card: colors.black,
    primary: colors.luxuryGold,
    text: colors.text,
    border: 'transparent',
  },
};

const stackOptions = {
  headerStyle: {backgroundColor: colors.black},
  headerTintColor: colors.luxuryGold,
  headerTitleStyle: {color: colors.text, fontWeight: '800' as const},
  headerLargeTitle: false,
  headerLargeTitleStyle: {color: colors.text},
  headerShadowVisible: false,
  contentStyle: {backgroundColor: colors.black},
};

function HeaderBackButton({onPress}: {onPress: () => void}): React.JSX.Element {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Back"
      onPress={() => {
        Vibration.vibrate(8);
        onPress();
      }}
      style={({pressed}) => [styles.headerBackButton, pressed && styles.headerBackButtonPressed]}>
      <Text style={styles.headerBackEmoji}>⬅️</Text>
    </Pressable>
  );
}

function getDetailHeaderOptions(navigation: {
  canGoBack: () => boolean;
  goBack: () => void;
}): NativeStackNavigationOptions {
  return {
  title: '',
  headerTitle: '',
  headerBackVisible: false,
    headerLeft: () => (
      <HeaderBackButton
        onPress={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          }
        }}
      />
    ),
  };
}

function HomeNavigator(): React.JSX.Element {
  return (
    <HomeStack.Navigator screenOptions={stackOptions}>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} options={{headerShown: false}} />
      <HomeStack.Screen name="GuestPass" component={GuestPassScreen} options={{headerShown: false}} />
    </HomeStack.Navigator>
  );
}

function ServicesNavigator(): React.JSX.Element {
  return (
    <ServicesStack.Navigator screenOptions={stackOptions}>
      <ServicesStack.Screen name="ServicesMain" component={ServicesScreen} options={{headerShown: false}} />
      <ServicesStack.Screen
        name="ServiceDetail"
        component={ServiceDetailScreen}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
    </ServicesStack.Navigator>
  );
}

function EventsNavigator(): React.JSX.Element {
  return (
    <EventsStack.Navigator screenOptions={stackOptions}>
      <EventsStack.Screen name="EventsMain" component={EventsScreen} options={{headerShown: false}} />
      <EventsStack.Screen
        name="EventDetail"
        component={EventDetailScreen}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
      <EventsStack.Screen
        name="EventReserve"
        component={EventReserveScreen}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
      <EventsStack.Screen
        name="EventSuccess"
        component={EventSuccessScreen}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
    </EventsStack.Navigator>
  );
}

function ParkingNavigator(): React.JSX.Element {
  return (
    <ParkingStack.Navigator screenOptions={stackOptions}>
      <ParkingStack.Screen name="ParkingMain" component={ParkingScreen} options={{headerShown: false}} />
      <ParkingStack.Screen
        name="ParkingReserve"
        component={ParkingReserveScreen}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
      <ParkingStack.Screen
        name="ParkingDetails"
        component={ParkingDetailsScreen}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
    </ParkingStack.Navigator>
  );
}

function DiningNavigator(): React.JSX.Element {
  return (
    <DiningStack.Navigator screenOptions={stackOptions}>
      <DiningStack.Screen name="DiningMain" component={DiningScreen} options={{headerShown: false}} />
      <DiningStack.Screen
        name="FoodDetail"
        component={FoodDetailScreen}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
    </DiningStack.Navigator>
  );
}

function TabIcon({focused, emoji}: {focused: boolean; emoji: string}): React.JSX.Element {
  return (
    <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
      <Text style={styles.tabEmoji}>{emoji}</Text>
    </View>
  );
}

function HomeTabIcon({focused}: {focused: boolean}): React.JSX.Element {
  return <TabIcon focused={focused} emoji="🏨" />;
}

function ServicesTabIcon({focused}: {focused: boolean}): React.JSX.Element {
  return <TabIcon focused={focused} emoji="🛎️" />;
}

function EventsTabIcon({focused}: {focused: boolean}): React.JSX.Element {
  return <TabIcon focused={focused} emoji="🎟️" />;
}

function ParkingTabIcon({focused}: {focused: boolean}): React.JSX.Element {
  return <TabIcon focused={focused} emoji="🅿️" />;
}

function DiningTabIcon({focused}: {focused: boolean}): React.JSX.Element {
  return <TabIcon focused={focused} emoji="🍽️" />;
}

function MainTabs(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const bottom = Platform.OS === 'ios' ? spacing.tabBottom : Math.max(insets.bottom, spacing.tabBottom);

  return (
    <Tabs.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle:
          route.name === 'HomeTab' && getFocusedRouteNameFromRoute(route) === 'GuestPass'
            ? styles.tabBarHidden
            : [styles.tabBar, {bottom}],
        tabBarItemStyle: styles.tabItem,
        tabBarAccessibilityLabel: route.name,
      })}>
      <Tabs.Screen name="HomeTab" component={HomeNavigator} options={{title: 'Home', tabBarIcon: HomeTabIcon}} />
      <Tabs.Screen name="ServicesTab" component={ServicesNavigator} options={{title: 'Services', tabBarIcon: ServicesTabIcon}} />
      <Tabs.Screen name="EventsTab" component={EventsNavigator} options={{title: 'Explore', tabBarIcon: EventsTabIcon}} />
      <Tabs.Screen name="ParkingTab" component={ParkingNavigator} options={{title: 'Visit', tabBarIcon: ParkingTabIcon}} />
      <Tabs.Screen name="DiningTab" component={DiningNavigator} options={{title: 'Dining', tabBarIcon: DiningTabIcon}} />
    </Tabs.Navigator>
  );
}

function AppNavigator(): React.JSX.Element {
  return (
    <NavigationContainer theme={navigationTheme}>
      <RootStack.Navigator screenOptions={{headerShown: false, contentStyle: {backgroundColor: colors.black}}}>
        <RootStack.Screen name="Splash" component={SplashScreen} />
        <RootStack.Screen name="Onboarding" component={OnboardingScreen} />
        <RootStack.Screen name="MainTabs" component={MainTabs} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  headerBackButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(18, 18, 18, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255, 213, 74, 0.54)',
  },
  headerBackButtonPressed: {
    backgroundColor: 'rgba(231, 169, 0, 0.22)',
    transform: [{scale: 0.96}],
  },
  headerBackEmoji: {
    fontSize: 22,
  },
  tabBar: {
    position: 'absolute',
    left: 18,
    right: 18,
    height: 72,
    borderRadius: 28,
    backgroundColor: 'rgba(18, 18, 18, 0.96)',
    borderTopWidth: 1,
    borderWidth: 1,
    borderColor: colors.line,
    paddingTop: 10,
    paddingBottom: 10,
    ...shadow,
  },
  tabBarHidden: {
    display: 'none',
  },
  tabItem: {
    height: 52,
  },
  tabIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabIconActive: {
    backgroundColor: 'rgba(231, 169, 0, 0.22)',
    borderColor: 'rgba(255, 213, 74, 0.36)',
  },
  tabEmoji: {
    fontSize: 22,
  },
});

export default AppNavigator;
