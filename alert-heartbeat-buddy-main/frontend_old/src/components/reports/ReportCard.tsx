import { Clock, MapPin, ShieldCheck, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Report } from "@/lib/types";

const priorityBadge: Record<Report["priority"], string> = {
  high: "bg-stat-red-bg text-stat-red-fg",
  medium: "bg-stat-purple-bg text-stat-purple-fg",
  low: "bg-stat-green-bg text-stat-green-fg",
};

const statusBadge: Record<Report["status"], string> = {
  active: "bg-stat-red-bg text-stat-red-fg",
  in_progress: "bg-stat-blue-bg text-stat-blue-fg",
  resolved: "bg-stat-green-bg text-stat-green-fg",
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.round(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

interface ReportCardProps {
  report: Report;
  distanceKm?: number;
  isAssignedToMe?: boolean;
  isSelected?: boolean;
  responding?: boolean;
  resolving?: boolean;
  respondLabel?: string;
  onRespond?: (report: Report) => void;
  onResolve?: (report: Report) => void;
  onSelect?: (report: Report) => void;
}

export function ReportCard({
  report,
  distanceKm,
  isAssignedToMe,
  isSelected,
  responding,
  resolving,
  respondLabel = "Accept / Respond",
  onRespond,
  onResolve,
  onSelect,
}: ReportCardProps) {
  const canRespond = report.status === "active" && onRespond;
  const canResolve = isAssignedToMe && report.status === "in_progress" && onResolve;

  return (
    <article
      onClick={onSelect ? () => onSelect(report) : undefined}
      className={`rounded-2xl border bg-card p-4 shadow-card transition-all ${
        isSelected ? "border-primary ring-2 ring-primary/30" : "border-border"
      } ${onSelect ? "cursor-pointer hover:border-primary/60" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-foreground truncate">{report.type}</h3>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${priorityBadge[report.priority]}`}
            >
              {report.priority}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${statusBadge[report.status]}`}
            >
              {report.status.replace("_", " ")}
            </span>
            {isAssignedToMe && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold uppercase text-primary">
                <ShieldCheck className="h-3 w-3" /> Assigned to you
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-foreground/80 line-clamp-2">{report.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {report.locationLabel ||
                `${report.latitude.toFixed(3)}, ${report.longitude.toFixed(3)}`}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {timeAgo(report.createdAt)}
            </span>
            {typeof distanceKm === "number" && (
              <span className="font-semibold text-primary">
                {distanceKm < 1 ? `${Math.round(distanceKm * 1000)} m` : `${distanceKm.toFixed(1)} km`}
              </span>
            )}
          </div>
          {report.assignedToName && (
            <div className="mt-1.5 text-xs text-muted-foreground">
              Responder: <span className="font-medium text-foreground">{report.assignedToName}</span>
            </div>
          )}
        </div>
      </div>

      {(canRespond || canResolve) && (
        <div className="mt-3 flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
          {canRespond && (
            <Button
              variant="emergency"
              size="sm"
              disabled={responding}
              onClick={() => onRespond?.(report)}
            >
              {responding ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {respondLabel}
            </Button>
          )}
          {canResolve && (
            <Button
              variant="outline-brand"
              size="sm"
              disabled={resolving}
              onClick={() => onResolve?.(report)}
            >
              {resolving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Mark resolved
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
