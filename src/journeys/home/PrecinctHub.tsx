import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {assets} from '../../mediaVault/assetManifest';
import {colors, typography} from '../../visualSystem/nightGoldPalette';
import {Button, Card, HeroImage, InfoRow, QRPattern, Screen, SectionTitle} from '../../conciergeKit/conciergePrimitives';
import {guideServices, skyCityGuide} from '../../precinctIntel/skyCityGuidebook';
import type {HomeStackParamList} from '../../wayfinding/routeLedger';

type Props = NativeStackScreenProps<HomeStackParamList, 'PrecinctHome'>;

function PrecinctHub({navigation}: Props): React.JSX.Element {
  return (
    <Screen safeTop>
      <HeroImage image={assets.hotel.verticalTower} height={264}>
        <Text style={styles.heroTitle}>SkyCity Auckland</Text>
        <Text style={styles.heroSubtitle}>Casino, Sky Tower, hotels, dining and city experiences in one precinct.</Text>
        <Button title="Open Guide Card" onPress={() => navigation.navigate('DigitalGuideCard')} style={styles.heroButton} />
      </HeroImage>

      <SectionTitle eyebrow="Visitor Essentials" title="Guide Card" />
      <Card style={styles.qrCard}>
        <View style={styles.qrInfo}>
          <View style={styles.guideRow}>
            <Text style={styles.guideLabel}>Name</Text>
            <Text style={styles.guideValue}>{skyCityGuide.name}</Text>
          </View>
          <View style={styles.guideRow}>
            <Text style={styles.guideLabel}>Address</Text>
            <Text style={styles.guideValue}>{skyCityGuide.address}</Text>
          </View>
          <View style={styles.guideRow}>
            <Text style={styles.guideLabel}>Casino Note</Text>
            <Text style={styles.guideValue}>{skyCityGuide.ageNote}</Text>
          </View>
        </View>
        <View style={styles.qrFooter}>
          <View style={styles.statusPill}>
            <Text style={styles.statusText}>Travel Guide</Text>
          </View>
          <QRPattern size={132} />
        </View>
      </Card>

      <SectionTitle eyebrow="At a Glance" title="What You’ll Find" />
      <Card>
        <InfoRow label="Sky Tower" value="Views, SkyBar, SkyJump, SkyWalk" />
        <InfoRow label="Casino" value="Gaming areas are R20" />
        <InfoRow label="Hotels" value="SkyCity Hotel, The Grand, Horizon" />
        <InfoRow label="Dining" value="Restaurants, bars and Federal Street" />
        <InfoRow label="Parking" value="Car park access from Nelson Street" />
      </Card>

      <SectionTitle eyebrow="Featured Services" title="Explore Next" />
      {guideServices.slice(0, 3).map(service => (
        <Card key={service.id} style={styles.featureCard}>
          <Text style={styles.featureIcon}>{service.icon}</Text>
          <View style={styles.featureCopy}>
            <Text style={styles.featureTitle}>{service.title}</Text>
            <Text style={styles.featureDescription}>{service.subtitle}</Text>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroTitle: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 30,
    lineHeight: 35,
    fontWeight: '900',
  },
  heroSubtitle: {
    color: colors.muted,
    fontFamily: typography.text,
    fontSize: 15,
    lineHeight: 21,
  },
  heroButton: {
    alignSelf: 'flex-start',
    minWidth: 180,
  },
  qrCard: {
    gap: 16,
    borderColor: 'rgba(255, 213, 74, 0.5)',
  },
  qrInfo: {},
  guideRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  guideLabel: {
    width: 116,
    color: colors.muted,
    fontFamily: typography.text,
    fontSize: 14,
  },
  guideValue: {
    flex: 1,
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '800',
    textAlign: 'right',
  },
  qrFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  statusPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(52, 199, 89, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(52, 199, 89, 0.32)',
  },
  statusText: {
    color: colors.luxuryGold,
    fontFamily: typography.text,
    fontSize: 12,
    fontWeight: '800',
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  featureIcon: {
    width: 42,
    textAlign: 'center',
    fontSize: 30,
  },
  featureCopy: {
    flex: 1,
    gap: 4,
  },
  featureTitle: {
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 17,
    fontWeight: '900',
  },
  featureDescription: {
    color: colors.muted,
    fontFamily: typography.text,
    fontSize: 14,
    lineHeight: 20,
  },
});

export default PrecinctHub;
