import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Card, InfoRow, Screen, SectionTitle} from '../../conciergeKit/conciergePrimitives';
import {colors, typography} from '../../visualSystem/nightGoldPalette';
import {guideServices, skyCityGuide} from '../../precinctIntel/skyCityGuidebook';
import type {ServicesStackParamList} from '../../wayfinding/routeLedger';

type ServicesProps = NativeStackScreenProps<ServicesStackParamList, 'GuideDirectory'>;
type GuideHighlightProps = NativeStackScreenProps<ServicesStackParamList, 'GuideHighlight'>;

function getService(serviceId: string) {
  return guideServices.find(service => service.id === serviceId) || guideServices[0];
}

export function PrecinctServicesDirectory({navigation}: ServicesProps): React.JSX.Element {
  return (
    <Screen safeTop>
      <SectionTitle eyebrow="SkyCity Guide" title="Services & Highlights" />
      <Card>
        <Text style={styles.introTitle}>{skyCityGuide.name}</Text>
        <Text style={styles.description}>{skyCityGuide.summary}</Text>
      </Card>
      {guideServices.map(service => (
        <Pressable
          key={service.id}
          onPress={() => navigation.navigate('GuideHighlight', {serviceId: service.id})}>
          <Card style={styles.serviceCard}>
            <Text style={styles.serviceIcon}>{service.icon}</Text>
            <View style={styles.serviceCopy}>
              <Text style={styles.cardTitle}>{service.title}</Text>
              <Text style={styles.description}>{service.subtitle}</Text>
              <Text style={styles.location}>{service.location}</Text>
            </View>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

export function GuideHighlightArticle({route}: GuideHighlightProps): React.JSX.Element {
  const service = getService(route.params.serviceId);

  return (
    <Screen>
      <Card style={styles.heroCard}>
        <Text style={styles.heroIcon}>{service.icon}</Text>
        <Text style={styles.heroTitle}>{service.title}</Text>
        <Text style={styles.description}>{service.detail}</Text>
      </Card>
      <Card>
        <InfoRow label="Location" value={service.location} />
        <InfoRow label="Guide Source" value={service.sourceLabel} />
      </Card>
      <SectionTitle eyebrow="Useful Notes" title="Highlights" />
      {service.highlights.map(highlight => (
        <Card key={highlight} style={styles.highlightCard}>
          <Text style={styles.highlightMark}>•</Text>
          <Text style={styles.highlightText}>{highlight}</Text>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  introTitle: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 8,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  serviceIcon: {
    width: 44,
    textAlign: 'center',
    fontSize: 32,
  },
  serviceCopy: {
    flex: 1,
    gap: 6,
  },
  cardTitle: {
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '900',
  },
  description: {
    color: colors.muted,
    fontFamily: typography.text,
    fontSize: 14,
    lineHeight: 21,
  },
  location: {
    color: colors.primaryGold,
    fontFamily: typography.text,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  heroCard: {
    alignItems: 'center',
    gap: 10,
  },
  heroIcon: {
    fontSize: 54,
  },
  heroTitle: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    textAlign: 'center',
  },
  highlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  highlightMark: {
    color: colors.luxuryGold,
    fontSize: 28,
    lineHeight: 30,
  },
  highlightText: {
    flex: 1,
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
  },
});
