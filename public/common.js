// common.js — спільні функції клієнта: запити до API, сесія, навігація
const Api = {
  token() { return localStorage.getItem('token'); },
  user() {
    return { login: localStorage.getItem('login'), role: localStorage.getItem('role') };
  },
  async request(method, url, body) {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token()) headers.Authorization = 'Bearer ' + this.token();
    const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    const data = res.status === 204 ? null : await res.json();
    if (!res.ok) throw new Error(data.error || (data.errors || []).join('; ') || 'Помилка запиту');
    return data;
  },
  logout() { localStorage.clear(); location.href = 'index.html'; }
};

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showMsg(el, text, ok) {
  el.textContent = text;
  el.className = 'msg ' + (ok ? 'ok' : 'error');
}

// Побудова шапки сайту залежно від ролі користувача
function renderHeader(active) {
  const u = Api.user();
  const links = [['index.html', 'Каталог виставок']];
  if (u.login) links.push(['favorites.html', 'Обране']);
  if (u.role === 'admin') links.push(['admin.html', 'Адміністрування']);
  const nav = links.map(([h, t]) => `<a href="${h}" class="${h === active ? 'active' : ''}">${t}</a>`).join('');
  const right = u.login
    ? `<a href="#" onclick="Api.logout()">Вийти (${esc(u.login)})</a>`
    : `<a href="login.html" class="${active === 'login.html' ? 'active' : ''}">Увійти</a>
       <a href="register.html" class="${active === 'register.html' ? 'active' : ''}">Реєстрація</a>`;
  document.querySelector('header').innerHTML =
    `<div class="logo">MIL<span>EXPO</span> · Військові виставки України</div><nav>${nav}${right}</nav>`;
}
