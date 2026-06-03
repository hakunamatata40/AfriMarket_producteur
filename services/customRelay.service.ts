import { API } from '@/constants/api';
import { apiDelete, apiGet, apiPost } from './api';

export interface CustomRelay {
  id: number;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export async function fetchCustomRelays(offerId: number | string): Promise<CustomRelay[]> {
  return apiGet<CustomRelay[]>(API.CUSTOM_RELAYS(offerId));
}

export async function addCustomRelay(
  offerId: number | string,
  data: { name: string; address?: string; lat?: number; lng?: number }
): Promise<CustomRelay> {
  return apiPost<CustomRelay>(API.CUSTOM_RELAYS(offerId), data);
}

export async function deleteCustomRelay(
  offerId: number | string,
  relayId: number | string
): Promise<void> {
  await apiDelete<unknown>(API.CUSTOM_RELAY(offerId, relayId));
}
