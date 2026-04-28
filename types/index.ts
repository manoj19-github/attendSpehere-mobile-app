// src/types/index.ts
export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'admin' | 'employee';
}

export interface DeviceInfo {
  androidId: string;
  deviceModel: string;
  osVersion: string;
  fingerprint: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

export interface LocationState {
  latitude: number;
  longitude: number;
  distance: number;
  status: 'in_office_area' | 'out_office_area';
  isWorkingHours: boolean;
}

export interface AttendanceEvent {
  id: string;
  event_date: string;
  event_type: 'checkin' | 'checkout';
  timestamp_event: string;
}

export interface TodayAttendance {
  events: AttendanceEvent[];
  totalWorkingHours: number;
  isComplete: boolean;
  sessions: number;
}

export interface WorkingHoursReport {
  user_id: string;
  full_name: string;
  event_date: string;
  working_hours: number;
}

export interface OfflineQueueItem {
  id: string;
  type: 'location_ping' | 'attendance' | 'status_update' ;
  data: any;
  timestamp: string;
  retryCount: number;
}

export interface AppState {
  isOnline: boolean;
  isLoading: boolean;
  error: string | null;
}