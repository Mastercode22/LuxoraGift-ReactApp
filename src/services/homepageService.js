import { api } from './api';

export async function fetchHomepageData() {
  try {
    const res = await api.get('homepage');
    return res.data || null;
  } catch {
    return null;
  }
}

export async function fetchTestimonials() {
  try {
    const res = await api.get('testimonials');
    return res.data || [];
  } catch {
    return [];
  }
}

export async function fetchFeatures() {
  try {
    const res = await api.get('features');
    return res.data || [];
  } catch {
    return [];
  }
}

export async function fetchSpotlightDeals() {
  try {
    const res = await api.get('spotlight-deals');
    return res.data || [];
  } catch {
    return [];
  }
}
