import { useEffect, useMemo, useState } from "react";
import { Loader2, Filter, RefreshCw, ShieldCheck, Activity, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ReportCard } from "@/components/reports/ReportCard";
import { RouteMap } from "@/components/reports/RouteMap";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useGeolocation } from "@/hooks/useGeolocation";
import { reportsService } from "@/lib/services";
import { toast } from "@/hooks/use-toast";
import type { Report, ReportPriority, ReportStatus } from "@/lib/types";

const STATUS_OPTIONS: { id: ReportStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Pending" },
  { id: "in_progress", label: "In progress" },
  { id: "resolved", label: "Resolved" },
];

const PRIORITY_OPTIONS: { id: ReportPriority | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "high", label: "High" },
  { id: "medium", label: "Medium" },
  { id: "low", label: "Low" },
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const { position } = useGeolocation();
  const [reports, setReports] = useState<Report[] | null>(null);
  const [statusFilter, setStatusFilter] = useState<ReportStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<ReportPriority | "all">("all");
  const [selected, setSelected] = useState<Report | null>(null);
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    document.title = "Admin Panel · PinResQ";
  }, []);

  const refresh = async () => {
    setRefreshing(true);
    try {
      const list = await reportsService.list();
      setReports(list);
    } catch {
      setReports([]);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    if (!reports) return [];
    return reports.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (priorityFilter !== "all" && r.priority !== priorityFilter) return false;
      return true;
    });
  }, [reports, statusFilter, priorityFilter]);

  const assignedToMe = useMemo(
    () => new Set((reports || []).filter((r) => r.assignedToId === user?.id).map((r) => r.id)),
    [reports, user],
  );

  const counts = useMemo(() => {
    const list = reports || [];
    return {
      total: list.length,
      pending: list.filter((r) => r.status === "active").length,
      inProgress: list.filter((r) => r.status === "in_progress").length,
      mine: list.filter((r) => r.assignedToId === user?.id).length,
    };
  }, [reports, user]);

  const handleRespond = async (r: Report) => {
    if (!user) return;
    setRespondingId(r.id);
    try {
      const updated = await reportsService.assign(r.id, user);
      setReports((prev) => prev?.map((x) => (x.id === r.id ? updated : x)) ?? null);
      setSelected(updated);
      toast({ title: "You're responding", description: `${r.type} marked in progress.` });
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
      toast({ title: "Marked resolved", description: `${r.type} is now closed.` });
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
            <div className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase text-primary mb-2">
              <ShieldCheck className="h-3.5 w-3.5" /> Ambulance Admin
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Emergency Operations</h1>
            <p className="text-sm text-muted-foreground">
              Triage incoming reports, assign responders, and track resolutions.
            </p>
          </div>
          <Button variant="outline-brand" size="sm" onClick={refresh} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <StatCard label="Total reports" value={counts.total} tint="bg-muted text-foreground" />
          <StatCard label="Pending" value={counts.pending} tint="bg-stat-red-bg text-stat-red-fg" icon={<Activity className="h-4 w-4" />} />
          <StatCard label="In progress" value={counts.inProgress} tint="bg-stat-blue-bg text-stat-blue-fg" />
          <StatCard label="Assigned to me" value={counts.mine} tint="bg-primary-soft text-primary" icon={<ShieldCheck className="h-4 w-4" />} />
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          <section className="lg:col-span-3 space-y-4">
            <div className="rounded-2xl border border-border bg-card p-3 shadow-card">
              <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-muted-foreground">
                <Filter className="h-3.5 w-3.5" /> Filters
              </div>
              <div className="space-y-2">
                <FilterRow
                  label="Status"
                  options={STATUS_OPTIONS}
                  value={statusFilter}
                  onChange={(v) => setStatusFilter(v as ReportStatus | "all")}
                />
                <FilterRow
                  label="Priority"
                  options={PRIORITY_OPTIONS}
                  value={priorityFilter}
                  onChange={(v) => setPriorityFilter(v as ReportPriority | "all")}
                />
              </div>
            </div>

            {reports === null ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                No reports match the current filters.
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((r) => (
                  <ReportCard
                    key={r.id}
                    report={r}
                    isAssignedToMe={r.assignedToId === user?.id}
                    isSelected={selected?.id === r.id}
                    responding={respondingId === r.id}
                    resolving={resolvingId === r.id}
                    respondLabel="Accept / Respond"
                    onRespond={handleRespond}
                    onResolve={handleResolve}
                    onSelect={setSelected}
                  />
                ))}
              </div>
            )}
          </section>

          <aside className="lg:col-span-2 lg:sticky lg:top-20 self-start space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Live map</h2>
              {selected && (
                <button
                  className="text-xs text-muted-foreground hover:text-foreground"
                  onClick={() => setSelected(null)}
                >
                  Clear selection
                </button>
              )}
            </div>
            <RouteMap
              reports={filtered}
              responder={position}
              selectedReport={selected}
              assignedIds={assignedToMe}
              onSelectReport={setSelected}
              height="60vh"
            />
            {selected && position && (
              <div className="rounded-2xl border border-border bg-card p-3 text-xs shadow-card">
                <div className="font-semibold text-foreground mb-1 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Route to {selected.type}
                </div>
                <div className="text-muted-foreground">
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

function StatCard({
  label,
  value,
  tint,
  icon,
}: {
  label: string;
  value: number;
  tint: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${tint}`}>
        {icon}
        {label}
      </div>
      <div className="mt-2 text-2xl font-extrabold text-foreground">{value}</div>
    </div>
  );
}

function FilterRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs font-semibold text-muted-foreground w-16">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = opt.id === value;
          return (
            <button
              key={opt.id}
              onClick={() => onChange(opt.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default AdminDashboard;
