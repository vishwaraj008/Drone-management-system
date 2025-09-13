const missionLogService = require("../services/missionLogService");
const { AppError, ValidationError } = require("../utils/errorUtil");

async function getLogsByMission(req, res, next) {
  try {
    const logs = await missionLogService.getLogsByMission(req.params.missionId);
    res.json(logs);
  } catch (err) {
    handleError(err, next, "missionLogController.getLogsByMission");
  }
}

async function addMissionLog(req, res, next) {
  try {
    const { position, battery_level, status } = req.body;
    if (!position || !battery_level || !status) {
      throw new ValidationError("Missing log fields", {
        controller: "missionLogController.addMissionLog",
      });
    }

    const log = await missionLogService.addMissionLog(req.params.missionId, req.body);
    if (!log) {
      throw new AppError("Failed to add mission log", 500, true, {
        controller: "missionLogController.addMissionLog",
      });
    }

    res.status(201).json(log);
  } catch (err) {
    handleError(err, next, "missionLogController.addMissionLog");
  }
}

function handleError(err, next, controller) {
  if (!(err instanceof Error)) {
    return next(new AppError("Unhandled error", 500, true, { controller, raw: err }));
  }
  if (!(err instanceof AppError)) {
    return next(new AppError("Unexpected error", 500, true, { controller, raw: err }));
  }
  return next(err);
}

module.exports = { getLogsByMission, addMissionLog };
