import type { AuthResponse, Report, User, UserRole, ReportStatus } from "./types";

/**
 * Local fallback "backend" used when no real API is reachable.
 * Lets the UI work end-to-end so it can be wired to Spring Boot later.
 * Persists to localStorage so reports/users survive reloads.
 */

const USERS_KEY = "pinresq_mock_users";
const REPORTS_KEY = "pinresq_mock_reports";

interface StoredUser extends User {
  password: string;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const uid = () => Math.random().toString(36).slice(2, 11);

function loadUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const list: StoredUser[] = raw ? JSON.parse(raw) : [];
    // Seed default admin & volunteer so the role flows are testable out-of-the-box.
    const seedDefaults: StoredUser[] = [
      {
        id: "admin-seed",
        name: "Ambulance Control",
        email: "admin@pinresq.app",
        role: "admin",
        password: "admin123",
        createdAt: new Date().toISOString(),
      },
      {
        id: "vol-seed",
        name: "Ravi Volunteer",
        email: "volunteer@pinresq.app",
        role: "volunteer",
        password: "volunteer123",
        createdAt: new Date().toISOString(),
      },
    ];
    let changed = false;
    for (const s of seedDefaults) {
      if (!list.some((u) => u.email.toLowerCase() === s.email.toLowerCase())) {
        list.push(s);
        changed = true;
      }
    }
    if (changed) localStorage.setItem(USERS_KEY, JSON.stringify(list));
    return list;
  } catch {
    return [];
  }
}
function saveUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function loadReports(): Report[] {
  try {
    const raw = localStorage.getItem(REPORTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  // Seed with realistic demo incidents around a default city centre
  const seed: Report[] = [
    {
      id: uid(),
      userId: "seed",
      userName: "Demo Reporter",
      type: "Accident",
      description: "Two-wheeler collision near MG Road. Minor injuries reported.",
      latitude: 25.4358,
      longitude: 81.8463,
      status: "active",
      priority: "high",
      locationLabel: "MG Road, Civil Lines",
      createdAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
    },
    {
      id: uid(),
      userId: "seed",
      userName: "Demo Reporter",
      type: "Medical",
      description: "Elderly resident needing urgent assistance.",
      latitude: 25.4421,
      longitude: 81.8512,
      status: "active",
      priority: "medium",
      locationLabel: "City Hospital Area",
      createdAt: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
    },
    {
      id: uid(),
      userId: "seed",
      userName: "Demo Reporter",
      type: "Fire",
      description: "Small fire reported in market area, contained.",
      latitude: 25.4283,
      longitude: 81.8401,
      status: "active",
      priority: "low",
      locationLabel: "Old Bus Stand",
      createdAt: new Date(Date.now() - 1000 * 60 * 58).toISOString(),
    },
  ];
  localStorage.setItem(REPORTS_KEY, JSON.stringify(seed));
  return seed;
}
function saveReports(reports: Report[]) {
  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
}

export const mockBackend = {
  async register(input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role?: UserRole;
  }): Promise<AuthResponse> {
    await sleep(400);
    const users = loadUsers();
    if (users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
      throw new Error("An account with this email already exists.");
    }
    const user: StoredUser = {
      id: uid(),
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: input.role || "user",
      password: input.password,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    };
    users.push(user);
    saveUsers(users);
    const { password: _pw, ...publicUser } = user;
    return { token: `mock.${user.id}.${Date.now()}`, user: publicUser };
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    await sleep(400);
    const users = loadUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
    );
    if (!found) throw new Error("Invalid email or password.");
    found.lastLogin = new Date().toISOString();
    saveUsers(users);
    const { password: _pw, ...publicUser } = found;
    return { token: `mock.${found.id}.${Date.now()}`, user: publicUser };
  },

  async listReports(): Promise<Report[]> {
    await sleep(150);
    return loadReports().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  },

  async createReport(input: Omit<Report, "id" | "createdAt" | "status"> & { confirmed?: boolean }): Promise<Report> {
    await sleep(250);
    const { confirmed: _c, ...reportData } = input;
    const report: Report = {
      ...reportData,
      id: uid(),
      status: "active",
      createdAt: new Date().toISOString(),
    };
    const all = loadReports();
    all.unshift(report);
    saveReports(all);
    return report;
  },

  async assignReport(reportId: string, responder: User): Promise<Report> {
    await sleep(200);
    const all = loadReports();
    const idx = all.findIndex((r) => r.id === reportId);
    if (idx === -1) throw new Error("Report not found.");
    all[idx] = {
      ...all[idx],
      assignedToId: responder.id,
      assignedToName: responder.name,
      assignedToRole: responder.role,
      assignedAt: new Date().toISOString(),
      status: "in_progress",
    };
    saveReports(all);
    return all[idx];
  },

  async updateStatus(reportId: string, status: ReportStatus): Promise<Report> {
    await sleep(200);
    const all = loadReports();
    const idx = all.findIndex((r) => r.id === reportId);
    if (idx === -1) throw new Error("Report not found.");
    all[idx] = { ...all[idx], status };
    saveReports(all);
    return all[idx];
  },
};
