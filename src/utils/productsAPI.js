import api from '../api/axiosClient';

export async function getProducts(params = { page: 1, limit: 12 }, config = {}) {
  const response = await api.get('/products', { params, ...config });
  return response.data;
}

export async function getCategories() {
  const response = await api.get('/categories');
  return response.data;
}

export async function getProductById(id) {
  const response = await api.get(`/products/${id}`);
  return response.data;
}

export async function createProduct(payload) {
  const response = await api.post('/products', payload);
  return response.data;
}

export async function updateProduct(id, payload) {
  const response = await api.put(`/products/${id}`, payload);
  return response.data;
}

export async function removeProduct(id) {
  const response = await api.delete(`/products/${id}`);
  return response.data;
}
