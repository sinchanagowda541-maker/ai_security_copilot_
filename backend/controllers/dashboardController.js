const securityData = require('../models/securityData');
const threatService = require('../services/threatService');

const dashboardController = {
    getThreatAnalysis: (req, res) => {
        try {
            const threats = securityData.getThreats();
            const incidents = securityData.getIncidents();
            const metrics = securityData.getMetrics();

            // Analyze threats by severity
            const threatBySeverity = {
                high: threats.filter(t => t.severity === 'High').length,
                medium: threats.filter(t => t.severity === 'Medium').length,
                low: threats.filter(t => t.severity === 'Low').length
            };

            // Analyze threats by type
            const threatByType = {};
            threats.forEach(threat => {
                threatByType[threat.type] = (threatByType[threat.type] || 0) + 1;
            });

            // Analyze threats by status
            const threatByStatus = {};
            threats.forEach(threat => {
                threatByStatus[threat.status] = (threatByStatus[threat.status] || 0) + 1;
            });

            // Recent activity timeline
            const recentActivity = [
                ...threats.slice(0, 5).map(t => ({
                    type: 'threat',
                    id: t.id,
                    title: t.type,
                    severity: t.severity,
                    timestamp: t.detected,
                    status: t.status
                })),
                ...incidents.slice(0, 5).map(i => ({
                    type: 'incident',
                    id: i.id,
                    title: i.title,
                    severity: i.severity,
                    timestamp: i.timestamp,
                    status: 'Active'
                }))
            ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 10);

            res.json({
                metrics,
                threatAnalysis: {
                    total: threats.length,
                    bySeverity: threatBySeverity,
                    byType: threatByType,
                    byStatus: threatByStatus
                },
                recentActivity,
                topThreats: threats.slice(0, 5),
                topIncidents: incidents.slice(0, 5)
            });
        } catch (error) {
            res.status(500).json({ error: 'Internal server error', details: error.message });
        }
    },

    getThreatDetails: (req, res) => {
        try {
            const { threatId } = req.params;
            const threats = securityData.getThreats();
            const threat = threats.find(t => t.id === threatId);

            if (!threat) {
                return res.status(404).json({ error: 'Threat not found' });
            }

            // Get related incidents
            const incidents = securityData.getIncidents();
            const relatedIncidents = incidents.filter(i => 
                i.title.toLowerCase().includes(threat.type.toLowerCase())
            );

            res.json({
                threat,
                relatedIncidents,
                recommendations: [
                    `Isolate systems affected by ${threat.type}`,
                    'Review network traffic logs',
                    'Update threat detection rules',
                    'Notify security team'
                ]
            });
        } catch (error) {
            res.status(500).json({ error: 'Internal server error', details: error.message });
        }
    }
};

module.exports = dashboardController;
