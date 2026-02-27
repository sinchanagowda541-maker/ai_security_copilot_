const CHAT_STORAGE_KEY = 'chat_history_v1';

function renderHistory() {
  const list = document.getElementById('historyList');
  list.innerHTML = '';
  const items = JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY) || '[]');

  if (!Array.isArray(items) || items.length === 0) {
    list.innerHTML = '<p class="muted">No history yet.</p>';
    return;
  }

  items.slice().reverse().forEach((m) => {
    const item = document.createElement('div');
    item.className = 'list-item';
    const left = document.createElement('div');
    left.style.flex = '1';
    left.innerHTML = `<div style="font-weight:700;">${m.role.toUpperCase()}</div><div class="muted">${new Date(m.ts).toLocaleString()}</div>`;

    const right = document.createElement('div');
    right.style.flex = '2';
    right.style.maxWidth = '60vw';
    right.style.color = '#e0e0e0';
    right.style.overflow = 'hidden';
    right.style.textOverflow = 'ellipsis';
    right.style.whiteSpace = 'nowrap';
    right.textContent = (typeof m.content === 'string' ? m.content : '').replace(/<[^>]*>/g, '');

    item.appendChild(left);
    item.appendChild(right);
    list.appendChild(item);
  });
}

function clearHistory() {
  localStorage.removeItem(CHAT_STORAGE_KEY);
  renderHistory();
}

document.addEventListener('DOMContentLoaded', () => {
  verifyAuth().then((ok) => {
    if (!ok) window.location.href = 'login.html';
    else renderHistory();
  });
});

window.clearHistory = clearHistory;

