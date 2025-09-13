const pool = require("../config/dbConfig");
const { AppError } = require("../utils/errorUtil");

async function getByMissionId(missionId) {
  try {
    const [rows] = await pool.query("SELECT * FROM reports WHERE mission_id = ?", [missionId]);
    return rows[0] || null;
  } catch (err) {
    throw new AppError("DB error in reportModel.getByMissionId", 500, true, {
      service: "reportModel.getByMissionId",
      raw: err,
    });
  }
}

async function getSummary() {
  try {
    const [rows] = await pool.query(`
      SELECT 
        COUNT(*) AS total_missions,
        SUM(distance_km) AS total_distance,
        AVG(duration) AS avg_duration,
        AVG(avg_battery_used) AS avg_battery_used
      FROM reports
    `);
    return rows[0];
  } catch (err) {
    throw new AppError("DB error in reportModel.getSummary", 500, true, {
      service: "reportModel.getSummary",
      raw: err,
    });
  }
}

module.exports = { getByMissionId, getSummary };
