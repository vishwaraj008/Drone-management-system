const missionModel = require("../models/missionModel");
const { AppError, NotFoundError } = require("../utils/errorUtil");
const { sendMissionUpdate } = require("../config/socketConfig");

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
    const missionId = await missionModel.create(data);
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
  try {
    const started = await missionModel.setStatus(id, "in_progress");
    if (!started) throw new NotFoundError("Mission not found", { id });
    sendMissionUpdate({ missionId: id, status: "in_progress", progress: 0 });
    return { message: "Mission started" };
  } catch (err) {
    throw wrapError(err, "missionService.startMission");
  }
}

async function pauseMission(id) {
  try {
    const paused = await missionModel.setStatus(id, "paused");
    if (!paused) throw new NotFoundError("Mission not found", { id });
    sendMissionUpdate({ missionId: id, status: "paused" });
    return { message: "Mission paused" };
  } catch (err) {
    throw wrapError(err, "missionService.pauseMission");
  }
}

async function resumeMission(id) {
  try {
    const resumed = await missionModel.setStatus(id, "in_progress");
    if (!resumed) throw new NotFoundError("Mission not found", { id });
    sendMissionUpdate({ missionId: id, status: "in_progress" });
    return { message: "Mission resumed" };
  } catch (err) {
    throw wrapError(err, "missionService.resumeMission");
  }
}

async function abortMission(id) {
  try {
    const aborted = await missionModel.setStatus(id, "aborted");
    if (!aborted) throw new NotFoundError("Mission not found", { id });
    sendMissionUpdate({ missionId: id, status: "aborted" });
    return { message: "Mission aborted" };
  } catch (err) {
    throw wrapError(err, "missionService.abortMission");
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
  getAllMissions,
  getMissionById,
  createMission,
  updateMission,
  deleteMission,
  startMission,
  pauseMission,
  resumeMission,
  abortMission,
};
