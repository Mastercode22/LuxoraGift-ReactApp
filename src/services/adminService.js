import { api } from './api';

export const adminService = {
  // Analytics
  fetchAnalytics: () => api.get('admin/analytics').then(r => r.data).catch(() => null),
  fetchRecentOrders: () => api.get('admin/recent-orders').then(r => r.data || []).catch(() => []),

  // Products
  fetchAllProducts: () => api.get('admin/products').then(r => r.data || []).catch(() => []),
  createProduct: (data) => api.post('admin/products', data),
  updateProduct: (id, data) => api.put(`admin/products/${id}`, data),
  deleteProduct: (id) => api.del(`admin/products/${id}`),

  // Orders
  fetchAllOrders: () => api.get('admin/orders').then(r => r.data || []).catch(() => []),
  updateOrderStatus: (id, data) => api.put(`admin/orders/${id}`, data),

  // Customers
  fetchAllCustomers: () => api.get('admin/customers').then(r => r.data || []).catch(() => []),
  updateCustomerStatus: (id, data) => api.put(`admin/customers/${id}`, data),

  // Reviews
  fetchAllReviews: () => api.get('admin/reviews').then(r => r.data || []).catch(() => []),
  updateReviewStatus: (id, data) => api.put(`admin/reviews/${id}`, data),
  deleteReview: (id) => api.del(`admin/reviews/${id}`),

  // Coupons
  fetchAllCoupons: () => api.get('admin/coupons').then(r => r.data || []).catch(() => []),
  saveCoupon: (data) => api.post('admin/coupons', data),
  updateCoupon: (id, data) => api.put(`admin/coupons/${id}`, data),
  deleteCoupon: (id) => api.del(`admin/coupons/${id}`),

  // Inventory
  fetchInventory: () => api.get('admin/inventory').then(r => r.data || []).catch(() => []),
  updateStock: (id, data) => api.put(`admin/inventory/${id}`, data),

  // Categories
  fetchAllCategories: () => api.get('categories').then(r => r.data || []).catch(() => []),
  createCategory: (data) => api.post('admin/categories', data),
  updateCategory: (id, data) => api.put(`admin/categories/${id}`, data),
  deleteCategory: (id) => api.del(`admin/categories/${id}`),

  // CMS
  fetchCMSData: () => api.get('admin/cms').then(r => r.data || {}).catch(() => ({})),

  // CMS: Hero
  updateHeroSlide: (id, data) => api.put(`admin/cms/hero/${id}`, data),

  // CMS: Banners
  saveBanner: (data) => api.post('admin/cms/banners', data),
  updateBanner: (id, data) => api.put(`admin/cms/banner/${id}`, data),
  deleteBanner: (id) => api.del(`admin/cms/banners/${id}`),

  // CMS: Testimonials
  saveTestimonial: (data) => api.post('admin/cms/testimonials', data),
  updateTestimonial: (id, data) => api.put(`admin/cms/testimonials/${id}`, data),
  deleteTestimonial: (id) => api.del(`admin/cms/testimonials/${id}`),

  // CMS: Features
  saveFeature: (data) => api.post('admin/cms/features', data),
  updateFeature: (id, data) => api.put(`admin/cms/features/${id}`, data),
  deleteFeature: (id) => api.del(`admin/cms/features/${id}`),

  // CMS: Spotlight Deals
  saveSpotlightDeal: (data) => api.post('admin/cms/spotlight-deals', data),
  updateSpotlightDeal: (id, data) => api.put(`admin/cms/spotlight-deals/${id}`, data),
  deleteSpotlightDeal: (id) => api.del(`admin/cms/spotlight-deals/${id}`),

  // CMS: Trending Products
  saveTrendingProduct: (data) => api.post('admin/cms/trending-products', data),
  updateTrendingProduct: (id, data) => api.put(`admin/cms/trending-products/${id}`, data),
  deleteTrendingProduct: (id) => api.del(`admin/cms/trending-products/${id}`),

  // CMS: Footer Settings
  updateFooterSettings: (id, data) => api.put(`admin/cms/footer/${id}`, data),

  // CMS: Navigation
  saveNavigation: (data) => api.post('admin/cms/navigation', data),
  updateNavigation: (id, data) => api.put(`admin/cms/navigation/${id}`, data),
  deleteNavigation: (id) => api.del(`admin/cms/navigation/${id}`),

  // Settings
  fetchSettings: () => api.get('admin/settings').then(r => r.data || {}).catch(() => ({})),
  saveSettings: (data) => api.put('admin/settings', data),

  // Uploads
  uploadImage: (formData) => api.upload('upload', formData).then(r => r.data).catch(() => null),
};
