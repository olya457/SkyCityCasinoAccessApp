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
import {colors, shadow, spacing} from '../visualSystem/nightGoldPalette';
import SkyCityArrivalGate from '../journeys/arrival/SkyCityArrivalGate';
import PrecinctWelcomeCarousel from '../journeys/welcome/PrecinctWelcomeCarousel';
import PrecinctHub from '../journeys/home/PrecinctHub';
import DigitalGuideCard from '../journeys/home/DigitalGuideCard';
import {
  GuideHighlightArticle,
  PrecinctServicesDirectory,
} from '../journeys/guide/PrecinctServicesGuide';
import {
  ExperienceBoard,
  ExperienceDetailArticle,
  ExperiencePlanner,
  ExperienceSavedReceipt,
} from '../journeys/experiences/WhatsOnJourney';
import {
  ArrivalPlanner,
  ParkingBookingFlow,
  ParkingConfirmationNote,
} from '../journeys/visit/ArrivalParkingPlanner';
import {
  FederalDiningBoard,
  VenueDetailArticle,
} from '../journeys/dining/FederalDiningGuide';
import type {
  DiningStackParamList,
  EventsStackParamList,
  HomeStackParamList,
  MainTabParamList,
  ParkingStackParamList,
  RootStackParamList,
  ServicesStackParamList,
} from './routeLedger';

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
      <HomeStack.Screen name="PrecinctHome" component={PrecinctHub} options={{headerShown: false}} />
      <HomeStack.Screen name="DigitalGuideCard" component={DigitalGuideCard} options={{headerShown: false}} />
    </HomeStack.Navigator>
  );
}

function ServicesNavigator(): React.JSX.Element {
  return (
    <ServicesStack.Navigator screenOptions={stackOptions}>
      <ServicesStack.Screen name="GuideDirectory" component={PrecinctServicesDirectory} options={{headerShown: false}} />
      <ServicesStack.Screen
        name="GuideHighlight"
        component={GuideHighlightArticle}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
    </ServicesStack.Navigator>
  );
}

function EventsNavigator(): React.JSX.Element {
  return (
    <EventsStack.Navigator screenOptions={stackOptions}>
      <EventsStack.Screen name="ExperienceBoard" component={ExperienceBoard} options={{headerShown: false}} />
      <EventsStack.Screen
        name="ExperienceDetail"
        component={ExperienceDetailArticle}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
      <EventsStack.Screen
        name="ExperiencePlanner"
        component={ExperiencePlanner}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
      <EventsStack.Screen
        name="ExperienceSaved"
        component={ExperienceSavedReceipt}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
    </EventsStack.Navigator>
  );
}

function ParkingNavigator(): React.JSX.Element {
  return (
    <ParkingStack.Navigator screenOptions={stackOptions}>
      <ParkingStack.Screen name="ArrivalPlanner" component={ArrivalPlanner} options={{headerShown: false}} />
      <ParkingStack.Screen
        name="ParkingBooking"
        component={ParkingBookingFlow}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
      <ParkingStack.Screen
        name="ParkingConfirmation"
        component={ParkingConfirmationNote}
        options={({navigation}) => getDetailHeaderOptions(navigation)}
      />
    </ParkingStack.Navigator>
  );
}

function DiningNavigator(): React.JSX.Element {
  return (
    <DiningStack.Navigator screenOptions={stackOptions}>
      <DiningStack.Screen name="FederalDining" component={FederalDiningBoard} options={{headerShown: false}} />
      <DiningStack.Screen
        name="VenueDetail"
        component={VenueDetailArticle}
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

function ConciergeTabShell(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const bottom = Platform.OS === 'ios' ? spacing.tabBottom : Math.max(insets.bottom, spacing.tabBottom);

  return (
    <Tabs.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle:
          route.name === 'HomeTab' && getFocusedRouteNameFromRoute(route) === 'DigitalGuideCard'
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

function CityAccessRouter(): React.JSX.Element {
  return (
    <NavigationContainer theme={navigationTheme}>
      <RootStack.Navigator screenOptions={{headerShown: false, contentStyle: {backgroundColor: colors.black}}}>
        <RootStack.Screen name="ArrivalGate" component={SkyCityArrivalGate} />
        <RootStack.Screen name="WelcomeTour" component={PrecinctWelcomeCarousel} />
        <RootStack.Screen name="ConciergeTabs" component={ConciergeTabShell} />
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

export default CityAccessRouter;
