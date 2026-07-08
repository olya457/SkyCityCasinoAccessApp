import React, {useCallback, useMemo, useState} from 'react';
import {Alert, Pressable, StyleSheet, Text, Vibration, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Button, Card, InfoRow, Screen, SectionTitle, SegmentedControl} from '../../conciergeKit/conciergePrimitives';
import {colors, typography} from '../../visualSystem/nightGoldPalette';
import {parkingFloors, parkingSpaces, skyCityGuide, visitDirections} from '../../precinctIntel/skyCityGuidebook';
import {getStoredItem, setStoredItem, storageKeys} from '../../localMemory/deviceVault';
import type {ParkingStackParamList} from '../../wayfinding/routeLedger';
import type {ParkingReservation} from '../../domainLedger/guideModels';

type ParkingProps = NativeStackScreenProps<ParkingStackParamList, 'ArrivalPlanner'>;
type ReserveProps = NativeStackScreenProps<ParkingStackParamList, 'ParkingBooking'>;
type DetailsProps = NativeStackScreenProps<ParkingStackParamList, 'ParkingConfirmation'>;
type Floor = (typeof parkingFloors)[number];
type ParkingTab = 'Directions' | 'Parking Map' | 'Saved Parking';
type ParkingInputField = 'startDate' | 'startTime' | 'endDate' | 'endTime' | 'vehicleNotes';
type ParkingKeyboardMode = 'datetime' | 'text';

const parkingTabs: ParkingTab[] = ['Directions', 'Parking Map', 'Saved Parking'];
const dateTimeKeyboardRows = [
  ['1', '2', '3', '/'],
  ['4', '5', '6', ':'],
  ['7', '8', '9', '-'],
  ['AM', '0', 'PM', '⌫'],
  ['Clear', 'Space'],
];
const vehicleKeyboardRows = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
  ['.', ',', '-', "'", '⌫'],
  ['Clear', 'Space'],
];

function formatToday(): string {
  return new Date().toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
}

function reservationState(item: ParkingReservation): 'Active Plan' | 'Future Plan' | 'Expired Plan' {
  const now = Date.now();
  const start = Date.parse(`${item.startDate} ${item.startTime}`);
  const end = Date.parse(`${item.endDate} ${item.endTime}`);
  if (Number.isFinite(end) && end < now) {
    return 'Expired Plan';
  }
  if (Number.isFinite(start) && start > now) {
    return 'Future Plan';
  }
  return 'Active Plan';
}

function reservationColor(status: string): string {
  if (status.includes('Expired')) {
    return colors.error;
  }
  if (status.includes('Future')) {
    return colors.warning;
  }
  return colors.success;
}

function ParkingInput({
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
        styles.parkingInput,
        multiline && styles.parkingInputMultiline,
        active && styles.parkingInputActive,
        pressed && styles.parkingInputPressed,
      ]}>
      <Text style={styles.parkingInputLabel}>{label}</Text>
      <Text
        numberOfLines={multiline ? 4 : 1}
        style={[styles.parkingInputValue, !value && styles.parkingInputPlaceholder]}>
        {value || placeholder}
      </Text>
    </Pressable>
  );
}

function ParkingCompactKeyboard({
  mode,
  onKey,
  onBackspace,
  onClear,
  onSpace,
  onDone,
}: {
  mode: ParkingKeyboardMode;
  onKey: (key: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onSpace: () => void;
  onDone: () => void;
}): React.JSX.Element {
  const rows = mode === 'datetime' ? dateTimeKeyboardRows : vehicleKeyboardRows;

  const press = (action: () => void) => {
    Vibration.vibrate(6);
    action();
  };

  return (
    <Card style={styles.keyboard}>
      <View style={styles.keyboardHeader}>
        <Text style={styles.keyboardTitle}>{mode === 'datetime' ? 'Date & Time' : 'Vehicle Notes'}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Done"
          onPress={() => press(onDone)}
          style={({pressed}) => [styles.keyboardDone, pressed && styles.keyboardKeyPressed]}>
          <Text style={styles.keyboardDoneText}>Done</Text>
        </Pressable>
      </View>
      {rows.map((row, index) => (
        <View key={`${mode}-${index}`} style={styles.keyboardRow}>
          {row.map(key => {
            const isWide = key === 'Clear' || key === 'Space';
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
                  if (key === 'Space') {
                    press(onSpace);
                    return;
                  }
                  press(() => onKey(mode === 'text' ? key.toLowerCase() : key));
                }}
                style={({pressed}) => [
                  styles.keyboardKey,
                  isWide && styles.keyboardWideKey,
                  pressed && styles.keyboardKeyPressed,
                ]}>
                <Text numberOfLines={1} adjustsFontSizeToFit style={styles.keyboardKeyText}>
                  {key}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </Card>
  );
}

export function ArrivalPlanner({navigation}: ParkingProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<ParkingTab>('Directions');
  const [floor, setFloor] = useState<Floor>('Floor 1');
  const [reservations, setReservations] = useState<ParkingReservation[]>([]);

  const loadReservations = useCallback(async () => {
    const saved = await getStoredItem<ParkingReservation[]>(storageKeys.parkingReservations, []);
    setReservations(saved);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadReservations();
    }, [loadReservations]),
  );

  const reservedSpots = useMemo(
    () =>
      new Set(
        reservations
          .filter(item => reservationState(item) !== 'Expired Plan')
          .map(item => `${item.floor}:${item.spot}`),
      ),
    [reservations],
  );

  const deleteReservation = async (id: string) => {
    const next = reservations.filter(item => item.id !== id);
    setReservations(next);
    await setStoredItem(storageKeys.parkingReservations, next);
  };

  return (
    <Screen safeTop>
      <SegmentedControl values={parkingTabs} selected={activeTab} onChange={setActiveTab} />
      {activeTab === 'Directions' ? (
        <>
          <SectionTitle eyebrow="Getting There" title="Visit SkyCity" />
          <Card>
            <InfoRow label="Address" value={skyCityGuide.address} />
            <InfoRow label="Phone" value={skyCityGuide.phone} />
            <InfoRow label="International" value={skyCityGuide.internationalPhone} />
          </Card>
          {visitDirections.map(item => (
            <Card key={item.title} style={styles.directionCard}>
              <Text style={styles.directionIcon}>{item.icon}</Text>
              <View style={styles.directionCopy}>
                <Text style={styles.directionTitle}>{item.title}</Text>
                <Text style={styles.description}>{item.detail}</Text>
              </View>
            </Card>
          ))}
          <Card>
            <Text style={styles.emptyTitle}>Official Parking Notes</Text>
            <Text style={styles.description}>
              SkyCity lists car park entries on Federal Street, Hobson Street and Nelson Street. Standard self parking is shown as NZ$35 per exit or per night, and valet parking as NZ$60 per day.
            </Text>
          </Card>
        </>
      ) : activeTab === 'Parking Map' ? (
        <>
          <SectionTitle eyebrow="Parking Guide" title="Parking Map" />
          <SegmentedControl values={parkingFloors} selected={floor} onChange={setFloor} />
          <Card style={styles.mapCard}>
            <View style={styles.driveLane}>
              <Text style={styles.driveLaneText}>SkyCity Access Lane</Text>
            </View>
            <View style={styles.spotGrid}>
              {parkingSpaces[floor].map(spot => {
                const userReserved = reservedSpots.has(`${floor}:${spot.id}`);
                const status = userReserved ? 'reserved' : spot.status;
                const available = status === 'available';
                return (
                  <Pressable
                    key={spot.id}
                    disabled={!available}
                    onPress={() => navigation.navigate('ParkingBooking', {floor, spot: spot.id})}
                    style={[
                      styles.spot,
                      status === 'available' && styles.spotAvailable,
                      status === 'reserved' && styles.spotReserved,
                      status === 'occupied' && styles.spotOccupied,
                    ]}>
                    <Text style={styles.spotText}>{spot.id.replace(`${floor.slice(-1)}-`, '')}</Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.legend}>
              <Text style={[styles.legendText, {color: colors.success}]}>Available</Text>
              <Text style={[styles.legendText, {color: colors.warning}]}>Reserved</Text>
              <Text style={[styles.legendText, {color: colors.error}]}>Occupied</Text>
            </View>
          </Card>
        </>
      ) : (
        <>
          <SectionTitle eyebrow="Saved Locally" title="Parking Notes" />
          {reservations.length === 0 ? (
            <Card>
              <Text style={styles.emptyTitle}>No saved parking notes</Text>
              <Text style={styles.description}>Tap an available parking space on the map to save a plan for this device.</Text>
            </Card>
          ) : (
            reservations
              .slice()
              .reverse()
              .map(item => {
                const state = reservationState(item);
                return (
                  <Card key={item.id} style={styles.reservationCard}>
                    <View style={styles.reservationTop}>
                      <Text style={styles.cardTitle}>{item.spot}</Text>
                      <Text style={[styles.stateText, {color: reservationColor(state)}]}>{state}</Text>
                    </View>
                    <InfoRow label="Floor" value={item.floor} />
                    <InfoRow label="Period" value={`${item.startDate} ${item.startTime} - ${item.endDate} ${item.endTime}`} />
                    <View style={styles.rowActions}>
                      <Button title="View" onPress={() => navigation.navigate('ParkingConfirmation', {reservationId: item.id})} variant="secondary" style={styles.smallAction} />
                      <Button title="Edit" onPress={() => navigation.navigate('ParkingBooking', {floor: item.floor, spot: item.spot, reservationId: item.id})} variant="secondary" style={styles.smallAction} />
                      <Button title="Delete" onPress={() => deleteReservation(item.id)} variant="danger" style={styles.smallAction} />
                    </View>
                  </Card>
                );
              })
          )}
        </>
      )}
    </Screen>
  );
}

export function ParkingBookingFlow({navigation, route}: ReserveProps): React.JSX.Element {
  const [startDate, setStartDate] = useState(formatToday());
  const [startTime, setStartTime] = useState('6:00 PM');
  const [endDate, setEndDate] = useState(formatToday());
  const [endTime, setEndTime] = useState('11:00 PM');
  const [vehicleNotes, setVehicleNotes] = useState('');
  const [activeField, setActiveField] = useState<ParkingInputField | null>(null);

  React.useEffect(() => {
    if (!route.params.reservationId) {
      return;
    }
    getStoredItem<ParkingReservation[]>(storageKeys.parkingReservations, []).then(saved => {
      const existing = saved.find(item => item.id === route.params.reservationId);
      if (existing) {
        setStartDate(existing.startDate);
        setStartTime(existing.startTime);
        setEndDate(existing.endDate);
        setEndTime(existing.endTime);
        setVehicleNotes(existing.vehicleNotes);
      }
    });
  }, [route.params.reservationId]);

  const formatKey = (value: string, key: string, maxLength: number) => {
    const nextKey = key === 'AM' || key === 'PM'
      ? `${value && !value.endsWith(' ') ? ' ' : ''}${key}`
      : key;
    return `${value}${nextKey}`.replace(/\s{2,}/g, ' ').slice(0, maxLength);
  };

  const addKeyboardValue = (key: string) => {
    if (activeField === 'startDate') {
      setStartDate(value => formatKey(value, key, 18));
    }
    if (activeField === 'startTime') {
      setStartTime(value => formatKey(value, key, 12));
    }
    if (activeField === 'endDate') {
      setEndDate(value => formatKey(value, key, 18));
    }
    if (activeField === 'endTime') {
      setEndTime(value => formatKey(value, key, 12));
    }
    if (activeField === 'vehicleNotes') {
      setVehicleNotes(value => `${value}${key}`.slice(0, 180));
    }
  };

  const backspaceKeyboardValue = () => {
    if (activeField === 'startDate') {
      setStartDate(value => value.slice(0, -1));
    }
    if (activeField === 'startTime') {
      setStartTime(value => value.slice(0, -1));
    }
    if (activeField === 'endDate') {
      setEndDate(value => value.slice(0, -1));
    }
    if (activeField === 'endTime') {
      setEndTime(value => value.slice(0, -1));
    }
    if (activeField === 'vehicleNotes') {
      setVehicleNotes(value => value.slice(0, -1));
    }
  };

  const clearKeyboardValue = () => {
    if (activeField === 'startDate') {
      setStartDate('');
    }
    if (activeField === 'startTime') {
      setStartTime('');
    }
    if (activeField === 'endDate') {
      setEndDate('');
    }
    if (activeField === 'endTime') {
      setEndTime('');
    }
    if (activeField === 'vehicleNotes') {
      setVehicleNotes('');
    }
  };

  const addKeyboardSpace = () => {
    if (activeField === 'vehicleNotes') {
      setVehicleNotes(value => `${value} `.slice(0, 180));
      return;
    }
    addKeyboardValue(' ');
  };

  const save = async () => {
    const saved = await getStoredItem<ParkingReservation[]>(storageKeys.parkingReservations, []);
    const reservation: ParkingReservation = {
      id: route.params.reservationId || `PK-${Date.now()}`,
      spot: route.params.spot,
      floor: route.params.floor,
      startDate: startDate.trim(),
      startTime: startTime.trim(),
      endDate: endDate.trim(),
      endTime: endTime.trim(),
      vehicleNotes: vehicleNotes.trim(),
      createdAt: new Date().toISOString(),
    };
    const next = route.params.reservationId
      ? saved.map(item => (item.id === route.params.reservationId ? reservation : item))
      : [...saved, reservation];
    await setStoredItem(storageKeys.parkingReservations, next);
    navigation.replace('ParkingConfirmation', {reservationId: reservation.id});
  };

  return (
    <Screen>
      <SectionTitle eyebrow="Save Parking Plan" title={route.params.spot} />
      <Card>
          <InfoRow label="Floor" value={route.params.floor} />
          <InfoRow label="Selected Spot Number" value={route.params.spot} />
      </Card>
      <ParkingInput
        label="Start Date"
        value={startDate}
        placeholder="Start Date"
        active={activeField === 'startDate'}
        onPress={() => setActiveField('startDate')}
      />
      <ParkingInput
        label="Start Time"
        value={startTime}
        placeholder="Start Time"
        active={activeField === 'startTime'}
        onPress={() => setActiveField('startTime')}
      />
      <ParkingInput
        label="End Date"
        value={endDate}
        placeholder="End Date"
        active={activeField === 'endDate'}
        onPress={() => setActiveField('endDate')}
      />
      <ParkingInput
        label="End Time"
        value={endTime}
        placeholder="End Time"
        active={activeField === 'endTime'}
        onPress={() => setActiveField('endTime')}
      />
      <ParkingInput
        label="Vehicle Notes"
        value={vehicleNotes}
        placeholder="Vehicle Notes"
        multiline
        active={activeField === 'vehicleNotes'}
        onPress={() => setActiveField('vehicleNotes')}
      />
      {activeField ? (
        <ParkingCompactKeyboard
          mode={activeField === 'vehicleNotes' ? 'text' : 'datetime'}
          onKey={addKeyboardValue}
          onBackspace={backspaceKeyboardValue}
          onClear={clearKeyboardValue}
          onSpace={addKeyboardSpace}
          onDone={() => setActiveField(null)}
        />
      ) : null}
      <Button title={route.params.reservationId ? 'Save Changes' : 'Save Parking Note'} onPress={save} />
    </Screen>
  );
}

export function ParkingConfirmationNote({navigation, route}: DetailsProps): React.JSX.Element {
  const [reservation, setReservation] = useState<ParkingReservation | null>(null);

  const load = useCallback(async () => {
    const saved = await getStoredItem<ParkingReservation[]>(storageKeys.parkingReservations, []);
    setReservation(saved.find(item => item.id === route.params.reservationId) || null);
  }, [route.params.reservationId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const deleteReservation = async () => {
    if (!reservation) {
      return;
    }
    Alert.alert('Delete Parking Note', 'Remove this saved parking plan?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const saved = await getStoredItem<ParkingReservation[]>(storageKeys.parkingReservations, []);
          await setStoredItem(
            storageKeys.parkingReservations,
            saved.filter(item => item.id !== reservation.id),
          );
          navigation.goBack();
        },
      },
    ]);
  };

  if (!reservation) {
    return (
      <Screen>
        <Card>
          <Text style={styles.emptyTitle}>Parking note not found</Text>
          <Text style={styles.description}>This parking note may have been deleted.</Text>
        </Card>
      </Screen>
    );
  }

  const state = reservationState(reservation);

  return (
    <Screen>
      <Card style={styles.successCard}>
        <Text style={styles.successIcon}>🅿️</Text>
        <Text style={styles.successTitle}>{reservation.spot}</Text>
        <Text style={[styles.stateText, {color: reservationColor(state)}]}>{state}</Text>
      </Card>
      <Card>
        <InfoRow label="Spot Number" value={reservation.spot} />
        <InfoRow label="Floor" value={reservation.floor} />
        <InfoRow label="Planned Period" value={`${reservation.startDate} ${reservation.startTime} - ${reservation.endDate} ${reservation.endTime}`} />
        <InfoRow label="Status" value={state} />
        <InfoRow label="Vehicle Notes" value={reservation.vehicleNotes || 'None'} />
      </Card>
      <Button
        title="Edit Parking Note"
        onPress={() =>
          navigation.navigate('ParkingBooking', {
            floor: reservation.floor,
            spot: reservation.spot,
            reservationId: reservation.id,
          })
        }
      />
      <Button title="Delete Parking Note" onPress={deleteReservation} variant="danger" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  parkingInput: {
    minHeight: 76,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    paddingHorizontal: 18,
    paddingVertical: 14,
    justifyContent: 'center',
    gap: 8,
  },
  parkingInputMultiline: {
    minHeight: 116,
    justifyContent: 'flex-start',
  },
  parkingInputActive: {
    borderColor: 'rgba(255, 213, 74, 0.78)',
    backgroundColor: 'rgba(231, 169, 0, 0.12)',
  },
  parkingInputPressed: {
    transform: [{scale: 0.99}],
  },
  parkingInputLabel: {
    color: colors.primaryGold,
    fontFamily: typography.text,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  parkingInputValue: {
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
  },
  parkingInputPlaceholder: {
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
  keyboardDone: {
    minWidth: 74,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryGold,
    paddingHorizontal: 14,
  },
  keyboardDoneText: {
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
    flex: 1.55,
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
  mapCard: {
    gap: 16,
  },
  directionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  directionIcon: {
    width: 42,
    textAlign: 'center',
    fontSize: 30,
  },
  directionCopy: {
    flex: 1,
    gap: 5,
  },
  directionTitle: {
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 17,
    fontWeight: '900',
  },
  driveLane: {
    height: 54,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  driveLaneText: {
    color: colors.muted,
    fontFamily: typography.text,
    fontSize: 13,
    fontWeight: '800',
  },
  spotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  spot: {
    width: '30.6%',
    aspectRatio: 1.38,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  spotAvailable: {
    backgroundColor: 'rgba(52, 199, 89, 0.18)',
    borderColor: 'rgba(52, 199, 89, 0.46)',
  },
  spotReserved: {
    backgroundColor: 'rgba(255, 204, 0, 0.18)',
    borderColor: 'rgba(255, 204, 0, 0.46)',
  },
  spotOccupied: {
    backgroundColor: 'rgba(255, 69, 58, 0.18)',
    borderColor: 'rgba(255, 69, 58, 0.46)',
  },
  spotText: {
    color: colors.text,
    fontFamily: typography.text,
    fontSize: 13,
    fontWeight: '900',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  legendText: {
    fontFamily: typography.text,
    fontSize: 12,
    fontWeight: '900',
  },
  emptyTitle: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 19,
    fontWeight: '900',
    marginBottom: 6,
  },
  description: {
    color: colors.muted,
    fontFamily: typography.text,
    fontSize: 14,
    lineHeight: 20,
  },
  reservationCard: {
    gap: 12,
  },
  reservationTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  cardTitle: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 22,
    fontWeight: '900',
  },
  stateText: {
    fontFamily: typography.text,
    fontSize: 13,
    fontWeight: '900',
  },
  rowActions: {
    flexDirection: 'row',
    gap: 8,
  },
  smallAction: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 8,
  },
  successCard: {
    alignItems: 'center',
    gap: 8,
  },
  successIcon: {
    fontSize: 46,
  },
  successTitle: {
    color: colors.text,
    fontFamily: typography.display,
    fontSize: 28,
    fontWeight: '900',
  },
});
