import { api, isNetworkOrServerDown, tokenStore } from "./api";
import { mockBackend } from "./mock-backend";
import type { AuthResponse, Report, ReportStatus, User, UserRole } from "./types";

/**
 * Service layer. Tries the real backend first; on network/server failure,
 * transparently falls back to the local mock so the UI keeps working.
 */

export const authService = {
  async register(input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role?: UserRole;
  }) {
    try {
      const { data } = await api.post<AuthResponse>("/api/auth/register", input);
      return data;
    } catch (err) {
      if (isNetworkOrServerDown(err)) return mockBackend.register(input);
      throw err;
    }
  },
  async login(email: string, password: string) {
    try {
      const { data } = await api.post<AuthResponse>("/api/auth/login", { email, password });
      return data;
    } catch (err) {
      if (isNetworkOrServerDown(err)) return mockBackend.login(email, password);
      throw err;
    }
  },
  logout() {
    tokenStore.clear();
    localStorage.removeItem("pinresq_user");
  },
};

export const reportsService = {
  async list(): Promise<Report[]> {
    try {
      const { data } = await api.get<Report[]>("/api/reports");
      return data;
    } catch (err) {
      if (isNetworkOrServerDown(err)) return mockBackend.listReports();
      throw err;
    }
  },
  async create(input: {
    type: Report["type"];
    description: string;
    latitude: number;
    longitude: number;
    priority: Report["priority"];
    locationLabel?: string;
    confirmed: boolean;
    user: User;
  }): Promise<Report> {
    const payload = {
      type: input.type,
      description: input.description,
      latitude: input.latitude,
      longitude: input.longitude,
      priority: input.priority,
      locationLabel: input.locationLabel,
      confirmed: input.confirmed,
    };
    try {
      const { data } = await api.post<Report>("/api/reports", payload);
      return data;
    } catch (err) {
      if (isNetworkOrServerDown(err)) {
        return mockBackend.createReport({
          ...payload,
          userId: input.user.id,
          userName: input.user.name,
        });
      }
      throw err;
    }
  },
  async assign(reportId: string, responder: User): Promise<Report> {
    try {
      const { data } = await api.put<Report>(`/api/reports/${reportId}/assign`, {
        responderId: responder.id,
      });
      return data;
    } catch (err) {
      if (isNetworkOrServerDown(err)) return mockBackend.assignReport(reportId, responder);
      throw err;
    }
  },
  async setStatus(reportId: string, status: ReportStatus): Promise<Report> {
    try {
      const { data } = await api.put<Report>(`/api/reports/${reportId}/status`, { status });
      return data;
    } catch (err) {
      if (isNetworkOrServerDown(err)) return mockBackend.updateStatus(reportId, status);
      throw err;
    }
  },
};

/** Haversine distance (km) between two coordinates. */
export function distanceKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
