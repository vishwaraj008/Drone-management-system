const { Server } = require("socket.io");

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("🔌 New client connected:", socket.id);

    socket.on("disconnect", () => {
      console.log("❌ Client disconnected:", socket.id);
    });
  });
}

// Function to emit mission updates
function sendMissionUpdate(update) {
  if (io) {
    io.emit("mission_update", update);
  }
}

module.exports = { initSocket, sendMissionUpdate };
