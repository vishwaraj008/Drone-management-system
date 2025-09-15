import { io, Socket } from "socket.io-client";

// Define events server can send
interface ServerToClientEvents {
  drone_update: (data: any) => void;
  mission_update: (data: any) => void;
  mission_paused: () => void;
  mission_resumed: () => void;
  mission_aborted: () => void;
}

// Define events client can send
interface ClientToServerEvents {
  subscribe: (room: string) => void;
  unsubscribe: (room: string) => void;
  joinMission: (missionId: number) => void;
  leaveMission: (missionId: number) => void;
}

// ✅ Named export (for Fleet.tsx)
export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
  "http://localhost:3000",
  {
    transports: ["websocket"],
    withCredentials: true,
  }
);

socket.on("connect", () => {
  console.log("✅ Connected to backend socket:", socket.id);
});

socket.on("disconnect", (reason) => {
  console.warn("⚠️ Disconnected from socket:", reason);
});

// Convenience wrapper functions (for Monitoring.tsx)
function joinMission(missionId: number) {
  socket.emit("joinMission", missionId);
}
function leaveMission(missionId: number) {
  socket.emit("leaveMission", missionId);
}
function onMissionUpdate(callback: (data: any) => void) {
  socket.on("mission_update", callback);
}
function onDroneUpdate(callback: (data: any) => void) {
  socket.on("drone_update", callback);
}
function onMissionPaused(callback: () => void) {
  socket.on("mission_paused", callback);
}
function onMissionResumed(callback: () => void) {
  socket.on("mission_resumed", callback);
}
function onMissionAborted(callback: () => void) {
  socket.on("mission_aborted", callback);
}
function removeAllListeners() {
  socket.removeAllListeners();
}

// ✅ Default export (service object for Monitoring.tsx)
export default {
  socket,
  joinMission,
  leaveMission,
  onMissionUpdate,
  onDroneUpdate,
  onMissionPaused,
  onMissionResumed,
  onMissionAborted,
  removeAllListeners,
};
