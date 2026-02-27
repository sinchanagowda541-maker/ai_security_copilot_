const securityService = require('../services/securityService');

const securityController = {
    getMetrics: (req, res) => {
        try {
            const metrics = securityService.getMetrics();
            res.json(metrics);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error', details: error.message });
        }
    },

    getIncidents: (req, res) => {
        try {
            const incidents = securityService.getIncidents();
            res.json(incidents);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error', details: error.message });
        }
    },

    investigateIncident: (req, res) => {
        try {
            const { incidentId } = req.body;
            const investigation = securityService.investigateIncident(incidentId);
            res.json(investigation);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error', details: error.message });
        }
    }
};

module.exports = securityController;
