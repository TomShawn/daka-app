export interface CheckInRecord {
  id: string;
  userName: string;
  timestamp: string; // ISO string
  durationMinutes: number;
  colleagues: string;
  imageUrl?: string; // Base64 string for the screenshot
  notes?: string;
}

export type ViewMode = 'user' | 'admin';
export type UserRole = 'user' | 'admin';

export interface User {
  username: string;
  role: UserRole;
  name: string;
}

export interface DateFilter {
  startDate: string;
  endDate: string;
}
