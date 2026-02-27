const threatService = require('../services/threatService');

const threatController = {
    getThreats: (req, res) => {
        try {
            const threats = threatService.getThreats();
            res.json(threats);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error', details: error.message });
        }
    },

    threatHunt: (req, res) => {
        try {
            const { criteria } = req.body;
            const results = threatService.threatHunt(criteria);
            res.json(results);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error', details: error.message });
        }
    },

    remediateThreat: (req, res) => {
        try {
            const { threatId } = req.body;
            const result = threatService.remediateThreat(threatId);
            
            if (result.success) {
                res.json(result);
            } else {
                res.status(404).json(result);
            }
        } catch (error) {
            res.status(500).json({ error: 'Internal server error', details: error.message });
        }
    }
};

module.exports = threatController;
