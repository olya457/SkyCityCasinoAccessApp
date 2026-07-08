import React, {useEffect, useRef} from 'react';
import {
  Animated,
  Image,
  ImageBackground,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {assets} from '../../mediaVault/assetManifest';
import {colors, typography} from '../../visualSystem/nightGoldPalette';
import {getStoredItem, storageKeys} from '../../localMemory/deviceVault';
import type {RootStackParamList} from '../../wayfinding/routeLedger';

type Props = NativeStackScreenProps<RootStackParamList, 'ArrivalGate'>;

function SkyCityArrivalGate({navigation}: Props): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const glow = useRef(new Animated.Value(0.48)).current;
  const scale = useRef(new Animated.Value(0.94)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.loop(
        Animated.sequence([
          Animated.timing(glow, {toValue: 1, duration: 1300, useNativeDriver: true}),
          Animated.timing(glow, {toValue: 0.48, duration: 1300, useNativeDriver: true}),
        ]),
      ),
      Animated.spring(scale, {toValue: 1, useNativeDriver: true, friction: 6}),
    ]).start();

    const timer = setTimeout(async () => {
      const seen = await getStoredItem(storageKeys.onboardingSeen, false);
      navigation.replace(seen ? 'ConciergeTabs' : 'WelcomeTour');
    }, 5000);

    return () => clearTimeout(timer);
  }, [glow, navigation, scale]);

  const top = Platform.OS === 'android' ? Math.max(insets.top, 30) : insets.top;
  const bottom = Platform.OS === 'android' ? Math.max(insets.bottom, 30) : insets.bottom;

  return (
    <ImageBackground source={assets.splashBackground} resizeMode="cover" style={[styles.root, {paddingTop: top, paddingBottom: bottom}]}>
      <View style={styles.scrim} />
      <Animated.View
        style={[
          styles.glow,
          {
            opacity: glow,
            transform: [
              {
                scale: glow.interpolate({
                  inputRange: [0.48, 1],
                  outputRange: [0.92, 1.08],
                }),
              },
            ],
          },
        ]}
      />
      <Animated.View style={[styles.logoWrap, {transform: [{scale}]}]}>
        <Image source={assets.logo} resizeMode="contain" style={styles.logo} />
      </Animated.View>
      <Text style={styles.title}>Sky City Casino</Text>
      <Text style={styles.subtitle}>Travel Guide</Text>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.black,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.16)',
  },
  glow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(255, 213, 74, 0.22)',
    shadowColor: colors.luxuryGold,
    shadowOpacity: 0.9,
    shadowRadius: 36,
    shadowOffset: {width: 0, height: 0},
  },
  logoWrap: {
    width: 206,
    height: 206,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 10, 10, 0.48)',
    borderWidth: 1,
    borderColor: 'rgba(255, 213, 74, 0.38)',
  },
  logo: {
    width: 178,
    height: 178,
  },
  title: {
    marginTop: 22,
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 6,
    color: colors.luxuryGold,
    fontFamily: typography.text,
    fontSize: 16,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0,
  },
});

export default SkyCityArrivalGate;
