const express = require("express");
const router = express.Router();

const {
  validateMiddleware,
  registerSchema,
  loginSchema,
} = require("../middlewares/validateMiddleware");

const { login, register } = require("../controllers/authController");

router.post("/register", validateMiddleware(registerSchema), register);
router.post("/login", validateMiddleware(loginSchema), login);

module.exports = router;
