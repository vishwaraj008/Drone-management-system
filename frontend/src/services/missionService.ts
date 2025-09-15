// src/services/missionService.ts
const API_BASE = "http://localhost:3000/api";

interface MissionStatus {
  missionId: number;
  status: string;
  progress: number;
  eta?: string | null;
  battery?: number | null;
  distanceCovered?: number;
}

interface MissionTelemetry {
  missionId: number;
  lat: number;
  lon: number;
  altitude?: number;
  speed?: number;
  battery?: number;
  timestamp: string;
}

// ✅ Get mission status (progress, ETA, battery, distance)
async function getMissionStatus(missionId: number): Promise<MissionStatus> {
  const res = await fetch(`${API_BASE}/missions/${missionId}/status`);
  if (!res.ok) throw new Error("Failed to fetch mission status");
  return res.json();
}

// ✅ Get latest telemetry snapshot
async function getMissionTelemetry(missionId: number): Promise<MissionTelemetry> {
  const res = await fetch(`${API_BASE}/missions/${missionId}/telemetry`);
  if (!res.ok) throw new Error("Failed to fetch mission telemetry");
  return res.json();
}

// ✅ Pause mission
async function pauseMission(missionId: number) {
  const res = await fetch(`${API_BASE}/missions/${missionId}/pause`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to pause mission");
  return res.json();
}

// ✅ Resume mission
async function resumeMission(missionId: number) {
  const res = await fetch(`${API_BASE}/missions/${missionId}/resume`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to resume mission");
  return res.json();
}

// ✅ Abort mission
async function abortMission(missionId: number) {
  const res = await fetch(`${API_BASE}/missions/${missionId}/abort`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to abort mission");
  return res.json();
}

async function getAllMissions() {
  const res = await fetch(`${API_BASE}/missions`);
  if (!res.ok) throw new Error("Failed to fetch missions");
  return res.json();
}

async function startMission(missionId: number) {
  const res = await fetch(`${API_BASE}/missions/${missionId}/start`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to start mission");
  return res.json();
}

export default {
  getMissionStatus,
  getMissionTelemetry,
  pauseMission,
  resumeMission,
  abortMission,
  getAllMissions,
  startMission,
};

