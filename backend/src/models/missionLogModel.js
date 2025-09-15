const pool = require("../config/dbConfig");
const { AppError } = require("../utils/errorUtil");

async function getByMissionId(missionId) {
  try {
    const [rows] = await pool.query(
      `SELECT id, mission_id, drone_id,
              ST_X(position) AS lon, ST_Y(position) AS lat,
              battery_level, status, timestamp
       FROM mission_logs
       WHERE mission_id = ?
       ORDER BY timestamp`,
      [missionId]
    );

    // Map lon/lat into a consistent { x, y } object
    return rows.map((r) => ({
      ...r,
      position: { x: r.lon, y: r.lat },
    }));
  } catch (err) {
    throw new AppError("DB error in missionLogModel.getByMissionId", 500, true, {
      service: "missionLogModel.getByMissionId",
      raw: err,
    });
  }
}

async function create(missionId, { position, battery_level, status }) {
  try {
    const [result] = await pool.query(
      `INSERT INTO mission_logs (mission_id, drone_id, position, battery_level, status) 
       VALUES (?, 1, ST_GeomFromText(? ,4326), ?, ?)`,
      [missionId, `POINT(${position[0]} ${position[1]})`, battery_level, status]
    );
    return result.insertId;
  } catch (err) {
    throw new AppError("DB error in missionLogModel.create", 500, true, {
      service: "missionLogModel.create",
      raw: err,
    });
  }
}

module.exports = { getByMissionId, create };
