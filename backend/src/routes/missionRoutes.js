const express = require("express");
const {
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
} = require("../controllers/missionController");
const validateMiddleware = require("../middlewares/validateMiddleware");
const { missionSchema } = require("../middlewares/validateMiddleware");

const router = express.Router();

router.get("/", getAllMissions);
router.get("/:id", getMissionById);
router.post("/", createMission);
router.put("/:id", updateMission);
router.delete("/:id", deleteMission);

// mission control
router.post("/:id/start", startMission);
router.post("/:id/pause", pauseMission);
router.post("/:id/resume", resumeMission);
router.post("/:id/abort", abortMission);

router.get("/:id/status", getMissionStatus);
router.get("/:id/telemetry", getMissionTelemetry);

module.exports = router;
