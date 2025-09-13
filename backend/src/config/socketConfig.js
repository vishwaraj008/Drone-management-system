const { Server } = require("socket.io");

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "*", // frontend URL can be restricted here
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("🔌 Client connected:", socket.id);

    socket.on("disconnect", () => {
      console.log("❌ Client disconnected:", socket.id);
    });
  });
}

// Emit mission updates (e.g., progress, drone position)
function sendMissionUpdate(update) {
  if (io) {
    io.emit("mission_update", update);
  }
}

module.exports = { initSocket, sendMissionUpdate };
