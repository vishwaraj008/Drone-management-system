const jwt = require("jsonwebtoken");
const envConfig = require("../config/envConfig");

// Generate JWT
function generateToken(payload, expiresIn = "1d") {
  return jwt.sign(payload, envConfig.jwtSecret, { expiresIn });
}

// Verify JWT
function verifyToken(token) {
  try {
    return jwt.verify(token, envConfig.jwtSecret);
  } catch (err) {
    return null;
  }
}

module.exports = { generateToken, verifyToken };
