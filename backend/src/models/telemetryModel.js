// models/telemetryModel.js
const pool = require("../config/dbConfig");
const { AppError } = require("../utils/errorUtil");

// ✅ Get latest telemetry for a mission
async function getLatestByMissionId(missionId) {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM telemetry WHERE mission_id = ? ORDER BY timestamp DESC LIMIT 1",
      [missionId]
    );
    return rows[0] || null;
  } catch (err) {
    throw new AppError("DB error in telemetryModel.getLatestByMissionId", 500, true, { raw: err });
  }
}

// ✅ Insert telemetry (to be called by drone simulator / updates)
async function insertTelemetry({
  mission_id,
  lat,
  lon,
  altitude,
  speed,
  battery,
  distance_covered,
  eta,
}) {
  try {
    const sql = `
      INSERT INTO telemetry (mission_id, lat, lon, altitude, speed, battery, distance_covered, eta)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(sql, [
      mission_id,
      lat,
      lon,
      altitude,
      speed,
      battery,
      distance_covered,
      eta,
    ]);
    return result.insertId;
  } catch (err) {
    throw new AppError("DB error in telemetryModel.insertTelemetry", 500, true, { raw: err });
  }
}

module.exports = { getLatestByMissionId, insertTelemetry };
