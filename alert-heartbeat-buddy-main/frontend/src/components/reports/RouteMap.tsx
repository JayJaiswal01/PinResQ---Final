import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import type { Report, LatLng } from "@/lib/types";

const priorityColor: Record<Report["priority"], string> = {
  high: "#E53E5C",
  medium: "#F59E0B",
  low: "#10B981",
};

function pinIcon(color: string, opts?: { ring?: boolean; label?: string }) {
  const ring = opts?.ring
    ? `<div style="position:absolute;left:50%;top:0;transform:translateX(-50%);width:46px;height:46px;border-radius:50%;border:3px solid ${color};opacity:.45;animation:pinresq-ring 1.6s ease-out infinite;"></div>`
    : "";
  const html = `
    <div style="position:relative;width:34px;height:44px;">
      ${ring}
      <div style="position:absolute;left:50%;top:0;transform:translateX(-50%);
        width:34px;height:34px;border-radius:50%;background:${color};
        box-shadow:0 4px 14px ${color}66;border:3px solid white;
        display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:14px;">${opts?.label ?? "+"}</div>
      <div style="position:absolute;left:50%;bottom:0;transform:translateX(-50%);
        width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:10px solid ${color};"></div>
    </div>`;
  return L.divIcon({
    html,
    className: "pinresq-marker",
    iconSize: [34, 44],
    iconAnchor: [17, 44],
    popupAnchor: [0, -40],
  });
}

function responderIcon() {
  const html = `
    <div style="position:relative;width:32px;height:32px;">
      <div style="width:32px;height:32px;border-radius:50%;background:#1E40AF;border:3px solid white;
        box-shadow:0 4px 14px rgba(30,64,175,.45);display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:13px;">YOU</div>
    </div>`;
  return L.divIcon({
    html,
    className: "pinresq-marker",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

function FitToContent({
  reports,
  responder,
  selected,
}: {
  reports: Report[];
  responder?: LatLng | null;
  selected?: Report | null;
}) {
  const map = useMap();
  useEffect(() => {
    const points: [number, number][] = [];
    if (selected && responder) {
      points.push([selected.latitude, selected.longitude]);
      points.push([responder.latitude, responder.longitude]);
    } else {
      reports.forEach((r) => points.push([r.latitude, r.longitude]));
      if (responder) points.push([responder.latitude, responder.longitude]);
    }
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 14);
      return;
    }
    map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 15 });
  }, [reports, responder, selected, map]);
  return null;
}

interface RouteMapProps {
  reports: Report[];
  responder?: LatLng | null;
  selectedReport?: Report | null;
  assignedIds?: Set<string>;
  onSelectReport?: (r: Report) => void;
  height?: string;
}

export function RouteMap({
  reports,
  responder,
  selectedReport,
  assignedIds,
  onSelectReport,
  height = "60vh",
}: RouteMapProps) {
  const center = useMemo<[number, number]>(() => {
    if (responder) return [responder.latitude, responder.longitude];
    if (reports.length > 0) return [reports[0].latitude, reports[0].longitude];
    return [25.4358, 81.8463];
  }, [reports, responder]);

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-border shadow-card"
      style={{ height }}
    >
      <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }} scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitToContent reports={reports} responder={responder} selected={selectedReport} />

        {reports.map((r) => {
          const isAssigned = assignedIds?.has(r.id);
          const isSelected = selectedReport?.id === r.id;
          return (
            <Marker
              key={r.id}
              position={[r.latitude, r.longitude]}
              icon={pinIcon(priorityColor[r.priority], { ring: isAssigned || isSelected })}
              eventHandlers={
                onSelectReport ? { click: () => onSelectReport(r) } : undefined
              }
            >
              <Popup>
                <div className="space-y-1.5 text-sm">
                  <div className="font-semibold">{r.type}</div>
                  <div className="text-foreground/80">{r.description}</div>
                  {r.locationLabel && (
                    <div className="text-xs text-muted-foreground">{r.locationLabel}</div>
                  )}
                  <div className="text-[11px] text-muted-foreground">
                    Status: <span className="font-medium capitalize">{r.status.replace("_", " ")}</span>
                  </div>
                  {r.assignedToName && (
                    <div className="text-[11px] text-muted-foreground">
                      Responder: <span className="font-medium">{r.assignedToName}</span>
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}

        {responder && (
          <Marker position={[responder.latitude, responder.longitude]} icon={responderIcon()}>
            <Popup>Your current location</Popup>
          </Marker>
        )}

        {responder && selectedReport && (
          <Polyline
            positions={[
              [responder.latitude, responder.longitude],
              [selectedReport.latitude, selectedReport.longitude],
            ]}
            pathOptions={{ color: "#E53E5C", weight: 5, opacity: 0.85, dashArray: "10 8" }}
          />
        )}
      </MapContainer>
    </div>
  );
}
