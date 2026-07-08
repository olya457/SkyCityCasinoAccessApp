import React, {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  Card,
  InfoRow,
  InlineImage,
  Screen,
  SectionTitle,
  SegmentedControl,
} from '../../conciergeKit/conciergePrimitives';
import {colors, typography} from '../../visualSystem/nightGoldPalette';
import {diningCategories, diningVenues} from '../../precinctIntel/skyCityGuidebook';
import type {DiningStackParamList} from '../../wayfinding/routeLedger';
import type {DiningVenue} from '../../domainLedger/guideModels';

type DiningProps = NativeStackScreenProps<DiningStackParamList, 'FederalDining'>;
type DetailProps = NativeStackScreenProps<DiningStackParamList, 'VenueDetail'>;
type DiningCategory = (typeof diningCategories)[number];

function getVenue(venueId: string): DiningVenue {
  return diningVenues.find(item => item.id === venueId) || diningVenues[0];
}

export function FederalDiningBoard({navigation}: DiningProps): React.JSX.Element {
  const [category, setCategory] = useState<DiningCategory>('Restaurants');
  const visibleItems = diningVenues.filter(item => item.category === category);

  return (
    <Screen safeTop>
      <SectionTitle eyebrow="SkyCity Food Guide" title="Dining & Bars" />
      <Card>
        <Text style={styles.introTitle}>Browse what’s available</Text>
        <Text style={styles.description}>
          This guide shows restaurants, bars and sweet stops around SkyCity and Federal Street. Use it to plan where to eat before booking directly with the venue.
        </Text>
      </Card>
      <SegmentedControl values={diningCategories} selected={category} onChange={setCategory} />
      {visibleItems.map(venue => (
        <Pressable
          key={venue.id}
          onPress={() => navigation.navigate('VenueDetail', {dishId: venue.id})}>
          <Card style={styles.foodCard}>
            <InlineImage image={venue.image} height={168} />
            <View style={styles.foodCopy}>
              <Text style={styles.foodTitle}>{venue.name}</Text>
              <Text style={styles.meta}>{venue.location} • {venue.mood}</Text>
              <Text style={styles.description}>{venue.description}</Text>
              <Text style={styles.openHint}>View guide details</Text>
            </View>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

export function VenueDetailArticle({route}: DetailProps): React.JSX.Element {
  const venue = getVenue(route.params.dishId);

  return (
    <Screen>
      <InlineImage image={venue.image} height={270} />
      <SectionTitle eyebrow={venue.category} title={venue.name} />
      <Card>
        <InfoRow label="Location" value={venue.location} />
        <InfoRow label="Best For" value={venue.mood} />
        <Text style={styles.detailText}>{venue.description}</Text>
      </Card>
      <SectionTitle eyebrow="Plan Notes" title="Highlights" />
      {venue.highlights.map(highlight => (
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
    fontSize: 21,
    fontWeight: '900',
    marginBottom: 8,
  },
  foodCard: {
    padding: 10,
    gap: 12,
  },
  foodCopy: {
    gap: 8,
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  foodTitle: {
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '900',
  },
  meta: {
    color: colors.primaryGold,
    fontFamily: typography.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
  },
  description: {
    color: colors.muted,
    fontFamily: typography.text,
    fontSize: 14,
    lineHeight: 21,
  },
  openHint: {
    color: colors.luxuryGold,
    fontFamily: typography.text,
    fontSize: 13,
    fontWeight: '900',
  },
  detailText: {
    marginTop: 12,
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 15,
    lineHeight: 22,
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
