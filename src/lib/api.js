const TOKEN_KEY = 'lumina_token';

let onUnauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  onUnauthorizedHandler = fn;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  constructor(message, status, data = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = data.code || null;
    this.data = data;
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(path, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json().catch(() => ({})) : {};

  if (!res.ok) {
    if (res.status === 401 && !options.skipAuthReset && onUnauthorizedHandler) {
      onUnauthorizedHandler();
    }
    const msg = data.error || data.message || `Erro na requisição (${res.status})`;
    throw new ApiError(msg, res.status, data);
  }

  return data;
}

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      qs.set(k, String(v));
    }
  });
  const s = qs.toString();
  return s ? `?${s}` : '';
}

export const api = {
  health: () => request('/api/health', { skipAuthReset: true }),
  login: (email, senha) =>
    request('/api/auth/login', {
      method: 'POST',
      body: { email, senha },
      skipAuthReset: true,
    }),
  register: (payload) =>
    request('/api/auth/register', {
      method: 'POST',
      body: payload,
      skipAuthReset: true,
    }),

  getChurch: () => request('/api/church'),
  createChurch: (nome) =>
    request('/api/church', { method: 'POST', body: { nome } }),
  joinChurch: (code) =>
    request('/api/church/join', { method: 'POST', body: { code } }),
  me: () => request('/api/auth/me'),

  getDashboard: (month) => request(`/api/dashboard${buildQuery({ month })}`),

  getMembers: (params = {}) => request(`/api/members${buildQuery(params)}`),
  createMember: (payload) => request('/api/members', { method: 'POST', body: payload }),
  updateMember: (id, payload) => request(`/api/members/${id}`, { method: 'PATCH', body: payload }),

  getTransactions: (params = {}) => request(`/api/transactions${buildQuery(params)}`),
  createTransaction: (payload) => request('/api/transactions', { method: 'POST', body: payload }),
  updateTransaction: (id, payload) =>
    request(`/api/transactions/${id}`, { method: 'PATCH', body: payload }),
  deleteTransactions: (ids) =>
    request('/api/transactions', { method: 'DELETE', body: { ids } }),
  transferTransaction: (id, transferido) =>
    request(`/api/transactions/${id}/transfer`, {
      method: 'PATCH',
      body: { transferido },
    }),

  getReceipts: (params = {}) => request(`/api/receipts${buildQuery(params)}`),
  createReceipt: (payload) => request('/api/receipts', { method: 'POST', body: payload }),
  linkReceipt: (id, lancamentoId) =>
    request(`/api/receipts/${id}/link`, {
      method: 'PATCH',
      body: { lancamentoId: lancamentoId || null },
    }),

  getReports: (start, end) => request(`/api/reports${buildQuery({ start, end })}`),

  getReconciliation: (month, externalSystemTotal) =>
    request(`/api/reconciliation${buildQuery({ month, externalSystemTotal })}`),
  closeReconciliation: (payload) =>
    request('/api/reconciliation/close', { method: 'POST', body: payload }),
};
