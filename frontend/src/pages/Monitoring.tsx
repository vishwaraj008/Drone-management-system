import { useEffect, useState } from "react";
import MissionMap from "../components/Map/MissionMap";
import TelemetryPanel from "../components/Monitoring/TelemetryPanel";
import ControlPanel from "../components/Monitoring/ControlPanel";
import missionService from "../services/missionService";
import socketService from "../services/socket";

interface Telemetry {
  missionId: number;
  lat?: number;
  lon?: number;
  altitude?: number;
  speed?: number;
  battery?: number;
  progress?: number;
  distanceCovered?: number;
  eta?: string | null;
  status?: string;
  timestamp?: string;
  // internal
  actualPath?: { lat: number; lon: number }[];
}

interface Mission {
  id: number;
  name: string;
  status: string;
  path?: any;
}

export default function Monitoring() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [telemetry, setTelemetry] = useState<Telemetry | null>(null);
  const [status, setStatus] = useState<string>("idle");
  const [loading, setLoading] = useState<boolean>(false);

  // Load missions list
  async function loadMissions() {
    setLoading(true);
    try {
      const all = await missionService.getAllMissions();
      setMissions(all);
    } catch (err) {
      console.error("Failed to fetch missions", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMissions();
    // ensure socket connection is established
    socketService.socket?.connect?.();
    return () => {
      // keep socket open globally (optional); we'll remove listeners in per-mission effect
    };
  }, []);

  // When user selects a mission: join socket room, fetch current status/telemetry, subscribe to events
  useEffect(() => {
    // cleanup previous listeners/room
    socketService.removeAllListeners();

    if (!selectedMission) {
      setTelemetry(null);
      setStatus("idle");
      return;
    }

    const missionId = selectedMission.id;

    // Join mission room
    try {
      socketService.joinMission(missionId);
    } catch (err) {
      console.warn("socket joinMission failed:", err);
    }

    // Load initial mission status and telemetry from REST
    (async () => {
      try {
        const ms = await missionService.getMissionStatus(missionId);
        setStatus(ms.status || "idle");
        setTelemetry((prev) => ({
          ...(prev ?? {}),
          missionId,
          progress: ms.progress,
          eta: ms.eta ?? null,
          battery: ms.battery ?? null,
          distanceCovered: ms.distanceCovered ?? 0,
          actualPath: prev?.actualPath ?? [],
        }));
      } catch (err) {
        console.warn("getMissionStatus failed:", err);
      }

      try {
        const mt = await missionService.getMissionTelemetry(missionId);
        setTelemetry((prev) => {
          const prevPath = prev?.actualPath ?? [];
          const newPoint =
            mt && mt.lat !== undefined && mt.lon !== undefined ? { lat: mt.lat, lon: mt.lon } : null;
          const nextPath = newPoint ? [...prevPath, newPoint] : prevPath;
          return {
            ...(prev ?? {}),
            ...mt,
            actualPath: nextPath,
          } as Telemetry;
        });
      } catch (err) {
        console.warn("getMissionTelemetry failed:", err);
      }
    })();

    // Handler for mission updates (progress/status/battery/eta)
    const onMissionUpdateHandler = (payload: any) => {
      if (!payload) return;
      // payload expected shape: { missionId, status, progress, eta, battery, distanceCovered }
      if (payload.missionId !== missionId) return;
      setTelemetry((prev) => ({
        ...(prev ?? {}),
        missionId,
        progress: payload.progress ?? prev?.progress,
        eta: payload.eta ?? prev?.eta,
        battery: payload.battery ?? prev?.battery,
        distanceCovered: payload.distanceCovered ?? prev?.distanceCovered,
        status: payload.status ?? prev?.status,
        actualPath: prev?.actualPath ?? [],
      }));
      setStatus(payload.status ?? status);
      setMissions((prev) => prev.map((m) => (m.id === missionId ? { ...m, status: payload.status ?? m.status } : m)));
    };

    // Handler for drone updates (lat/lon)
    const onDroneUpdateHandler = (payload: any) => {
      if (!payload) return;
      // payload expected shape: { missionId, lat, lon, altitude, speed, battery, timestamp }
      if (payload.missionId !== missionId) return;

      setTelemetry((prev) => {
        const prevPath = prev?.actualPath ?? [];
        const newPoint =
          payload.lat !== undefined && payload.lon !== undefined ? { lat: payload.lat, lon: payload.lon } : null;
        const nextPath = newPoint ? [...prevPath, newPoint] : prevPath;

        return {
          ...(prev ?? {}),
          missionId,
          lat: payload.lat ?? prev?.lat,
          lon: payload.lon ?? prev?.lon,
          altitude: payload.altitude ?? prev?.altitude,
          speed: payload.speed ?? prev?.speed,
          battery: payload.battery ?? prev?.battery,
          timestamp: payload.timestamp ?? prev?.timestamp,
          actualPath: nextPath,
        } as Telemetry;
      });
    };

    // mission paused/resumed/aborted event handlers -> keep status in sync
    const onPaused = (payload?: any) => {
      setStatus("paused");
      setMissions((prev) => prev.map((m) => (m.id === missionId ? { ...m, status: "paused" } : m)));
    };
    const onResumed = (payload?: any) => {
      setStatus("in_progress");
      setMissions((prev) => prev.map((m) => (m.id === missionId ? { ...m, status: "in_progress" } : m)));
    };
    const onAborted = (payload?: any) => {
      setStatus("aborted");
      setMissions((prev) => prev.map((m) => (m.id === missionId ? { ...m, status: "aborted" } : m)));
    };

    // subscribe socket events (using your socketService wrappers)
    try {
      socketService.onMissionUpdate(onMissionUpdateHandler);
      socketService.onDroneUpdate(onDroneUpdateHandler);
      socketService.onMissionPaused(onPaused);
      socketService.onMissionResumed(onResumed);
      socketService.onMissionAborted(onAborted);
    } catch (err) {
      console.warn("socket subscription error:", err);
    }

    // cleanup when mission changes/unmount
    return () => {
      try {
        socketService.leaveMission(missionId);
        socketService.removeAllListeners();
      } catch (err) {
        console.warn("socket cleanup error:", err);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMission]);

  // Start mission (from sidebar)
  async function handleStartMission(m: Mission) {
    try {
      await missionService.startMission(m.id);
      await loadMissions();
      const updated = (await missionService.getAllMissions()).find((x) => x.id === m.id) || null;
      setSelectedMission(updated);
      setStatus(updated?.status ?? "in_progress");
    } catch (err) {
      console.error("Failed to start mission", err);
    }
  }

  // ControlPanel will call this when user pauses/resumes/aborts
  async function handleControlAction(action: "pause" | "resume" | "abort") {
    if (!selectedMission) return;
    try {
      if (action === "pause") await missionService.pauseMission(selectedMission.id);
      if (action === "resume") await missionService.resumeMission(selectedMission.id);
      if (action === "abort") await missionService.abortMission(selectedMission.id);

      // optimistic update & refresh missions list
      const newStatus = action === "pause" ? "paused" : action === "resume" ? "in_progress" : "aborted";
      setStatus(newStatus);
      setMissions((prev) => prev.map((m) => (m.id === selectedMission.id ? { ...m, status: newStatus } : m)));
      await loadMissions();
    } catch (err) {
      console.error(`Failed to ${action} mission`, err);
    }
  }

    return (
    <div className="h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside className="w-72 bg-white shadow-lg rounded-lg flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-xl font-bold text-gray-800">Missions</h2>
        </div>
        {loading ? (
          <div className="p-4 text-sm text-gray-500">Loading missions…</div>
        ) : (
          <ul className="flex-1 overflow-y-auto">
            {missions.map((m) => (
              <li
                key={m.id}
                className={`px-4 py-3 border-b cursor-pointer transition ${
                  selectedMission?.id === m.id ? "bg-blue-50" : "hover:bg-gray-50"
                }`}
                onClick={() => {
                  setSelectedMission(m);
                  setStatus(m.status ?? "idle");
                  setTelemetry(null); // reset telemetry while loading
                }}
              >
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">{m.name}</span>
                  {m.status === "planned" ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartMission(m);
                      }}
                      className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                    >
                      Start
                    </button>
                  ) : (
                    <span
                      className={`text-xs px-2 py-1 rounded-full capitalize font-medium ${
                        m.status === "in_progress"
                          ? "bg-green-100 text-green-700"
                          : m.status === "paused"
                          ? "bg-yellow-100 text-yellow-700"
                          : m.status === "aborted"
                          ? "bg-red-100 text-red-700"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {m.status}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col p-4 space-y-4">
        {selectedMission ? (
          <>
            {/* Map */}
            <div className="flex-1 rounded-lg shadow-md bg-white overflow-hidden">
              <MissionMap
                missionId={selectedMission.id}
                telemetry={telemetry}
                path={selectedMission.path}
              />
            </div>

            {/* Telemetry + Controls */}
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <TelemetryPanel telemetry={telemetry} status={status} />
              </div>
              <div className="col-span-1">
                <ControlPanel
                  missionId={selectedMission.id}
                  status={status}
                  onAction={handleControlAction}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select a mission to start monitoring
          </div>
        )}
      </main>
    </div>
  );

}
