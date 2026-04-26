// Shared domain types for PinResQ.

export type EmergencyType = "Accident" | "Fire" | "Medical" | "Other";
export type ReportStatus = "active" | "in_progress" | "resolved";
export type ReportPriority = "high" | "medium" | "low";
export type UserRole = "user" | "volunteer" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  createdAt: string;
  lastLogin?: string;
}

export interface Report {
  id: string;
  userId: string;
  userName?: string;
  type: EmergencyType;
  description: string;
  latitude: number;
  longitude: number;
  status: ReportStatus;
  priority: ReportPriority;
  locationLabel?: string;
  createdAt: string;
  assignedToId?: string;
  assignedToName?: string;
  assignedToRole?: UserRole;
  assignedAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LatLng {
  latitude: number;
  longitude: number;
}
