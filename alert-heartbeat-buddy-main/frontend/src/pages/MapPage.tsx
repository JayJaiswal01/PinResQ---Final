import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { AppShell } from "@/components/layout/AppShell";
import { reportsService } from "@/lib/services";
import type { Report } from "@/lib/types";
import { Loader2, Navigation } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

const priorityColor: Record<Report["priority"], string> = {
  high: "#E53E5C",
  medium: "#F59E0B",
  low: "#3B82F6",
};

const priorityLabel: Record<Report["priority"], string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

function makeIcon(priority: Report["priority"]) {
  const color = priorityColor[priority];
  const html = `
    <div style="position:relative;width:34px;height:44px;">
      <div style="position:absolute;left:50%;top:0;transform:translateX(-50%);
        width:34px;height:34px;border-radius:50%;background:${color};
        box-shadow:0 4px 14px ${color}66;border:3px solid white;
        display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:14px;">+</div>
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

const userIcon = L.divIcon({
  html: `
    <div style="position:relative;width:24px;height:24px;">
      <div style="position:absolute;width:100%;height:100%;background:#3B82F6;border-radius:50%;border:3px solid white;box-shadow:0 0 10px rgba(0,0,0,0.3);"></div>
      <div style="position:absolute;width:100%;height:100%;background:#3B82F6;border-radius:50%;animation:ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;opacity:0.6;"></div>
    </div>
    <style>
      @keyframes ping {
        75%, 100% { transform: scale(2.5); opacity: 0; }
      }
    </style>
  `,
  className: "user-location-marker",
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function FitBounds({ reports, userPos }: { reports: Report[]; userPos: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    const points: [number, number][] = reports.map((r) => [r.latitude, r.longitude]);
    if (userPos) points.push(userPos);
    if (points.length === 0) return;
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }, [reports, userPos, map]);
  return null;
}

const MapPage = () => {
  const [reports, setReports] = useState<Report[] | null>(null);
  const [userPos, setUserPos] = useState<[number, number] | null>(null);

  useEffect(() => {
    document.title = "Live Map · PinResQ";
    reportsService.list().then(setReports).catch(() => setReports([]));

    // Live Geolocation Tracking
    if (!navigator.geolocation) {
      toast({ title: "GPS Unavailable", description: "Your browser doesn't support live location tracking.", variant: "destructive" });
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude]);
      },
      (err) => {
        console.error("GPS Error:", err);
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 5000 }
    );

    // WebSocket Subscription for Real-time Reports
    const socket = new SockJS(`${import.meta.env.VITE_API_URL}/ws`);
    const stompClient = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      onConnect: () => {
        stompClient.subscribe("/topic/reports", (message) => {
          const newReport = JSON.parse(message.body);
          setReports((prev) => {
            if (!prev) return [newReport];
            if (prev.some((r) => r.id === newReport.id)) return prev;
            return [newReport, ...prev];
          });
          toast({
            title: "New Incident Reported",
            description: `${newReport.type}: ${newReport.description.substring(0, 50)}...`,
          });
        });
      },
    });

    stompClient.activate();

    return () => {
      navigator.geolocation.clearWatch(watchId);
      if (stompClient.active) stompClient.deactivate();
    };
  }, []);

  const center = useMemo<[number, number]>(() => {
    if (userPos) return userPos;
    if (reports && reports.length > 0) return [reports[0].latitude, reports[0].longitude];
    return [25.4358, 81.8463];
  }, [reports, userPos]);

  return (
    <AppShell>
      <div className="container pt-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Live Map</h1>
            <p className="text-sm text-muted-foreground">All reported incidents in your area.</p>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-xs">
            {(["high", "medium", "low"] as const).map((p) => (
              <div key={p} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: priorityColor[p] }} />
                <span className="text-muted-foreground">{priorityLabel[p]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative h-[60vh] sm:h-[70vh] overflow-hidden rounded-2xl border border-border shadow-card">
          {reports === null ? (
            <div className="flex h-full items-center justify-center bg-muted">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : (
            <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }} scrollWheelZoom>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <FitBounds reports={reports} userPos={userPos} />
              
              {userPos && (
                <Marker position={userPos} icon={userIcon}>
                  <Popup>
                    <div className="text-sm font-semibold">You are here</div>
                  </Popup>
                </Marker>
              )}

              {reports.map((r) => (
                <Marker key={r.id} position={[r.latitude, r.longitude]} icon={makeIcon(r.priority)}>
                  <Popup>
                    <div className="space-y-1.5 text-sm">
                      <div className="flex items-center gap-2">
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-white"
                          style={{ background: priorityColor[r.priority] }}
                        >
                          {priorityLabel[r.priority]}
                        </span>
                        <span className="font-semibold">{r.type}</span>
                      </div>
                      <div className="text-foreground/80">{r.description}</div>
                      {r.locationLabel && <div className="text-xs text-muted-foreground">{r.locationLabel}</div>}
                      <div className="text-[11px] text-muted-foreground">
                        Status: <span className="font-medium capitalize">{r.status.replace("_", " ")}</span>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}
        </div>

        {reports && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold mb-3">Nearby Incidents</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {reports.slice(0, 6).map((r) => (
                <div key={r.id} className="rounded-2xl border border-border bg-card p-4 shadow-card">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-foreground">{r.type}</div>
                      <div className="text-xs text-muted-foreground">{r.locationLabel || `${r.latitude.toFixed(3)}, ${r.longitude.toFixed(3)}`}</div>
                    </div>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase text-white"
                      style={{ background: priorityColor[r.priority] }}
                    >
                      {priorityLabel[r.priority]}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-foreground/80 line-clamp-2">{r.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default MapPage;
