import {useCallback, useEffect, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const storageKeys = {
  onboardingSeen: 'skycity:onboarding-seen',
  requests: 'skycity:room-requests',
  parkingReservations: 'skycity:parking-reservations',
  eventReservations: 'skycity:event-reservations',
  cart: 'skycity:dining-cart',
  orders: 'skycity:dining-orders',
};

export async function getStoredItem<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : fallback;
}

export async function setStoredItem<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function removeStoredItem(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}

export function usePersistentState<T>(
  key: string,
  fallback: T,
): [T, (value: T) => Promise<void>, boolean, () => Promise<void>] {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    const next = await getStoredItem(key, fallback);
    setValue(next);
    setReady(true);
  }, [fallback, key]);

  const persist = useCallback(
    async (next: T) => {
      setValue(next);
      await setStoredItem(key, next);
    },
    [key],
  );

  useEffect(() => {
    reload();
  }, [reload]);

  return [value, persist, ready, reload];
}
