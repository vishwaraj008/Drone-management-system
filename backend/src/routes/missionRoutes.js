const express = require("express");
const router = express.Router();

const {
  validateMiddleware,
  missionSchema,
} = require("../middlewares/validateMiddleware");

const { authMiddleware } = require("../middlewares/authMiddleware");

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
} = require("../controllers/missionController");

router.use(authMiddleware);

router.get("/", getAllMissions);
router.get("/:id", getMissionById);
router.post("/", validateMiddleware(missionSchema), createMission);
router.patch("/:id", validateMiddleware(missionSchema), updateMission);
router.delete("/:id", deleteMission);

// Mission control
router.post("/:id/start", startMission);
router.post("/:id/pause", pauseMission);
router.post("/:id/resume", resumeMission);
router.post("/:id/abort", abortMission);

module.exports = router;
