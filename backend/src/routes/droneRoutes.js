const express = require("express");
const router = express.Router();

const {
  validateMiddleware,
  droneSchema,
  droneUpdateSchema,
} = require("../middlewares/validateMiddleware");

const { authMiddleware } = require("../middlewares/authMiddleware");

const {
  getAllDrones,
  getDroneById,
  createDrone,
  updateDrone,
  deleteDrone,
} = require("../controllers/droneController");

router.use(authMiddleware);

router.get("/", getAllDrones);
router.get("/:id", getDroneById);
router.post("/", validateMiddleware(droneSchema), createDrone);
router.patch("/:id", validateMiddleware(droneUpdateSchema), updateDrone);
router.delete("/:id", deleteDrone);

module.exports = router;
