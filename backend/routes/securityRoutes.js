const express = require('express');
const router = express.Router();
const securityController = require('../controllers/securityController');

// Get security metrics
router.get('/metrics', securityController.getMetrics);

// Get incidents
router.get('/incidents', securityController.getIncidents);

// Investigate incident
router.post('/investigate', securityController.investigateIncident);

module.exports = router;
