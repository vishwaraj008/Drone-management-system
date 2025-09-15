import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { PageContainer } from "../layouts/PageContainer";
import CountUp from "react-countup";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import api from "../services/api";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

// Default drone marker icon
const droneIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/808/808485.png",
  iconSize: [32, 32],
});

// Fetch missions
async function fetchMissions() {
  const res = await api.get("/missions");
  return res.data;
}

// Fetch drones
async function fetchDrones() {
  const res = await api.get("/drones");
  return res.data;
}

export default function Dashboard() {
  const { data: missions, isLoading: missionsLoading } = useQuery({
    queryKey: ["missions"],
    queryFn: fetchMissions,
  });

  const { data: drones, isLoading: dronesLoading } = useQuery({
    queryKey: ["drones"],
    queryFn: fetchDrones,
  });

  // Live drone state
  const [liveDrones, setLiveDrones] = useState<{
    id: string;
    name?: string;
    status: string;
    battery: number;
    lat?: number;
    lng?: number;
  }[]>([]);

  useEffect(() => {
    if (drones) setLiveDrones(drones);

    const socket = io(import.meta.env.VITE_WS_URL || "http://localhost:3000", {
      transports: ["websocket"],
    });

    // listen for telemetry updates
    socket.on("droneUpdate", (update: { id: string; name?: string; status?: string; battery?: number; lat?: number; lng?: number }) => {
      setLiveDrones((prev) =>
        prev.map((d) => (d.id === update.id ? { ...d, ...update } : d))
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [drones]);

  // Stats
  const totalMissions = missions?.length || 0;
  const activeMissions =
    missions?.filter((m: { status: string }) => m.status === "in-progress")
      .length || 0;
  const completedMissions =
    missions?.filter((m: { status: string }) => m.status === "completed")
      .length || 0;

  const totalDrones = liveDrones?.length || 0;
  const availableDrones =
    liveDrones?.filter((d: { status: string }) => d.status === "available")
      .length || 0;

  // Group missions by month
  const missionsPerMonth: { month: string; missions: number }[] = [];
  if (missions) {
    const grouped: Record<string, number> = {};
    missions.forEach((m: { createdAt?: string; created_at?: string }) => {
      const rawDate = m.createdAt || m.created_at;
      if (!rawDate) return;
      const date = new Date(rawDate);
      if (isNaN(date.getTime())) return;
      const month = date.toLocaleString("default", { month: "short" });
      const year = date.getFullYear();
      const label = `${month} ${year}`;
      grouped[label] = (grouped[label] || 0) + 1;
    });
    Object.entries(grouped).forEach(([month, count]) =>
      missionsPerMonth.push({ month, missions: count })
    );
  }

  return (
    <PageContainer title="Dashboard">
      {/* KPI cards row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Total Missions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              <CountUp end={totalMissions} duration={2} />
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Active Missions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-yellow-600">
              <CountUp end={activeMissions} duration={2} />
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Available Drones</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">
              <CountUp end={availableDrones} duration={2} />
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Bottom row: Map & Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Mini Map */}
        <Card className="shadow-md h-[400px]">
          <CardHeader>
            <CardTitle>Drone Locations (Live)</CardTitle>
          </CardHeader>
          <CardContent className="h-full">
            {dronesLoading ? (
              <p>Loading drones...</p>
            ) : liveDrones && liveDrones.length > 0 ? (
              <MapContainer
                center={[liveDrones[0].lat || 0, liveDrones[0].lng || 0]}
                zoom={5}
                className="h-full w-full rounded-md"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {liveDrones.map((drone: { id: string; lat?: number; lng?: number; name?: string; status: string; battery: number }) =>
                  drone.lat && drone.lng ? (
                    <Marker
                      key={drone.id}
                      position={[drone.lat, drone.lng]}
                      icon={droneIcon}
                    >
                      <Popup>
                        <b>{drone.name || `Drone ${drone.id}`}</b>
                        <br />
                        Status: {drone.status}
                        <br />
                        Battery: {drone.battery}%
                      </Popup>
                    </Marker>
                  ) : null
                )}
              </MapContainer>
            ) : (
              <p>No drone location data</p>
            )}
          </CardContent>
        </Card>

        {/* Right: Missions per month chart */}
        <Card className="shadow-md h-[400px]">
          <CardHeader>
            <CardTitle>Missions Per Month</CardTitle>
          </CardHeader>
          <CardContent className="h-full">
            {missionsLoading ? (
              <p>Loading chart...</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={missionsPerMonth}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-300" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="missions" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
