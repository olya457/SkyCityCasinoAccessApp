export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  MainTabs: undefined;
};

export type HomeStackParamList = {
  HomeMain: undefined;
  GuestPass: undefined;
};

export type ServicesStackParamList = {
  ServicesMain: undefined;
  ServiceDetail: {serviceId: string};
};

export type EventsStackParamList = {
  EventsMain: undefined;
  EventDetail: {eventId: string};
  EventReserve: {eventId: string};
  EventSuccess: {reservationId: string};
};

export type ParkingStackParamList = {
  ParkingMain: undefined;
  ParkingReserve: {floor: string; spot: string; reservationId?: string};
  ParkingDetails: {reservationId: string};
};

export type DiningStackParamList = {
  DiningMain: undefined;
  FoodDetail: {dishId: string};
};

export type MainTabParamList = {
  HomeTab: undefined;
  ServicesTab: undefined;
  EventsTab: undefined;
  ParkingTab: undefined;
  DiningTab: undefined;
};
