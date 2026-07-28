import { api } from './api';

export async function fetchWishlistApi() {
  try {
    const res = await api.get('wishlist');
    return res.data || [];
  } catch {
    return [];
  }
}

export async function toggleWishlistApi(productId) {
  try {
    const res = await api.post('wishlist/toggle', { product_id: productId });
    return res.data;
  } catch {
    return null;
  }
}
