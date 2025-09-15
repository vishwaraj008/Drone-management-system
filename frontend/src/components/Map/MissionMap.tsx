import React, { useEffect } from "react";
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

interface Telemetry {
  lat?: number;
  lon?: number;
  battery?: number | null;
  actualPath?: { lat: number; lon: number }[];
}

interface MissionMapProps {
  missionId: number;
  telemetry: Telemetry | null;
  path?: any; // GeoJSON LineString
}

// Drone icons
const droneIconGreen = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/809/809957.png",
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});
const droneIconYellow = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/2463/2463510.png",
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});
const droneIconRed = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/565/565547.png",
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

// Helper component to fit map to path
function FitBounds({ plannedPath }: { plannedPath: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (plannedPath.length > 0) {
      map.fitBounds(plannedPath);
    }
  }, [plannedPath, map]);
  return null;
}

export default function MissionMap({ missionId, telemetry, path }: MissionMapProps) {
  // Planned path (convert [lon, lat] → [lat, lon])
  const plannedPath: [number, number][] =
    path?.coordinates?.map(([lon, lat]: [number, number]) => [lat, lon]) || [];

  // Drone live position
  const livePos: [number, number] =
    telemetry?.lat && telemetry?.lon ? [telemetry.lat, telemetry.lon] : plannedPath[0] || [20, 78]; // fallback India center

  // Drone icon
  const battery = telemetry?.battery ?? 100;
  let icon = droneIconGreen;
  if (battery < 20) icon = droneIconRed;
  else if (battery < 50) icon = droneIconYellow;

  // Actual flown path
  const actualPath =
    telemetry?.actualPath?.map((p) => [p.lat, p.lon] as [number, number]) || [];

  return (
    <MapContainer
      center={livePos}
      zoom={16}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {/* Auto fit to planned path */}
      {plannedPath.length > 0 && <FitBounds plannedPath={plannedPath} />}

      {/* Planned Path (blue dashed) */}
      {plannedPath.length > 0 && (
        <Polyline positions={plannedPath} color="blue" dashArray="6" />
      )}

      {/* Actual Path (green solid) */}
      {actualPath.length > 0 && (
        <Polyline positions={actualPath} color="green" />
      )}

      {/* Drone Marker */}
      {telemetry?.lat && telemetry?.lon && (
        <Marker position={livePos} icon={icon}>
          <Popup>
            Drone #{missionId} <br />
            Battery: {battery}%
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
