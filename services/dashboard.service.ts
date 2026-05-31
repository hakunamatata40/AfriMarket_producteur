import { API } from '@/constants/api';
import { apiGet } from './api';

export interface DashboardStats {
  activeOffers: number;
  pendingOffers: number;
  completedOffers: number;
  monthRevenue: number;
  pendingEscrow: number;
  ratingAvg?: number;
  ratingCount?: number;
}

export const getDashboardStats = () => apiGet<DashboardStats>(API.STATS);
