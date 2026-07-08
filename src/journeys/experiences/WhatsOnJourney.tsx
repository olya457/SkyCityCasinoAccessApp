import React, {useMemo, useState} from 'react';
import {Alert, Pressable, StyleSheet, Text, Vibration, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Button, Card, HeroImage, InfoRow, Screen, SectionTitle} from '../../conciergeKit/conciergePrimitives';
import {colors, typography} from '../../visualSystem/nightGoldPalette';
import {eventList} from '../../precinctIntel/skyCityGuidebook';
import {getStoredItem, setStoredItem, storageKeys} from '../../localMemory/deviceVault';
import type {EventsStackParamList} from '../../wayfinding/routeLedger';
import type {EventReservation} from '../../domainLedger/guideModels';

type EventsProps = NativeStackScreenProps<EventsStackParamList, 'ExperienceBoard'>;
type ExperienceDetailProps = NativeStackScreenProps<EventsStackParamList, 'ExperienceDetail'>;
type ExperiencePlannerProps = NativeStackScreenProps<EventsStackParamList, 'ExperiencePlanner'>;
type ExperienceSavedProps = NativeStackScreenProps<EventsStackParamList, 'ExperienceSaved'>;
type PlanField = 'guestCount' | 'notes';
type KeyboardMode = 'numeric' | 'text';

const textKeyboardRows = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
  ['.', ',', '-', "'", '⌫'],
];

const numericKeyboardRows = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['Clear', '0', '⌫'],
];

function getEvent(eventId: string) {
  return eventList.find(event => event.id === eventId) || eventList[0];
}

function PlanInput({
  label,
  value,
  placeholder,
  active,
  multiline,
  onPress,
}: {
  label: string;
  value: string;
  placeholder: string;
  active: boolean;
  multiline?: boolean;
  onPress: () => void;
}): React.JSX.Element {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        Vibration.vibrate(8);
        onPress();
      }}
      style={({pressed}) => [
        styles.planInput,
        multiline && styles.planInputMultiline,
        active && styles.planInputActive,
        pressed && styles.planInputPressed,
      ]}>
      <Text style={styles.planInputLabel}>{label}</Text>
      <Text
        numberOfLines={multiline ? 4 : 1}
        style={[styles.planInputValue, !value && styles.planInputPlaceholder]}>
        {value || placeholder}
      </Text>
    </Pressable>
  );
}

function CompactKeyboard({
  mode,
  onKey,
  onBackspace,
  onClear,
  onSpace,
  onDone,
}: {
  mode: KeyboardMode;
  onKey: (key: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onSpace: () => void;
  onDone: () => void;
}): React.JSX.Element {
  const rows = mode === 'numeric' ? numericKeyboardRows : textKeyboardRows;

  const press = (action: () => void) => {
    Vibration.vibrate(6);
    action();
  };

  return (
    <Card style={styles.keyboard}>
      <View style={styles.keyboardHeader}>
        <Text style={styles.keyboardTitle}>{mode === 'numeric' ? 'Group Size' : 'Plan Notes'}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Done"
          onPress={() => press(onDone)}
          style={({pressed}) => [styles.keyboardDoneTop, pressed && styles.keyboardKeyPressed]}>
          <Text style={styles.keyboardDoneTopText}>Done</Text>
        </Pressable>
      </View>
      {rows.map((row, index) => (
        <View key={`${mode}-${index}`} style={styles.keyboardRow}>
          {row.map(key => {
            const isWide = key === 'Clear' || key === '⌫';
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={key === '⌫' ? 'Backspace' : key}
                key={key}
                onPress={() => {
                  if (key === '⌫') {
                    press(onBackspace);
                    return;
                  }
                  if (key === 'Clear') {
                    press(onClear);
                    return;
                  }
                  press(() => onKey(mode === 'text' ? key.toLowerCase() : key));
                }}
                style={({pressed}) => [
                  styles.keyboardKey,
                  isWide && styles.keyboardWideKey,
                  pressed && styles.keyboardKeyPressed,
                ]}>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={styles.keyboardKeyText}>
                  {key}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
      {mode === 'text' ? (
        <View style={styles.keyboardRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Space"
            onPress={() => press(onSpace)}
            style={({pressed}) => [styles.keyboardSpaceKey, pressed && styles.keyboardKeyPressed]}>
            <Text style={styles.keyboardKeyText}>Space</Text>
          </Pressable>
        </View>
      ) : null}
    </Card>
  );
}

export function ExperienceBoard({navigation}: EventsProps): React.JSX.Element {
  return (
    <Screen safeTop>
      <SectionTitle eyebrow="SkyCity Auckland" title="Explore & What’s On" />
      {eventList.map(event => (
        <Pressable
          key={event.id}
          onPress={() => navigation.navigate('ExperienceDetail', {eventId: event.id})}>
          <Card style={styles.eventCard}>
            <HeroImage image={event.image} height={172}>
              <Text style={styles.eventEmoji}>{event.emoji}</Text>
            </HeroImage>
            <View style={styles.eventCopy}>
              <Text style={styles.cardTitle}>{event.title}</Text>
              <Text style={styles.cardMeta}>{event.date} • {event.time}</Text>
              <Text style={styles.cardDescription}>{event.shortDescription}</Text>
              <Button
                title="Save to Plan"
                onPress={() => navigation.navigate('ExperiencePlanner', {eventId: event.id})}
                style={styles.inlineButton}
              />
            </View>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

export function ExperienceDetailArticle({navigation, route}: ExperienceDetailProps): React.JSX.Element {
  const event = getEvent(route.params.eventId);

  return (
    <Screen>
      <HeroImage image={event.image} height={320}>
        <Text style={styles.heroEmoji}>{event.emoji}</Text>
        <Text style={styles.heroTitle}>{event.title}</Text>
        <Text style={styles.heroMeta}>{event.date} • {event.time}</Text>
      </HeroImage>
      <Card>
        <InfoRow label="Location" value={event.location} />
        <InfoRow label="Availability" value={event.date} />
        <InfoRow label="Suggested Time" value={event.time} />
      </Card>
      <Card>
        <Text style={styles.description}>{event.description}</Text>
      </Card>
      <Button title="Save to Travel Plan" onPress={() => navigation.navigate('ExperiencePlanner', {eventId: event.id})} />
    </Screen>
  );
}

export function ExperiencePlanner({navigation, route}: ExperiencePlannerProps): React.JSX.Element {
  const event = getEvent(route.params.eventId);
  const [guestCount, setGuestCount] = useState('2');
  const [notes, setNotes] = useState('');
  const [activeField, setActiveField] = useState<PlanField | null>(null);

  const updateGuestCount = (value: string) => {
    setGuestCount(value.replace(/[^0-9]/g, '').slice(0, 2));
  };

  const addKeyboardValue = (key: string) => {
    if (activeField === 'guestCount') {
      updateGuestCount(`${guestCount}${key}`);
      return;
    }
    if (activeField === 'notes') {
      setNotes(value => `${value}${key}`.slice(0, 160));
    }
  };

  const backspaceKeyboardValue = () => {
    if (activeField === 'guestCount') {
      updateGuestCount(guestCount.slice(0, -1));
      return;
    }
    if (activeField === 'notes') {
      setNotes(value => value.slice(0, -1));
    }
  };

  const clearKeyboardValue = () => {
    if (activeField === 'guestCount') {
      updateGuestCount('');
      return;
    }
    if (activeField === 'notes') {
      setNotes('');
    }
  };

  const addKeyboardSpace = () => {
    if (activeField === 'notes') {
      setNotes(value => `${value} `.slice(0, 160));
    }
  };

  const confirm = async () => {
    const count = Math.max(1, Number.parseInt(guestCount, 10) || 1);
    if (count > 20) {
      Alert.alert('Group size', 'Please keep a saved plan group to 20 people or fewer.');
      return;
    }
    const existing = await getStoredItem<EventReservation[]>(storageKeys.eventReservations, []);
    const reservation: EventReservation = {
      id: `EV-${Date.now()}`,
      eventId: event.id,
      eventName: event.title,
      date: event.date,
      time: event.time,
      guestCount: count,
      notes: notes.trim(),
    };
    await setStoredItem(storageKeys.eventReservations, [...existing, reservation]);
    navigation.replace('ExperienceSaved', {reservationId: reservation.id});
  };

  return (
    <Screen>
      <SectionTitle eyebrow="Save to Plan" title={event.title} />
      <Card>
        <InfoRow label="Location" value={event.location} />
        <InfoRow label="Availability" value={event.date} />
        <InfoRow label="Suggested Time" value={event.time} />
      </Card>
      <PlanInput
        label="Group Size"
        value={guestCount}
        placeholder="People in your group"
        active={activeField === 'guestCount'}
        onPress={() => setActiveField('guestCount')}
      />
      <PlanInput
        label="Plan Notes"
        value={notes}
        placeholder="Plan notes"
        multiline
        active={activeField === 'notes'}
        onPress={() => setActiveField('notes')}
      />
      {activeField ? (
        <CompactKeyboard
          mode={activeField === 'guestCount' ? 'numeric' : 'text'}
          onKey={addKeyboardValue}
          onBackspace={backspaceKeyboardValue}
          onClear={clearKeyboardValue}
          onSpace={addKeyboardSpace}
          onDone={() => setActiveField(null)}
        />
      ) : null}
      <Button title="Save Experience" onPress={confirm} />
    </Screen>
  );
}

export function ExperienceSavedReceipt({route}: ExperienceSavedProps): React.JSX.Element {
  const [reservations, setReservations] = useState<EventReservation[]>([]);

  React.useEffect(() => {
    getStoredItem<EventReservation[]>(storageKeys.eventReservations, []).then(setReservations);
  }, []);

  const reservation = useMemo(
    () => reservations.find(item => item.id === route.params.reservationId),
    [reservations, route.params.reservationId],
  );

  return (
    <Screen>
      <Card style={styles.successCard}>
        <Text style={styles.successIcon}>✨</Text>
        <Text style={styles.successTitle}>Saved to Travel Plan</Text>
        <Text style={styles.cardDescription}>This SkyCity experience is saved on this device.</Text>
      </Card>
      {reservation ? (
        <Card>
          <InfoRow label="Plan Number" value={reservation.id} />
          <InfoRow label="Experience" value={reservation.eventName} />
          <InfoRow label="Availability" value={reservation.date} />
          <InfoRow label="Suggested Time" value={reservation.time} />
          <InfoRow label="Group Size" value={`${reservation.guestCount}`} />
          <InfoRow label="Status" value="Saved" />
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  planInput: {
    minHeight: 78,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    paddingHorizontal: 18,
    paddingVertical: 14,
    justifyContent: 'center',
    gap: 8,
  },
  planInputMultiline: {
    minHeight: 116,
    justifyContent: 'flex-start',
  },
  planInputActive: {
    borderColor: 'rgba(255, 213, 74, 0.78)',
    backgroundColor: 'rgba(231, 169, 0, 0.12)',
  },
  planInputPressed: {
    transform: [{scale: 0.99}],
  },
  planInputLabel: {
    color: colors.primaryGold,
    fontFamily: typography.text,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  planInputValue: {
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
  },
  planInputPlaceholder: {
    color: 'rgba(189, 189, 189, 0.58)',
    fontWeight: '600',
  },
  keyboard: {
    gap: 8,
    padding: 10,
    backgroundColor: 'rgba(18, 18, 18, 0.98)',
  },
  keyboardHeader: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 4,
  },
  keyboardTitle: {
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 15,
    fontWeight: '900',
  },
  keyboardDoneTop: {
    minWidth: 74,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryGold,
    paddingHorizontal: 14,
  },
  keyboardDoneTopText: {
    color: colors.black,
    fontFamily: typography.text,
    fontSize: 13,
    fontWeight: '900',
  },
  keyboardRow: {
    flexDirection: 'row',
    gap: 5,
  },
  keyboardKey: {
    flex: 1,
    minWidth: 0,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 213, 74, 0.22)',
  },
  keyboardWideKey: {
    flex: 1.4,
  },
  keyboardSpaceKey: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(231, 169, 0, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 213, 74, 0.3)',
  },
  keyboardKeyPressed: {
    backgroundColor: 'rgba(231, 169, 0, 0.3)',
    transform: [{scale: 0.97}],
  },
  keyboardKeyText: {
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 13,
    fontWeight: '900',
  },
  eventCard: {
    padding: 10,
    gap: 14,
  },
  eventCopy: {
    gap: 8,
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  eventEmoji: {
    color: colors.text,
    fontSize: 34,
  },
  cardTitle: {
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 19,
    lineHeight: 24,
    fontWeight: '900',
  },
  cardMeta: {
    color: colors.primaryGold,
    fontFamily: typography.text,
    fontSize: 13,
    fontWeight: '800',
  },
  cardDescription: {
    color: colors.muted,
    fontFamily: typography.text,
    fontSize: 14,
    lineHeight: 20,
  },
  inlineButton: {
    marginTop: 4,
  },
  heroEmoji: {
    fontSize: 42,
  },
  heroTitle: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 32,
    lineHeight: 37,
    fontWeight: '900',
  },
  heroMeta: {
    color: colors.luxuryGold,
    fontFamily: typography.text,
    fontSize: 15,
    fontWeight: '800',
  },
  description: {
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 15,
    lineHeight: 23,
  },
  successCard: {
    alignItems: 'center',
    gap: 10,
  },
  successIcon: {
    fontSize: 48,
  },
  successTitle: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
  },
});
