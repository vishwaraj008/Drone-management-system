const pool = require("../config/dbConfig");
const { AppError } = require("../utils/errorUtil");

async function getAll() {
  try {
    const [rows] = await pool.query("SELECT * FROM drones");
    return rows;
  } catch (err) {
    throw new AppError("DB error in droneModel.getAll", 500, true, {
      service: "droneModel.getAll",
      raw: err,
    });
  }
}

async function getById(id) {
  try {
    const [rows] = await pool.query("SELECT * FROM drones WHERE id = ?", [id]);
    return rows[0] || null;
  } catch (err) {
    throw new AppError("DB error in droneModel.getById", 500, true, {
      service: "droneModel.getById",
      raw: err,
    });
  }
}

async function create({ name, model, status, battery_level }) {
  try {
    const [result] = await pool.query(
      "INSERT INTO drones (name, model, status, battery_level, location) VALUES (?, ?, ?, ?, ST_GeomFromText('POINT(0 0)', 4326))",
      [name, model, status, battery_level]
    );
    return result.insertId;
  } catch (err) {
    throw new AppError("DB error in droneModel.create", 500, true, {
      service: "droneModel.create",
      raw: err,
    });
  }
}

async function update(id, { name, model, status, battery_level }) {
  try {
    const [result] = await pool.query(
      "UPDATE drones SET name=?, model=?, status=?, battery_level=? WHERE id=?",
      [name, model, status, battery_level, id]
    );
    return result.affectedRows > 0;
  } catch (err) {
    throw new AppError("DB error in droneModel.update", 500, true, {
      service: "droneModel.update",
      raw: err,
    });
  }
}

async function remove(id) {
  try {
    const [result] = await pool.query("DELETE FROM drones WHERE id=?", [id]);
    return result.affectedRows > 0;
  } catch (err) {
    throw new AppError("DB error in droneModel.remove", 500, true, {
      service: "droneModel.remove",
      raw: err,
    });
  }
}

module.exports = { getAll, getById, create, update, remove };
