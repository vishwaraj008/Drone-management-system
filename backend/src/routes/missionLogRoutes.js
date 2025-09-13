const express = require("express");
const router = express.Router();

const {
  validateMiddleware,
  logSchema,
} = require("../middlewares/validateMiddleware");

const { authMiddleware } = require("../middlewares/authMiddleware");

const {
  getLogsByMission,
  addMissionLog,
} = require("../controllers/missionLogController");

router.use(authMiddleware);

router.get("/:missionId", getLogsByMission);
router.post("/:missionId", validateMiddleware(logSchema), addMissionLog);

module.exports = router;
