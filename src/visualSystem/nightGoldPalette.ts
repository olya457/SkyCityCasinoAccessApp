import {Platform} from 'react-native';

export const colors = {
  primaryGold: '#E7A900',
  luxuryGold: '#FFD54A',
  premiumYellow: '#F5C842',
  black: '#0A0A0A',
  surface: '#121212',
  card: '#1A1A1A',
  text: '#FFFFFF',
  muted: '#BDBDBD',
  success: '#34C759',
  warning: '#FFCC00',
  error: '#FF453A',
  blue: '#0A84FF',
  line: 'rgba(255, 213, 74, 0.24)',
  glass: 'rgba(26, 26, 26, 0.78)',
};

export const spacing = {
  screenX: 20,
  radius: 8,
  tabBottom: Platform.OS === 'ios' ? 20 : 30,
  androidInset: 30,
};

export const typography = {
  display: Platform.select({ios: 'System', android: 'sans-serif'}) || 'System',
  text: Platform.select({ios: 'System', android: 'sans-serif'}) || 'System',
};

export const shadow = {
  shadowColor: '#000000',
  shadowOpacity: 0.28,
  shadowRadius: 18,
  shadowOffset: {width: 0, height: 12},
  elevation: 10,
};
