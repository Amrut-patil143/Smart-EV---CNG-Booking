
export type StationType = 'EV' | 'CNG' | 'BOTH';
export type BookingStatus = 'Upcoming' | 'Checked-in' | 'Completed' | 'No-show' | 'Cancelled' | 'In Progress';
export type UserRole = 'user' | 'station_owner';

export interface Station {
  id: string;
  name: string;
  location: string;
  type: StationType;
  totalPoints: number;
  availablePoints: number;
  price: number;
  status: 'Active' | 'Maintenance';
  ownerId: string;
}

export interface Booking {
  id: string;
  userId: string;
  stationId: string;
  slotId: string;
  status: BookingStatus;
  qrCode: string;
  dateTime: string;
  type: 'EV' | 'CNG';
}

export const MOCK_STATIONS: Station[] = [];

export const MOCK_BOOKINGS: Booking[] = [];

export const MOCK_SESSIONS: any[] = [];
