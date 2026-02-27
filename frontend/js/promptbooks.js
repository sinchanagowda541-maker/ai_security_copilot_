const API_BASE = window.location.origin;

function getAuthHeader() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function addOutput(title, html) {
  const container = document.getElementById('promptOutput');
  const item = document.createElement('div');
  item.className = 'card';
  item.style.marginBottom = '12px';

  const h = document.createElement('h3');
  h.textContent = title;
  h.style.marginBottom = '8px';

  const content = document.createElement('div');
  content.innerHTML = html;

  item.appendChild(h);
  item.appendChild(content);
  container.prepend(item);
}

function formatApiResponse(data) {
  let html = `<p>${data.message || ''}</p>`;
  if (data.analysis) {
    html += '<div class="security-card" style="margin-top:12px;"><h3>Analysis</h3>';
    if (data.analysis.details) html += `<p>${data.analysis.details}</p>`;
    if (data.analysis.threatLevel) html += `<div class="muted">Threat level: <strong>${data.analysis.threatLevel}</strong></div>`;
    if (data.analysis.query) html += `<div class="code-block">${data.analysis.query}</div>`;
    html += '</div>';
  }
  if (Array.isArray(data.recommendations) && data.recommendations.length) {
    html += '<div class="security-card" style="margin-top:12px;"><h3>Recommendations</h3><ul style="margin-left:20px;">';
    data.recommendations.forEach(r => { html += `<li>${r}</li>`; });
    html += '</ul></div>';
  }
  return html;
}

async function runPrompt(prompt) {
  addOutput('Prompt', `<p><strong>${prompt}</strong></p><p class="muted">Running…</p>`);
  try {
    const res = await fetch(`${API_BASE}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ query: prompt })
    });
    if (res.status === 401) return logout();
    const data = await res.json();
    addOutput('Response', formatApiResponse(data));
  } catch (e) {
    console.error(e);
  }
}

function clearOutput() {
  document.getElementById('promptOutput').innerHTML = '';
}

document.addEventListener('DOMContentLoaded', () => {
  verifyAuth().then((ok) => {
    if (!ok) window.location.href = 'login.html';
  });
});

window.runPrompt = runPrompt;
window.clearOutput = clearOutput;

