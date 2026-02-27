const express = require('express');
const cors = require('cors');
const path = require('path');
const chatRoutes = require('./routes/chatRoutes');
const securityRoutes = require('./routes/securityRoutes');
const threatRoutes = require('./routes/threatRoutes');
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const requireAuth = require('./middleware/requireAuth');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', requireAuth, chatRoutes);
app.use('/api/security', requireAuth, securityRoutes);
app.use('/api/threats', requireAuth, threatRoutes);
app.use('/api/dashboard', requireAuth, dashboardRoutes);

// Serve frontend pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/register.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dashboard.html'));
});

app.get('/agents', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/agents.html'));
});

app.get('/promptbooks', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/promptbooks.html'));
});

app.get('/custom-builds', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/custom-builds.html'));
});

app.get('/history', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/history.html'));
});

app.get('/settings', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/settings.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Security Copilot Server running on http://localhost:${PORT}`);
    console.log(`🛡️  AI Security Analysis Engine ready`);
});
