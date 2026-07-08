export type RootStackParamList = {
  ArrivalGate: undefined;
  WelcomeTour: undefined;
  ConciergeTabs: undefined;
};

export type HomeStackParamList = {
  PrecinctHome: undefined;
  DigitalGuideCard: undefined;
};

export type ServicesStackParamList = {
  GuideDirectory: undefined;
  GuideHighlight: {serviceId: string};
};

export type EventsStackParamList = {
  ExperienceBoard: undefined;
  ExperienceDetail: {eventId: string};
  ExperiencePlanner: {eventId: string};
  ExperienceSaved: {reservationId: string};
};

export type ParkingStackParamList = {
  ArrivalPlanner: undefined;
  ParkingBooking: {floor: string; spot: string; reservationId?: string};
  ParkingConfirmation: {reservationId: string};
};

export type DiningStackParamList = {
  FederalDining: undefined;
  VenueDetail: {dishId: string};
};

export type MainTabParamList = {
  HomeTab: undefined;
  ServicesTab: undefined;
  EventsTab: undefined;
  ParkingTab: undefined;
  DiningTab: undefined;
};
