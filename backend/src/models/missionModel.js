const pool = require("../config/dbConfig");
const { AppError } = require("../utils/errorUtil");

// Get all missions
async function getAll() {
  try {
    const [rows] = await pool.query(`
      SELECT id, name, status,
             ST_AsGeoJSON(area) AS area,
             ST_AsGeoJSON(path) AS path,
             altitude, overlap_percentage, drone_id, flight_pattern,
             created_at, started_at, completed_at
      FROM missions
    `);

    return rows.map((r) => ({
      ...r,
      area: r.area
        ? typeof r.area === "string"
          ? JSON.parse(r.area)
          : r.area
        : null,
      path: r.path
        ? typeof r.path === "string"
          ? JSON.parse(r.path)
          : r.path
        : null,
    }));
  } catch (err) {
    throw new AppError("DB error in missionModel.getAll", 500, true, { raw: err });
  }
}

// Get mission by ID
async function getById(id) {
  try {
    const [rows] = await pool.query(
      `
      SELECT id, name, status,
             ST_AsGeoJSON(area) AS area,
             ST_AsGeoJSON(path) AS path,
             altitude, overlap_percentage, drone_id, flight_pattern,
             created_at, started_at, completed_at
      FROM missions
      WHERE id = ?
      `,
      [id]
    );

    if (!rows[0]) return null;

    return {
      ...rows[0],
      area: rows[0].area
        ? typeof rows[0].area === "string"
          ? JSON.parse(rows[0].area)
          : rows[0].area
        : null,
      path: rows[0].path
        ? typeof rows[0].path === "string"
          ? JSON.parse(rows[0].path)
          : rows[0].path
        : null,
    };
  } catch (err) {
    throw new AppError("DB error in missionModel.getById", 500, true, { raw: err });
  }
}

// Create new mission
async function create({
  name,
  altitude,
  overlap_percentage,
  drone_id,
  flight_pattern,
  area,
  path,
  drone_speed,
  capture_frequency,
  sensor_type,
  estimated_duration,
  estimated_distance,
  estimated_coverage_area,
}) {
  try {
    const sql = `
      INSERT INTO missions
      (name, altitude, overlap_percentage, drone_id, flight_pattern, area, path,
       drone_speed, capture_frequency, sensor_type, estimated_duration, estimated_distance, estimated_coverage_area)
      VALUES (?, ?, ?, ?, ?, 
        ${area ? "ST_GeomFromGeoJSON(?)" : "NULL"}, 
        ${path ? "ST_GeomFromGeoJSON(?)" : "NULL"},
        ?, ?, ?, ?, ?, ?
      )
    `;

    const params = [
      name,
      altitude,
      overlap_percentage,
      drone_id,
      flight_pattern,
    ];

    if (area) params.push(JSON.stringify(area));
    if (path) params.push(JSON.stringify(path));

    params.push(
      drone_speed || 5,
      capture_frequency || 5,
      sensor_type || "camera",
      estimated_duration || null,
      estimated_distance || null,
      estimated_coverage_area || null
    );

    const [result] = await pool.query(sql, params);
    return result.insertId;
  } catch (err) {
    throw new AppError("DB error in missionModel.create", 500, true, { raw: err });
  }
}

// Update mission
async function update(
  id,
  {
    name,
    altitude,
    overlap_percentage,
    drone_id,
    flight_pattern,
    drone_speed,
    capture_frequency,
    sensor_type,
    estimated_duration,
    estimated_distance,
    estimated_coverage_area,
  }
) {
  try {
    const [result] = await pool.query(
      `UPDATE missions 
       SET name=?, altitude=?, overlap_percentage=?, drone_id=?, flight_pattern=?,
           drone_speed=?, capture_frequency=?, sensor_type=?, estimated_duration=?, estimated_distance=?, estimated_coverage_area=?
       WHERE id=?`,
      [
        name,
        altitude,
        overlap_percentage,
        drone_id,
        flight_pattern,
        drone_speed,
        capture_frequency,
        sensor_type,
        estimated_duration,
        estimated_distance,
        estimated_coverage_area,
        id,
      ]
    );
    return result.affectedRows > 0;
  } catch (err) {
    throw new AppError("DB error in missionModel.update", 500, true, { raw: err });
  }
}

// Delete mission
async function remove(id) {
  try {
    const [result] = await pool.query("DELETE FROM missions WHERE id=?", [id]);
    return result.affectedRows > 0;
  } catch (err) {
    throw new AppError("DB error in missionModel.remove", 500, true, { raw: err });
  }
}

// ✅ Set mission status (also manage timestamps)
async function setStatus(id, status) {
  try {
    let sql = "UPDATE missions SET status=?, ";
    const params = [status];

    if (status === "in_progress") {
      sql += "started_at = COALESCE(started_at, NOW()) ";
    } else if (status === "completed") {
      sql += "completed_at = NOW() ";
    } else {
      sql += "updated_at = NOW() "; // optional
    }

    sql += "WHERE id=?";
    params.push(id);

    const [result] = await pool.query(sql, params);
    return result.affectedRows > 0;
  } catch (err) {
    throw new AppError("DB error in missionModel.setStatus", 500, true, { raw: err });
  }
}

module.exports = { getAll, getById, create, update, remove, setStatus };
