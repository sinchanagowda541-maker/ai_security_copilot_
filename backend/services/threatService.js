const securityData = require('../models/securityData');

const threatService = {
    getThreats: () => {
        return securityData.getThreats();
    },

    threatHunt: (criteria) => {
        const threats = securityData.getThreats();
        
        const filteredThreats = criteria 
            ? threats.filter(t => t.type.toLowerCase().includes(criteria.toLowerCase()))
            : threats;
        
        return {
            threats: filteredThreats,
            analysis: {
                totalFound: threats.length,
                highSeverity: threats.filter(t => t.severity === 'High').length,
                recommendations: [
                    'Review all high-severity threats immediately',
                    'Isolate affected systems',
                    'Update threat detection rules'
                ]
            }
        };
    },

    remediateThreat: (threatId) => {
        const threats = securityData.getThreats();
        const threat = threats.find(t => t.id === threatId);
        
        if (threat) {
            threat.status = 'Remediated';
            return {
                success: true,
                message: `Threat ${threatId} has been remediated`,
                threat: threat
            };
        } else {
            return {
                success: false,
                error: 'Threat not found'
            };
        }
    }
};

module.exports = threatService;
