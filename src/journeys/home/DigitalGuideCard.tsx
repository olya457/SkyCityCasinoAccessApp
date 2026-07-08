import React, {useState} from 'react';
import {
  Alert,
  NativeModules,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  Vibration,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Button, QRPattern} from '../../conciergeKit/conciergePrimitives';
import {colors, spacing, typography} from '../../visualSystem/nightGoldPalette';
import {skyCityGuide} from '../../precinctIntel/skyCityGuidebook';
import type {HomeStackParamList} from '../../wayfinding/routeLedger';

type Props = NativeStackScreenProps<HomeStackParamList, 'DigitalGuideCard'>;

type BrightnessModule = {
  setBrightness?: (value: number) => Promise<void> | void;
};

function DigitalGuideCard({navigation}: Props): React.JSX.Element {
  const [boosted, setBoosted] = useState(false);
  const insets = useSafeAreaInsets();
  const top = Platform.OS === 'android' ? Math.max(insets.top, 30) : insets.top;
  const bottom = Platform.OS === 'android' ? Math.max(insets.bottom, 30) : insets.bottom;

  const increaseBrightness = async () => {
    Vibration.vibrate(8);
    setBoosted(true);
    const brightness = NativeModules.ScreenBrightness as BrightnessModule | undefined;
    if (brightness?.setBrightness) {
      await brightness.setBrightness(1);
      return;
    }
    Alert.alert('Brightness', 'Set your screen brightness to maximum before scanning this guide card.');
  };

  return (
    <View style={styles.root}>
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {paddingTop: top + 20, paddingBottom: bottom + 28},
        ]}>
        <View style={styles.passArea}>
          <View style={[styles.qrFrame, boosted && styles.qrFrameBoosted]}>
            <QRPattern size={270} dark={colors.black} light={colors.text} accent={colors.black} />
          </View>
          <View style={styles.details}>
            <Text style={styles.name}>{skyCityGuide.name}</Text>
            <Text style={styles.detail}>{skyCityGuide.address}</Text>
            <Text style={styles.detail}>{skyCityGuide.phone}</Text>
            <Text style={styles.detail}>{skyCityGuide.ageNote}</Text>
          </View>
          {boosted ? <Text style={styles.boostText}>Brightness boosted for scanning</Text> : null}
        </View>
        <View style={styles.actions}>
          <Button title={boosted ? 'Brightness Boosted' : 'Increase Brightness'} onPress={increaseBrightness} />
          <Button title="Close Card" onPress={() => navigation.goBack()} variant="secondary" />
        </View>
      </ScrollView>
    </View>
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
    justifyContent: 'center',
    gap: 24,
  },
  passArea: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 20,
  },
  qrFrame: {
    borderRadius: 12,
    backgroundColor: colors.text,
  },
  qrFrameBoosted: {
    shadowColor: colors.text,
    shadowOpacity: 0.72,
    shadowRadius: 34,
    shadowOffset: {width: 0, height: 0},
    elevation: 18,
    transform: [{scale: 1.02}],
  },
  details: {
    alignItems: 'center',
    gap: 5,
  },
  name: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 24,
    fontWeight: '900',
  },
  detail: {
    color: colors.muted,
    fontFamily: typography.text,
    fontSize: 14,
  },
  boostText: {
    color: colors.luxuryGold,
    fontFamily: typography.text,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  actions: {
    gap: 10,
  },
});

export default DigitalGuideCard;
