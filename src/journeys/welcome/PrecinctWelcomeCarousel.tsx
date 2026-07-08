import React, {useState} from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  Vibration,
  View,
  useWindowDimensions,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {onboardingSlides} from '../../precinctIntel/skyCityGuidebook';
import {colors, spacing, typography} from '../../visualSystem/nightGoldPalette';
import {Button} from '../../conciergeKit/conciergePrimitives';
import {setStoredItem, storageKeys} from '../../localMemory/deviceVault';
import type {RootStackParamList} from '../../wayfinding/routeLedger';

type Props = NativeStackScreenProps<RootStackParamList, 'WelcomeTour'>;

function PrecinctWelcomeCarousel({navigation}: Props): React.JSX.Element {
  const [index, setIndex] = useState(0);
  const insets = useSafeAreaInsets();
  const {height, width} = useWindowDimensions();
  const slide = onboardingSlides[index];
  const isFinal = index === onboardingSlides.length - 1;
  const compact = width < 360 || height < 700;
  const imageHeight = Math.min(width - spacing.screenX * 2, compact ? 292 : 356);
  const top = Platform.OS === 'android' ? Math.max(insets.top, 30) : insets.top;
  const bottom = Platform.OS === 'android' ? Math.max(insets.bottom, 30) : insets.bottom;

  const finish = async () => {
    Vibration.vibrate(8);
    await setStoredItem(storageKeys.onboardingSeen, true);
    navigation.reset({index: 0, routes: [{name: 'ConciergeTabs'}]});
  };

  const next = () => {
    Vibration.vibrate(8);
    if (isFinal) {
      finish();
      return;
    }
    setIndex(current => current + 1);
  };

  return (
    <ScrollView
      bounces={false}
      showsVerticalScrollIndicator={false}
      style={styles.root}
      contentContainerStyle={[styles.content, {paddingTop: top + 10, paddingBottom: bottom + 18}]}>
      <View style={[styles.imageFrame, {height: imageHeight}]}>
        <Image source={slide.image} resizeMode="cover" style={styles.image} />
      </View>
      <View style={[styles.body, compact && styles.bodyCompact]}>
        <View style={styles.dots}>
          {onboardingSlides.map((item, dotIndex) => (
            <Pressable
              key={item.key}
              onPress={() => setIndex(dotIndex)}
              style={[styles.dot, dotIndex === index && styles.dotActive]}
            />
          ))}
        </View>
        <Text style={[styles.title, compact && styles.titleCompact]}>{slide.title}</Text>
        <Text style={styles.description}>{slide.description}</Text>
        <View style={styles.actions}>
          <Button title={isFinal ? 'Get Started' : 'Continue'} onPress={next} />
          <Button title="Skip" onPress={finish} variant="secondary" />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.black,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.screenX,
    gap: 18,
    justifyContent: 'center',
  },
  imageFrame: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: spacing.radius,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(255, 213, 74, 0.18)',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  body: {
    gap: 16,
  },
  bodyCompact: {
    gap: 12,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    height: 6,
    width: 22,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  dotActive: {
    width: 38,
    backgroundColor: colors.luxuryGold,
  },
  title: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 34,
    lineHeight: 39,
    fontWeight: '900',
  },
  titleCompact: {
    fontSize: 30,
    lineHeight: 35,
  },
  description: {
    color: colors.muted,
    fontFamily: typography.text,
    fontSize: 16,
    lineHeight: 23,
  },
  actions: {
    gap: 10,
  },
});

export default PrecinctWelcomeCarousel;
