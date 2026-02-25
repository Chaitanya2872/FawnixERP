const rawApiBase = import.meta.env.VITE_API_URL?.trim();
const API_BASE = rawApiBase ? rawApiBase.replace(/\/+$/, "") : "";

export const INVENTORY_ITEMS_API = `${API_BASE}/inventory/items/`;
export const INVENTORY_IMPORT_ITEMS_API = `${API_BASE}/inventory/import-items/`;
export const INVENTORY_IMPORT_CONSUMPTION_API = `${API_BASE}/inventory/import-consumption/`;
export const INVENTORY_EXECUTIVE_OVERVIEW_API = `${API_BASE}/inventory/executive-overview/`;
export const INVENTORY_MONTHLY_CONSUMPTION_API = `${API_BASE}/inventory/monthly-consumption`;

export const TRANSACTIONS_API = `${API_BASE}/transactions`;
export const TRANSACTIONS_API_WITH_SLASH = `${API_BASE}/transactions/`;
