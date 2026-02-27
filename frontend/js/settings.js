const CHAT_STORAGE_KEY = 'chat_history_v1';
const RULES_KEY = 'custom_rules_v1';

function renderUser() {
  const el = document.getElementById('userInfo');
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) {
      el.textContent = 'Not signed in.';
      return;
    }
    el.textContent = `${user.name} • ${user.email} • role: ${user.role}`;
  } catch {
    el.textContent = 'Not signed in.';
  }
}

function clearChatHistory() {
  localStorage.removeItem(CHAT_STORAGE_KEY);
  alert('Chat history cleared.');
}

function clearCustomRules() {
  localStorage.removeItem(RULES_KEY);
  alert('Custom rules cleared.');
}

document.addEventListener('DOMContentLoaded', () => {
  verifyAuth().then((ok) => {
    if (!ok) window.location.href = 'login.html';
    else renderUser();
  });
});

window.clearChatHistory = clearChatHistory;
window.clearCustomRules = clearCustomRules;

