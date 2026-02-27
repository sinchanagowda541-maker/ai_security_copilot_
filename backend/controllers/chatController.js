const aiService = require('../services/aiService');

const chatController = {
    processQuery: async (req, res) => {
        try {
            const { query } = req.body;
            
            if (!query) {
                return res.status(400).json({ error: 'Query is required' });
            }

            // Simulate AI processing delay
            setTimeout(() => {
                const response = aiService.analyzeQuery(query);
                res.json(response);
            }, 1000);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error', details: error.message });
        }
    },

    generateKQLQuery: (req, res) => {
        try {
            const { intent } = req.body;
            const query = aiService.generateKQLQuery(intent);
            res.json({ query, description: 'KQL query generated successfully' });
        } catch (error) {
            res.status(500).json({ error: 'Internal server error', details: error.message });
        }
    },

    generateReport: (req, res) => {
        try {
            const { period } = req.body;
            const report = aiService.generateReport(period);
            res.json(report);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error', details: error.message });
        }
    }
};

module.exports = chatController;
