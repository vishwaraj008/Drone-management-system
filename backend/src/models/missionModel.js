const pool = require("../config/dbConfig");
const { AppError } = require("../utils/errorUtil");

// Get all missions
async function getAll() {
  try {
    const [rows] = await pool.query("SELECT * FROM missions");
    return rows;
  } catch (err) {
    throw new AppError("DB error in missionModel.getAll", 500, true, { raw: err });
  }
}

// Get mission by ID
async function getById(id) {
  try {
    const [rows] = await pool.query("SELECT * FROM missions WHERE id = ?", [id]);
    return rows[0] || null;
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
    if (area) params.push(JSON.stringify(area.geometry));
    if (path) params.push(JSON.stringify(path.geometry));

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

// Set mission status
async function setStatus(id, status) {
  try {
    const [result] = await pool.query("UPDATE missions SET status=? WHERE id=?", [
      status,
      id,
    ]);
    return result.affectedRows > 0;
  } catch (err) {
    throw new AppError("DB error in missionModel.setStatus", 500, true, { raw: err });
  }
}

module.exports = { getAll, getById, create, update, remove, setStatus };
