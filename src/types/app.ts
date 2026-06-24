import type {ImageSourcePropType} from 'react-native';

export type RequestStatus =
  | 'Request Submitted'
  | 'Request Received'
  | 'In Progress'
  | 'Completed';

export type GuestRequest = {
  id: string;
  category: string;
  description: string;
  createdAt: string;
  status: RequestStatus;
};

export type GuideService = {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  location: string;
  detail: string;
  highlights: string[];
  sourceLabel: string;
};

export type EventReservation = {
  id: string;
  eventId: string;
  eventName: string;
  date: string;
  time: string;
  guestCount: number;
  notes: string;
};

export type ParkingReservation = {
  id: string;
  spot: string;
  floor: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  vehicleNotes: string;
  createdAt: string;
};

export type DiningItem = {
  id: string;
  category: string;
  name: string;
  price: number;
  preparationTime: string;
  description: string;
  ingredients: string[];
  image: ImageSourcePropType;
};

export type DiningVenue = {
  id: string;
  category: string;
  name: string;
  location: string;
  mood: string;
  description: string;
  highlights: string[];
  image: ImageSourcePropType;
};

export type HotelEvent = {
  id: string;
  title: string;
  emoji: string;
  date: string;
  time: string;
  location: string;
  remainingSeats: number;
  capacity: number;
  shortDescription: string;
  description: string;
  image: ImageSourcePropType;
};
