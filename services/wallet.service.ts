import { API } from '@/constants/api';
import { apiGet, apiPost } from './api';

export interface Transaction {
  id: number;
  type: string;
  amount: number;
  commission?: number;
  netAmount?: number;
  status: string;
  createdAt: string;
  orderRef?: string;
}

export interface Wallet {
  disponible: number;
  enAttente: number;
  recentTransactions: Transaction[];
}

export const getWallet = () => apiGet<Wallet>(API.WALLET);

export const getTransactions = (page = 0) =>
  apiGet<Transaction[]>(`${API.TRANSACTIONS}?page=${page}`);

export const requestWithdraw = (amount: number) =>
  apiPost<{ message: string; amount: number }>(API.WITHDRAW, { amount });
