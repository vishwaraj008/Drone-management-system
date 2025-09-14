const droneService = require("../services/droneService");
const { AppError, ValidationError, NotFoundError } = require("../utils/errorUtil");
const { sendDroneUpdate } = require("../config/socketConfig");

async function getAllDrones(req, res, next) {
  try {
    const drones = await droneService.getAllDrones();
    res.json(drones);
  } catch (err) {
    handleError(err, next, "droneController.getAllDrones");
  }
}

async function getDroneById(req, res, next) {
  try {
    const drone = await droneService.getDroneById(req.params.id);
    if (!drone) {
      throw new NotFoundError("Drone not found", {
        controller: "droneController.getDroneById",
        id: req.params.id,
      });
    }
    res.json(drone);
  } catch (err) {
    handleError(err, next, "droneController.getDroneById");
  }
}

async function createDrone(req, res, next) {
  try {
    const { name, model } = req.body;
    if (!name || !model) {
      throw new ValidationError("Missing drone fields", {
        controller: "droneController.createDrone",
      });
    }

    const drone = await droneService.createDrone(req.body);
    if (!drone) {
      throw new AppError("Failed to create drone", 500, true, {
        controller: "droneController.createDrone",
      });
    }

    // ✅ Emit live update
    sendDroneUpdate(drone);

    res.status(201).json(drone);
  } catch (err) {
    handleError(err, next, "droneController.createDrone");
  }
}

async function updateDrone(req, res, next) {
  try {
    const drone = await droneService.updateDrone(req.params.id, req.body);
    if (!drone) {
      throw new NotFoundError("Drone not found", {
        controller: "droneController.updateDrone",
        id: req.params.id,
      });
    }

    // ✅ Emit live update
    sendDroneUpdate(drone);

    res.json(drone);
  } catch (err) {
    handleError(err, next, "droneController.updateDrone");
  }
}


async function deleteDrone(req, res, next) {
  try {
    const result = await droneService.deleteDrone(req.params.id);
    if (!result) {
      throw new NotFoundError("Drone not found", {
        controller: "droneController.deleteDrone",
        id: req.params.id,
      });
    }
    res.json(result);
  } catch (err) {
    handleError(err, next, "droneController.deleteDrone");
  }
}

function handleError(err, next, controller) {
  if (!(err instanceof Error)) {
    return next(
      new AppError("Unhandled error", 500, true, { controller, raw: err })
    );
  }
  if (!(err instanceof AppError)) {
    return next(
      new AppError("Unexpected error", 500, true, { controller, raw: err })
    );
  }
  return next(err);
}

module.exports = {
  getAllDrones,
  getDroneById,
  createDrone,
  updateDrone,
  deleteDrone,
};
