// import { useEffect, useState } from "react";
// import axios from "axios";
// import { Eye, Edit, Trash2, Download, Search, Filter, Plus, X, CheckCircle, Clock, AlertCircle, Package, User, CreditCard } from "lucide-react";
// import "./Orders.css";
// import * as XLSX from "xlsx";

// const API_URL = "http://127.0.0.1:8000/orders/";

// const emptyForm = {
//   order_id: "",
//   order_date: "",
//   customer_name: "",
//   order_type: "Standard",
//   item_name: "",
//   sku: "",
//   ordered_qty: 0,
//   unit_rate: 0,
//   total_amount: 0,
//   order_status: "Pending",
//   delivery_date: "",
//   payment_status: "Pending",
//   billing_address: "",
//   shipping_address: "",
//   assigned_employee: "",
//   notes: "",
// };

// export default function Orders() {
//   const [orders, setOrders] = useState([]);
//   const [filtered, setFiltered] = useState([]);
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [paymentFilter, setPaymentFilter] = useState("all");
//   const [showModal, setShowModal] = useState(false);
//   const [mode, setMode] = useState("add");
//   const [form, setForm] = useState(emptyForm);
//   const [selectedId, setSelectedId] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // Calculate total amount when quantity or rate changes
//   useEffect(() => {
//     if (mode !== "view") {
//       const total = (form.ordered_qty || 0) * (form.unit_rate || 0);
//       setForm(prev => ({ ...prev, total_amount: total }));
//     }
//   }, [form.ordered_qty, form.unit_rate, mode]);

//   // ================= LOAD =================
//   const loadOrders = async () => {
//     setLoading(true);
//     try {
//       const res = await axios.get(API_URL);
//       setOrders(res.data);
//       setFiltered(res.data);
//     } catch (error) {
//       console.error("Error loading orders:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadOrders();
//   }, []);

//   // ================= FILTER =================
//   useEffect(() => {
//     let data = [...orders];

//     if (search) {
//       const searchLower = search.toLowerCase();
//       data = data.filter((o) =>
//         o.order_id?.toLowerCase().includes(searchLower) ||
//         o.customer_name?.toLowerCase().includes(searchLower) ||
//         o.item_name?.toLowerCase().includes(searchLower) ||
//         o.sku?.toLowerCase().includes(searchLower) ||
//         o.assigned_employee?.toLowerCase().includes(searchLower)
//       );
//     }

//     if (statusFilter !== "all") {
//       data = data.filter((o) => o.order_status === statusFilter);
//     }

//     if (paymentFilter !== "all") {
//       data = data.filter((o) => o.payment_status === paymentFilter);
//     }

//     setFiltered(data);
//   }, [search, statusFilter, paymentFilter, orders]);

//   // ================= EXPORT =================
//   const exportToExcel = () => {
//     const exportData = filtered.map((o, index) => ({
//       "#": index + 1,
//       "Order ID": o.order_id,
//       "Order Date": o.order_date,
//       "Customer Name": o.customer_name,
//       "Order Type": o.order_type,
//       "Item Name": o.item_name,
//       "SKU": o.sku,
//       "Ordered Qty": o.ordered_qty,
//       "Unit Rate": o.unit_rate,
//       "Total Amount": o.total_amount,
//       "Order Status": o.order_status,
//       "Delivery Date": o.delivery_date,
//       "Payment Status": o.payment_status,
//       "Assigned Employee": o.assigned_employee,
//       "Notes": o.notes,
//     }));

//     const worksheet = XLSX.utils.json_to_sheet(exportData);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "Orders");
    
//     // Auto-size columns
//     const maxWidth = exportData.reduce((w, r) => Math.max(w, r["Customer Name"]?.length || 0), 10);
//     worksheet['!cols'] = [{ wch: maxWidth + 2 }];
    
//     XLSX.writeFile(workbook, `orders_${new Date().toISOString().split('T')[0]}.xlsx`);
//   };

//   // ================= ACTIONS =================
//   const openAdd = () => {
//     setMode("add");
//     setForm({
//       ...emptyForm,
//       order_id: `ORD-${Date.now().toString().slice(-8)}`,
//       order_date: new Date().toISOString().split("T")[0],
//       delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
//     });
//     setShowModal(true);
//   };

//   const openView = (row) => {
//     setMode("view");
//     setForm(row);
//     setShowModal(true);
//   };

//   const openEdit = (row) => {
//     setMode("edit");
//     setSelectedId(row.id);
//     setForm(row);
//     setShowModal(true);
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm("Are you sure you want to delete this order?")) return;
//     try {
//       await axios.delete(`${API_URL}${id}`);
//       loadOrders();
//     } catch (error) {
//       console.error("Error deleting order:", error);
//     }
//   };

//   // ================= QUICK ACTIONS =================
//   const updateOrderStatus = async (id, newStatus) => {
//     try {
//       const order = orders.find(o => o.id === id);
//       if (order) {
//         await axios.put(`${API_URL}${id}`, { ...order, order_status: newStatus });
//         loadOrders();
//       }
//     } catch (error) {
//       console.error("Error updating status:", error);
//     }
//   };

//   const updatePaymentStatus = async (id, newStatus) => {
//     try {
//       const order = orders.find(o => o.id === id);
//       if (order) {
//         await axios.put(`${API_URL}${id}`, { ...order, payment_status: newStatus });
//         loadOrders();
//       }
//     } catch (error) {
//       console.error("Error updating payment status:", error);
//     }
//   };

//   // ================= FORM =================
//   const handleChange = (e) => {
//     const { name, value, type } = e.target;
//     setForm({ 
//       ...form, 
//       [name]: type === 'number' ? parseFloat(value) || 0 : value 
//     });
//   };

//   const handleSave = async () => {
//     try {
//       const payload = {
//         ...form,
//         ordered_qty: Number(form.ordered_qty || 0),
//         unit_rate: Number(form.unit_rate || 0),
//         total_amount: Number(form.total_amount || 0),
//       };

//       if (mode === "add") {
//         await axios.post(API_URL, payload);
//       } else if (mode === "edit") {
//         await axios.put(`${API_URL}${selectedId}`, payload);
//       }

//       setShowModal(false);
//       setForm(emptyForm);
//       loadOrders();
//     } catch (error) {
//       console.error("Error saving order:", error);
//     }
//   };

//   // ================= RENDER =================
//   return (
//     <div className="orders-container">
//       {/* HERO HEADER */}
//       <div className="orders-hero">
//         <div className="hero-left">
//           <div className="hero-kicker">Inventory • Orders</div>
//           <h1 className="page-title">Orders Management</h1>
//           <p className="hero-subtitle">Track, filter, and manage customer orders with real-time status, payment, and assignment.</p>
//           <div className="stats">
//             <span className="stat-badge">Total: {orders.length}</span>
//             <span className="stat-badge">Active: {orders.filter(o => o.order_status !== 'Delivered' && o.order_status !== 'Cancelled').length}</span>
//             <span className="stat-badge">Pending Payment: {orders.filter(o => o.payment_status === 'Pending').length}</span>
//           </div>
//         </div>

//         <div className="hero-actions">
//           <div className="search-container">
//             <Search className="search-icon" size={18} />
//             <input
//               className="search-input"
//               placeholder="Search orders..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//             />
//             {search && (
//               <X 
//                 className="clear-search" 
//                 size={16} 
//                 onClick={() => setSearch("")}
//               />
//             )}
//           </div>

//           <div className="filter-container">
//             <Filter size={18} />
//             <select
//               className="filter-select"
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//             >
//               <option value="all">All Status</option>
//               <option value="Pending">Pending</option>
//               <option value="Processing">Processing</option>
//               <option value="Shipped">Shipped</option>
//               <option value="Delivered">Delivered</option>
//               <option value="Cancelled">Cancelled</option>
//             </select>
//           </div>

//           <div className="filter-container">
//             <CreditCard size={18} />
//             <select
//               className="filter-select"
//               value={paymentFilter}
//               onChange={(e) => setPaymentFilter(e.target.value)}
//             >
//               <option value="all">All Payments</option>
//               <option value="Pending">Pending</option>
//               <option value="Paid">Paid</option>
//               <option value="Partially Paid">Partially Paid</option>
//               <option value="Failed">Failed</option>
//               <option value="Refunded">Refunded</option>
//             </select>
//           </div>

//           <button className="btn-export" onClick={exportToExcel}>
//             <Download size={18} />
//             Export Excel
//           </button>

//           <button className="btn-primary" onClick={openAdd}>
//             <Plus size={18} />
//             New Order
//           </button>
//         </div>
//       </div>

//       {/* STATS GRID */}
//       <div className="orders-stats-grid">
//         <div className="stat-card">
//           <div className="stat-label">Total Orders</div>
//           <div className="stat-value">{orders.length}</div>
//           <div className="stat-foot">All time</div>
//         </div>
//         <div className="stat-card active">
//           <div className="stat-label">Active Orders</div>
//           <div className="stat-value">{orders.filter(o => o.order_status !== 'Delivered' && o.order_status !== 'Cancelled').length}</div>
//           <div className="stat-foot">In progress</div>
//         </div>
//         <div className="stat-card warning">
//           <div className="stat-label">Pending Payments</div>
//           <div className="stat-value">{orders.filter(o => o.payment_status === 'Pending').length}</div>
//           <div className="stat-foot">Needs follow‑up</div>
//         </div>
//         <div className="stat-card success">
//           <div className="stat-label">Total Value</div>
//           <div className="stat-value">₹{orders.reduce((sum, o) => sum + (o.total_amount || 0), 0).toFixed(2)}</div>
//           <div className="stat-foot">Across all orders</div>
//         </div>
//       </div>

//       {/* TABLE CONTAINER */}
//       <div className="table-container">
//         <div className="table-wrapper">
//           <table className="orders-table">
//             <thead>
//               <tr>
//                 <th>#</th>
//                 <th>Order ID</th>
//                 <th>Order Date</th>
//                 <th>Customer</th>
//                 <th>Item</th>
//                 <th>SKU</th>
//                 <th>Type</th>
//                 <th>Qty</th>
//                 <th>Rate</th>
//                 <th>Total</th>
//                 <th>Status</th>
//                 <th>Delivery Date</th>
//                 <th>Payment</th>
//                 <th>Assigned To</th>
//                 <th>Actions</th>
//               </tr>
//             </thead>

//             <tbody>
//               {loading ? (
//                 <tr>
//                   <td colSpan="15" className="loading-row">
//                     <div className="loading-spinner"></div>
//                     Loading orders...
//                   </td>
//                 </tr>
//               ) : filtered.length === 0 ? (
//                 <tr>
//                   <td colSpan="15" className="empty-row">
//                     <div className="empty-state">
//                       <Package size={48} />
//                       <p>No orders found</p>
//                       {search && (
//                         <button 
//                           className="btn-clear-search"
//                           onClick={() => setSearch("")}
//                         >
//                           Clear search
//                         </button>
//                       )}
//                     </div>
//                   </td>
//                 </tr>
//               ) : (
//                 filtered.map((o, i) => (
//                   <tr key={o.id} className="table-row">
//                     <td className="serial">{i + 1}</td>
//                     <td className="order-id">{o.order_id}</td>
//                     <td className="date">{o.order_date}</td>
//                     <td className="customer">
//                       <div className="customer-info">
//                         <strong>{o.customer_name}</strong>
//                       </div>
//                     </td>
//                     <td className="item-name">{o.item_name}</td>
//                     <td className="sku">{o.sku}</td>
//                     <td>
//                       <span className={`type-badge type-${o.order_type?.toLowerCase()}`}>
//                         {o.order_type}
//                       </span>
//                     </td>
//                     <td className="numeric">{o.ordered_qty}</td>
//                     <td className="numeric">₹{o.unit_rate?.toFixed(2)}</td>
//                     <td className="numeric amount">₹{o.total_amount?.toFixed(2)}</td>
//                     <td>
//                       <div className="status-container">
//                         <span className={`status-badge status-${o.order_status?.toLowerCase().replace(' ', '-')}`}>
//                           {o.order_status === 'Pending' && <Clock size={12} />}
//                           {o.order_status === 'Processing' && <Package size={12} />}
//                           {o.order_status === 'Shipped' && <Package size={12} />}
//                           {o.order_status === 'Delivered' && <CheckCircle size={12} />}
//                           {o.order_status === 'Cancelled' && <AlertCircle size={12} />}
//                           {o.order_status}
//                         </span>
//                         {mode !== "view" && o.order_status !== "Delivered" && o.order_status !== "Cancelled" && (
//                           <select 
//                             className="quick-status"
//                             value={o.order_status}
//                             onChange={(e) => updateOrderStatus(o.id, e.target.value)}
//                           >
//                             <option value="Pending">Pending</option>
//                             <option value="Processing">Processing</option>
//                             <option value="Shipped">Shipped</option>
//                             <option value="Delivered">Delivered</option>
//                             <option value="Cancelled">Cancelled</option>
//                           </select>
//                         )}
//                       </div>
//                     </td>
//                     <td className="date">{o.delivery_date}</td>
//                     <td>
//                       <div className="payment-container">
//                         <span className={`payment-badge payment-${o.payment_status?.toLowerCase().replace(' ', '-')}`}>
//                           {o.payment_status}
//                         </span>
//                         {mode !== "view" && o.payment_status !== "Paid" && o.payment_status !== "Refunded" && (
//                           <select 
//                             className="quick-payment"
//                             value={o.payment_status}
//                             onChange={(e) => updatePaymentStatus(o.id, e.target.value)}
//                           >
//                             <option value="Pending">Pending</option>
//                             <option value="Paid">Paid</option>
//                             <option value="Partially Paid">Partially Paid</option>
//                             <option value="Failed">Failed</option>
//                             <option value="Refunded">Refunded</option>
//                           </select>
//                         )}
//                       </div>
//                     </td>
//                     <td className="assigned">
//                       {o.assigned_employee ? (
//                         <div className="employee-badge">
//                           <User size={12} />
//                           {o.assigned_employee}
//                         </div>
//                       ) : (
//                         <span className="unassigned">Unassigned</span>
//                       )}
//                     </td>
//                     <td className="actions">
//                       <div className="action-buttons">
//                         <button 
//                           className="btn-action view" 
//                           onClick={() => openView(o)}
//                           title="View Details"
//                         >
//                           <Eye size={16} />
//                           <span>View</span>
//                         </button>
//                         <button 
//                           className="btn-action edit" 
//                           onClick={() => openEdit(o)}
//                           title="Edit Order"
//                         >
//                           <Edit size={16} />
//                           <span>Edit</span>
//                         </button>
//                         <button 
//                           className="btn-action delete" 
//                           onClick={() => handleDelete(o.id)}
//                           title="Delete Order"
//                         >
//                           <Trash2 size={16} />
//                           <span>Delete</span>
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* TABLE FOOTER */}
//         <div className="table-footer">
//           <div className="footer-info">
//             Showing {filtered.length} of {orders.length} orders 
//             Total Value: ₹{filtered.reduce((sum, o) => sum + (o.total_amount || 0), 0).toFixed(2)}
//           </div>
//           <div className="footer-actions">
//             <button className="btn-secondary" onClick={exportToExcel}>
//               <Download size={16} />
//               Export Orders
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* MODAL */}
//       {showModal && (
//         <div className="modal-overlay" onClick={() => setShowModal(false)}>
//           <div className="modal-content" onClick={(e) => e.stopPropagation()}>
//             <div className="modal-header">
//               <h2>
//                 {mode === "add" ? "Create New Order" :
//                  mode === "edit" ? "Edit Order" : "Order Details"}
//               </h2>
//               <button 
//                 className="modal-close" 
//                 onClick={() => setShowModal(false)}
//               >
//                 <X size={24} />
//               </button>
//             </div>

//             <div className="modal-body">
//               <div className="form-grid">
//                 {/* Row 1 */}
//                 <div className="form-group">
//                   <label>Order ID *</label>
//                   <input
//                     name="order_id"
//                     value={form.order_id}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     placeholder="e.g., ORD-001"
//                     required
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Order Date *</label>
//                   <input
//                     name="order_date"
//                     type="date"
//                     value={form.order_date}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     required
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Customer Name *</label>
//                   <input
//                     name="customer_name"
//                     value={form.customer_name}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     placeholder="Enter customer name"
//                     required
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Order Type</label>
//                   <select
//                     name="order_type"
//                     value={form.order_type}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                   >
//                     <option value="Standard">Standard</option>
//                     <option value="Express">Express</option>
//                     <option value="Bulk">Bulk</option>
//                     <option value="Custom">Custom</option>
//                   </select>
//                 </div>

//                 {/* Row 2 */}
//                 <div className="form-group">
//                   <label>Item Name *</label>
//                   <input
//                     name="item_name"
//                     value={form.item_name}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     placeholder="Enter item name"
//                     required
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>SKU</label>
//                   <input
//                     name="sku"
//                     value={form.sku}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     placeholder="Stock keeping unit"
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Ordered Quantity *</label>
//                   <input
//                     name="ordered_qty"
//                     type="number"
//                     value={form.ordered_qty}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     min="1"
//                     required
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Unit Rate (₹) *</label>
//                   <input
//                     name="unit_rate"
//                     type="number"
//                     step="0.01"
//                     value={form.unit_rate}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     min="0"
//                     required
//                   />
//                 </div>

//                 {/* Row 3 */}
//                 <div className="form-group">
//                   <label>Total Amount (₹)</label>
//                   <input
//                     name="total_amount"
//                     type="number"
//                     step="0.01"
//                     value={form.total_amount.toFixed(2)}
//                     disabled
//                     className="readonly-field"
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Order Status</label>
//                   <select
//                     name="order_status"
//                     value={form.order_status}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                   >
//                     <option value="Pending">Pending</option>
//                     <option value="Processing">Processing</option>
//                     <option value="Shipped">Shipped</option>
//                     <option value="Delivered">Delivered</option>
//                     <option value="Cancelled">Cancelled</option>
//                   </select>
//                 </div>

//                 <div className="form-group">
//                   <label>Delivery Date</label>
//                   <input
//                     name="delivery_date"
//                     type="date"
//                     value={form.delivery_date}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Payment Status</label>
//                   <select
//                     name="payment_status"
//                     value={form.payment_status}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                   >
//                     <option value="Pending">Pending</option>
//                     <option value="Paid">Paid</option>
//                     <option value="Partially Paid">Partially Paid</option>
//                     <option value="Failed">Failed</option>
//                     <option value="Refunded">Refunded</option>
//                   </select>
//                 </div>

//                 {/* Row 4 - Full Width */}
//                 <div className="form-group full-width">
//                   <label>Billing Address</label>
//                   <textarea
//                     name="billing_address"
//                     value={form.billing_address}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     placeholder="Billing address details"
//                     rows="2"
//                   />
//                 </div>

//                 <div className="form-group full-width">
//                   <label>Shipping Address</label>
//                   <textarea
//                     name="shipping_address"
//                     value={form.shipping_address}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     placeholder="Shipping address details"
//                     rows="2"
//                   />
//                 </div>

//                 {/* Row 5 */}
//                 <div className="form-group">
//                   <label>Assigned Employee</label>
//                   <input
//                     name="assigned_employee"
//                     value={form.assigned_employee}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     placeholder="Assign to employee"
//                   />
//                 </div>

//                 <div className="form-group full-width">
//                   <label>Notes</label>
//                   <textarea
//                     name="notes"
//                     value={form.notes}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     placeholder="Additional notes or special instructions"
//                     rows="3"
//                   />
//                 </div>
//               </div>
//             </div>

//             <div className="modal-footer">
//               <button 
//                 className="btn-secondary" 
//                 onClick={() => setShowModal(false)}
//               >
//                 Cancel
//               </button>
//               {mode !== "view" && (
//                 <button className="btn-primary" onClick={handleSave}>
//                   {mode === "add" ? "Create Order" : "Update Order"}
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import axios from "axios";
import { Eye, Edit, Trash2, Download, Search, Filter, Plus, X, CheckCircle, Clock, AlertCircle, Package, User, CreditCard } from "lucide-react";
import "./Orders.css";
import * as XLSX from "xlsx";

const API_URL = "http://127.0.0.1:8000/orders/";

interface Order {
  id: number;
  order_id: string;
  order_date: string;
  customer_name: string;
  order_type: string;
  item_name: string;
  sku: string;
  ordered_qty: number;
  unit_rate: number;
  total_amount: number;
  order_status: string;
  delivery_date: string;
  payment_status: string;
  billing_address: string;
  shipping_address: string;
  assigned_employee: string;
  notes: string;
}

const emptyForm: Order = {
  id: 0,
  order_id: "",
  order_date: "",
  customer_name: "",
  order_type: "Standard",
  item_name: "",
  sku: "",
  ordered_qty: 0,
  unit_rate: 0,
  total_amount: 0,
  order_status: "Pending",
  delivery_date: "",
  payment_status: "Pending",
  billing_address: "",
  shipping_address: "",
  assigned_employee: "",
  notes: "",
};

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filtered, setFiltered] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [mode, setMode] = useState("add");
  const [form, setForm] = useState<Order>(emptyForm);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  // Calculate total amount when quantity or rate changes
  useEffect(() => {
    if (mode !== "view") {
      const total = (form.ordered_qty || 0) * (form.unit_rate || 0);
      setForm(prev => ({ ...prev, total_amount: total }));
    }
  }, [form.ordered_qty, form.unit_rate, mode]);

  // ================= LOAD =================
  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URL);
      setOrders(res.data);
      setFiltered(res.data);
    } catch (error) {
      console.error("Error loading orders:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // ================= FILTER =================
  useEffect(() => {
    let data = [...orders];

    if (search) {
      const searchLower = search.toLowerCase();
      data = data.filter((o) =>
        o.order_id?.toLowerCase().includes(searchLower) ||
        o.customer_name?.toLowerCase().includes(searchLower) ||
        o.item_name?.toLowerCase().includes(searchLower) ||
        o.sku?.toLowerCase().includes(searchLower) ||
        o.assigned_employee?.toLowerCase().includes(searchLower)
      );
    }

    if (statusFilter !== "all") {
      data = data.filter((o) => o.order_status === statusFilter);
    }

    if (paymentFilter !== "all") {
      data = data.filter((o) => o.payment_status === paymentFilter);
    }

    setFiltered(data);
  }, [search, statusFilter, paymentFilter, orders]);

  // ================= EXPORT =================
  const exportToExcel = () => {
    const exportData = filtered.map((o, index) => ({
      "#": index + 1,
      "Order ID": o.order_id,
      "Order Date": o.order_date,
      "Customer Name": o.customer_name,
      "Order Type": o.order_type,
      "Item Name": o.item_name,
      "SKU": o.sku,
      "Ordered Qty": o.ordered_qty,
      "Unit Rate": o.unit_rate,
      "Total Amount": o.total_amount,
      "Order Status": o.order_status,
      "Delivery Date": o.delivery_date,
      "Payment Status": o.payment_status,
      "Assigned Employee": o.assigned_employee,
      "Notes": o.notes,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Orders");
    
    const maxWidth = exportData.reduce((w, r) => Math.max(w, r["Customer Name"]?.length || 0), 10);
    worksheet['!cols'] = [{ wch: maxWidth + 2 }];
    
    XLSX.writeFile(workbook, `orders_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // ================= ACTIONS =================
  const openAdd = () => {
    setMode("add");
    setForm({
      ...emptyForm,
      order_id: `ORD-${Date.now().toString().slice(-8)}`,
      order_date: new Date().toISOString().split("T")[0],
      delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    });
    setShowModal(true);
  };

  const openView = (row: Order) => {
    setMode("view");
    setForm(row);
    setShowModal(true);
  };

  const openEdit = (row: Order) => {
    setMode("edit");
    setSelectedId(row.id);
    setForm(row);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;
    try {
      await axios.delete(`${API_URL}${id}`);
      loadOrders();
    } catch (error) {
      console.error("Error deleting order:", error);
    }
  };

  // ================= QUICK ACTIONS =================
  const updateOrderStatus = async (id: number, newStatus: string) => {
    try {
      const order = orders.find(o => o.id === id);
      if (order) {
        await axios.put(`${API_URL}${id}`, { ...order, order_status: newStatus });
        loadOrders();
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const updatePaymentStatus = async (id: number, newStatus: string) => {
    try {
      const order = orders.find(o => o.id === id);
      if (order) {
        await axios.put(`${API_URL}${id}`, { ...order, payment_status: newStatus });
        loadOrders();
      }
    } catch (error) {
      console.error("Error updating payment status:", error);
    }
  };

  // ================= FORM =================
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm({ 
      ...form, 
      [name]: type === 'number' ? parseFloat(value) || 0 : value 
    });
  };

  const handleSave = async () => {
    try {
      const payload = {
        ...form,
        ordered_qty: Number(form.ordered_qty || 0),
        unit_rate: Number(form.unit_rate || 0),
        total_amount: Number(form.total_amount || 0),
      };

      if (mode === "add") {
        await axios.post(API_URL, payload);
      } else if (mode === "edit") {
        await axios.put(`${API_URL}${selectedId}`, payload);
      }

      setShowModal(false);
      setForm(emptyForm);
      loadOrders();
    } catch (error) {
      console.error("Error saving order:", error);
    }
  };

  // ================= RENDER =================
  return (
    <div className="orders-container">
      {/* HERO HEADER */}
      <div className="orders-hero">
        <div className="hero-left">
          <div className="hero-kicker">Inventory • Orders</div>
          <h1 className="page-title">Orders Management</h1>
          <p className="hero-subtitle">Track, filter, and manage customer orders with real-time status, payment, and assignment.</p>
          <div className="stats">
            <span className="stat-badge">Total: {orders.length}</span>
            <span className="stat-badge">Active: {orders.filter(o => o.order_status !== 'Delivered' && o.order_status !== 'Cancelled').length}</span>
            <span className="stat-badge">Pending Payment: {orders.filter(o => o.payment_status === 'Pending').length}</span>
          </div>
        </div>

        <div className="hero-actions">
          <div className="search-container">
            <Search className="search-icon" size={18} />
            <input
              className="search-input"
              placeholder="Search orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <X 
                className="clear-search" 
                size={16} 
                onClick={() => setSearch("")}
              />
            )}
          </div>

          <div className="filter-container">
            <Filter size={18} />
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="filter-container">
            <CreditCard size={18} />
            <select
              className="filter-select"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
            >
              <option value="all">All Payments</option>
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
            </select>
          </div>

          <button className="btn-export" onClick={exportToExcel}>
            <Download size={18} />
            Export Excel
          </button>

          <button className="btn-primary" onClick={openAdd}>
            <Plus size={18} />
            New Order
          </button>
        </div>
      </div>

      {/* STATS GRID */}
      <div className="orders-stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{orders.length}</div>
          <div className="stat-foot">All time</div>
        </div>
        <div className="stat-card active">
          <div className="stat-label">Active Orders</div>
          <div className="stat-value">{orders.filter(o => o.order_status !== 'Delivered' && o.order_status !== 'Cancelled').length}</div>
          <div className="stat-foot">In progress</div>
        </div>
        <div className="stat-card warning">
          <div className="stat-label">Pending Payments</div>
          <div className="stat-value">{orders.filter(o => o.payment_status === 'Pending').length}</div>
          <div className="stat-foot">Needs follow‑up</div>
        </div>
        <div className="stat-card success">
          <div className="stat-label">Total Value</div>
          <div className="stat-value">₹{orders.reduce((sum, o) => sum + (o.total_amount || 0), 0).toFixed(2)}</div>
          <div className="stat-foot">Across all orders</div>
        </div>
      </div>

      {/* TABLE CONTAINER */}
      <div className="table-container">
        <div className="table-wrapper">
          <table className="orders-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Order ID</th>
                <th>Order Date</th>
                <th>Customer</th>
                <th>Item</th>
                <th>SKU</th>
                <th>Type</th>
                <th>Qty</th>
                <th>Rate</th>
                <th>Total</th>
                <th>Status</th>
                <th>Delivery Date</th>
                <th>Payment</th>
                <th>Assigned To</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={15} className="loading-row">
                    <div className="loading-spinner"></div>
                    Loading orders...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={15} className="empty-row">
                    <div className="empty-state">
                      <Package size={48} />
                      <p>No orders found</p>
                      {search && (
                        <button 
                          className="btn-clear-search"
                          onClick={() => setSearch("")}
                        >
                          Clear search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((o, i) => (
                  <tr key={o.id} className="table-row">
                    <td className="serial">{i + 1}</td>
                    <td className="order-id">{o.order_id}</td>
                    <td className="date">{o.order_date}</td>
                    <td className="customer">
                      <div className="customer-info">
                        <strong>{o.customer_name}</strong>
                      </div>
                    </td>
                    <td className="item-name">{o.item_name}</td>
                    <td className="sku">{o.sku}</td>
                    <td>
                      <span className={`type-badge type-${o.order_type?.toLowerCase()}`}>
                        {o.order_type}
                      </span>
                    </td>
                    <td className="numeric">{o.ordered_qty}</td>
                    <td className="numeric">₹{o.unit_rate?.toFixed(2)}</td>
                    <td className="numeric amount">₹{o.total_amount?.toFixed(2)}</td>
                    <td>
                      <div className="status-container">
                        <span className={`status-badge status-${o.order_status?.toLowerCase().replace(' ', '-')}`}>
                          {o.order_status === 'Pending' && <Clock size={12} />}
                          {o.order_status === 'Processing' && <Package size={12} />}
                          {o.order_status === 'Shipped' && <Package size={12} />}
                          {o.order_status === 'Delivered' && <CheckCircle size={12} />}
                          {o.order_status === 'Cancelled' && <AlertCircle size={12} />}
                          {o.order_status}
                        </span>
                        {mode !== "view" && o.order_status !== "Delivered" && o.order_status !== "Cancelled" && (
                          <select 
                            className="quick-status"
                            value={o.order_status}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        )}
                      </div>
                    </td>
                    <td className="date">{o.delivery_date}</td>
                    <td>
                      <div className="payment-container">
                        <span className={`payment-badge payment-${o.payment_status?.toLowerCase().replace(' ', '-')}`}>
                          {o.payment_status}
                        </span>
                        {mode !== "view" && o.payment_status !== "Paid" && o.payment_status !== "Refunded" && (
                          <select 
                            className="quick-payment"
                            value={o.payment_status}
                            onChange={(e) => updatePaymentStatus(o.id, e.target.value)}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Paid">Paid</option>
                            <option value="Partially Paid">Partially Paid</option>
                            <option value="Failed">Failed</option>
                            <option value="Refunded">Refunded</option>
                          </select>
                        )}
                      </div>
                    </td>
                    <td className="assigned">
                      {o.assigned_employee ? (
                        <div className="employee-badge">
                          <User size={12} />
                          {o.assigned_employee}
                        </div>
                      ) : (
                        <span className="unassigned">Unassigned</span>
                      )}
                    </td>
                    <td className="actions">
                      <div className="action-buttons">
                        <button 
                          className="btn-action view" 
                          onClick={() => openView(o)}
                          title="View Details"
                        >
                          <Eye size={16} />
                          <span>View</span>
                        </button>
                        <button 
                          className="btn-action edit" 
                          onClick={() => openEdit(o)}
                          title="Edit Order"
                        >
                          <Edit size={16} />
                          <span>Edit</span>
                        </button>
                        <button 
                          className="btn-action delete" 
                          onClick={() => handleDelete(o.id)}
                          title="Delete Order"
                        >
                          <Trash2 size={16} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER */}
        <div className="table-footer">
          <div className="footer-info">
            Showing {filtered.length} of {orders.length} orders 
            Total Value: ₹{filtered.reduce((sum, o) => sum + (o.total_amount || 0), 0).toFixed(2)}
          </div>
          <div className="footer-actions">
            <button className="btn-secondary" onClick={exportToExcel}>
              <Download size={16} />
              Export Orders
            </button>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {mode === "add" ? "Create New Order" :
                 mode === "edit" ? "Edit Order" : "Order Details"}
              </h2>
              <button 
                className="modal-close" 
                onClick={() => setShowModal(false)}
              >
                <X size={24} />
              </button>
            </div>

            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Order ID *</label>
                  <input
                    name="order_id"
                    value={form.order_id}
                    onChange={handleChange}
                    disabled={mode === "view"}
                    placeholder="e.g., ORD-001"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Order Date *</label>
                  <input
                    name="order_date"
                    type="date"
                    value={form.order_date}
                    onChange={handleChange}
                    disabled={mode === "view"}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Customer Name *</label>
                  <input
                    name="customer_name"
                    value={form.customer_name}
                    onChange={handleChange}
                    disabled={mode === "view"}
                    placeholder="Enter customer name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Order Type</label>
                  <select
                    name="order_type"
                    value={form.order_type}
                    onChange={handleChange}
                    disabled={mode === "view"}
                  >
                    <option value="Standard">Standard</option>
                    <option value="Express">Express</option>
                    <option value="Bulk">Bulk</option>
                    <option value="Custom">Custom</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Item Name *</label>
                  <input
                    name="item_name"
                    value={form.item_name}
                    onChange={handleChange}
                    disabled={mode === "view"}
                    placeholder="Enter item name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>SKU</label>
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={handleChange}
                    disabled={mode === "view"}
                    placeholder="Stock keeping unit"
                  />
                </div>

                <div className="form-group">
                  <label>Ordered Quantity *</label>
                  <input
                    name="ordered_qty"
                    type="number"
                    value={form.ordered_qty}
                    onChange={handleChange}
                    disabled={mode === "view"}
                    min="1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Unit Rate (₹) *</label>
                  <input
                    name="unit_rate"
                    type="number"
                    step="0.01"
                    value={form.unit_rate}
                    onChange={handleChange}
                    disabled={mode === "view"}
                    min="0"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Total Amount (₹)</label>
                  <input
                    name="total_amount"
                    type="number"
                    step="0.01"
                    value={form.total_amount.toFixed(2)}
                    disabled
                    className="readonly-field"
                  />
                </div>

                <div className="form-group">
                  <label>Order Status</label>
                  <select
                    name="order_status"
                    value={form.order_status}
                    onChange={handleChange}
                    disabled={mode === "view"}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Delivery Date</label>
                  <input
                    name="delivery_date"
                    type="date"
                    value={form.delivery_date}
                    onChange={handleChange}
                    disabled={mode === "view"}
                  />
                </div>

                <div className="form-group">
                  <label>Payment Status</label>
                  <select
                    name="payment_status"
                    value={form.payment_status}
                    onChange={handleChange}
                    disabled={mode === "view"}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Partially Paid">Partially Paid</option>
                    <option value="Failed">Failed</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>

                <div className="form-group full-width">
                  <label>Billing Address</label>
                  <textarea
                    name="billing_address"
                    value={form.billing_address}
                    onChange={handleChange}
                    disabled={mode === "view"}
                    placeholder="Billing address details"
                    rows={2}
                  />
                </div>

                <div className="form-group full-width">
                  <label>Shipping Address</label>
                  <textarea
                    name="shipping_address"
                    value={form.shipping_address}
                    onChange={handleChange}
                    disabled={mode === "view"}
                    placeholder="Shipping address details"
                    rows={2}
                  />
                </div>

                <div className="form-group">
                  <label>Assigned Employee</label>
                  <input
                    name="assigned_employee"
                    value={form.assigned_employee}
                    onChange={handleChange}
                    disabled={mode === "view"}
                    placeholder="Assign to employee"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Notes</label>
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    disabled={mode === "view"}
                    placeholder="Additional notes or special instructions"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="btn-secondary" 
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              {mode !== "view" && (
                <button className="btn-primary" onClick={handleSave}>
                  {mode === "add" ? "Create Order" : "Update Order"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
