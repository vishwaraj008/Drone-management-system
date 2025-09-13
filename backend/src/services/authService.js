const bcrypt = require("bcryptjs");
const { generateToken } = require("../utils/jwtUtil");
const authModel = require("../models/userModel");
const { AppError, ConflictError, AuthError } = require("../utils/errorUtil");

async function register(name, email, password) {
  try {
    const existing = await authModel.findByEmail(email);
    if (existing) throw new ConflictError("User already exists", { email });

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = await authModel.create({ name, email, password_hash: hashedPassword });

    if (!userId) {
      throw new AppError("Failed to register user", 500, true, { email });
    }

    return { message: "User registered successfully", userId };
  } catch (err) {
    throw wrapError(err, "authService.register");
  }
}

async function login(email, password) {
  try {
    const user = await authModel.findByEmail(email);
    if (!user) throw new AuthError("Invalid email or password");

    const validPass = await bcrypt.compare(password, user.password_hash);
    if (!validPass) throw new AuthError("Invalid email or password");

    const token = generateToken({ id: user.id, email: user.email });
    return { message: "Login successful", token };
  } catch (err) {
    throw wrapError(err, "authService.login");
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

module.exports = { register, login };
