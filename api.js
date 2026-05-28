const API_URL = 'http://localhost:3000/api';

function getToken() {
  return localStorage.getItem('agendaja_token');
}

function setAuth(token, user) {
  localStorage.setItem('agendaja_token', token);
  localStorage.setItem('agendaja_user', JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem('agendaja_token');
  localStorage.removeItem('agendaja_user');
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('agendaja_user'));
  } catch {
    return null;
  }
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

async function request(method, endpoint, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${API_URL}${endpoint}`, opts);

  if (res.status === 401) {
    clearAuth();
    window.location.href = 'login.html';
    return null;
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro na requisição');
  return data;
}

const api = {
  auth: {
    login: (email, password) => request('POST', '/auth/login', { email, password }),
    register: (name, email, password) => request('POST', '/auth/register', { name, email, password }),
    me: () => request('GET', '/auth/me'),
  },
  appointments: {
    list: (params = {}) => request('GET', '/appointments?' + new URLSearchParams(params)),
    get: (id) => request('GET', `/appointments/${id}`),
    create: (data) => request('POST', '/appointments', data),
    update: (id, data) => request('PUT', `/appointments/${id}`, data),
    delete: (id) => request('DELETE', `/appointments/${id}`),
  },
  financial: {
    summary: () => request('GET', '/financial/summary'),
    list: (params = {}) => request('GET', '/financial?' + new URLSearchParams(params)),
    goals: (params = {}) => request('GET', '/financial/goals?' + new URLSearchParams(params)),
    updatePayment: (id, data) => request('PATCH', `/financial/${id}/payment`, data),
  },
  dashboard: {
    stats: () => request('GET', '/dashboard/stats'),
    recent: () => request('GET', '/dashboard/recent'),
  },
  professionals: {
    list: () => request('GET', '/professionals'),
    create: (data) => request('POST', '/professionals', data),
    update: (id, data) => request('PUT', `/professionals/${id}`, data),
    services: () => request('GET', '/professionals/services'),
    createService: (data) => request('POST', '/professionals/services', data),
    addAvailability: (id, data) => request('POST', `/professionals/${id}/availability`, data),
    getAvailability: (id, date) => request('GET', `/professionals/${id}/availability?date=${date}`),
  },
};

function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = `toast toast-${type} show`;
  setTimeout(() => toast.classList.remove('show'), 3500);
}

function formatCurrency(val) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('pt-BR');
}

function formatDateTime(d) {
  return new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatTime(d) {
  return new Date(d).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}
