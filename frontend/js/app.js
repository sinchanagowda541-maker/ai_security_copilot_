const API_BASE = window.location.origin;
const chatContainer = document.getElementById('chatContainer');
const promptInput = document.getElementById('promptInput');
const sendBtn = document.getElementById('sendBtn');
const newSessionBtn = document.getElementById('newSessionBtn');
const shareBtn = document.getElementById('shareBtn');

// Check authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    verifyAuth().then(isAuthenticated => {
        if (!isAuthenticated) {
            window.location.href = 'login.html';
            return;
        }
        hydrateChatFromStorage();
    });
});

const CHAT_STORAGE_KEY = 'chat_history_v1';
let metricsIntervalId = null;
let chatInFlight = false;

function getAuthHeader() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
}

function saveChatMessage(role, htmlOrText) {
    const existing = JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY) || '[]');
    existing.push({
        role,
        content: htmlOrText,
        ts: Date.now()
    });
    // Keep last 100 messages
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(existing.slice(-100)));
}

function hydrateChatFromStorage() {
    const existing = JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY) || '[]');
    if (!Array.isArray(existing) || existing.length === 0) return;

    // Clear the welcome message only once
    chatContainer.innerHTML = '';
    existing.forEach((m) => {
        addMessage(m.content, m.role === 'user', false);
    });
}

function renderWelcome() {
    chatContainer.innerHTML = `
        <div class="message assistant">
            <div class="message-avatar">🛡️</div>
            <div class="message-content">
                <p>Welcome to Security Copilot. I'm here to help you with:</p>
                <ul style="margin-top: 8px; margin-left: 20px;">
                    <li>Incident response and investigation</li>
                    <li>Threat hunting and analysis</li>
                    <li>Security posture management</li>
                    <li>Building KQL queries</li>
                    <li>Generating security reports</li>
                </ul>
                <p style="margin-top: 12px;">What would you like to investigate today?</p>
            </div>
        </div>
    `;
}

function newSession() {
    localStorage.removeItem(CHAT_STORAGE_KEY);
    renderWelcome();
}

async function shareSession() {
    // Demo share: copy a summary to clipboard
    const items = JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY) || '[]');
    const summary = items.slice(-10).map(m => `${m.role}: ${String(m.content).replace(/<[^>]*>/g, '')}`).join('\n');
    try {
        await navigator.clipboard.writeText(summary || 'No messages yet.');
        addMessage('Copied last 10 messages to clipboard.', false);
    } catch {
        addMessage('Unable to copy to clipboard in this browser context.', false);
    }
}

function addMessage(content, isUser = false, persist = true) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'assistant'}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = isUser ? '👤' : '🛡️';
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    
    if (typeof content === 'string') {
        messageContent.innerHTML = `<p>${content}</p>`;
    } else {
        messageContent.innerHTML = content;
    }
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(messageContent);
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    if (persist) {
        saveChatMessage(isUser ? 'user' : 'assistant', content);
    }
    
    return messageDiv;
}

function addLoadingMessage() {
    const messageDiv = addMessage('<div class="loading"></div> Analyzing security data...', false, false);
    return messageDiv;
}

function formatResponse(response) {
    let html = `<p>${response.message}</p>`;
    
    if (response.analysis) {
        html += `<div class="security-card">
            <h3>Analysis Results</h3>`;
        
        if (response.analysis.details) {
            html += `<p>${response.analysis.details}</p>`;
        }
        
        if (response.analysis.suspicious !== undefined) {
            html += `<p><strong>Suspicious Logins:</strong> ${response.analysis.suspicious}</p>
            <p><strong>Failed Attempts:</strong> ${response.analysis.failed}</p>
            <p><strong>Successful Logins:</strong> ${response.analysis.successful}</p>
            <span class="threat-level ${response.analysis.threatLevel}">${response.analysis.threatLevel.toUpperCase()}</span>`;
        }
        
        if (response.analysis.threats) {
            html += '<h3 style="margin-top: 12px;">Threat Summary</h3>';
            response.analysis.threats.forEach(threat => {
                html += `<p><strong>${threat.type}:</strong> ${threat.count} detected (${threat.affected})
                <span class="threat-level ${threat.severity.toLowerCase()}">${threat.severity}</span></p>`;
            });
        }
        
        if (response.analysis.incidentId) {
            html += `<h3 style="margin-top: 12px;">Incident Details</h3>
            <p><strong>ID:</strong> ${response.analysis.incidentId}</p>
            <p><strong>Title:</strong> ${response.analysis.title}</p>
            <p><strong>Status:</strong> ${response.analysis.status}</p>
            <p><strong>Severity:</strong> <span class="threat-level ${response.analysis.severity.toLowerCase()}">${response.analysis.severity}</span></p>
            <p><strong>Affected Systems:</strong> ${response.analysis.affected}</p>
            <p><strong>Timeline:</strong> ${response.analysis.timeline}</p>
            <p><strong>Root Cause:</strong> ${response.analysis.rootCause}</p>`;
        }
        
        if (response.analysis.query) {
            html += `<h3 style="margin-top: 12px;">KQL Query</h3>
            <div class="code-block">${response.analysis.query}</div>`;
            if (response.analysis.description) {
                html += `<p style="margin-top: 8px; font-size: 13px; color: #999;">${response.analysis.description}</p>`;
            }
        }
        
        if (response.analysis.period) {
            html += `<h3 style="margin-top: 12px;">Report Summary</h3>
            <p><strong>Period:</strong> ${response.analysis.period}</p>
            <p><strong>Threats Detected:</strong> ${response.analysis.threats || response.analysis.totalThreats}</p>
            <p><strong>Incidents:</strong> ${response.analysis.incidents}</p>
            <p><strong>Remediated:</strong> ${response.analysis.remediated}</p>`;
        }
        
        if (response.analysis.summary) {
            html += `<p>${response.analysis.summary}</p>`;
            if (response.analysis.threatLevel) {
                html += `<span class="threat-level ${response.analysis.threatLevel}">${response.analysis.threatLevel.toUpperCase()}</span>`;
            }
        }
        
        html += '</div>';
    }
    
    if (response.recommendations && response.recommendations.length > 0) {
        html += `<div class="security-card" style="margin-top: 12px;">
            <h3>Recommendations</h3>
            <ul style="margin-top: 8px; margin-left: 20px;">`;
        response.recommendations.forEach(rec => {
            html += `<li>${rec}</li>`;
        });
        html += '</ul></div>';
    }
    
    return html;
}

async function sendMessage() {
    const query = promptInput.value.trim();
    if (!query) return;
    if (chatInFlight) return;
    chatInFlight = true;
    sendBtn.disabled = true;
    
    // Add user message
    addMessage(query, true);
    promptInput.value = '';
    
    // Add loading indicator
    const loadingMsg = addLoadingMessage();
    
    try {
        // Call backend API
        const response = await fetch(`${API_BASE}/api/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify({ query })
        });
        
        if (response.status === 401) {
            await logout();
            return;
        }

        const data = await response.json();
        loadingMsg.remove();
        
        const formattedResponse = formatResponse(data);
        addMessage(formattedResponse, false);
        
        // Update metrics
        await updateMetrics();
    } catch (error) {
        loadingMsg.remove();
        addMessage('Error: Unable to connect to Security Copilot API. Make sure the server is running.', false);
        console.error('API Error:', error);
    } finally {
        chatInFlight = false;
        sendBtn.disabled = false;
    }
}

async function quickAction(action) {
    const actions = {
        'investigate': 'Investigate the most recent security incident',
        'threat': 'Perform threat hunting analysis',
        'report': 'Generate a security report for the last 24 hours',
        'query': 'Build a KQL query for failed login attempts',
        'remediate': 'Show remediation steps for active threats'
    };
    
    promptInput.value = actions[action];
    sendMessage();
}

async function updateMetrics() {
    try {
        const response = await fetch(`${API_BASE}/api/security/metrics`, {
            headers: {
                ...getAuthHeader()
            }
        });
        if (response.status === 401) {
            await logout();
            return;
        }
        const metrics = await response.json();
        
        document.getElementById('activeThreats').textContent = metrics.activeThreats;
        document.getElementById('incidentsToday').textContent = metrics.incidentsToday;
        document.getElementById('riskScore').textContent = metrics.riskScore;
    } catch (error) {
        console.error('Error updating metrics:', error);
    }
}

// Event listeners
sendBtn.addEventListener('click', sendMessage);
promptInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

newSessionBtn?.addEventListener('click', newSession);
shareBtn?.addEventListener('click', shareSession);

// Load initial metrics
updateMetrics();

// Update metrics periodically
if (metricsIntervalId) clearInterval(metricsIntervalId);
metricsIntervalId = setInterval(updateMetrics, 30000);

// Export for onclick handlers
window.quickAction = quickAction;
