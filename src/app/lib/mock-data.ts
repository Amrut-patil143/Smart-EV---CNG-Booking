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

export const MOCK_STATIONS: Station[] = [
  {
    id: 'st-1',
    name: 'EcoCharge Hub Central',
    location: 'Downtown Square, Metro City',
    type: 'BOTH',
    totalPoints: 12,
    availablePoints: 8,
    price: 0.25,
    status: 'Active',
    ownerId: 'owner-1'
  },
  {
    id: 'st-2',
    name: 'FastCNG Express',
    location: 'Industrial Park West',
    type: 'CNG',
    totalPoints: 4,
    availablePoints: 2,
    price: 1.15,
    status: 'Active',
    ownerId: 'owner-1'
  },
  {
    id: 'st-3',
    name: 'VoltStream EV Station',
    location: 'Riverside Drive',
    type: 'EV',
    totalPoints: 8,
    availablePoints: 0,
    price: 0.18,
    status: 'Maintenance',
    ownerId: 'owner-2'
  },
  {
    id: 'st-4',
    name: 'GreenRefuel Plaza',
    location: 'North Bypass, Area 51',
    type: 'EV',
    totalPoints: 20,
    availablePoints: 15,
    price: 0.30,
    status: 'Active',
    ownerId: 'owner-3'
  }
];

export const MOCK_BOOKINGS: Booking[] = [
  {
    id: 'bk-101',
    userId: 'user-1',
    stationId: 'st-1',
    slotId: 'slot-1',
    status: 'Upcoming',
    qrCode: 'CC-BK101-XYZ',
    dateTime: '2025-07-01T10:00:00Z',
    type: 'EV'
  },
  {
    id: 'bk-102',
    userId: 'user-1',
    stationId: 'st-2',
    slotId: 'slot-2',
    status: 'Completed',
    qrCode: 'CC-BK102-ABC',
    dateTime: '2025-06-25T14:30:00Z',
    type: 'CNG'
  }
];

export const MOCK_SESSIONS = [
  {
    id: 'sess-1',
    bookingId: 'bk-103',
    userName: 'John Doe',
    point: 'Charger #4',
    startTime: '2025-06-25T14:10:00Z',
    status: 'Running'
  }
];