import { api } from './api';

export async function fetchCategories() {
  try {
    const res = await api.get('categories');
    return res.data || [];
  } catch {
    return [];
  }
}
