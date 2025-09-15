const missionService = require("../services/missionService");
const { AppError, ValidationError, NotFoundError } = require("../utils/errorUtil");

async function getAllMissions(req, res, next) {
  try {
    const missions = await missionService.getAllMissions();
    res.json(missions);
  } catch (err) {
    handleError(err, next, "missionController.getAllMissions");
  }
}

async function getMissionById(req, res, next) {
  try {
    const mission = await missionService.getMissionById(req.params.id);
    if (!mission) {
      throw new NotFoundError("Mission not found", {
        controller: "missionController.getMissionById",
        id: req.params.id,
      });
    }
    res.json(mission);
  } catch (err) {
    handleError(err, next, "missionController.getMissionById");
  }
}

async function createMission(req, res, next) {
  try {
    const {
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
    } = req.body;

   if (!name || !altitude || !overlap_percentage || !drone_id || !flight_pattern) {
  throw new ValidationError("Missing mission fields", {
    controller: "missionController.createMission",
  });
}

// 🚨 Ensure at least one of area or path exists
if (!area && !path) {
  throw new ValidationError("Either area or path must be provided", {
    controller: "missionController.createMission",
  });
}


    const mission = await missionService.createMission({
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
    });

    res.status(201).json(mission);
  } catch (err) {
    handleError(err, next, "missionController.createMission");
  }
}


async function updateMission(req, res, next) {
  try {
    const mission = await missionService.updateMission(req.params.id, req.body);
    if (!mission) {
      throw new NotFoundError("Mission not found", {
        controller: "missionController.updateMission",
        id: req.params.id,
      });
    }
    res.json(mission);
  } catch (err) {
    handleError(err, next, "missionController.updateMission");
  }
}

async function deleteMission(req, res, next) {
  try {
    const result = await missionService.deleteMission(req.params.id);
    if (!result) {
      throw new NotFoundError("Mission not found", {
        controller: "missionController.deleteMission",
        id: req.params.id,
      });
    }
    res.json(result);
  } catch (err) {
    handleError(err, next, "missionController.deleteMission");
  }
}

// Mission control
async function startMission(req, res, next) {
  try {
    const result = await missionService.startMission(req.params.id);
    res.json(result);
  } catch (err) {
    handleError(err, next, "missionController.startMission");
  }
}

async function pauseMission(req, res, next) {
  try {
    const result = await missionService.pauseMission(req.params.id);
    res.json(result);
  } catch (err) {
    handleError(err, next, "missionController.pauseMission");
  }
}

async function resumeMission(req, res, next) {
  try {
    const result = await missionService.resumeMission(req.params.id);
    res.json(result);
  } catch (err) {
    handleError(err, next, "missionController.resumeMission");
  }
}

async function abortMission(req, res, next) {
  try {
    const result = await missionService.abortMission(req.params.id);
    res.json(result);
  } catch (err) {
    handleError(err, next, "missionController.abortMission");
  }
}

async function getMissionStatus(req, res, next) {
  try {
    const mission = await missionService.getMissionById(req.params.id);
    if (!mission) {
      throw new NotFoundError("Mission not found", {
        controller: "missionController.getMissionStatus",
        id: req.params.id,
      });
    }

    const status = await missionService.getMissionStatus(req.params.id);
    res.json(status);
  } catch (err) {
    handleError(err, next, "missionController.getMissionStatus");
  }
}

// ✅ New: get latest telemetry snapshot
async function getMissionTelemetry(req, res, next) {
  try {
    const telemetry = await missionService.getMissionTelemetry(req.params.id);
    if (!telemetry) {
      throw new NotFoundError("No telemetry found", {
        controller: "missionController.getMissionTelemetry",
        id: req.params.id,
      });
    }
    res.json(telemetry);
  } catch (err) {
    handleError(err, next, "missionController.getMissionTelemetry");
  }
}

async function completeMission(req, res, next) {
  try {
    const result = await missionService.completeMission(req.params.id);
    res.json(result);
  } catch (err) {
    handleError(err, next, "missionController.completeMission");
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
  completeMission,
  getMissionTelemetry,
  getMissionStatus,
};
