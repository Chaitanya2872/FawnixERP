// Sales Order Status Enum
export const SalesStatus = {
  DRAFT: "draft",
  CONFIRMED: "confirmed",
  SHIPPED: "shipped",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} as const;

export type SalesStatus = typeof SalesStatus[keyof typeof SalesStatus];

// Sales Item Type (Product line item in order)
export interface SalesItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
  tax?: number;
  total: number;
}

// Sales Order Type
export interface SalesOrder {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  orderDate: Date;
  dueDate?: Date;
  status: SalesStatus;
  items: SalesItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Create Sales Order Input
export interface CreateSalesOrderInput {
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  orderDate: Date;
  dueDate?: Date;
  items: Omit<SalesItem, "id" | "total">[];
  notes?: string;
}

// Update Sales Order Input
export interface UpdateSalesOrderInput {
  id: string;
  status?: SalesStatus;
  items?: Omit<SalesItem, "id" | "total">[];
  notes?: string;
  dueDate?: Date;
}

// Filter Options
export interface SalesFilterOptions {
  status?: SalesStatus | "all";
  startDate?: Date;
  endDate?: Date;
  customerId?: string;
  searchTerm?: string;
}

// Product Type (for product selection)
export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stockQuantity: number;
  category?: string;
}

// Status Badge Config
export interface StatusConfig {
  label: string;
  variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
  color: string;
}

// Sales Statistics
export interface SalesStats {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  completedOrders: number;
  averageOrderValue: number;
}
