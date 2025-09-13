const Joi = require("joi");

// Generic middleware
function validateMiddleware(schema) {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);

    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    next();
  };
}

/* ===============================
   Validation Schemas (all in one)
   =============================== */

// Auth
const registerSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// Drone
const droneSchema = Joi.object({
  name: Joi.string().required(),
  model: Joi.string().required(),
  battery_level: Joi.number().min(0).max(100).required(),
  status: Joi.string().valid("available", "in_mission", "maintenance"),
});

// Mission
const missionSchema = Joi.object({
  name: Joi.string().required(),
  altitude: Joi.number().positive().required(),
  overlap_percentage: Joi.number().min(0).max(100).required(),
  assigned_drone: Joi.number().integer().required(),
  // area + path (GeoJSON) validated in controller
});

// Mission Logs
const logSchema = Joi.object({
  position: Joi.array().items(Joi.number()).length(2).required(), // [lng, lat]
  battery_level: Joi.number().min(0).max(100).required(),
  status: Joi.string().valid("in_progress", "paused", "aborted", "completed").required(),
});

module.exports = {
  validateMiddleware,
  registerSchema,
  loginSchema,
  droneSchema,
  missionSchema,
  logSchema,
};
