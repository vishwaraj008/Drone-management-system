const telemetryModel = require("../models/telemetryModel");
const missionService = require("../services/missionService");
const missionLogService = require("../services/missionLogService");
const { sendMissionUpdate, sendDroneUpdate } = require("../config/socketConfig");

// Fake drone movement along a LINESTRING-like path
async function simulateMission(missionId, pathCoords) {
  console.log(`🚁 Starting simulation for mission ${missionId}`);

  let progress = 0;
  let distanceCovered = 0;
  const totalDistance = pathCoords.length - 1; // rough measure
  let battery = 100;

  for (let i = 0; i < pathCoords.length; i++) {
    const [lat, lon] = pathCoords[i];

    // fake speed & altitude
    const altitude = 50 + Math.random() * 10;
    const speed = 5 + Math.random() * 2;

    // update progress
    distanceCovered = i;
    progress = Math.round((i / totalDistance) * 100);
    battery = Math.max(0, battery - Math.random() * 2);

    // Insert telemetry into DB
    await telemetryModel.insertTelemetry({
      mission_id: missionId,
      lat,
      lon,
      altitude,
      speed,
      battery,
      distance_covered: distanceCovered,
      eta: new Date(Date.now() + (totalDistance - i) * 1000 * 5), // fake ETA
    });

    // ✅ Log into mission_logs
    const status = (i === pathCoords.length - 1) ? "completed" : "in_progress";

    await missionLogService.addMissionLog(missionId, {
      position: [lon, lat],
      battery_level: Math.round(battery),
      status,
    });

    // Broadcast via socket
    const update = {
      missionId,
      lat,
      lon,
      altitude,
      speed,
      battery,
      progress,
      distanceCovered,
      timestamp: new Date(),
    };
    sendMissionUpdate(update);
    sendDroneUpdate(update);

    console.log(`📡 Sent update for mission ${missionId}:`, update);

    // Wait before next step (simulate movement)
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  console.log(`✅ Simulation finished for mission ${missionId}`);

  // ✅ Mark mission as completed & generate report
  await missionService.completeMission(missionId);
}

module.exports = { simulateMission };
