use drone_survey_db;
-- USERS table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role ENUM('admin', 'operator', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- DRONES table
CREATE TABLE drones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    model VARCHAR(100),
    status ENUM('available', 'in_mission', 'maintenance') DEFAULT 'available',
    battery_level INT CHECK (battery_level BETWEEN 0 AND 100),
    location POINT NOT NULL SRID 4326, -- Required for SPATIAL INDEX
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    SPATIAL INDEX(location)
);

-- MISSIONS table
CREATE TABLE missions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    created_by INT,
    status ENUM('planned', 'in_progress', 'paused', 'completed', 'aborted') DEFAULT 'planned',
    area POLYGON NOT NULL SRID 4326,   -- Must be NOT NULL for spatial index
    path LINESTRING NOT NULL SRID 4326, -- Must be NOT NULL for spatial index
    altitude FLOAT,
    overlap_percentage FLOAT,
    assigned_drone INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (assigned_drone) REFERENCES drones(id) ON DELETE SET NULL,
    SPATIAL INDEX(area),
    SPATIAL INDEX(path)
);

-- MISSION LOGS (real-time telemetry)
CREATE TABLE mission_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mission_id INT,
    drone_id INT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    position POINT NOT NULL SRID 4326, -- Must be NOT NULL for spatial index
    battery_level INT CHECK (battery_level BETWEEN 0 AND 100),
    status ENUM('in_progress', 'paused', 'aborted', 'completed'),
    FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE,
    FOREIGN KEY (drone_id) REFERENCES drones(id) ON DELETE CASCADE,
    SPATIAL INDEX(position)
);

-- REPORTS (mission summary)
CREATE TABLE reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mission_id INT,
    duration TIME,
    distance_km FLOAT,
    coverage_area FLOAT,
    avg_battery_used FLOAT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE
);

CREATE TABLE waypoints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mission_id INT NOT NULL,
    seq_no INT NOT NULL,                 -- order in flight path
    latitude DOUBLE NOT NULL,
    longitude DOUBLE NOT NULL,
    altitude FLOAT DEFAULT NULL,         -- per-waypoint altitude

    action ENUM('fly', 'hover', 'capture') DEFAULT 'fly',
    wait_time INT DEFAULT 0,             -- seconds if hover

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE
);

CREATE TABLE telemetry (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mission_id INT NOT NULL,
  lat DOUBLE NOT NULL,
  lon DOUBLE NOT NULL,
  altitude DOUBLE,
  speed DOUBLE,
  battery INT,
  distance_covered DOUBLE,
  eta DATETIME,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE
);

