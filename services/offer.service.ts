import { API } from '@/constants/api';
import { apiDelete, apiGet, apiPost, apiPostMultipart, apiPut } from './api';

export interface Offer {
  id: number;
  title: string;
  description?: string;
  category: string;
  categoryLabel: string;
  unit: string;
  unitLabel: string;
  pricePerUnit: number;
  availableQty: number;
  minThreshold: number;
  minQtyPerBuyer: number;
  currentQtyOrdered: number;
  progressPercent: number;
  status: string;
  availableFrom?: string;
  expiresAt?: string;
  createdAt: string;
  photoUrls: string[];
  producer?: any;
}

export interface OrderBuyer {
  id: number;
  buyerName: string;
  buyerPhone: string;
  qtyOrdered: number;
  totalAmount: number;
  status: string;
  paymentProvider?: string;
  createdAt: string;
  relayName?: string;
}

export interface CreateOfferData {
  title: string;
  description?: string;
  category: string;
  unit: string;
  pricePerUnit: number;
  availableQty: number;
  minThreshold: number;
  minQtyPerBuyer: number;
  availableFrom?: string;
  validDays?: number;
  zoneIds?: number[];
  relayIds?: number[];
}

export const getMyOffers = () => apiGet<Offer[]>(API.MY_OFFERS);

export const getOffer = (id: number) => apiGet<Offer>(API.OFFER(id));

export const createOffer = (data: CreateOfferData) =>
  apiPost<Offer>(API.CREATE_OFFER, data);

export const updateOffer = (id: number, data: Partial<CreateOfferData>) =>
  apiPut<Offer>(API.OFFER(id), data);

export const submitOffer = (id: number) =>
  apiPost<Offer>(API.SUBMIT_OFFER(id), {});

export const confirmDelivery = (id: number) =>
  apiPost<Offer>(API.CONFIRM_DELIVERY(id), {});

export const cancelOffer = (id: number) =>
  apiDelete<{ message: string }>(API.OFFER(id));

export const getOfferOrders = (id: number) =>
  apiGet<OrderBuyer[]>(API.OFFER_ORDERS(id));

export async function uploadPhoto(offerId: number, uri: string, filename: string): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', { uri, name: filename, type: 'image/jpeg' } as any);
  return apiPostMultipart<{ url: string }>(API.UPLOAD_PHOTO(offerId), formData);
}
