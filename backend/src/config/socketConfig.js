const { Server } = require("socket.io");

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "*", // ⚠️ for dev; restrict to frontend URL in prod
      methods: ["GET", "POST", "PATCH", "DELETE"],
    },
  });

  io.on("connection", (socket) => {
    console.log("🔌 Client connected:", socket.id);

    socket.on("disconnect", () => {
      console.log("❌ Client disconnected:", socket.id);
    });
  });
}

// Emit mission updates (progress, status, etc.)
function sendMissionUpdate(update) {
  if (io) {
    io.emit("mission_update", update);
  }
}

// ✅ Emit drone updates (status, location, battery, etc.)
function sendDroneUpdate(drone) {
  if (io) {
    io.emit("drone_update", drone);
  }
}

module.exports = { initSocket, sendMissionUpdate, sendDroneUpdate };
