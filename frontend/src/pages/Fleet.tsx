import { useEffect, useRef, useState } from "react";
import { PageContainer } from "../layouts/PageContainer";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useQuery } from "@tanstack/react-query";
import api from "../services/api";
import { socket } from "../services/socket";

// ----------------- Icons -----------------
const droneIcons: Record<string, L.Icon> = {
  available: new L.Icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/854/854878.png", // green drone
    iconSize: [30, 30],
  }),
  in_mission: new L.Icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/854/854893.png", // blue drone
    iconSize: [30, 30],
  }),
  maintenance: new L.Icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/854/854894.png", // red drone
    iconSize: [30, 30],
  }),
};

// ----------------- Helpers -----------------
function BatteryBar({ level }: { level: number }) {
  let color = "bg-green-500";
  if (level < 20) color = "bg-red-500";
  else if (level < 60) color = "bg-yellow-500";

  return (
    <div className="w-full bg-gray-200 rounded h-2">
      <div
        className={`${color} h-2 rounded`}
        style={{ width: `${level}%` }}
      ></div>
    </div>
  );
}

// ----------------- Fetch Drones -----------------
async function fetchDrones() {
  const res = await api.get("/drones");
  return res.data;
}

// ----------------- Main Component -----------------
export default function FleetDashboard() {
  const { data: dronesData, refetch } = useQuery({
    queryKey: ["drones"],
    queryFn: fetchDrones,
  });

  const [drones, setDrones] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [selectedDrone, setSelectedDrone] = useState<any | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState<any | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<any | null>(null);

  const mapRef = useRef<L.Map | null>(null);

  // Load initial drones
  useEffect(() => {
    if (dronesData) setDrones(dronesData);
  }, [dronesData]);

  // Socket live updates
  useEffect(() => {
    socket.on("drone_update", (updatedDrone: any) => {
      setDrones((prev) => {
        const exists = prev.some((d) => d.id === updatedDrone.id);
        return exists
          ? prev.map((d) => (d.id === updatedDrone.id ? updatedDrone : d))
          : [...prev, updatedDrone];
      });
    });
    return () => {
      socket.off("drone_update");
    };
  }, []);

  // Filter drones
  const visibleDrones = drones.filter(
    (d) => filter === "all" || d.status === filter
  );

  // Center map on row click
  const centerOnDrone = (drone: any) => {
    setSelectedDrone(drone);
    if (mapRef.current && drone.location?.coordinates) {
      const [lon, lat] = drone.location.coordinates;
      mapRef.current.setView([lat, lon], 12);
    }
  };

  // Handle add
  const handleAddDrone = async (e: any) => {
    e.preventDefault();
    const form = e.target;
    const newDrone = {
      name: form.name.value,
      model: form.model.value,
      status: form.status.value,
      battery_level: Number(form.battery.value),
      location: {
        type: "Point",
        coordinates: [
          parseFloat(form.longitude.value),
          parseFloat(form.latitude.value),
        ],
      },
    };
    await api.post("/drones", newDrone);
    setShowAdd(false);
    refetch();
  };

  // Handle edit
  const handleEditDrone = async (e: any) => {
    e.preventDefault();
    const form = e.target;
    const updatedDrone = {
      name: form.name.value,
      model: form.model.value,
      status: form.status.value,
      battery_level: Number(form.battery.value),
      location: {
        type: "Point",
        coordinates: [
          parseFloat(form.longitude.value),
          parseFloat(form.latitude.value),
        ],
      },
    };
    await api.patch(`/drones/${showEdit.id}`, updatedDrone);
    setShowEdit(null);
    refetch();
  };

  // Handle delete
  const handleDeleteDrone = async () => {
    if (!confirmDelete) return;
    await api.delete(`/drones/${confirmDelete.id}`);
    setConfirmDelete(null);
    setShowEdit(null);
    refetch();
  };

  return (
    <PageContainer title="Fleet Dashboard">
      <div className="flex flex-col md:flex-row gap-6 h-[80vh]">
        {/* Left: Map */}
        <div className="flex-1">
          <Card className="h-full shadow-md">
            <CardHeader>
              <CardTitle>Drones Map</CardTitle>
            </CardHeader>
            <CardContent className="h-full">
              <MapContainer
                center={[20.5937, 78.9629]}
                zoom={5}
                className="h-full w-full rounded-md"
                whenReady={(event) => {
                  mapRef.current = event.target as L.Map;
                }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {visibleDrones.map((drone) => {
                  if (!drone.location?.coordinates) return null;
                  const [lon, lat] = drone.location.coordinates;
                  return (
                    <Marker
                      key={drone.id}
                      position={[lat, lon]}
                      icon={droneIcons[drone.status] || droneIcons.available}
                    >
                      <Popup>
                        <b>{drone.name}</b> <br />
                        Status: {drone.status} <br />
                        Battery: {drone.battery_level}%
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            </CardContent>
          </Card>
        </div>

        {/* Right: Table + Controls */}
        <div className="w-full md:w-96">
          <Card className="h-full shadow-md overflow-auto">
            <CardHeader className="flex justify-between items-center">
              <CardTitle>Drone Inventory</CardTitle>
              <button
                className="bg-blue-600 text-white px-3 py-1 rounded"
                onClick={() => setShowAdd(true)}
              >
                + Add
              </button>
            </CardHeader>
            <CardContent>
              {/* Filter */}
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="mb-3 w-full border rounded p-2"
              >
                <option value="all">All</option>
                <option value="available">Available</option>
                <option value="in_mission">In Mission</option>
                <option value="maintenance">Maintenance</option>
              </select>

              {/* Table */}
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2">Model</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Battery</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleDrones.map((drone) => (
                    <tr
                      key={drone.id}
                      className="border-b hover:bg-gray-100 cursor-pointer"
                      onClick={() => centerOnDrone(drone)}
                      onDoubleClick={() => setShowEdit(drone)}
                    >
                      <td className="p-2">{drone.name}</td>
                      <td className="p-2">{drone.model || "—"}</td>
                      <td className="p-2 capitalize">{drone.status}</td>
                      <td className="p-2 w-24">
                        <BatteryBar level={drone.battery_level} />
                        <span className="text-xs">{drone.battery_level}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-[9999]">
          <form
            onSubmit={handleAddDrone}
            className="bg-white p-6 rounded shadow-md w-96 space-y-3"
          >
            <h3 className="font-bold text-lg">Add Drone</h3>
            <input name="name" placeholder="Name" className="w-full border p-2" />
            <input name="model" placeholder="Model" className="w-full border p-2" />
            <select name="status" className="w-full border p-2">
              <option value="available">Available</option>
              <option value="in_mission">In Mission</option>
              <option value="maintenance">Maintenance</option>
            </select>
            <input
              name="battery"
              type="number"
              placeholder="Battery %"
              className="w-full border p-2"
            />
            <input
              name="latitude"
              type="number"
              step="any"
              placeholder="Latitude"
              className="w-full border p-2"
            />
            <input
              name="longitude"
              type="number"
              step="any"
              placeholder="Longitude"
              className="w-full border p-2"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-3 py-1 border rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 bg-blue-600 text-white rounded"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Modal */}
      {showEdit && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-[9999]">
          <form
            onSubmit={handleEditDrone}
            className="bg-white p-6 rounded shadow-md w-96 space-y-3"
          >
            <h3 className="font-bold text-lg">Edit Drone</h3>
            <input
              name="name"
              defaultValue={showEdit.name}
              className="w-full border p-2"
            />
            <input
              name="model"
              defaultValue={showEdit.model}
              className="w-full border p-2"
            />
            <select name="status" defaultValue={showEdit.status} className="w-full border p-2">
              <option value="available">Available</option>
              <option value="in_mission">In Mission</option>
              <option value="maintenance">Maintenance</option>
            </select>
            <input
              name="battery"
              type="number"
              defaultValue={showEdit.battery_level}
              className="w-full border p-2"
            />
            <input
              name="latitude"
              type="number"
              step="any"
              defaultValue={showEdit.location?.coordinates[1]}
              className="w-full border p-2"
            />
            <input
              name="longitude"
              type="number"
              step="any"
              defaultValue={showEdit.location?.coordinates[0]}
              className="w-full border p-2"
            />

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setConfirmDelete(showEdit)}
                className="px-3 py-1 bg-red-600 text-white rounded"
              >
                Delete
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowEdit(null)}
                  className="px-3 py-1 border rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 bg-blue-600 text-white rounded"
                >
                  Update
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Delete */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-[99999]">
          <div className="bg-white p-6 rounded shadow-md w-80 space-y-4">
            <h3 className="font-bold text-lg">Delete Drone</h3>
            <p>
              Are you sure you want to delete{" "}
              <span className="font-semibold">{confirmDelete.name}</span>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-3 py-1 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteDrone}
                className="px-3 py-1 bg-red-600 text-white rounded"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
