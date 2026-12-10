const BASE_URL = '/api';

export const api = {
  // Login
  async login(username, password) {
    const res = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({username, password}),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Ошибка авторизации');
    }
    return data;
  },

  // Logout
  async logout() {
    const res = await fetch(`${BASE_URL}/logout`, {method: 'POST'});
    return res.json();
  },

  // Get goods with optional filter/sort parameters
  async getGoods(params = {}) {
    const query = new URLSearchParams();
    if (params.sort) {
      query.append('sort', params.sort);
    }
    if (params.type && params.type.length) {
      query.append('type', params.type.join(','));
    }
    if (params.color && params.color.length) {
      query.append('color', params.color.join(','));
    }
    if (params.minPrice) {
      query.append('minPrice', params.minPrice);
    }
    if (params.maxPrice) {
      query.append('maxPrice', params.maxPrice);
    }

    const queryString = query.toString();
    const url = queryString
      ? `${BASE_URL}/goods?${queryString}`
      : `${BASE_URL}/goods`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error('Не удалось загрузить список товаров');
    }
    return res.json();
  },

  // Get user order history
  async getOrders() {
    const res = await fetch(`${BASE_URL}/orders`);
    if (!res.ok) {
      throw new Error('Не удалось загрузить историю заказов');
    }
    return res.json();
  },

  // Create new order
  async createOrder(orderData) {
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(orderData),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Ошибка оформления заказа');
    }
    return data;
  },
};
