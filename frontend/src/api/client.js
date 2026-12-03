// src/api/client.js
const TOKEN_KEY = 'novastock_token';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

let token = localStorage.getItem(TOKEN_KEY);

export function setToken(nextToken) {
  token = nextToken;
  if (nextToken) localStorage.setItem(TOKEN_KEY, nextToken);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getToken() {
  return token;
}

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Verifica que el backend esté iniciado.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Error en la petición');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const api = {
  // Métodos genéricos para products.js
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  delete: (path) => request(path, { method: 'DELETE' }),

  // Auth (desactivado por ahora en backend, pero lo dejamos por si acaso)
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  // Productos específicos (por si los usas en otro lado)
  products: () => request('/products'),
  product: (id) => request(`/products/${id}`),
  createProduct: (payload) => request('/products', { method: 'POST', body: payload }),
  updateProduct: (id, payload) => request(`/products/${id}`, { method: 'PUT', body: payload }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  decreaseStock: (id, quantity) => request(`/products/${id}/decrease`, { method: 'PATCH', body: { quantity } }),
};

export function notifyDataChanged() {
  window.dispatchEvent(new Event('novastock:data-changed'));
}