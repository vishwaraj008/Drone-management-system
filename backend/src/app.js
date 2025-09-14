const express = require("express");
const http = require("http");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config();

const { initSocket } = require("./socketServer");

// Routes
const authRoutes = require("./routes/authRoutes");
const droneRoutes = require("./routes/droneRoutes");
const missionRoutes = require("./routes/missionRoutes");
const missionLogRoutes = require("./routes/missionLogRoutes");
const reportRoutes = require("./routes/reportRoutes");

// Middlewares
const { errorMiddleware } = require("./middlewares/errorMiddleware");

// Init Express
const app = express();
const server = http.createServer(app);

// Init Socket.IO
initSocket(server);

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173", // ✅ frontend URL
    credentials: true,              // ✅ allow cookies/authorization headers
  })
);
app.use(bodyParser.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/drones", droneRoutes);
app.use("/api/missions", missionRoutes);
app.use("/api/logs", missionLogRoutes);
app.use("/api/reports", reportRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Backend is running" });
});

// Error handling
app.use(errorMiddleware);

// Server start
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
