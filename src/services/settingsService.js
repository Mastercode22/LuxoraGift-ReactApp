import { api } from './api';

export async function fetchNavbarSettings() {
  try {
    const res = await api.get('settings/navbar');
    return res.data || null;
  } catch {
    return null;
  }
}

export async function fetchFooterSettings() {
  try {
    const res = await api.get('settings/footer');
    return res.data || null;
  } catch {
    return null;
  }
}
