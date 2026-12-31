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
  if (res.status === 401 && token && !path.startsWith('/auth/')) {
    logout();
    return;
  }
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

let toastTimer = null;

function showAlert(el, message, isError = false) {
  if (el.dataset.toast === 'true') {
    el.className = `toast-notification ${isError ? 'alert-error' : 'alert-success'}`;
    el.textContent = message;
    el.style.display = 'block';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.style.display = 'none';
      el.textContent = '';
    }, 1500);
    return;
  }
  el.className = `alert ${isError ? 'alert-error' : 'alert-success'}`;
  el.textContent = message;
}

const ICONS = {
  cart: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11h14l-1.5 9h-11z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  user: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  logout: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>`
};

function toggleAccountMenu(e) {
  e.stopPropagation();
  const dd = document.getElementById('account-dropdown');
  if (dd) dd.classList.toggle('hidden');
}

document.addEventListener('click', () => {
  const dd = document.getElementById('account-dropdown');
  if (dd && !dd.classList.contains('hidden')) dd.classList.add('hidden');
});

async function refreshCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  try {
    const data = await apiFetch('/cart');
    const count = data.items.reduce((sum, i) => sum + i.quantity, 0);
    badge.textContent = count;
  } catch {
    badge.textContent = '0';
  }
}

function handleNavSearch(e) {
  if (e.key === 'Enter') {
    const val = e.target.value;
    if (window.location.pathname.endsWith('shop.html')) {
      if (typeof window.triggerCatalogSearch === 'function') {
        window.triggerCatalogSearch(val);
      }
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.location.href = `/shop.html?q=${encodeURIComponent(val)}`;
    }
  }
}

function renderNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  const user = getUser();

  if (!user) {
    nav.innerHTML = `
      <a href="/login.html" class="nav-brand">LootDrop.</a>
      <div class="nav-center">
        <a href="/shop.html" class="nav-link">Home</a>
        <a href="/shop.html#catalog" class="nav-link">Gear</a>
        <a href="/login.html" class="nav-link">Orders</a>
      </div>
      <div class="nav-right">
        <a href="/login.html" class="nav-link" data-testid="nav-login">Log In</a>
        <a href="/register.html" class="nav-link" data-testid="nav-register" style="border:1px solid rgba(255,255,255,0.25);padding:6px 14px;border-radius:8px;">Sign Up</a>
      </div>`;
    return;
  }

  const centerLinks =
    user.role === 'seller'
      ? `<a href="/seller-dashboard.html" class="nav-link" data-testid="nav-seller">Dashboard</a>
         <a href="/seller-dashboard.html#seller-products" class="nav-link">Products</a>
         <a href="/seller-dashboard.html#seller-orders" class="nav-link">Orders</a>`
      : `<a href="/shop.html" class="nav-link" data-testid="nav-shop">Home</a>
         <a href="/shop.html#about" class="nav-link" data-testid="nav-about">About</a>
         <a href="/shop.html#featured-strip" class="nav-link" data-testid="nav-product">Product</a>
         <a href="/shop.html#catalog" class="nav-link" data-testid="nav-shop-catalog">Shop</a>
         <a href="/shop.html#contact" class="nav-link" data-testid="nav-contact">Contact</a>`;

  const searchCartPill =
    user.role === 'customer'
      ? `<div class="search-cart-pill">
           <input type="text" id="nav-search-input" placeholder="Search monitor, mouse, GPU, chair..." onkeydown="handleNavSearch(event)" data-testid="input-search" />
           <span class="pill-divider"></span>
           <a href="/cart.html" class="pill-cart-link" data-testid="nav-cart" title="View Cart">
             ${ICONS.cart}
             <span id="cart-badge" data-testid="cart-badge" class="cart-badge">0</span>
           </a>
         </div>`
      : '';

  const accountMenuItems =
    user.role === 'customer'
      ? `<a href="/cart.html#wishlist-section" class="account-item" data-testid="account-wishlist">♥ Wishlist</a>
         <a href="/orders.html" class="account-item">My Orders</a>`
      : `<a href="/seller-dashboard.html" class="account-item">Seller Dashboard</a>`;

  nav.innerHTML = `
    <a href="${user.role === 'seller' ? '/seller-dashboard.html' : '/shop.html'}" class="nav-brand">LootDrop.</a>
    <div class="nav-center">${centerLinks}</div>
    <div class="nav-right">
      ${searchCartPill}
      <div class="account-menu-wrap">
        <button type="button" onclick="toggleAccountMenu(event)" class="account-btn" data-testid="btn-account" title="Account">
          ${ICONS.user}
        </button>
        <div id="account-dropdown" class="account-dropdown hidden" onclick="event.stopPropagation()" data-testid="account-dropdown">
          <div class="account-header">
            <span class="uname">
              <span data-testid="nav-username">${user.username}</span>
              <span class="role-tag" data-testid="nav-role">${user.role}</span>
            </span>
            <span class="uemail" data-testid="nav-email">${user.email}</span>
          </div>
          ${accountMenuItems}
          <button type="button" onclick="logout()" data-testid="btn-logout" class="account-item" style="color:#fca5a5;">
            ${ICONS.logout} Logout
          </button>
        </div>
      </div>
    </div>`;

  if (user.role === 'customer') {
    refreshCartBadge();
  }
}
