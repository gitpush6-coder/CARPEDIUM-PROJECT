import apiClient from './apiClient.js';

const HIDDEN_CUSTOMER_CATEGORIES = new Set(['promo-gifts', 'promo-gift', 'promo gifts', 'promo gift']);

export function isHiddenCustomerCategory(categoryOrLabel) {
  if (!categoryOrLabel) return false;
  if (typeof categoryOrLabel === 'string') {
    const normalized = categoryOrLabel.trim().toLowerCase();
    return HIDDEN_CUSTOMER_CATEGORIES.has(normalized);
  }
  const slug = String(categoryOrLabel.slug || '').trim().toLowerCase();
  const name = String(categoryOrLabel.name || '').trim().toLowerCase();
  return HIDDEN_CUSTOMER_CATEGORIES.has(slug) || HIDDEN_CUSTOMER_CATEGORIES.has(name);
}

export const catalogService = {
  async getProducts(params = {}) {
    const response = await apiClient.get('/products', { params });
    return response.data.data;
  },

  async getAllProducts(params = {}) {
    const firstPage = await this.getProducts({ ...params, page: 1, limit: 50 });
    const items = Array.isArray(firstPage?.items) ? [...firstPage.items] : [];
    const totalPages = Number(firstPage?.pagination?.pages || 1);
    if (totalPages > 1) {
      const rest = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, i) =>
          this.getProducts({ ...params, page: i + 2, limit: 50 })
        )
      );
      for (const pageData of rest) {
        if (Array.isArray(pageData?.items)) items.push(...pageData.items);
      }
    }
    return { items, pagination: { ...(firstPage?.pagination || {}), page: 1, limit: items.length, pages: 1 } };
  },

  async getProductBySlug(slug) {
    const response = await apiClient.get(`/products/${encodeURIComponent(slug)}`);
    return response.data.data.product;
  },

  async getCategories() {
    const response = await apiClient.get('/categories');
    const items = Array.isArray(response.data.data.items) ? response.data.data.items : [];
    return items.filter((item) => !isHiddenCustomerCategory(item));
  },

  async getCollections() {
    const response = await apiClient.get('/collections');
    return response.data.data.items;
  },
};
