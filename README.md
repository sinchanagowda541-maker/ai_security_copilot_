# Microsoft AI Security Copilot Replica

A full-stack replica of Microsoft Security Copilot - an AI-powered security assistant for incident response, threat hunting, and security analysis.

## Project Structure

```
ai-copilot/
├── backend/
│   ├── server.js              # Main server entry point
│   ├── routes/
│   │   ├── authRoutes.js      # Authentication routes
│   │   ├── chatRoutes.js      # Chat/AI API routes
│   │   ├── securityRoutes.js  # Security metrics & incidents routes
│   │   ├── threatRoutes.js    # Threat hunting routes
│   │   └── dashboardRoutes.js # Dashboard API routes
│   ├── controllers/
│   │   ├── authController.js  # Authentication handlers
│   │   ├── chatController.js  # Chat request handlers
│   │   ├── securityController.js # Security data handlers
│   │   ├── threatController.js   # Threat operation handlers
│   │   └── dashboardController.js # Dashboard handlers
│   ├── services/
│   │   ├── authService.js     # Authentication service
│   │   ├── aiService.js       # AI analysis engine
│   │   ├── securityService.js # Security data service
│   │   └── threatService.js  # Threat hunting service
│   └── models/
│       ├── securityData.js    # Security data model
│       └── userModel.js       # User data model
├── frontend/
│   ├── index.html             # Main chat interface
│   ├── login.html             # Login page
│   ├── register.html          # Registration page
│   ├── dashboard.html         # Threat analysis dashboard
│   ├── css/
│   │   ├── styles.css         # Main styles
│   │   ├── auth.css           # Authentication styles
│   │   └── dashboard.css      # Dashboard styles
│   └── js/
│       ├── app.js             # Main application logic
│       ├── auth.js             # Authentication logic
│       └── dashboard.js       # Dashboard logic
├── package.json               # Dependencies
├── .gitignore                 # Git ignore file
└── README.md                  # This file
```

## Features

🛡️ **Security Analysis**
- AI-powered security query processing
- Threat detection and analysis
- Incident investigation and response
- Real-time security metrics

🔍 **Threat Hunting**
- Automated threat detection
- Security event analysis
- KQL query generation
- Security report generation

📊 **Dashboard**
- Real-time security metrics
- Active threat monitoring
- Incident tracking
- Threat analysis charts
- Recent activity timeline
- Top threats table

🔐 **Authentication**
- User registration
- Secure login/logout
- Session management
- Protected routes

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Architecture**: MVC pattern with separated routes, controllers, and services

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Server**
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

3. **Access the Application**
   Open your browser and navigate to:
   ```
   http://localhost:3000
   ```
   
   You will be redirected to the login page. Use the following default credentials or register a new account:
   - **Email**: admin@security.com
   - **Password**: admin123

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/verify` - Verify authentication token

### Chat & AI Analysis
- `POST /api/chat` - Send security queries to AI
- `POST /api/chat/generate-query` - Generate KQL queries
- `POST /api/chat/generate-report` - Generate security reports

### Security Data
- `GET /api/security/metrics` - Get security metrics
- `GET /api/security/incidents` - Get security incidents
- `POST /api/security/investigate` - Investigate incidents

### Threat Operations
- `GET /api/threats` - Get active threats
- `POST /api/threats/hunt` - Perform threat hunting
- `POST /api/threats/remediate` - Remediate threats

### Dashboard
- `GET /api/dashboard/threat-analysis` - Get threat analysis data
- `GET /api/dashboard/threat/:threatId` - Get specific threat details

## Usage Examples

### Security Queries
Try asking:
- "Analyze recent login attempts"
- "Check for suspicious activity"
- "Investigate security incident"
- "Generate security report"
- "Build KQL query for failed logins"

### Quick Actions
Use the quick action buttons in the right panel:
- 🔍 Investigate Incident
- 🎯 Threat Hunt
- 📊 Generate Report
- 🔎 Build KQL Query
- 🛠️ Remediate Threat

### Dashboard Features
Access the dashboard from the sidebar navigation:
- View real-time threat metrics
- Analyze threats by severity and type
- Monitor recent security activity
- Review top threats table
- Get detailed threat information

## Architecture

### Backend Structure
- **Routes**: Define API endpoints and map to controllers
- **Controllers**: Handle HTTP requests/responses
- **Services**: Business logic and data processing
- **Models**: Data structures and storage

### Frontend Structure
- **HTML**: Structure and layout
- **CSS**: All styling in separate file
- **JavaScript**: Application logic and API calls

## Customization

You can extend the application by:

1. **Adding Real Data Sources**: Modify `backend/models/securityData.js` to connect to real databases
2. **Enhancing AI**: Update `backend/services/aiService.js` to integrate with real AI APIs
3. **Adding Features**: Create new routes, controllers, and services following the existing pattern
4. **UI Improvements**: Modify `frontend/css/styles.css` and `frontend/index.html`

## Development

The project follows MVC (Model-View-Controller) architecture:

- **Models**: Data layer (`backend/models/`)
- **Views**: Frontend (`frontend/`)
- **Controllers**: Request handlers (`backend/controllers/`)
- **Services**: Business logic (`backend/services/`)
- **Routes**: API endpoints (`backend/routes/`)

## License

MIT License - Feel free to use and modify as needed.

## Notes

This is a replica/demo application. For production use with real security data, ensure proper authentication, authorization, and data protection measures are in place.
