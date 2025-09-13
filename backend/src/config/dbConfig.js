const mysql = require("mysql2/promise");
const envConfig = require("./envConfig");

// Create a MySQL connection pool
const pool = mysql.createPool({
  host: envConfig.db.host,
  user: envConfig.db.user,
  password: envConfig.db.password,
  database: envConfig.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = pool;
