const RULES_KEY = 'custom_rules_v1';
const API_BASE = window.location.origin;

function getAuthHeader() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function loadRules() {
  const rules = JSON.parse(localStorage.getItem(RULES_KEY) || '[]');
  const list = document.getElementById('rulesList');
  const select = document.getElementById('ruleSelect');
  list.innerHTML = '';
  select.innerHTML = '';

  if (!Array.isArray(rules) || rules.length === 0) {
    list.innerHTML = '<p class="muted">No rules yet.</p>';
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = 'No rules available';
    select.appendChild(opt);
    return;
  }

  rules.forEach((r, idx) => {
    const item = document.createElement('div');
    item.className = 'list-item';

    const left = document.createElement('div');
    left.innerHTML = `<div style="font-weight:700;">${r.name}</div><div class="muted">Keyword: ${r.keyword}</div>`;

    const right = document.createElement('div');
    const btn = document.createElement('button');
    btn.className = 'btn btn-secondary';
    btn.textContent = 'Delete';
    btn.onclick = () => deleteRule(idx);
    right.appendChild(btn);

    item.appendChild(left);
    item.appendChild(right);
    list.appendChild(item);

    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = `${r.name} (${r.keyword})`;
    select.appendChild(opt);
  });
}

function createRule() {
  const name = document.getElementById('ruleName').value.trim();
  const keyword = document.getElementById('ruleKeyword').value.trim();
  if (!name || !keyword) return;

  const rules = JSON.parse(localStorage.getItem(RULES_KEY) || '[]');
  rules.push({ name, keyword, createdAt: Date.now() });
  localStorage.setItem(RULES_KEY, JSON.stringify(rules.slice(-50)));

  document.getElementById('ruleName').value = '';
  document.getElementById('ruleKeyword').value = '';
  loadRules();
}

function deleteRule(index) {
  const rules = JSON.parse(localStorage.getItem(RULES_KEY) || '[]');
  rules.splice(index, 1);
  localStorage.setItem(RULES_KEY, JSON.stringify(rules));
  loadRules();
}

async function runSelectedRule() {
  const idx = document.getElementById('ruleSelect').value;
  const rules = JSON.parse(localStorage.getItem(RULES_KEY) || '[]');
  const r = rules[Number(idx)];
  const out = document.getElementById('ruleResults');
  out.innerHTML = '';
  if (!r) return;

  try {
    const res = await fetch(`${API_BASE}/api/threats`, {
      headers: { ...getAuthHeader() }
    });
    if (res.status === 401) return logout();
    const threats = await res.json();
    const matches = threats.filter(t => (t.type || '').toLowerCase().includes(r.keyword.toLowerCase()));

    if (matches.length === 0) {
      out.innerHTML = `<p class="muted">No threats matched "${r.keyword}".</p>`;
      return;
    }

    matches.forEach(t => {
      const item = document.createElement('div');
      item.className = 'list-item';
      item.innerHTML = `<div><div style="font-weight:700;">${t.id} • ${t.type}</div><div class="muted">${t.status}</div></div>`;
      const sev = document.createElement('span');
      sev.className = `badge ${t.severity.toLowerCase()}`;
      sev.textContent = t.severity;
      item.appendChild(sev);
      out.appendChild(item);
    });
  } catch (e) {
    console.error(e);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  verifyAuth().then((ok) => {
    if (!ok) window.location.href = 'login.html';
    else loadRules();
  });
});

window.createRule = createRule;
window.loadRules = loadRules;
window.runSelectedRule = runSelectedRule;

