
import { GAS_WEB_APP_URL } from '../constants';
import { RegistrationPayload, StudentRegistration } from '../types';

export const api = {
  async submitRegistration(payload: RegistrationPayload) {
    const response = await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'register', payload }),
    });
    return await response.json();
  },

  async getAllRegistrations(): Promise<StudentRegistration[]> {
    const response = await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'list' }),
    });
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Gagal mengambil data pendaftar');
    }
    return result.list || [];
  },
};
