const droneModel = require("../models/droneModel");
const { AppError, NotFoundError } = require("../utils/errorUtil");

async function getAllDrones() {
  try {
    return await droneModel.getAll();
  } catch (err) {
    throw wrapError(err, "droneService.getAllDrones");
  }
}

async function getDroneById(id) {
  try {
    const drone = await droneModel.getById(id);
    if (!drone) throw new NotFoundError("Drone not found", { id });
    return drone;
  } catch (err) {
    throw wrapError(err, "droneService.getDroneById");
  }
}

async function createDrone(data) {
  try {
    const droneId = await droneModel.create(data);
    if (!droneId) throw new AppError("Failed to create drone");

    // fetch full drone with GeoJSON location
    return await droneModel.getById(droneId);
  } catch (err) {
    throw wrapError(err, "droneService.createDrone");
  }
}

async function updateDrone(id, data) {
  try {
    const updated = await droneModel.update(id, data);
    if (!updated) throw new NotFoundError("Drone not found", { id });

    // fetch full updated drone
    return await droneModel.getById(id);
  } catch (err) {
    throw wrapError(err, "droneService.updateDrone");
  }
}

async function deleteDrone(id) {
  try {
    const deleted = await droneModel.remove(id);
    if (!deleted) throw new NotFoundError("Drone not found", { id });
    return { message: "Drone deleted" };
  } catch (err) {
    throw wrapError(err, "droneService.deleteDrone");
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
  getAllDrones,
  getDroneById,
  createDrone,
  updateDrone,
  deleteDrone,
};
