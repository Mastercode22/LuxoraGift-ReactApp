import { api } from './api';

export async function fetchProducts(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  const res = await api.get(`products${queryString ? '?' + queryString : ''}`);
  const items = res.data?.products || res.data;
  return Array.isArray(items) ? items : [];
}

export async function fetchProductBySlug(slugOrId) {
  const res = await api.get(`products/${slugOrId}`);
  return res.data || null;
}

export async function fetchFeaturedProducts() {
  return fetchProducts({ is_featured: 1, limit: 12 });
}

export async function fetchBestSellers() {
  return fetchProducts({ sort: 'popular', limit: 6 });
}

export async function fetchNewArrivals() {
  return fetchProducts({ sort: 'newest', limit: 4 });
}

export async function searchProducts(query) {
  return fetchProducts({ search: query });
}
