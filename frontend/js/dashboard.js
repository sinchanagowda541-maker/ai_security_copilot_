const API_BASE = window.location.origin;
let dashboardIntervalId = null;
let dashboardInFlight = false;
let dashboardAbort = null;

function getAuthHeader() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
}

// Load dashboard data
async function loadDashboard() {
    if (dashboardInFlight) return;
    dashboardInFlight = true;
    if (dashboardAbort) dashboardAbort.abort();
    dashboardAbort = new AbortController();

    try {
        const response = await fetch(`${API_BASE}/api/dashboard/threat-analysis`, {
            headers: {
                ...getAuthHeader()
            },
            signal: dashboardAbort.signal
        });
        if (response.status === 401) {
            await logout();
            return;
        }
        const data = await response.json();

        // Update metrics
        document.getElementById('totalThreats').textContent = data.threatAnalysis.total;
        document.getElementById('highSeverity').textContent = data.threatAnalysis.bySeverity.high;
        document.getElementById('activeIncidents').textContent = data.topIncidents.length;
        document.getElementById('riskScore').textContent = data.metrics.riskScore;

        // Render charts
        renderSeverityChart(data.threatAnalysis.bySeverity);
        renderTypeChart(data.threatAnalysis.byType);

        // Render recent activity
        renderRecentActivity(data.recentActivity);

        // Render threats table
        renderThreatsTable(data.topThreats);
    } catch (error) {
        if (error?.name === 'AbortError') return;
        console.error('Error loading dashboard:', error);
    } finally {
        dashboardInFlight = false;
    }
}

// Render severity chart
function renderSeverityChart(data) {
    const container = document.getElementById('severityChart');
    container.innerHTML = '';

    const maxValue = Math.max(data.high || 0, data.medium || 0, data.low || 0);
    const maxHeight = 150;

    Object.entries(data).forEach(([severity, value]) => {
        if (value > 0) {
            const height = maxValue > 0 ? (value / maxValue) * maxHeight : 0;
            const chartItem = document.createElement('div');
            chartItem.className = 'chart-item';
            
            const bar = document.createElement('div');
            bar.className = 'chart-bar';
            bar.style.height = `${height}px`;
            bar.style.background = severity === 'high' ? '#d13438' : 
                                   severity === 'medium' ? '#ffaa44' : '#107c10';
            
            const label = document.createElement('div');
            label.className = 'chart-label';
            label.textContent = severity.charAt(0).toUpperCase() + severity.slice(1);
            
            const valueDiv = document.createElement('div');
            valueDiv.className = 'chart-value';
            valueDiv.textContent = value;

            chartItem.appendChild(bar);
            chartItem.appendChild(label);
            chartItem.appendChild(valueDiv);
            container.appendChild(chartItem);
        }
    });
}

// Render type chart
function renderTypeChart(data) {
    const container = document.getElementById('typeChart');
    container.innerHTML = '';

    const maxValue = Math.max(...Object.values(data));
    const maxHeight = 150;

    Object.entries(data).forEach(([type, value]) => {
        const height = maxValue > 0 ? (value / maxValue) * maxHeight : 0;
        const chartItem = document.createElement('div');
        chartItem.className = 'chart-item';
        
        const bar = document.createElement('div');
        bar.className = 'chart-bar';
        bar.style.height = `${height}px`;
        bar.style.background = '#0078d4';
        
        const label = document.createElement('div');
        label.className = 'chart-label';
        label.textContent = type.length > 10 ? type.substring(0, 10) + '...' : type;
        label.title = type;
        
        const valueDiv = document.createElement('div');
        valueDiv.className = 'chart-value';
        valueDiv.textContent = value;

        chartItem.appendChild(bar);
        chartItem.appendChild(label);
        chartItem.appendChild(valueDiv);
        container.appendChild(chartItem);
    });
}

// Render recent activity
function renderRecentActivity(activities) {
    const container = document.getElementById('recentActivity');
    container.innerHTML = '';

    if (activities.length === 0) {
        container.innerHTML = '<p style="color: #999; text-align: center; padding: 20px;">No recent activity</p>';
        return;
    }

    activities.forEach(activity => {
        const item = document.createElement('div');
        item.className = 'activity-item';

        const icon = document.createElement('div');
        icon.className = 'activity-icon';
        icon.textContent = activity.type === 'threat' ? '🔴' : '⚠️';

        const content = document.createElement('div');
        content.className = 'activity-content';

        const title = document.createElement('div');
        title.className = 'activity-title';
        title.textContent = activity.title;

        const meta = document.createElement('div');
        meta.className = 'activity-meta';
        meta.textContent = `${activity.id} • ${new Date(activity.timestamp).toLocaleString()}`;

        const badge = document.createElement('div');
        badge.className = 'activity-badge';
        badge.textContent = activity.severity;
        badge.style.background = activity.severity === 'High' ? '#d13438' : 
                                  activity.severity === 'Medium' ? '#ffaa44' : '#107c10';
        badge.style.color = 'white';

        content.appendChild(title);
        content.appendChild(meta);
        item.appendChild(icon);
        item.appendChild(content);
        item.appendChild(badge);
        container.appendChild(item);
    });
}

// Render threats table
function renderThreatsTable(threats) {
    const tbody = document.getElementById('threatsTableBody');
    tbody.innerHTML = '';

    if (threats.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #999; padding: 20px;">No threats found</td></tr>';
        return;
    }

    threats.forEach(threat => {
        const row = document.createElement('tr');

        const idCell = document.createElement('td');
        idCell.textContent = threat.id;

        const typeCell = document.createElement('td');
        typeCell.textContent = threat.type;

        const severityCell = document.createElement('td');
        const severityBadge = document.createElement('span');
        severityBadge.className = 'threat-level';
        severityBadge.classList.add(threat.severity.toLowerCase());
        severityBadge.textContent = threat.severity;
        severityCell.appendChild(severityBadge);

        const statusCell = document.createElement('td');
        statusCell.textContent = threat.status;

        const detectedCell = document.createElement('td');
        detectedCell.textContent = new Date(threat.detected).toLocaleString();

        const actionsCell = document.createElement('td');
        const actionBtn = document.createElement('button');
        actionBtn.className = 'action-btn';
        actionBtn.textContent = 'View';
        actionBtn.onclick = () => viewThreat(threat.id);
        actionsCell.appendChild(actionBtn);

        row.appendChild(idCell);
        row.appendChild(typeCell);
        row.appendChild(severityCell);
        row.appendChild(statusCell);
        row.appendChild(detectedCell);
        row.appendChild(actionsCell);

        tbody.appendChild(row);
    });
}

// View threat details
async function viewThreat(threatId) {
    try {
        const response = await fetch(`${API_BASE}/api/dashboard/threat/${threatId}`, {
            headers: {
                ...getAuthHeader()
            }
        });
        if (response.status === 401) {
            await logout();
            return;
        }
        const data = await response.json();
        
        alert(`Threat Details:\n\nID: ${data.threat.id}\nType: ${data.threat.type}\nSeverity: ${data.threat.severity}\nStatus: ${data.threat.status}\n\nRecommendations:\n${data.recommendations.join('\n')}`);
    } catch (error) {
        console.error('Error viewing threat:', error);
        alert('Error loading threat details');
    }
}

// Refresh dashboard
function refreshDashboard() {
    loadDashboard();
}

// Initialize dashboard on load
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    verifyAuth().then(isAuthenticated => {
        if (!isAuthenticated) {
            window.location.href = 'login.html';
        } else {
            loadDashboard();
            // Auto-refresh every 30 seconds
            if (dashboardIntervalId) clearInterval(dashboardIntervalId);
            dashboardIntervalId = setInterval(loadDashboard, 30000);
        }
    });
});

// Export for button handlers
window.refreshDashboard = refreshDashboard;
window.viewThreat = viewThreat;
