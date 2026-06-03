// Change this to your machine's IP when testing on a real Android device
// e.g. 'http://192.168.1.100:8080'
export const BASE_URL = 'http://10.238.164.223:8080'; // Téléphone physique → IP du PC

export const API = {
  // Auth
  LOGIN:    `${BASE_URL}/api/v1/auth/login`,
  REGISTER: `${BASE_URL}/api/v1/auth/register`,
  ME:       `${BASE_URL}/api/v1/auth/me`,
  UPDATE_ME:`${BASE_URL}/api/v1/auth/me`,

  // Dashboard
  STATS:    `${BASE_URL}/api/v1/dashboard/stats`,

  // Offers
  MY_OFFERS:          `${BASE_URL}/api/v1/offers/mine`,
  CREATE_OFFER:       `${BASE_URL}/api/v1/offers`,
  OFFER: (id: number|string) => `${BASE_URL}/api/v1/offers/${id}`,
  SUBMIT_OFFER: (id: number|string) => `${BASE_URL}/api/v1/offers/${id}/submit`,
  CONFIRM_DELIVERY: (id: number|string) => `${BASE_URL}/api/v1/offers/${id}/confirm-delivery`,
  OFFER_ORDERS: (id: number|string) => `${BASE_URL}/api/v1/offers/${id}/orders`,
  UPLOAD_PHOTO: (id: number|string) => `${BASE_URL}/api/v1/offers/${id}/photos`,

  // Wallet
  WALLET:        `${BASE_URL}/api/v1/wallet`,
  TRANSACTIONS:  `${BASE_URL}/api/v1/wallet/transactions`,
  WITHDRAW:      `${BASE_URL}/api/v1/wallet/withdraw`,

  // Messaging
  CONVERSATIONS:      `${BASE_URL}/api/v1/messages/conversations`,
  START_CONVERSATION: `${BASE_URL}/api/v1/messages/conversations/start`,
  CONVERSATION: (id: string | number) => `${BASE_URL}/api/v1/messages/conversations/${id}`,
  SEND_MESSAGE: (id: string | number) => `${BASE_URL}/api/v1/messages/conversations/${id}/send`,

  // Reference data
  ZONES:  `${BASE_URL}/api/v1/zones`,
  RELAYS: `${BASE_URL}/api/v1/relays`,

  // Custom relays
  CUSTOM_RELAYS: (id: number | string) => `${BASE_URL}/api/v1/offers/${id}/custom-relays`,
  CUSTOM_RELAY: (offerId: number | string, relayId: number | string) =>
    `${BASE_URL}/api/v1/offers/${offerId}/custom-relays/${relayId}`,
};
