import { create } from 'zustand';
import { Wallet, getWallet, Transaction, getTransactions } from '@/services/wallet.service';

interface WalletState {
  wallet: Wallet | null;
  transactions: Transaction[];
  loading: boolean;
  fetchWallet: () => Promise<void>;
  fetchTransactions: () => Promise<void>;
}

export const useWalletStore = create<WalletState>((set) => ({
  wallet: null,
  transactions: [],
  loading: false,
  fetchWallet: async () => {
    set({ loading: true });
    try {
      const wallet = await getWallet();
      set({ wallet, loading: false });
    } catch { set({ loading: false }); }
  },
  fetchTransactions: async () => {
    try {
      const transactions = await getTransactions();
      set({ transactions });
    } catch {}
  },
}));
