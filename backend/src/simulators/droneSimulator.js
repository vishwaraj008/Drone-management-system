// simulators/droneSimulator.js
const telemetryModel = require("../models/telemetryModel");
const missionService = require("../services/missionService");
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
    const telemetryId = await telemetryModel.insertTelemetry({
      mission_id: missionId,
      lat,
      lon,
      altitude,
      speed,
      battery,
      distance_covered: distanceCovered,
      eta: new Date(Date.now() + (totalDistance - i) * 1000 * 5), // fake ETA
    });

    // Broadcast via socket ✅ FIX: only pass update object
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
}

module.exports = { simulateMission };
