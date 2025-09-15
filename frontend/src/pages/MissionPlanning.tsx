import { useEffect, useRef, useState } from "react";
import { PageContainer } from "../layouts/PageContainer";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { MapContainer, TileLayer, Marker, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-draw/dist/leaflet.draw.css";
import "leaflet-draw";
import { useQuery } from "@tanstack/react-query";
import api from "../services/api";

async function fetchDrones() {
  const res = await api.get("/drones");
  return res.data;
}

export default function MissionPlanning() {
  const { data: drones } = useQuery({
    queryKey: ["drones"],
    queryFn: fetchDrones,
  });

  const [missionName, setMissionName] = useState("");
  const [assignedDrone, setAssignedDrone] = useState("");
  const [altitude, setAltitude] = useState(100);
  const [overlap, setOverlap] = useState(30);
  const [pattern, setPattern] = useState("crosshatch");
  const [droneSpeed, setDroneSpeed] = useState(5);
  const [captureFrequency, setCaptureFrequency] = useState(5);
  const [sensorType, setSensorType] = useState("camera");
  const [geometry, setGeometry] = useState<any>(null);
  const [waypoints, setWaypoints] = useState<{ lat: number; lng: number }[]>([]);

  const mapRef = useRef<L.Map | null>(null);

  // Setup drawing tools for area selection
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    const drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);

    const drawControl = new L.Control.Draw({
      draw: {
        polygon: true,
        rectangle: true,
        marker: false,
        polyline: false,
        circle: false,
        circlemarker: false,
      },
      edit: {
        featureGroup: drawnItems,
      },
    });
    map.addControl(drawControl);

    map.on(L.Draw.Event.CREATED, (e: any) => {
      const layer = e.layer;
      drawnItems.addLayer(layer);
      const geojson = layer.toGeoJSON();
      setGeometry(geojson);
      console.log("Geometry drawn:", geojson);
    });

    return () => {
      map.removeControl(drawControl);
    };
  }, []);

  // Allow clicking on map to add waypoints
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    function handleClick(e: any) {
      setWaypoints((prev) => [...prev, { lat: e.latlng.lat, lng: e.latlng.lng }]);
    }

    map.on("click", handleClick);
    return () => {
      map.off("click", handleClick);
    };
  }, []);

  // Pre-flight simple estimates
  const estimatedDistance = waypoints.length * 50; // dummy estimate
  const estimatedDuration = estimatedDistance / (droneSpeed || 1);
  const estimatedCoverage = geometry ? 1000 : 0; // placeholder

  const handleSubmit = async () => {
  if (!missionName || !assignedDrone) {
    alert("Please fill all required fields");
    return;
  }

  let finalPath = null;

  if (waypoints.length > 0) {
    // ✅ If user clicked waypoints, use them as LineString
    finalPath = {
      type: "LineString",
      coordinates: waypoints.map((wp) => [wp.lng, wp.lat]),
    };
  } else if (geometry) {
    // ✅ If user drew a shape with Leaflet.Draw
    if (geometry.geometry.type === "Polygon") {
      // take outer ring of polygon
      const coords = geometry.geometry.coordinates[0];
      finalPath = { type: "LineString", coordinates: coords };
    } else if (geometry.geometry.type === "LineString") {
      finalPath = geometry.geometry;
    }
  }

  const payload: any = {
    name: missionName,
    drone_id: assignedDrone,
    altitude,
    overlap_percentage: overlap,
    flight_pattern: pattern,
    area: geometry || null, // keep full polygon for analytics if needed
    path: finalPath, // ✅ always send a path
    drone_speed: droneSpeed,
    capture_frequency: captureFrequency,
    sensor_type: sensorType,
    estimated_distance: estimatedDistance,
    estimated_duration: estimatedDuration,
    estimated_coverage_area: estimatedCoverage,
  };

  try {
    await api.post("/missions", payload);
    alert("Mission created successfully 🚀");

    // reset form
    setMissionName("");
    setAssignedDrone("");
    setAltitude(100);
    setOverlap(30);
    setPattern("crosshatch");
    setDroneSpeed(5);
    setCaptureFrequency(5);
    setSensorType("camera");
    setGeometry(null);
    setWaypoints([]);
  } catch (err) {
    console.error(err);
    alert("Failed to save mission");
  }
};


  return (
    <PageContainer title="Mission Planning">
      <div className="flex flex-col md:flex-row gap-6 h-[80vh]">
        {/* Left: Map */}
        <div className="flex-1">
          <Card className="h-full shadow-md">
            <CardHeader>
              <CardTitle>Survey Area & Waypoints</CardTitle>
            </CardHeader>
            <CardContent className="h-full">
              <MapContainer
                center={[20.5937, 78.9629]} // India center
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
                {waypoints.map((wp, i) => (
                  <Marker key={i} position={[wp.lat, wp.lng]} />
                ))}
                {waypoints.length > 1 && (
                  <Polyline positions={waypoints.map((wp) => [wp.lat, wp.lng])} />
                )}
              </MapContainer>
            </CardContent>
          </Card>
        </div>

        {/* Right: Config Sidebar */}
        <div className="w-full md:w-80">
          <Card className="h-full shadow-md">
            <CardHeader>
              <CardTitle>Mission Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Mission name */}
              <div>
                <label className="block text-sm font-medium">Mission Name</label>
                <input
                  type="text"
                  value={missionName}
                  onChange={(e) => setMissionName(e.target.value)}
                  className="w-full border rounded-md p-2 dark:bg-gray-700"
                  placeholder="Enter mission name"
                />
              </div>

              {/* Assign Drone */}
              <div>
                <label className="block text-sm font-medium">Assign Drone</label>
                <select
                  value={assignedDrone}
                  onChange={(e) => setAssignedDrone(e.target.value)}
                  className="w-full border rounded-md p-2 dark:bg-gray-700"
                >
                  <option value="">Select a drone</option>
                  {drones?.map((d: any) => (
                    <option key={d.id} value={d.id}>
                      {d.name || `Drone ${d.id}`} ({d.status})
                    </option>
                  ))}
                </select>
              </div>

              {/* Altitude */}
              <div>
                <label className="block text-sm font-medium">Altitude (m)</label>
                <input
                  type="number"
                  value={altitude}
                  onChange={(e) => setAltitude(Number(e.target.value))}
                  className="w-full border rounded-md p-2 dark:bg-gray-700"
                />
              </div>

              {/* Overlap */}
              <div>
                <label className="block text-sm font-medium">Overlap (%)</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={overlap}
                  onChange={(e) => setOverlap(Number(e.target.value))}
                  className="w-full"
                />
                <p>{overlap}%</p>
              </div>

              {/* Pattern */}
              <div>
                <label className="block text-sm font-medium">Flight Pattern</label>
                <select
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  className="w-full border rounded-md p-2 dark:bg-gray-700"
                >
                  <option value="crosshatch">Crosshatch</option>
                  <option value="perimeter">Perimeter</option>
                  <option value="manual">Manual</option>
                </select>
              </div>

              {/* Drone speed */}
              <div>
                <label className="block text-sm font-medium">Drone Speed (m/s)</label>
                <input
                  type="number"
                  value={droneSpeed}
                  onChange={(e) => setDroneSpeed(Number(e.target.value))}
                  className="w-full border rounded-md p-2 dark:bg-gray-700"
                />
              </div>

              {/* Capture frequency */}
              <div>
                <label className="block text-sm font-medium">Capture Frequency (s)</label>
                <input
                  type="number"
                  value={captureFrequency}
                  onChange={(e) => setCaptureFrequency(Number(e.target.value))}
                  className="w-full border rounded-md p-2 dark:bg-gray-700"
                />
              </div>

              {/* Sensor type */}
              <div>
                <label className="block text-sm font-medium">Sensor Type</label>
                <select
                  value={sensorType}
                  onChange={(e) => setSensorType(e.target.value)}
                  className="w-full border rounded-md p-2 dark:bg-gray-700"
                >
                  <option value="camera">Camera</option>
                  <option value="lidar">LiDAR</option>
                  <option value="thermal">Thermal</option>
                </select>
              </div>

              {/* Pre-flight checks */}
              <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md">
                <h4 className="font-semibold mb-2">Pre-Flight Checks</h4>
                <p>Estimated Distance: {estimatedDistance} m</p>
                <p>Estimated Duration: {estimatedDuration.toFixed(1)} s</p>
                <p>Estimated Coverage: {estimatedCoverage} m²</p>
              </div>

              {/* Save */}
              <button
                onClick={handleSubmit}
                className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
              >
                Save Mission
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
