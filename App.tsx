import React from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {enableScreens} from 'react-native-screens';
import CityAccessRouter from './src/wayfinding/CityAccessRouter';
import {colors} from './src/visualSystem/nightGoldPalette';

enableScreens();

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.black} />
      <CityAccessRouter />
    </SafeAreaProvider>
  );
}

export default App;
