const Joi = require("joi");

// Generic middleware
function validateMiddleware(schema) {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);

    if (error) {
      console.log("Validation error:", error.details[0].message);
      return res.status(400).json({ error: error.details[0].message });
    }

    next();
  };
}

/* ===============================
   Validation Schemas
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

// Drone (POST)
const droneSchema = Joi.object({
  name: Joi.string().required(),
  model: Joi.string().required(),
  battery_level: Joi.number().min(0).max(100).required(),
  status: Joi.string().valid("available", "in_mission", "maintenance").required(),
  location: Joi.object({
    type: Joi.string().valid("Point").required(),
    coordinates: Joi.array().items(Joi.number()).length(2).required(),
  }).required(),
});

// Drone (PATCH)
const droneUpdateSchema = Joi.object({
  name: Joi.string().optional(),
  model: Joi.string().optional(),
  battery_level: Joi.number().min(0).max(100).optional(),
  status: Joi.string().valid("available", "in_mission", "maintenance").optional(),
  location: Joi.object({
    type: Joi.string().valid("Point").required(),
    coordinates: Joi.array().items(Joi.number()).length(2).required(),
  }).optional(),
}).min(1); // ensure at least 1 field is provided

// Mission Logs
const logSchema = Joi.object({
  position: Joi.array().items(Joi.number()).length(2).required(), // [lng, lat]
  battery_level: Joi.number().min(0).max(100).required(),
  status: Joi.string()
    .valid("in_progress", "paused", "aborted", "completed")
    .required(),
});

// Mission
const missionSchema = Joi.object({
  name: Joi.string().max(150).required(),
  altitude: Joi.number().min(1).max(500).required(),
  overlap_percentage: Joi.number().min(0).max(100).required(),
  drone_id: Joi.number().integer().optional(),
  flight_pattern: Joi.string().valid("crosshatch", "perimeter").required(),

  area: Joi.object({
    type: Joi.string().valid("Polygon").required(),
    coordinates: Joi.array().items(Joi.array()).required(),
  }).required(),
  path: Joi.object({
    type: Joi.string().valid("LineString").required(),
    coordinates: Joi.array().items(Joi.array()).required(),
  }).optional(),

  drone_speed: Joi.number().min(1).max(20).default(5),
  capture_frequency: Joi.number().min(1).max(60).default(5),
  sensor_type: Joi.string().valid("camera", "lidar", "thermal").default("camera"),

  estimated_duration: Joi.number().min(0).optional(),
  estimated_distance: Joi.number().min(0).optional(),
  estimated_coverage_area: Joi.number().min(0).optional(),
});

module.exports = {
  validateMiddleware,
  missionSchema,
  registerSchema,
  loginSchema,
  droneSchema,
  droneUpdateSchema,
  logSchema,
};
