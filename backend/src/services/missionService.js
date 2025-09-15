const missionModel = require("../models/missionModel");
const { AppError, NotFoundError } = require("../utils/errorUtil");
const { sendMissionUpdate } = require("../config/socketConfig");
const telemetryModel = require("../models/telemetryModel");
const geoUtil = require("../utils/geoUtil");
const { generateMissionReport } = require("./reportService");


async function getAllMissions() {
  try {
    return await missionModel.getAll();
  } catch (err) {
    throw wrapError(err, "missionService.getAllMissions");
  }
}

async function getMissionById(id) {
  try {
    const mission = await missionModel.getById(id);
    if (!mission) throw new NotFoundError("Mission not found", { id });
    return mission;
  } catch (err) {
    throw wrapError(err, "missionService.getMissionById");
  }
}

async function createMission(data) {
  try {
    // Normalize path/area to valid JSON
    let normalizedArea = null;
    let normalizedPath = null;

    if (data.area) {
      normalizedArea =
        typeof data.area === "string" ? JSON.parse(data.area) : data.area;
    }

    if (data.path) {
      normalizedPath =
        typeof data.path === "string" ? JSON.parse(data.path) : data.path;
    }

    const missionId = await missionModel.create({
      ...data,
      area: normalizedArea,
      path: normalizedPath,
    });

    if (!missionId) throw new AppError("Failed to create mission");
    return { message: "Mission created", missionId };
  } catch (err) {
    throw wrapError(err, "missionService.createMission");
  }
}


async function updateMission(id, data) {
  try {
    const updated = await missionModel.update(id, data);
    if (!updated) throw new NotFoundError("Mission not found", { id });
    return { message: "Mission updated" };
  } catch (err) {
    throw wrapError(err, "missionService.updateMission");
  }
}

async function deleteMission(id) {
  try {
    const deleted = await missionModel.remove(id);
    if (!deleted) throw new NotFoundError("Mission not found", { id });
    return { message: "Mission deleted" };
  } catch (err) {
    throw wrapError(err, "missionService.deleteMission");
  }
}

async function startMission(id) {
  const started = await missionModel.setStatus(id, "in_progress");
  if (!started) throw new NotFoundError("Mission not found", { id });

  const { simulateMission } = require("../simulators/droneSimulator");
  const mission = await missionModel.getById(id);

  let pathCoords = [];
  if (mission?.path && mission.path.type === "LineString") {
    pathCoords = mission.path.coordinates.map(([lon, lat]) => [lat, lon]);
  }

  if (pathCoords.length === 0) {
    pathCoords = [
      [18.5204, 73.8567],
      [18.5210, 73.8575],
      [18.5220, 73.8590],
    ];
  }

  simulateMission(id, pathCoords);

  sendMissionUpdate({ missionId: id, status: "in_progress", progress: 0 });
  return { message: "Mission started" };
}


async function pauseMission(id) {
  const paused = await missionModel.setStatus(id, "paused");
  if (!paused) throw new NotFoundError("Mission not found", { id });
  sendMissionUpdate({ missionId: id, status: "paused" });
  return { message: "Mission paused" };
}

async function resumeMission(id) {
  const resumed = await missionModel.setStatus(id, "in_progress");
  if (!resumed) throw new NotFoundError("Mission not found", { id });
  sendMissionUpdate({ missionId: id, status: "in_progress" });
  return { message: "Mission resumed" };
}

async function abortMission(id) {
  const aborted = await missionModel.setStatus(id, "aborted");
  if (!aborted) throw new NotFoundError("Mission not found", { id });
  sendMissionUpdate({ missionId: id, status: "aborted" });
  return { message: "Mission aborted" };
}


async function getMissionStatus(id) {
  try {
    const mission = await missionModel.getById(id);
    if (!mission) throw new NotFoundError("Mission not found", { id });

    const telemetry = await telemetryModel.getLatestByMissionId(id);
    if (!telemetry) {
      return { missionId: id, status: mission.status, progress: 0 };
    }

    // Example progress calculation
    const plannedDistance = mission.estimated_distance || 0;
    const distanceCovered = telemetry.distance_covered || 0;
    const progress = plannedDistance > 0 ? (distanceCovered / plannedDistance) * 100 : 0;

    return {
      missionId: id,
      status: mission.status,
      progress: Math.round(progress),
      eta: telemetry.eta || null,
      battery: telemetry.battery || null,
      distanceCovered,
    };
  } catch (err) {
    throw wrapError(err, "missionService.getMissionStatus");
  }
}

// ✅ New: Get mission telemetry snapshot
async function getMissionTelemetry(id) {
  try {
    const telemetry = await telemetryModel.getLatestByMissionId(id);
    if (!telemetry) throw new NotFoundError("No telemetry found", { id });

    return {
      missionId: id,
      lat: telemetry.lat,
      lon: telemetry.lon,
      altitude: telemetry.altitude,
      speed: telemetry.speed,
      battery: telemetry.battery,
      timestamp: telemetry.timestamp,
    };
  } catch (err) {
    throw wrapError(err, "missionService.getMissionTelemetry");
  }
}

async function completeMission(id) {
  const completed = await missionModel.setStatus(id, "completed");
  if (!completed) throw new NotFoundError("Mission not found", { id });

  sendMissionUpdate({ missionId: id, status: "completed" });

  // ✅ Generate report when mission completes
  await generateMissionReport(id);

  return { message: "Mission completed" };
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
  getAllMissions,
  getMissionById,
  createMission,
  updateMission,
  deleteMission,
  startMission,
  pauseMission,
  resumeMission,
  abortMission,
  getMissionStatus,
  getMissionTelemetry,
  completeMission,
};
