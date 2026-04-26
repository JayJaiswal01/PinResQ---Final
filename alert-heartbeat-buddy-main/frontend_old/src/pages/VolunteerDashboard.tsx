import { useEffect, useMemo, useState } from "react";
import { Loader2, MapPin, RefreshCw, HeartHandshake, Navigation } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { NearbyReports } from "@/components/reports/NearbyReports";
import { RouteMap } from "@/components/reports/RouteMap";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useGeolocation } from "@/hooks/useGeolocation";
import { reportsService, distanceKm } from "@/lib/services";
import { toast } from "@/hooks/use-toast";
import type { Report } from "@/lib/types";

const RADIUS_PRESETS = [2, 5, 10, 25];

const VolunteerDashboard = () => {
  const { user } = useAuth();
  const { position, loading: locating, error: geoError, request } = useGeolocation();
  const [reports, setReports] = useState<Report[] | null>(null);
  const [selected, setSelected] = useState<Report | null>(null);
  const [radius, setRadius] = useState<number>(10);
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    document.title = "Volunteer Panel · PinResQ";
  }, []);

  const refresh = async () => {
    setRefreshing(true);
    try {
      setReports(await reportsService.list());
    } catch {
      setReports([]);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const myAssignments = useMemo(
    () => (reports || []).filter((r) => r.assignedToId === user?.id),
    [reports, user],
  );

  const nearby = useMemo(() => {
    if (!reports) return [];
    if (!position) return reports.filter((r) => r.status === "active");
    return reports.filter((r) => {
      if (r.status === "resolved") return false;
      const d = distanceKm(position, r);
      return d <= radius || r.assignedToId === user?.id;
    });
  }, [reports, position, radius, user]);

  const assignedIds = useMemo(
    () => new Set(myAssignments.map((r) => r.id)),
    [myAssignments],
  );

  const handleRespond = async (r: Report) => {
    if (!user) return;
    setRespondingId(r.id);
    try {
      const updated = await reportsService.assign(r.id, user);
      setReports((prev) => prev?.map((x) => (x.id === r.id ? updated : x)) ?? null);
      setSelected(updated);
      toast({
        title: "On the way",
        description: "Route to the incident is shown on the map.",
      });
    } catch (err) {
      toast({ title: "Couldn't accept", description: (err as Error).message, variant: "destructive" });
    } finally {
      setRespondingId(null);
    }
  };

  const handleResolve = async (r: Report) => {
    setResolvingId(r.id);
    try {
      const updated = await reportsService.setStatus(r.id, "resolved");
      setReports((prev) => prev?.map((x) => (x.id === r.id ? updated : x)) ?? null);
      if (selected?.id === r.id) setSelected(updated);
      toast({ title: "Thank you!", description: "Incident marked resolved." });
    } catch (err) {
      toast({ title: "Couldn't update", description: (err as Error).message, variant: "destructive" });
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <AppShell>
      <div className="container pt-6">
        <div className="flex items-start justify-between flex-wrap gap-3 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-stat-green-bg px-3 py-1 text-xs font-bold uppercase text-stat-green-fg mb-2">
              <HeartHandshake className="h-3.5 w-3.5" /> Volunteer Panel
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Hello, {user?.name?.split(" ")[0] || "Hero"} 👋
            </h1>
            <p className="text-sm text-muted-foreground">
              These are emergencies near you. Tap respond to be routed to the scene.
            </p>
          </div>
          <Button variant="outline-brand" size="sm" onClick={refresh} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {/* Location bar */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-card mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
              {locating ? <Loader2 className="h-5 w-5 animate-spin" /> : <MapPin className="h-5 w-5" />}
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-foreground">Your location</div>
              <div className="text-xs text-muted-foreground truncate">
                {position
                  ? `${position.latitude.toFixed(4)}, ${position.longitude.toFixed(4)}`
                  : geoError
                    ? geoError
                    : "Share your location to filter nearby incidents."}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-muted-foreground">Radius</span>
            {RADIUS_PRESETS.map((r) => (
              <button
                key={r}
                onClick={() => setRadius(r)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  r === radius
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {r} km
              </button>
            ))}
            <Button variant="ghost" size="sm" onClick={request}>
              <Navigation className="h-4 w-4" /> Update
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          <section className="lg:col-span-3 space-y-4">
            {myAssignments.length > 0 && (
              <div>
                <h2 className="font-semibold mb-2 text-sm uppercase tracking-wide text-muted-foreground">
                  Your active responses
                </h2>
                <NearbyReports
                  reports={myAssignments}
                  origin={position}
                  radiusKm={Infinity}
                  currentUserId={user?.id}
                  selectedId={selected?.id}
                  respondingId={respondingId}
                  resolvingId={resolvingId}
                  onSelect={setSelected}
                  onResolve={handleResolve}
                />
              </div>
            )}

            <div>
              <h2 className="font-semibold mb-2 text-sm uppercase tracking-wide text-muted-foreground">
                Nearby incidents
              </h2>
              {reports === null ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <NearbyReports
                  reports={nearby.filter((r) => r.assignedToId !== user?.id)}
                  origin={position}
                  radiusKm={radius}
                  currentUserId={user?.id}
                  selectedId={selected?.id}
                  respondingId={respondingId}
                  resolvingId={resolvingId}
                  respondLabel="Respond as Volunteer"
                  onRespond={handleRespond}
                  onSelect={setSelected}
                  emptyMessage={
                    position
                      ? `No active incidents within ${radius} km. Try a wider radius.`
                      : "Share your location to see nearby incidents."
                  }
                />
              )}
            </div>
          </section>

          <aside className="lg:col-span-2 lg:sticky lg:top-20 self-start space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Route view</h2>
              {selected && (
                <button
                  className="text-xs text-muted-foreground hover:text-foreground"
                  onClick={() => setSelected(null)}
                >
                  Clear
                </button>
              )}
            </div>
            <RouteMap
              reports={nearby}
              responder={position}
              selectedReport={selected}
              assignedIds={assignedIds}
              onSelectReport={setSelected}
              height="55vh"
            />
            {selected && position && (
              <div className="rounded-2xl border border-border bg-card p-3 text-xs shadow-card">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-foreground">{selected.type}</div>
                  <span className="font-bold text-primary">
                    {distanceKm(position, selected).toFixed(2)} km
                  </span>
                </div>
                <div className="text-muted-foreground mt-1">
                  {selected.locationLabel ||
                    `${selected.latitude.toFixed(4)}, ${selected.longitude.toFixed(4)}`}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </AppShell>
  );
};

export default VolunteerDashboard;
