import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";

function pinIcon() {
  const html = `
    <div style="position:relative;width:34px;height:44px;">
      <div style="position:absolute;left:50%;top:0;transform:translateX(-50%);width:46px;height:46px;border-radius:50%;border:3px solid #E53E5C;opacity:.45;animation:pinresq-ring 1.6s ease-out infinite;"></div>
      <div style="position:absolute;left:50%;top:0;transform:translateX(-50%);
        width:34px;height:34px;border-radius:50%;background:#E53E5C;
        box-shadow:0 4px 14px #E53E5C66;border:3px solid white;
        display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:14px;">+</div>
      <div style="position:absolute;left:50%;bottom:0;transform:translateX(-50%);
        width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:10px solid #E53E5C;"></div>
    </div>`;
  return L.divIcon({
    html,
    className: "pinresq-marker",
    iconSize: [34, 44],
    iconAnchor: [17, 44],
  });
}

function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.setView([lat, lng], Math.max(map.getZoom(), 15), { animate: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng]);
  return null;
}

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  return null;
}

interface LocationPickerMapProps {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number) => void;
  height?: string;
}

export function LocationPickerMap({
  latitude,
  longitude,
  onChange,
  height = "240px",
}: LocationPickerMapProps) {
  const hasPoint = Number.isFinite(latitude) && Number.isFinite(longitude);
  const center = useMemo<[number, number]>(
    () => (hasPoint ? [latitude, longitude] : [25.4358, 81.8463]),
    [hasPoint, latitude, longitude],
  );

  const icon = useMemo(() => pinIcon(), []);

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-border shadow-card"
      style={{ height }}
    >
      <MapContainer
        center={center}
        zoom={hasPoint ? 15 : 13}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onPick={onChange} />
        {hasPoint && (
          <>
            <Recenter lat={latitude} lng={longitude} />
            <Marker
              position={[latitude, longitude]}
              icon={icon}
              draggable
              eventHandlers={{
                dragend: (e) => {
                  const m = e.target as L.Marker;
                  const { lat, lng } = m.getLatLng();
                  onChange(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
                },
              }}
            />
          </>
        )}
      </MapContainer>
      <div className="pointer-events-none absolute bottom-2 left-2 right-2 rounded-lg bg-background/90 backdrop-blur px-3 py-1.5 text-[11px] text-muted-foreground shadow-card">
        Tap the map to drop a pin · drag the pin to fine-tune
      </div>
    </div>
  );
}
