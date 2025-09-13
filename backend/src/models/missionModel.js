const pool = require("../config/dbConfig");
const { AppError } = require("../utils/errorUtil");

async function getAll() {
  try {
    const [rows] = await pool.query("SELECT * FROM missions");
    return rows;
  } catch (err) {
    throw new AppError("DB error in missionModel.getAll", 500, true, {
      service: "missionModel.getAll",
      raw: err,
    });
  }
}

async function getById(id) {
  try {
    const [rows] = await pool.query("SELECT * FROM missions WHERE id = ?", [id]);
    return rows[0] || null;
  } catch (err) {
    throw new AppError("DB error in missionModel.getById", 500, true, {
      service: "missionModel.getById",
      raw: err,
    });
  }
}

async function create({ name, altitude, overlap_percentage, assigned_drone }) {
  try {
    const [result] = await pool.query(
      "INSERT INTO missions (name, altitude, overlap_percentage, assigned_drone, area, path) VALUES (?, ?, ?, ?, ST_GeomFromText('POLYGON((0 0,1 0,1 1,0 1,0 0))', 4326), ST_GeomFromText('LINESTRING(0 0, 1 1)', 4326))",
      [name, altitude, overlap_percentage, assigned_drone]
    );
    return result.insertId;
  } catch (err) {
    throw new AppError("DB error in missionModel.create", 500, true, {
      service: "missionModel.create",
      raw: err,
    });
  }
}

async function update(id, { name, altitude, overlap_percentage, assigned_drone }) {
  try {
    const [result] = await pool.query(
      "UPDATE missions SET name=?, altitude=?, overlap_percentage=?, assigned_drone=? WHERE id=?",
      [name, altitude, overlap_percentage, assigned_drone, id]
    );
    return result.affectedRows > 0;
  } catch (err) {
    throw new AppError("DB error in missionModel.update", 500, true, {
      service: "missionModel.update",
      raw: err,
    });
  }
}

async function remove(id) {
  try {
    const [result] = await pool.query("DELETE FROM missions WHERE id=?", [id]);
    return result.affectedRows > 0;
  } catch (err) {
    throw new AppError("DB error in missionModel.remove", 500, true, {
      service: "missionModel.remove",
      raw: err,
    });
  }
}

async function setStatus(id, status) {
  try {
    const [result] = await pool.query("UPDATE missions SET status=? WHERE id=?", [
      status,
      id,
    ]);
    return result.affectedRows > 0;
  } catch (err) {
    throw new AppError("DB error in missionModel.setStatus", 500, true, {
      service: "missionModel.setStatus",
      raw: err,
    });
  }
}

module.exports = { getAll, getById, create, update, remove, setStatus };
