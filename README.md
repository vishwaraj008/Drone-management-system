# Drone Management System (DMS)

A comprehensive drone survey management system built for FlytBase assignment. This full-stack application provides real-time monitoring, mission planning, fleet management, and reporting capabilities for drone operations.

## 🚁 Features

### Core Functionality
- **Dashboard**: Real-time overview of drone fleet status, active missions, and key metrics
- **Mission Planning**: Create, plan, and manage drone survey missions with interactive map interface
- **Fleet Management**: Monitor and control drone fleet with real-time status updates
- **Mission Monitoring**: Live tracking of active missions with telemetry data
- **Reports**: Comprehensive mission reports and analytics
- **Authentication**: Secure user authentication and role-based access control

### Technical Features
- Real-time WebSocket communication for live updates
- Interactive map interface using Leaflet for mission planning and monitoring
- Spatial data support with MySQL spatial indexes
- RESTful API with comprehensive error handling
- Responsive UI built with React and TypeScript
- Real-time telemetry and mission logging

## 🏗️ Architecture

### Backend (Node.js/Express)
- **Framework**: Express.js with TypeScript support
- **Database**: MySQL with spatial data support
- **Real-time**: Socket.IO for WebSocket communication
- **Authentication**: JWT-based authentication
- **API**: RESTful endpoints for all operations

### Frontend (React/TypeScript)
- **Framework**: React 19 with TypeScript
- **Styling**: Tailwind CSS for responsive design
- **Maps**: Leaflet and React-Leaflet for interactive maps
- **State Management**: React Query for server state management
- **Charts**: Recharts for data visualization
- **Build Tool**: Vite for fast development and building

### Database Schema
- **Users**: Authentication and role management
- **Drones**: Fleet management with spatial location data
- **Missions**: Mission planning with polygon areas and flight paths
- **Mission Logs**: Real-time telemetry and status tracking
- **Reports**: Mission summary and analytics
- **Waypoints**: Detailed flight path planning
- **Telemetry**: Real-time drone position and status data

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd dms
   ```

2. **Set up the database**
   ```bash
   # Create database and run schema
   mysql -u root -p < schema.sql
   ```

3. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Create .env file
   cp .env.example .env
   # Configure your database credentials and JWT secret
   
   # Start development server
   npm run dev
   ```

4. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   
   # Start development server
   npm run dev
   ```

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=drone_survey_db

# JWT Configuration
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=5000
NODE_ENV=development
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

### Drones
- `GET /api/drones` - Get all drones
- `GET /api/drones/:id` - Get drone by ID
- `POST /api/drones` - Create new drone
- `PUT /api/drones/:id` - Update drone
- `DELETE /api/drones/:id` - Delete drone

### Missions
- `GET /api/missions` - Get all missions
- `GET /api/missions/:id` - Get mission by ID
- `POST /api/missions` - Create new mission
- `PUT /api/missions/:id` - Update mission
- `POST /api/missions/:id/start` - Start mission
- `POST /api/missions/:id/pause` - Pause mission
- `POST /api/missions/:id/resume` - Resume mission
- `POST /api/missions/:id/abort` - Abort mission

### Mission Logs
- `GET /api/logs/mission/:id` - Get mission logs
- `POST /api/logs/mission/:id` - Add mission log
- `GET /api/logs/recent` - Get recent logs

### Reports
- `GET /api/reports/mission/:id` - Get mission report
- `GET /api/reports/summary` - Get summary report

## 🛠️ Development

### Backend Development
```bash
cd backend
npm run dev    # Start with nodemon for auto-reload
npm run lint   # Run ESLint
npm test       # Run tests
```

### Frontend Development
```bash
cd frontend
npm run dev      # Start Vite dev server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## 🗄️ Database Schema

The system uses MySQL with spatial data support for geographic operations:

- **Spatial Data**: Uses POINT, POLYGON, and LINESTRING for location data
- **Indexes**: Spatial indexes for efficient geographic queries
- **Relationships**: Foreign key constraints for data integrity
- **Constraints**: Check constraints for data validation

## 🔧 Technologies Used

### Backend
- **Express.js** - Web framework
- **MySQL2** - Database driver with spatial support
- **Socket.IO** - Real-time communication
- **JWT** - Authentication
- **Joi** - Data validation
- **bcryptjs** - Password hashing

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling framework
- **Leaflet** - Interactive maps
- **React Query** - Server state management
- **Recharts** - Data visualization
- **Lucide React** - Icon library
- **Socket.IO Client** - Real-time updates

## 📱 Features in Detail

### Mission Planning
- Interactive map interface for defining survey areas
- Waypoint-based flight path planning
- Altitude and overlap percentage configuration
- Drone assignment and scheduling

### Real-time Monitoring
- Live drone position tracking
- Real-time telemetry data (battery, speed, altitude)
- Mission progress visualization
- WebSocket-based updates

### Fleet Management
- Drone status monitoring (available, in mission, maintenance)
- Battery level tracking
- Location-based drone management
- Maintenance scheduling

### Reporting
- Mission completion reports
- Fleet utilization analytics
- Performance metrics and KPIs
- Export capabilities

## 🚀 Deployment

### Production Build
```bash
# Backend
cd backend
npm start

# Frontend
cd frontend
npm run build
npm run preview
```

### Docker Support
(Docker configuration can be added for containerized deployment)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- **Your Name** - Initial work - FlytBase Assignment

## 🙏 Acknowledgments

- FlytBase for the assignment opportunity
- Open source community for the amazing tools and libraries
- Contributors and testers

---

**Note**: This project is developed as part of the FlytBase assignment and demonstrates a comprehensive drone management system with real-time capabilities.