const API_URL = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: {'Content-Type': 'application/json', ...options.headers},
    ...options,
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || data[0] || 'Ошибка запроса');
  }
  return response.status === 204 ? null : response.json();
}

export const api = {
  me: () => request('/me'),
  login: (username, password) =>
    request('/login', {
      method: 'POST',
      body: JSON.stringify({username, password}),
    }),
  logout: () => request('/logout', {method: 'POST', body: '{}'}),
  goods: (params = '') => request(`/goods${params}`),
  filters: () => request('/goods/filters'),
  orders: () => request('/orders'),
  createOrder: (order) =>
    request('/orders', {method: 'POST', body: JSON.stringify(order)}),
};
