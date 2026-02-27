const API_BASE = window.location.origin;

function getAuthHeader() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function renderThreatList(threats) {
  const container = document.getElementById('huntResults');
  container.innerHTML = '';

  if (!threats || threats.length === 0) {
    container.innerHTML = '<p class="muted">No threats found.</p>';
    return;
  }

  threats.forEach((t) => {
    const item = document.createElement('div');
    item.className = 'list-item';

    const left = document.createElement('div');
    left.style.display = 'flex';
    left.style.flexDirection = 'column';
    left.style.gap = '4px';

    const title = document.createElement('div');
    title.style.fontWeight = '700';
    title.textContent = `${t.id} • ${t.type}`;

    const meta = document.createElement('div');
    meta.className = 'muted';
    meta.textContent = `${t.status} • ${new Date(t.detected).toLocaleString()}`;

    left.appendChild(title);
    left.appendChild(meta);

    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.gap = '8px';
    right.style.alignItems = 'center';

    const sev = document.createElement('span');
    sev.className = `badge ${t.severity.toLowerCase()}`;
    sev.textContent = t.severity;

    const btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.textContent = 'Remediate';
    btn.onclick = () => remediateThreat(t.id);

    right.appendChild(sev);
    right.appendChild(btn);

    item.appendChild(left);
    item.appendChild(right);
    container.appendChild(item);
  });
}

async function loadThreats() {
  try {
    const res = await fetch(`${API_BASE}/api/threats`, {
      headers: { ...getAuthHeader() }
    });
    if (res.status === 401) return logout();
    const threats = await res.json();
    renderThreatList(threats);
  } catch (e) {
    console.error(e);
  }
}

async function runThreatHunt() {
  const criteria = document.getElementById('criteriaInput').value.trim();
  try {
    const res = await fetch(`${API_BASE}/api/threats/hunt`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ criteria: criteria || null })
    });
    if (res.status === 401) return logout();
    const data = await res.json();
    renderThreatList(data.threats);
  } catch (e) {
    console.error(e);
  }
}

async function remediateThreat(threatId) {
  try {
    const res = await fetch(`${API_BASE}/api/threats/remediate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ threatId })
    });
    if (res.status === 401) return logout();
    await res.json();
    loadThreats();
  } catch (e) {
    console.error(e);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  verifyAuth().then((ok) => {
    if (!ok) window.location.href = 'login.html';
    else loadThreats();
  });
});

window.loadThreats = loadThreats;
window.runThreatHunt = runThreatHunt;

