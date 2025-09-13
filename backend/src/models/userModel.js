const pool = require("../config/dbConfig");
const { AppError } = require("../utils/errorUtil");

async function findByEmail(email) {
  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    return rows[0] || null;
  } catch (err) {
    throw new AppError("DB error in userModel.findByEmail", 500, true, {
      service: "userModel.findByEmail",
      raw: err,
    });
  }
}

async function create({ name, email, password_hash }) {
  try {
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, password_hash]
    );
    return result.insertId;
  } catch (err) {
    throw new AppError("DB error in userModel.create", 500, true, {
      service: "userModel.create",
      raw: err,
    });
  }
}

module.exports = { findByEmail, create };
