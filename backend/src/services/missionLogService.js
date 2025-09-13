const missionLogModel = require("../models/missionLogModel");
const { AppError } = require("../utils/errorUtil");

async function getLogsByMission(missionId) {
  try {
    return await missionLogModel.getByMissionId(missionId);
  } catch (err) {
    throw wrapError(err, "missionLogService.getLogsByMission");
  }
}

async function addMissionLog(missionId, data) {
  try {
    const logId = await missionLogModel.create(missionId, data);
    if (!logId) throw new AppError("Failed to add mission log");
    return { message: "Log added", logId };
  } catch (err) {
    throw wrapError(err, "missionLogService.addMissionLog");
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

module.exports = { getLogsByMission, addMissionLog };
