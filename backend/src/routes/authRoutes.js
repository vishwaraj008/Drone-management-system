const express = require("express");
const router = express.Router();

const {
  validateMiddleware,
  registerSchema,
  loginSchema,
} = require("../middlewares/validateMiddleware");

const { login, register } = require("../controllers/authController");

router.post("/signup", validateMiddleware(registerSchema), register);
router.post("/signin", validateMiddleware(loginSchema), login);

module.exports = router;
