const authService = require("../services/authService");
const { AppError, ValidationError } = require("../utils/errorUtil");

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      throw new ValidationError("Missing required fields", {
        controller: "authController.register",
      });
    }

    const result = await authService.register(name, email, password);
    if (!result) {
      throw new AppError("Failed to register user", 500, true, {
        controller: "authController.register",
      });
    }

    res.status(201).json(result);
  } catch (err) {
    if (!(err instanceof Error)) {
      return next(
        new AppError("Unhandled error in register", 500, true, {
          controller: "authController.register",
          raw: err,
        })
      );
    }
    if (!(err instanceof AppError)) {
      return next(
        new AppError("Unexpected error in register", 500, true, {
          controller: "authController.register",
          raw: err,
        })
      );
    }
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new ValidationError("Email and password are required", {
        controller: "authController.login",
      });
    }

    const result = await authService.login(email, password);
    if (!result) {
      throw new AppError("Login failed", 401, false, {
        controller: "authController.login",
      });
    }

    res.json(result);
  } catch (err) {
    if (!(err instanceof Error)) {
      return next(
        new AppError("Unhandled error in login", 500, true, {
          controller: "authController.login",
          raw: err,
        })
      );
    }
    if (!(err instanceof AppError)) {
      return next(
        new AppError("Unexpected error in login", 500, true, {
          controller: "authController.login",
          raw: err,
        })
      );
    }
    return next(err);
  }
}

module.exports = { register, login };
