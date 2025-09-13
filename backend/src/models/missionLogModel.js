const pool = require("../config/dbConfig");
const { AppError } = require("../utils/errorUtil");

async function getByMissionId(missionId) {
  try {
    const [rows] = await pool.query("SELECT * FROM mission_logs WHERE mission_id = ?", [
      missionId,
    ]);
    return rows;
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
      "INSERT INTO mission_logs (mission_id, drone_id, position, battery_level, status) VALUES (?, 1, ST_GeomFromText(? ,4326), ?, ?)",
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
