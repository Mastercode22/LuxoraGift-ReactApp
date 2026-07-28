import { api } from './api';

export async function fetchCart() {
  try {
    const res = await api.get('cart');
    return res.data || [];
  } catch {
    return [];
  }
}

export async function addToCartApi(product, quantity = 1) {
  try {
    const res = await api.post('cart/add', { product_id: product.id, quantity });
    return res.data;
  } catch {
    return null;
  }
}

export async function updateCartQtyApi(productId, quantity) {
  try {
    const res = await api.put('cart/update', { product_id: productId, quantity });
    return res.data;
  } catch {
    return null;
  }
}

export async function removeFromCartApi(productId) {
  try {
    const res = await api.del('cart/remove', { product_id: productId });
    return res.data;
  } catch {
    return null;
  }
}

export async function clearCartApi() {
  try {
    const res = await api.del('cart/clear');
    return res.data;
  } catch {
    return null;
  }
}
