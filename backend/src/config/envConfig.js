require("dotenv").config();

const envConfig = {
  port: process.env.PORT || 5000,
  db: {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASS || "password",
    database: process.env.DB_NAME || "drone_system",
  },
  jwtSecret: process.env.JWT_SECRET || "supersecretkey",
};

module.exports = envConfig;
