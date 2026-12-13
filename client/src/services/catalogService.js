import apiClient from './apiClient.js';

export const catalogService = {
  async getProducts(params = {}) {
    const response = await apiClient.get('/products', { params });
    return response.data.data;
  },

  async getProductBySlug(slug) {
    const response = await apiClient.get(`/products/${encodeURIComponent(slug)}`);
    return response.data.data.product;
  },

  async getCategories() {
    const response = await apiClient.get('/categories');
    return response.data.data.items;
  },

  async getCollections() {
    const response = await apiClient.get('/collections');
    return response.data.data.items;
  },
};
