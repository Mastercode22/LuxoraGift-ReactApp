import { api } from './api';

export const orderService = {
  createOrder: async (orderData) => {
    const res = await api.post('orders/place', {
      items: orderData.items,
      shipping: orderData.shippingAddress || {},
      payment: { method: orderData.paymentMethod || 'credit_card' },
      discount: orderData.discount || 0,
      shipping_fee: orderData.shipping || 0,
      tax: orderData.tax || 0,
      total: orderData.total,
      subtotal: orderData.subtotal,
    });
    return {
      id: res.data?.orderNumber || res.data?.id || `ORD-${Date.now()}`,
      ...orderData,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: 'Processing',
    };
  },

  getUserOrders: async () => {
    try {
      const res = await api.get('orders');
      return res.data || [];
    } catch {
      return [];
    }
  },
};
