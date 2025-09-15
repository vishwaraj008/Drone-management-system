const reportModel = require("../models/reportModel");
const missionLogModel = require("../models/missionLogModel");
const pool = require("../config/dbConfig");
const geoUtil = require("../utils/geoUtil");
const missionModel = require("../models/missionModel");

const { AppError, NotFoundError } = require("../utils/errorUtil");

async function getMissionReport(missionId) {
  try {
    const report = await reportModel.getByMissionId(missionId);
    if (!report) throw new NotFoundError("Report not found", { missionId });
    return report;
  } catch (err) {
    throw wrapError(err, "reportService.getMissionReport");
  }
}

async function getSummaryReport() {
  try {
    return await reportModel.getSummary();
  } catch (err) {
    throw wrapError(err, "reportService.getSummaryReport");
  }
}

/**
 * ✅ Generate a mission report after mission is completed
 */
async function generateMissionReport(missionId) {
  try {
    // 1. Fetch mission metadata
    const mission = await missionModel.getById(missionId);
    if (!mission) throw new NotFoundError("Mission not found", { missionId });

    // 2. Fetch logs
    const logs = await missionLogModel.getByMissionId(missionId);
    if (!logs || logs.length < 2) {
      console.warn(`⚠️ Not enough logs to generate report for mission ${missionId}`);
      return null;
    }

    // 3. Duration (prefer started_at & completed_at from DB)
    let durationSec = 0;
    if (mission.started_at && mission.completed_at) {
      const start = new Date(mission.started_at);
      const end = new Date(mission.completed_at);
      durationSec = Math.floor((end - start) / 1000);
    } else {
      // fallback to logs if timestamps missing
      durationSec = Math.floor(
        (new Date(logs[logs.length - 1].timestamp) - new Date(logs[0].timestamp)) / 1000
      );
    }

    // 4. Distance (sum consecutive log points)
    let distanceKm = 0;
    for (let i = 1; i < logs.length; i++) {
      const { x: lon1, y: lat1 } = logs[i - 1].position;
      const { x: lon2, y: lat2 } = logs[i].position;
      distanceKm += geoUtil.calculateDistance(lat1, lon1, lat2, lon2) / 1000;
    }

    // 5. Battery usage
    const batteryUsed =
      logs[0].battery_level - logs[logs.length - 1].battery_level;

    // 6. Coverage area (placeholder)
    const coverageArea = 0;

    // 7. Save into reports table
    await pool.query(
      `INSERT INTO reports (mission_id, duration, distance_km, coverage_area, avg_battery_used)
       VALUES (?, SEC_TO_TIME(?), ?, ?, ?)`,
      [missionId, durationSec, distanceKm, coverageArea, batteryUsed]
    );

    return { missionId, durationSec, distanceKm, batteryUsed, coverageArea };
  } catch (err) {
    throw wrapError(err, "reportService.generateMissionReport");
  }
}


function wrapError(err, service) {
  if (!(err instanceof Error)) {
    return new AppError("Unhandled error", 500, true, { service, raw: err });
  }
  if (!(err instanceof AppError)) {
    return new AppError("Unexpected error", 500, true, { service, raw: err });
  }
  return err;
}

module.exports = { 
  getMissionReport, 
  getSummaryReport, 
  generateMissionReport 
};
