const express = require('express');
const router = express.Router();
const threatController = require('../controllers/threatController');

// Get active threats
router.get('/', threatController.getThreats);

// Threat hunting
router.post('/hunt', threatController.threatHunt);

// Remediate threat
router.post('/remediate', threatController.remediateThreat);

module.exports = router;
