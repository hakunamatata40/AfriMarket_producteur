import { create } from 'zustand';
import { Offer, getMyOffers } from '@/services/offer.service';

interface OfferState {
  offers: Offer[];
  loading: boolean;
  error: string | null;
  fetchOffers: () => Promise<void>;
  addOffer: (offer: Offer) => void;
  updateOffer: (offer: Offer) => void;
}

export const useOfferStore = create<OfferState>((set) => ({
  offers: [],
  loading: false,
  error: null,
  fetchOffers: async () => {
    set({ loading: true, error: null });
    try {
      const offers = await getMyOffers();
      set({ offers, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },
  addOffer: (offer) => set((s) => ({ offers: [offer, ...s.offers] })),
  updateOffer: (offer) => set((s) => ({
    offers: s.offers.map((o) => o.id === offer.id ? offer : o),
  })),
}));
