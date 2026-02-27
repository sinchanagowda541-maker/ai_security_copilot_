const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

// AI Chat endpoint
router.post('/', chatController.processQuery);

// Generate KQL query
router.post('/generate-query', chatController.generateKQLQuery);

// Generate security report
router.post('/generate-report', chatController.generateReport);

module.exports = router;
