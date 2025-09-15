import React from "react";

interface Telemetry {
  progress?: number;
  battery?: number | null;
  eta?: string | null;
  distanceCovered?: number;
  lat?: number;
  lon?: number;
  altitude?: number;
  speed?: number;
  actualPath?: { lat: number; lon: number }[];
}

interface TelemetryPanelProps {
  telemetry: Telemetry | null;
  status: string;
}

export default function TelemetryPanel({ telemetry, status }: TelemetryPanelProps) {
  if (!telemetry) return <div className="p-4 border rounded">Waiting for telemetry...</div>;

  const battery = telemetry.battery ?? 100;
  const batteryColor = battery > 50 ? "text-green-600" : battery > 20 ? "text-yellow-600" : "text-red-600";
  const progress = telemetry.progress ?? 0;

  return (
    <div className="p-4 border rounded shadow bg-white">
      <h2 className="text-lg font-bold mb-2">Mission Status</h2>

      <p>
        Status: <span className="font-semibold capitalize">{status}</span>
      </p>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <div>
          <p className="text-sm text-gray-600">Progress</p>
          <div className="font-medium">{progress}%</div>
        </div>

        <div>
          <p className="text-sm text-gray-600">Battery</p>
          <div className={`font-medium ${batteryColor}`}>{battery}%</div>
        </div>

        <div>
          <p className="text-sm text-gray-600">ETA</p>
          <div className="font-medium">{telemetry.eta ?? "—"}</div>
        </div>

        <div>
          <p className="text-sm text-gray-600">Distance</p>
          <div className="font-medium">{telemetry.distanceCovered ?? 0} m</div>
        </div>
      </div>

      <div className="mt-3">
        <div className="w-full bg-gray-200 rounded h-3 overflow-hidden">
          <div
            className="h-3"
            style={{
              width: `${Math.max(0, Math.min(progress, 100))}%`,
              background: progress < 100 ? "linear-gradient(90deg,#60a5fa,#3b82f6)" : "#10b981",
            }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">{progress}% complete — ETA: {telemetry.eta ?? "—"}</p>
      </div>

      <div className="mt-3 text-sm text-gray-600">
        <p>
          Lat/Lon:{" "}
          {telemetry.lat !== undefined && telemetry.lon !== undefined ? `${telemetry.lat.toFixed(5)}, ${telemetry.lon.toFixed(5)}` : "—"}
        </p>
        <p>Altitude: {telemetry.altitude ?? "—"} m</p>
        <p>Speed: {telemetry.speed ?? "—"} m/s</p>
      </div>
    </div>
  );
}
