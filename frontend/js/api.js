const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

function saveSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}

function redirectByRole(user) {
  if (user.role === 'seller') {
    window.location.href = '/seller-dashboard.html';
  } else {
    window.location.href = '/shop.html';
  }
}

function requireAuth(expectedRole = null) {
  const user = getUser();
  if (!user || !getToken()) {
    window.location.href = '/login.html';
    return null;
  }
  if (expectedRole && user.role !== expectedRole) {
    redirectByRole(user);
    return null;
  }
  return user;
}

async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

function showAlert(el, message, isError = false) {
  el.className = `alert ${isError ? 'alert-error' : 'alert-success'}`;
  el.textContent = message;
}

function renderNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  const user = getUser();
  if (!user) {
    nav.innerHTML = `
      <div><strong>ShopOMS</strong></div>
      <div>
        <a href="/login.html" data-testid="nav-login">Login</a>
        <a href="/register.html" data-testid="nav-register">Register</a>
      </div>`;
    return;
  }

  const links =
    user.role === 'seller'
      ? `<a href="/seller-dashboard.html" data-testid="nav-seller">Seller Dashboard</a>`
      : `<a href="/shop.html" data-testid="nav-shop">Shop</a>
         <a href="/cart.html" data-testid="nav-cart">Cart</a>
         <a href="/orders.html" data-testid="nav-orders">My Orders</a>`;

  nav.innerHTML = `
    <div>
      <strong>ShopOMS</strong>
      <span style="margin-left:16px;font-size:13px;color:#9ca3af;">
        User: <span data-testid="nav-username">${user.username}</span>
        (<span data-testid="nav-email">${user.email}</span>)
        [<span data-testid="nav-role">${user.role}</span>]
      </span>
    </div>
    <div>
      ${links}
      <button onclick="logout()" data-testid="btn-logout" style="margin:0 0 0 16px;padding:6px 12px;">Logout</button>
    </div>`;
}
