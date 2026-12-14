import { GAS_WEB_APP_URL } from '../constants';
import {
  RegistrationPayload,
  StudentRegistration,
  WawancaraPayload,
  WawancaraRecord,
} from '../types';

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

  async submitWawancara(payload: WawancaraPayload) {
    const response = await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'wawancara', payload }),
    });
    return await response.json();
  },

  async lookupSiswa(query: string) {
    const response = await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'lookup',
        payload: { query },
      }),
    });
    return response.json();
  },

  async getAllWawancara(): Promise<WawancaraRecord[]> {
    const response = await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'list_wawancara' }),
    });
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Gagal mengambil data wawancara');
    }
    return result.list || [];
  },

  async getAfirmasiList() {
    const response = await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'list_afirmasi' }),
    });
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Gagal mengambil data AFIRMASI');
    }
    return result.list || [];
  },

  async getDuList() {
    const response = await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'list_du' }),
    });
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Gagal mengambil data DU');
    }
    return result.list || [];
  },

  async getMundurList() {
    const response = await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'list_mundur' }),
    });
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Gagal mengambil data MUNDUR');
    }
    return result.list || [];
  },

  async addToStatusSheet(
    targetSheet: 'AFIRMASI' | 'DU' | 'MUNDUR',
    nomorPendaftaran: string
  ) {
    const response = await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'add_status_sheet',
        payload: { targetSheet, nomorPendaftaran },
      }),
    });
    return await response.json();
  },
};
