import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, Menu, MapPin, Navigation } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { reportsService } from "@/lib/services";
import type { Report } from "@/lib/types";

const priorityBadge: Record<Report["priority"], string> = {
  high: "bg-stat-red-bg text-stat-red-fg",
  medium: "bg-stat-purple-bg text-stat-purple-fg",
  low: "bg-stat-blue-bg text-stat-blue-fg",
};

const Dashboard = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);

  useEffect(() => {
    document.title = "Dashboard · PinResQ";
    reportsService.list().then(setReports).catch(() => setReports([]));
  }, []);

  const myReports = reports.filter((r) => r.userId === user?.id);
  const handled = myReports.length;
  const helped = Math.max(handled * 2, 0);
  const hours = Math.max(handled * 3, 0);

  return (
    <AppShell>
      <div className="container pt-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden"><Menu className="h-5 w-5" /></Button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold">
                Hello, {user?.name?.split(" ")[0] || "Friend"} 👋
              </h1>
              <p className="text-sm text-muted-foreground">Thank you for being a lifesaver!</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary" />
          </Button>
        </div>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-card mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Your Impact</h2>
            <Link to="/profile" className="text-sm font-semibold text-primary hover:underline">View Details</Link>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Stat value={String(handled)} label="Reports Handled" />
            <Stat value={String(helped)} label="People Helped" />
            <Stat value={String(hours)} label="Hours Volunteered" />
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Active Incidents</h2>
            <Link to="/map" className="text-sm font-semibold text-primary hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {reports.length === 0 && (
              <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                No incidents yet. Be the first to report.
              </div>
            )}
            {reports.slice(0, 6).map((r) => (
              <article key={r.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-card">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold truncate">{r.type}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {r.locationLabel || `${r.latitude.toFixed(3)}, ${r.longitude.toFixed(3)}`}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${priorityBadge[r.priority]}`}>
                  {r.priority}
                </span>
              </article>
            ))}
          </div>

          <Button asChild variant="emergency" size="lg" className="mt-6 w-full">
            <Link to="/map">
              <Navigation className="h-4 w-4" />
              Find Nearby Incidents
            </Link>
          </Button>
        </section>
      </div>
    </AppShell>
  );
};

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="text-2xl font-extrabold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

export default Dashboard;
