import { API } from '@/constants/api';
import { apiGet } from './api';

export interface Zone {
  id: number;
  name: string;
  city: string;
  region: string;
}

export interface Relay {
  id: number;
  name: string;
  address: string;
  phone?: string;
  gpsLat?: number;
  gpsLng?: number;
  zoneName?: string;
  capacityKg?: number;
}

export const getZones = () => apiGet<Zone[]>(API.ZONES);

export const getRelays = (zoneId?: number) =>
  apiGet<Relay[]>(`${API.RELAYS}${zoneId ? `?zoneId=${zoneId}` : ''}`);
