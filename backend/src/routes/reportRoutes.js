const express = require("express");
const router = express.Router();

const { authMiddleware } = require("../middlewares/authMiddleware");

const {
  getMissionReport,
  getSummaryReport,
} = require("../controllers/reportController");

router.use(authMiddleware);

router.get("/mission/:id", getMissionReport);
router.get("/summary", getSummaryReport);

module.exports = router;
