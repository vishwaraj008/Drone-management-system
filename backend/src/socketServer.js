const { Server } = require("socket.io");

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "http://localhost:5173", // ✅ your frontend
      methods: ["GET", "POST", "PATCH", "DELETE"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("🔌 New client connected:", socket.id);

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
