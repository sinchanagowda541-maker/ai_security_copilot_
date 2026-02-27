const securityData = require('../models/securityData');

const securityService = {
    getMetrics: () => {
        return securityData.getMetrics();
    },

    getIncidents: () => {
        return securityData.getIncidents();
    },

    investigateIncident: (incidentId) => {
        const incidents = securityData.getIncidents();
        const incident = incidents.find(i => i.id === incidentId) || incidents[0];
        
        return {
            incident: incident,
            timeline: [
                { time: '2 hours ago', event: 'Initial detection' },
                { time: '1 hour ago', event: 'Analysis started' },
                { time: '30 minutes ago', event: 'Threat identified' },
                { time: 'Now', event: 'Remediation in progress' }
            ],
            affectedSystems: ['Web Server', 'Database Server', 'API Gateway'],
            rootCause: 'Suspicious authentication patterns from multiple IP addresses',
            recommendations: [
                'Block suspicious IP addresses',
                'Review authentication logs',
                'Notify affected users',
                'Implement additional monitoring'
            ]
        };
    }
};

module.exports = securityService;
