const { Server } = require("socket.io");

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "http://localhost:5173", // frontend URL
      methods: ["GET", "POST", "PATCH", "DELETE"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("🔌 New client connected:", socket.id);

    socket.on("joinMission", (missionId) => {
      socket.join(`mission_${missionId}`);
      console.log(`📡 Client ${socket.id} joined mission ${missionId}`);
    });

    socket.on("leaveMission", (missionId) => {
      socket.leave(`mission_${missionId}`);
      console.log(`👋 Client ${socket.id} left mission ${missionId}`);
    });

    socket.on("disconnect", () => {
      console.log("❌ Client disconnected:", socket.id);
    });
  });
}

// ✅ Always emit only `mission_update`
function sendMissionUpdate(update) {
  if (!io) return;
  const room = `mission_${update.missionId}`;
  io.to(room).emit("mission_update", update);
}

// ✅ Emit drone telemetry
function sendDroneUpdate(update) {
  if (!io) return;
  const room = `mission_${update.missionId}`;
  io.to(room).emit("drone_update", update);
}

module.exports = { initSocket, sendMissionUpdate, sendDroneUpdate };
