export const Colors = {
  // Backgrounds
  bg: '#0F1F0F',
  card: '#172817',
  elevated: '#1F361F',

  // Accents
  gold: '#D4A843',
  goldDim: 'rgba(212,168,67,0.15)',
  goldBorder: 'rgba(212,168,67,0.30)',
  green: '#86EFAC',
  greenDim: 'rgba(134,239,172,0.12)',
  red: '#F87171',
  redDim: 'rgba(248,113,113,0.15)',
  blue: '#93C5FD',

  // Text
  textPrimary: '#F0EDE6',
  textSecondary: '#8FA68F',
  textDim: 'rgba(240,237,230,0.4)',

  // Borders
  border: 'rgba(134,239,172,0.10)',
  separator: 'rgba(212,168,67,0.30)',

  // Status
  statusActive: '#86EFAC',
  statusPending: '#FCD34D',
  statusError: '#F87171',
  statusDelivering: '#93C5FD',
  statusCancelled: '#6B7280',
} as const;

export const STATUS_COLORS: Record<string, string> = {
  DRAFT: Colors.statusCancelled,
  PENDING_REVIEW: Colors.statusPending,
  ACTIVE: Colors.statusActive,
  THRESHOLD_REACHED: Colors.gold,
  DELIVERING: Colors.statusDelivering,
  COMPLETED: Colors.statusActive,
  EXPIRED: Colors.statusError,
  CANCELLED: Colors.statusCancelled,
};

export const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Brouillon',
  PENDING_REVIEW: 'En révision',
  ACTIVE: 'Active',
  THRESHOLD_REACHED: 'Seuil atteint ✓',
  DELIVERING: 'En livraison',
  COMPLETED: 'Complétée',
  EXPIRED: 'Expirée',
  CANCELLED: 'Annulée',
  PENDING: 'En attente',
  PAID: 'Payée',
  AT_RELAY: 'Au relais',
};
