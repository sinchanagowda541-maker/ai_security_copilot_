const securityData = require('../models/securityData');

class AIService {
    analyzeQuery(query) {
        const lowerQuery = query.toLowerCase();
        let response = {
            message: '',
            analysis: {},
            recommendations: []
        };

        if (lowerQuery.includes('login') || lowerQuery.includes('authentication')) {
            response.message = 'I\'ve analyzed recent login attempts. Here are my findings:';
            response.analysis = {
                suspicious: 5,
                failed: 12,
                successful: 234,
                threatLevel: 'medium',
                details: 'Found 5 suspicious login patterns from unusual IP addresses (192.168.1.100-105). 12 failed attempts detected in the last hour.'
            };
            response.recommendations = [
                'Review and block IP ranges: 192.168.1.100-105',
                'Enable MFA for affected accounts',
                'Investigate source of failed login attempts'
            ];
        } else if (lowerQuery.includes('threat') || lowerQuery.includes('hunt')) {
            response.message = 'Threat hunting analysis complete. Identified potential security issues:';
            response.analysis = {
                threats: [
                    { type: 'Malware Detection', severity: 'High', count: 2, affected: '3 systems' },
                    { type: 'Phishing Attempt', severity: 'Medium', count: 5, affected: 'Email system' },
                    { type: 'Unauthorized Access', severity: 'High', count: 1, affected: 'Database server' }
                ],
                threatLevel: 'high'
            };
            response.recommendations = [
                'Isolate affected systems immediately',
                'Review network traffic logs',
                'Scan for additional malware'
            ];
        } else if (lowerQuery.includes('incident') || lowerQuery.includes('investigate')) {
            const incidents = securityData.getIncidents();
            const incident = incidents[0];
            response.message = 'Incident investigation summary:';
            response.analysis = {
                incidentId: incident.id,
                title: incident.title,
                status: 'Active',
                severity: incident.severity,
                affected: '3 systems',
                timeline: 'Started 2 hours ago',
                rootCause: 'Suspicious authentication patterns from multiple IP addresses'
            };
            response.recommendations = [
                'Block suspicious IP addresses',
                'Review authentication logs',
                'Notify affected users'
            ];
        } else if (lowerQuery.includes('report') || lowerQuery.includes('generate')) {
            response.message = 'Security report generated successfully.';
            const metrics = securityData.getMetrics();
            response.analysis = {
                period: 'Last 24 hours',
                threats: metrics.activeThreats,
                incidents: metrics.incidentsToday,
                remediated: 8,
                riskScore: metrics.riskScore
            };
            response.recommendations = [
                'Continue monitoring high-risk areas',
                'Review and update security policies',
                'Schedule security awareness training'
            ];
        } else if (lowerQuery.includes('query') || lowerQuery.includes('kql')) {
            response.message = 'Here\'s a KQL query for your investigation:';
            response.analysis = {
                query: `SecurityEvent
| where TimeGenerated > ago(24h)
| where EventID == 4625
| summarize count() by Account, IPAddress
| order by count_ desc`,
                description: 'This query identifies failed login attempts in the last 24 hours, grouped by account and IP address.'
            };
        } else {
            response.message = `I've analyzed your query: "${query}". Here's what I found:`;
            response.analysis = {
                summary: 'Based on current security data, I recommend reviewing recent authentication logs and monitoring for unusual patterns.',
                threatLevel: 'low'
            };
            response.recommendations = [
                'Review security event logs',
                'Check for unusual network activity',
                'Verify system configurations'
            ];
        }

        return response;
    }

    generateKQLQuery(intent) {
        const queries = {
            'failed_logins': `SecurityEvent
| where TimeGenerated > ago(24h)
| where EventID == 4625
| summarize count() by Account, IPAddress
| order by count_ desc`,
            'suspicious_activity': `SecurityEvent
| where TimeGenerated > ago(7d)
| where EventID in (4624, 4625, 4648)
| extend AccountType = case(
    Account contains "@", "Service Account",
    Account contains "$", "Machine Account",
    "User Account")
| summarize count() by AccountType, IPAddress
| where count_ > 10`,
            'malware_detection': `DeviceEvents
| where TimeGenerated > ago(24h)
| where ActionType == "AntimalwareScanResult"
| where AdditionalFields contains "Threat"
| project TimeGenerated, DeviceName, ActionType, AdditionalFields`
        };
        return queries[intent] || queries['failed_logins'];
    }

    generateReport(period = '24h') {
        const metrics = securityData.getMetrics();
        const threats = securityData.getThreats();
        
        return {
            period: period,
            summary: {
                totalThreats: metrics.activeThreats,
                incidents: metrics.incidentsToday,
                remediated: 8,
                riskScore: metrics.riskScore
            },
            topThreats: threats.slice(0, 5),
            recommendations: [
                'Implement additional monitoring for high-risk areas',
                'Review and update security policies',
                'Conduct security awareness training',
                'Update threat detection rules'
            ]
        };
    }
}

module.exports = new AIService();
