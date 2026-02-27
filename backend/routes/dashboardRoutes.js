const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

// Get threat analysis dashboard data
router.get('/threat-analysis', dashboardController.getThreatAnalysis);

// Get specific threat details
router.get('/threat/:threatId', dashboardController.getThreatDetails);

module.exports = router;
