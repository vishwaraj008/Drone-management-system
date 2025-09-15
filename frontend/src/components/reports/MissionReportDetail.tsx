import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Polyline, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";

interface MissionReportDetailProps {
  report: any;
  onClose: () => void;
}

export default function MissionReportDetail({ report, onClose }: MissionReportDetailProps) {
  const [logs, setLogs] = useState<any[]>([]);
  const [mission, setMission] = useState<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const missionRes = await fetch(`http://localhost:3000/api/missions/${report.mission_id}`);
        const missionData = await missionRes.json();
        setMission(missionData);

        const logsRes = await fetch(`http://localhost:3000/api/missionLogs/${report.mission_id}`);
        const logsData = await logsRes.json();
        setLogs(logsData);
      } catch (err) {
        console.error("❌ Failed to fetch mission detail", err);
      }
    })();
  }, [report.mission_id]);

  // Paths
  const plannedPath =
    mission?.path?.coordinates?.map(([lon, lat]: [number, number]) => [lat, lon]) || [];
  const flownPath =
    logs.map((log) => [log.position.y, log.position.x]) || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-4/5 h-4/5 p-6 flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h2 className="text-xl font-bold">Mission {report.mission_id} Report</h2>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded bg-red-500 text-white hover:bg-red-600"
          >
            Close
          </button>
        </div>

        {/* Map */}
        <div className="flex-1 rounded-md overflow-hidden mb-4">
          <MapContainer
            center={plannedPath[0] || [20, 78]}
            zoom={15}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {plannedPath.length > 0 && <Polyline positions={plannedPath} color="blue" dashArray="6" />}
            {flownPath.length > 0 && <Polyline positions={flownPath} color="green" />}
            {flownPath.length > 0 && (
              <Marker position={flownPath[flownPath.length - 1]}>
                <Popup>Drone final position</Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {/* Battery Chart */}
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={logs}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="timestamp" hide />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="battery_level" stroke="#ef4444" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
