import { api } from './api';

export async function uploadImage(file, category = 'products') {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('category', category);
  const res = await api.upload('upload', formData);
  return res.data?.url || null;
}
