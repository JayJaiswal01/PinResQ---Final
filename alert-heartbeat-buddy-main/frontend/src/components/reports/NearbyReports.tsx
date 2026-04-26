import { useMemo } from "react";
import { ReportCard } from "./ReportCard";
import { distanceKm } from "@/lib/services";
import type { LatLng, Report } from "@/lib/types";

interface NearbyReportsProps {
  reports: Report[];
  origin: LatLng | null;
  radiusKm: number;
  currentUserId?: string;
  selectedId?: string | null;
  respondingId?: string | null;
  resolvingId?: string | null;
  respondLabel?: string;
  onRespond?: (r: Report) => void;
  onResolve?: (r: Report) => void;
  onSelect?: (r: Report) => void;
  emptyMessage?: string;
}

export function NearbyReports({
  reports,
  origin,
  radiusKm,
  currentUserId,
  selectedId,
  respondingId,
  resolvingId,
  respondLabel,
  onRespond,
  onResolve,
  onSelect,
  emptyMessage = "No nearby incidents in range right now.",
}: NearbyReportsProps) {
  const enriched = useMemo(() => {
    return reports
      .map((r) => ({
        report: r,
        distance: origin ? distanceKm(origin, r) : undefined,
      }))
      .filter(({ distance }) => (origin ? (distance ?? Infinity) <= radiusKm : true))
      .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  }, [reports, origin, radiusKm]);

  if (enriched.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {enriched.map(({ report, distance }) => (
        <ReportCard
          key={report.id}
          report={report}
          distanceKm={distance}
          isAssignedToMe={report.assignedToId === currentUserId}
          isSelected={selectedId === report.id}
          responding={respondingId === report.id}
          resolving={resolvingId === report.id}
          respondLabel={respondLabel}
          onRespond={onRespond}
          onResolve={onResolve}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
