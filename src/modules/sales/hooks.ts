import { useState, useEffect, useCallback, useMemo } from "react";
import {
  type SalesOrder,
  SalesStatus,
  type CreateSalesOrderInput,
  type UpdateSalesOrderInput,
  type SalesFilterOptions,
  type SalesStats,
  type SalesItem,
} from "./types";

// Mock data for development - Replace with actual API calls
let MOCK_SALES_ORDERS: SalesOrder[] = [
  {
    id: "1",
    orderId: "SO-2024-001",
    customerId: "CUST-001",
    customerName: "Acme Corporation",
    customerEmail: "contact@acme.com",
    customerPhone: "+1-555-0101",
    orderDate: new Date("2024-01-15"),
    dueDate: new Date("2024-02-15"),
    status: SalesStatus.COMPLETED,
    items: [
      {
        id: "item-1",
        productId: "PROD-001",
        productName: "Laptop Pro 15\"",
        quantity: 5,
        unitPrice: 1200,
        discount: 100,
        tax: 540,
        total: 6540,
      },
    ],
    subtotal: 6000,
    taxAmount: 540,
    discountAmount: 100,
    totalAmount: 6440,
    notes: "Bulk order for IT department",
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-02-01"),
  },
  {
    id: "2",
    orderId: "SO-2024-002",
    customerId: "CUST-002",
    customerName: "Tech Solutions Inc",
    customerEmail: "orders@techsolutions.com",
    orderDate: new Date("2024-01-20"),
    status: SalesStatus.SHIPPED,
    items: [
      {
        id: "item-2",
        productId: "PROD-002",
        productName: "Office Chair Deluxe",
        quantity: 10,
        unitPrice: 250,
        discount: 0,
        tax: 225,
        total: 2725,
      },
    ],
    subtotal: 2500,
    taxAmount: 225,
    discountAmount: 0,
    totalAmount: 2725,
    createdAt: new Date("2024-01-20"),
    updatedAt: new Date("2024-01-25"),
  },
  {
    id: "3",
    orderId: "SO-2024-003",
    customerId: "CUST-003",
    customerName: "Global Enterprises",
    customerEmail: "procurement@global.com",
    orderDate: new Date("2024-01-25"),
    status: SalesStatus.CONFIRMED,
    items: [
      {
        id: "item-3",
        productId: "PROD-003",
        productName: "Wireless Mouse",
        quantity: 50,
        unitPrice: 25,
        discount: 125,
        tax: 106.25,
        total: 1231.25,
      },
    ],
    subtotal: 1250,
    taxAmount: 106.25,
    discountAmount: 125,
    totalAmount: 1231.25,
    notes: "Office supplies restocking",
    createdAt: new Date("2024-01-25"),
    updatedAt: new Date("2024-01-26"),
  },
  {
    id: "4",
    orderId: "SO-2024-004",
    customerId: "CUST-004",
    customerName: "Startup Hub",
    customerEmail: "admin@startuphub.io",
    orderDate: new Date("2024-02-01"),
    status: SalesStatus.DRAFT,
    items: [
      {
        id: "item-4",
        productId: "PROD-004",
        productName: "Standing Desk",
        quantity: 3,
        unitPrice: 450,
        discount: 0,
        tax: 121.5,
        total: 1471.5,
      },
    ],
    subtotal: 1350,
    taxAmount: 121.5,
    discountAmount: 0,
    totalAmount: 1471.5,
    createdAt: new Date("2024-02-01"),
    updatedAt: new Date("2024-02-01"),
  },
  {
    id: "5",
    orderId: "SO-2024-005",
    customerId: "CUST-005",
    customerName: "Retail Plus",
    customerEmail: "orders@retailplus.com",
    orderDate: new Date("2024-02-05"),
    status: SalesStatus.CANCELLED,
    items: [
      {
        id: "item-5",
        productId: "PROD-005",
        productName: "Monitor 27\" 4K",
        quantity: 8,
        unitPrice: 350,
        discount: 0,
        tax: 252,
        total: 3052,
      },
    ],
    subtotal: 2800,
    taxAmount: 252,
    discountAmount: 0,
    totalAmount: 3052,
    notes: "Cancelled due to budget constraints",
    createdAt: new Date("2024-02-05"),
    updatedAt: new Date("2024-02-06"),
  },
];

// Utility function to calculate item total
export const calculateItemTotal = (
  quantity: number,
  unitPrice: number,
  discount: number = 0,
  tax: number = 0
): number => {
  const subtotal = quantity * unitPrice;
  const discountedTotal = subtotal - discount;
  return discountedTotal + tax;
};

// Utility function to calculate order totals
export const calculateOrderTotals = (
  items: Omit<SalesItem, "id" | "total">[]
): {
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
} => {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const taxAmount = items.reduce((sum, item) => sum + (item.tax || 0), 0);
  const discountAmount = items.reduce((sum, item) => sum + (item.discount || 0), 0);
  const totalAmount = subtotal + taxAmount - discountAmount;

  return { subtotal, taxAmount, discountAmount, totalAmount };
};

// Custom hook for managing sales orders
export const useSalesOrders = (filterOptions?: SalesFilterOptions) => {
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Simulate API fetch
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 500));
        setOrders(MOCK_SALES_ORDERS);
        setError(null);
      } catch (err) {
        setError("Failed to fetch sales orders");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [refreshKey]);

  // Filter orders based on filter options
  const filteredOrders = useMemo(() => {
    if (!filterOptions) return orders;

    return orders.filter((order) => {
      // Status filter
      if (filterOptions.status && filterOptions.status !== "all" && order.status !== filterOptions.status) {
        return false;
      }

      // Date range filter
      if (filterOptions.startDate && order.orderDate < filterOptions.startDate) {
        return false;
      }
      if (filterOptions.endDate && order.orderDate > filterOptions.endDate) {
        return false;
      }

      // Customer filter
      if (filterOptions.customerId && order.customerId !== filterOptions.customerId) {
        return false;
      }

      // Search term filter
      if (filterOptions.searchTerm) {
        const searchLower = filterOptions.searchTerm.toLowerCase();
        return (
          order.orderId.toLowerCase().includes(searchLower) ||
          order.customerName.toLowerCase().includes(searchLower) ||
          order.customerEmail?.toLowerCase().includes(searchLower)
        );
      }

      return true;
    });
  }, [orders, filterOptions]);

  // Calculate statistics
  const stats = useMemo((): SalesStats => {
    const totalOrders = filteredOrders.length;
    const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const pendingOrders = filteredOrders.filter(
      (order) => order.status === SalesStatus.DRAFT || order.status === SalesStatus.CONFIRMED
    ).length;
    const completedOrders = filteredOrders.filter((order) => order.status === SalesStatus.COMPLETED).length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return {
      totalOrders,
      totalRevenue,
      pendingOrders,
      completedOrders,
      averageOrderValue,
    };
  }, [filteredOrders]);

  return {
    orders: filteredOrders,
    allOrders: orders,
    loading,
    error,
    stats,
    refresh: () => setRefreshKey((prev) => prev + 1),
  };
};

// Custom hook for creating a sales order
export const useCreateSalesOrder = () => {
  const [creating, setCreating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const createOrder = useCallback(async (input: CreateSalesOrderInput): Promise<SalesOrder | null> => {
    try {
      setCreating(true);
      setError(null);

      // Calculate totals
      const totals = calculateOrderTotals(input.items);

      // Generate new order ID
      const orderId = `SO-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

      // Create items with IDs and totals
      const items: SalesItem[] = input.items.map((item, index) => ({
        ...item,
        id: `item-${Date.now()}-${index}`,
        total: calculateItemTotal(item.quantity, item.unitPrice, item.discount, item.tax),
      }));

      // Create new order object
      const newOrder: SalesOrder = {
        id: String(Date.now()),
        orderId,
        customerId: input.customerId,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        orderDate: input.orderDate,
        dueDate: input.dueDate,
        status: SalesStatus.DRAFT,
        items,
        ...totals,
        notes: input.notes,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      // In real app, this would be an API call
      console.log("Creating order:", newOrder);
      MOCK_SALES_ORDERS = [newOrder, ...MOCK_SALES_ORDERS];

      return newOrder;
    } catch (err) {
      setError("Failed to create sales order");
      console.error(err);
      return null;
    } finally {
      setCreating(false);
    }
  }, []);

  return {
    createOrder,
    creating,
    error,
  };
};

// Custom hook for updating a sales order
export const useUpdateSalesOrder = () => {
  const [updating, setUpdating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const updateOrder = useCallback(async (input: UpdateSalesOrderInput): Promise<boolean> => {
    try {
      setUpdating(true);
      setError(null);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));

      // In real app, this would be an API call
      console.log("Updating order:", input);

      return true;
    } catch (err) {
      setError("Failed to update sales order");
      console.error(err);
      return false;
    } finally {
      setUpdating(false);
    }
  }, []);

  const updateOrderStatus = useCallback(
    async (orderId: string, status: SalesStatus): Promise<boolean> => {
      return updateOrder({ id: orderId, status });
    },
    [updateOrder]
  );

  return {
    updateOrder,
    updateOrderStatus,
    updating,
    error,
  };
};

// Custom hook for sales order details
export const useSalesOrderDetails = (orderId: string) => {
  const [order, setOrder] = useState<SalesOrder | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 300));
        const foundOrder = MOCK_SALES_ORDERS.find((o) => o.id === orderId);
        setOrder(foundOrder || null);
        setError(foundOrder ? null : "Order not found");
      } catch (err) {
        setError("Failed to fetch order details");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  return {
    order,
    loading,
    error,
  };
};
