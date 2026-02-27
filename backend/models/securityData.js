// Security data model - simulates database/storage
class SecurityData {
    constructor() {
        this.threats = [
            { id: 'THR-001', type: 'Malware', severity: 'High', detected: new Date(), status: 'Active' },
            { id: 'THR-002', type: 'Phishing', severity: 'Medium', detected: new Date(), status: 'Active' },
            { id: 'THR-003', type: 'Unauthorized Access', severity: 'High', detected: new Date(), status: 'Investigating' }
        ];
        
        this.incidents = [
            { id: 'INC-001', title: 'Suspicious Login Pattern', severity: 'High', timestamp: new Date() },
            { id: 'INC-002', title: 'Malware Detection', severity: 'Medium', timestamp: new Date() }
        ];
        
        this.metrics = {
            activeThreats: 12,
            incidentsToday: 3,
            riskScore: 'Medium'
        };
    }

    getThreats() {
        return this.threats;
    }

    getIncidents() {
        return this.incidents;
    }

    getMetrics() {
        // Simulate dynamic metrics
        this.metrics.activeThreats = Math.floor(Math.random() * 20) + 5;
        this.metrics.incidentsToday = Math.floor(Math.random() * 10) + 1;
        return this.metrics;
    }

    addThreat(threat) {
        this.threats.push(threat);
        return threat;
    }

    addIncident(incident) {
        this.incidents.push(incident);
        return incident;
    }

    updateThreat(threatId, updates) {
        const threat = this.threats.find(t => t.id === threatId);
        if (threat) {
            Object.assign(threat, updates);
            return threat;
        }
        return null;
    }
}

module.exports = new SecurityData();
