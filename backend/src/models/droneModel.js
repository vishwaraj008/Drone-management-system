const pool = require("../config/dbConfig");
const { AppError } = require("../utils/errorUtil");

function parseLocation(raw) {
  if (!raw) return null;

  // Already parsed (mysql2 sometimes does this)
  if (typeof raw === "object") {
    return raw;
  }

  // JSON string
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      // Fallback: WKT POINT format e.g. "POINT(77.2 28.6)"
      const match = raw.match(/POINT\(([-0-9.]+) ([-0-9.]+)\)/);
      if (match) {
        return {
          type: "Point",
          coordinates: [parseFloat(match[1]), parseFloat(match[2])],
        };
      }
    }
  }

  return null;
}

async function getAll() {
  try {
    const [rows] = await pool.query(`
      SELECT 
        id, name, model, status, battery_level,
        ST_AsGeoJSON(location) AS location,
        created_at
      FROM drones
    `);

    return rows.map((row) => ({
      ...row,
      location: parseLocation(row.location),
    }));
  } catch (err) {
    console.log(err);
    throw new AppError("DB error in droneModel.getAll", 500, true, { raw: err });
  }
}

async function getById(id) {
  try {
    const [rows] = await pool.query(
      `
      SELECT 
        id, name, model, status, battery_level,
        ST_AsGeoJSON(location) AS location,
        created_at
      FROM drones
      WHERE id = ?
      `,
      [id]
    );

    if (!rows[0]) return null;

    return {
      ...rows[0],
      location: parseLocation(rows[0].location),
    };
  } catch (err) {
    throw new AppError("DB error in droneModel.getById", 500, true, { raw: err });
  }
}

async function create({ name, model, status, battery_level, location }) {
  try {
    const sql = `
      INSERT INTO drones (name, model, status, battery_level, location)
      VALUES (?, ?, ?, ?, ST_GeomFromGeoJSON(?))
    `;
    const params = [
      name,
      model,
      status,
      battery_level,
      JSON.stringify(location),
    ];

    const [result] = await pool.query(sql, params);
    return result.insertId;
  } catch (err) {
    throw new AppError("DB error in droneModel.create", 500, true, { raw: err });
  }
}

async function update(id, { name, model, status, battery_level, location }) {
  try {
    const fields = [];
    const params = [];

    if (name !== undefined) {
      fields.push("name=?");
      params.push(name);
    }
    if (model !== undefined) {
      fields.push("model=?");
      params.push(model);
    }
    if (status !== undefined) {
      fields.push("status=?");
      params.push(status);
    }
    if (battery_level !== undefined) {
      fields.push("battery_level=?");
      params.push(battery_level);
    }
    if (location !== undefined) {
      fields.push("location=ST_GeomFromGeoJSON(?)");
      params.push(JSON.stringify(location));
    }

    if (fields.length === 0) return false;

    params.push(id);

    const [result] = await pool.query(
      `UPDATE drones SET ${fields.join(", ")} WHERE id=?`,
      params
    );

    return result.affectedRows > 0;
  } catch (err) {
    throw new AppError("DB error in droneModel.update", 500, true, { raw: err });
  }
}

async function remove(id) {
  try {
    const [result] = await pool.query("DELETE FROM drones WHERE id=?", [id]);
    return result.affectedRows > 0;
  } catch (err) {
    throw new AppError("DB error in droneModel.remove", 500, true, { raw: err });
  }
}

module.exports = { getAll, getById, create, update, remove };
