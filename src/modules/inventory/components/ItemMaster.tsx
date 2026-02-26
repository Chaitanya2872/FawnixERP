// @ts-nocheck
// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import {
//   Plus, Search, X, Eye, Edit, Trash2,
//   Package, TrendingUp, AlertCircle, Upload,
//   Download, FileSpreadsheet, TableIcon,
//   PenLine, Info, RefreshCw, Calendar,
//   Building, FileText, ChevronRight, Filter
// } from "lucide-react";
// import { parseConsolidatedInventoryFile } from "../../utils/inventoryConsolidatedParser";
// import "./ItemMaster.css";

// const API_URL = "http://127.0.0.1:8000/inventory/items/";
// const TRANSACTIONS_API_URL = "http://127.0.0.1:8000/transactions";

// const getTodayISODate = () => new Date().toISOString().split("T")[0];
// const normalizeStock = (value) => {
//   const numericValue = Number(value);
//   if (!Number.isFinite(numericValue)) return 0;
//   return Math.max(numericValue, 0);
// };

// const emptyForm = {
//   item_name: "",
//   sku: "",
//   category: "",  
//   price: 0,      
//   stock: 0,      
//   inward: 0,
//   outward: 0,
//   transaction_date: getTodayISODate(),
// };

// /* ===== MODAL WRAPPER ===== */
// function Modal({ children, onClose, width = "500px" }) {
//   return (
//     <div className="modal-overlay">
//       <div className="modal" style={{ width }}>
//         <span className="close" onClick={onClose}>×</span>
//         {children}
//       </div>
//     </div>
//   );
// }

// export default function ItemMaster() {
//   type GroupedImportItem = {
//     item_name: string;
//     inward: number;
//     outward: number;
//   };

//   const [items, setItems] = useState([]);
//   const [filtered, setFiltered] = useState([]);
//   const [search, setSearch] = useState("");
//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize, setPageSize] = useState(10);
//   const [showFilter, setShowFilter] = useState(false);
//   const [filterCategory, setFilterCategory] = useState("");
//   const [filterStockStatus, setFilterStockStatus] = useState("");
//   const [filterItemStatus, setFilterItemStatus] = useState("");
//   const [filterPriceMin, setFilterPriceMin] = useState("");
//   const [filterPriceMax, setFilterPriceMax] = useState("");

//   const [showModal, setShowModal] = useState(false);
//   const [showImportItems, setShowImportItems] = useState(false);
//   const [showImportConsumption, setShowImportConsumption] = useState(false);
//   const [showConsumeModal, setShowConsumeModal] = useState(false);
//   const [showReceiveModal, setShowReceiveModal] = useState(false);
//   const [selectedItem, setSelectedItem] = useState(null);

//   const [mode, setMode] = useState("add");
//   const [form, setForm] = useState(emptyForm);
//   const [editId, setEditId] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   // NEW STATE FOR FILE UPLOAD
//   const [importFile, setImportFile] = useState(null);
//   const [importConsumptionFile, setImportConsumptionFile] = useState(null);
//   const [uploadProgress, setUploadProgress] = useState(0);
//   const [uploading, setUploading] = useState(false);
//   const [uploadError, setUploadError] = useState("");
//   const [transactionSummary, setTransactionSummary] = useState({});
//   const [consumeForm, setConsumeForm] = useState({
//     quantity: "",
//     startDate: getTodayISODate(),
//     endDate: getTodayISODate(),
//     department: "",
//     notes: "",
//   });
//   const [receiveForm, setReceiveForm] = useState({
//     quantity: "",
//     date: getTodayISODate(),
//     supplier: "",
//     notes: "",
//   });

//   /* ================= LOAD ================= */
//   const formatDate = (value) => {
//     if (!value) return "—";
//     const dateObj = value instanceof Date ? value : new Date(value);
//     if (Number.isNaN(dateObj.getTime())) return "—";
//     return dateObj.toLocaleDateString("en-GB");
//   };

//
//   const normalizeItemFromApi = (item = {}) => {
//     const stockValue =
//       item.stock ??
//       item.current_stock ??
//       Math.max((Number(item.inward_quantity) || 0) - (Number(item.outward_quantity) || 0), 0);
//
//     return {
//       ...item,
//       stock: normalizeStock(stockValue),
//       price: parseFloat(item.price) || 0,
//       unit: item.unit || "PCS",
//       min_stock: item.min_stock || 10,
//       inward_quantity: Number(item.inward_quantity) || 0,
//       outward_quantity: Number(item.outward_quantity) || 0,
//       last_updated_date: item.last_updated_date || null,
//     };
//   };
//   const getItemTransactionSummary = (item) => {
//     const skuKey = (item?.sku || "").trim().toUpperCase();
//     if (!skuKey || !transactionSummary[skuKey]) {
//       return { inward: 0, outward: 0, outwardDate: null, lastUpdatedDate: null };
//     }
//     return transactionSummary[skuKey];
//   };

//   const buildTransactionSummary = (transactions = []) => {
//     const summary = {};

//     transactions.forEach((tx) => {
//       const skuKey = (tx?.sku || "").trim().toUpperCase();
//       if (!skuKey) return;

//       if (!summary[skuKey]) {
//         summary[skuKey] = { inward: 0, outward: 0, outwardDate: null, lastUpdatedDate: null };
//       }

//       summary[skuKey].inward += Number(tx?.received_stock) || 0;
//       summary[skuKey].outward += Number(tx?.consumed_stock) || 0;

//       if (tx?.transaction_date) {
//         const txDate = new Date(tx.transaction_date);
//         if (!Number.isNaN(txDate.getTime())) {
//           if (!summary[skuKey].lastUpdatedDate || txDate > summary[skuKey].lastUpdatedDate) {
//             summary[skuKey].lastUpdatedDate = txDate;
//           }
//           if ((Number(tx?.consumed_stock) || 0) > 0) {
//             if (!summary[skuKey].outwardDate || txDate > summary[skuKey].outwardDate) {
//               summary[skuKey].outwardDate = txDate;
//             }
//           }
//         }
//       }
//     });

//     setTransactionSummary(summary);
//   };

//   const fetchItems = async () => {
//     setLoading(true);
//     setError("");
//     try {
//       const res = await axios.get(API_URL);
//       console.log("Fetched items:", res.data);
      
//       const formattedItems = res.data.map(item => ({
//         ...item,
//         stock: normalizeStock(item.stock),
//         price: parseFloat(item.price) || 0,
//         unit: item.unit || "PCS",
//         min_stock: item.min_stock || 10,
//       }));
      
//       setItems(formattedItems);
//       setFiltered(formattedItems);

//       try {
//         const txRes = await axios.get(`${TRANSACTIONS_API_URL}/`);
//         buildTransactionSummary(Array.isArray(txRes.data) ? txRes.data : []);
//       } catch (txError) {
//         console.error("Error fetching transactions:", txError);
//         setTransactionSummary({});
//       }
//     } catch (error) {
//       console.error("Error fetching items:", error);
//       setError("Failed to load items. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchItems();
//   }, []);

//   /* ================= NEW FILE UPLOAD FUNCTION ================= */
//   const handleFileUpload = async (file, isConsumption = false) => {
//     if (!file) {
//       setUploadError("Please select a file first!");
//       return;
//     }

//     const validExtensions = [".csv", ".xlsx", ".xls"];
//     const fileExtension = "." + file.name.split(".").pop().toLowerCase();

//     if (!validExtensions.includes(fileExtension)) {
//       setUploadError("Please upload a CSV or Excel file (.csv, .xlsx, .xls)");
//       return;
//     }

//     setUploading(true);
//     setUploadProgress(0);
//     setUploadError("");

//     const formData = new FormData();
//     formData.append("file", file);
//     formData.append("uploaded_at", new Date().toISOString());

//     try {
//       if (!isConsumption) {
//         const consolidatedRows = await parseConsolidatedInventoryFile(file).catch(() => []);
//         if (consolidatedRows.length > 0) {
//           const groupedItems: Record<string, GroupedImportItem> = {};
//           consolidatedRows.forEach((row) => {
//             const key = row.product.trim().toUpperCase();
//             if (!key) return;
//             if (!groupedItems[key]) {
//               groupedItems[key] = { item_name: row.product.trim(), inward: 0, outward: 0 };
//             }
//             if (row.transactionType === "INWARD") groupedItems[key].inward += row.quantity;
//             if (row.transactionType === "OUTWARD") groupedItems[key].outward += row.quantity;
//           });

//           const existingItemsRes = await axios.get(API_URL);
//           const existingItems = Array.isArray(existingItemsRes.data) ? existingItemsRes.data : [];
//           const existingItemsMap = {};
//           existingItems.forEach((item) => {
//             const key = (item?.item_name || "").trim().toUpperCase();
//             if (key) existingItemsMap[key] = item;
//           });

//           const itemEntries = Object.values(groupedItems);
//           for (let i = 0; i < itemEntries.length; i += 1) {
//             const entry = itemEntries[i];
//             setUploadProgress(Math.round(((i + 1) * 100) / (itemEntries.length || 1)));

//             const stock = Math.max(Number(entry.inward || 0) - Number(entry.outward || 0), 0);
//             const existing = existingItemsMap[entry.item_name.trim().toUpperCase()];
//             const generatedSku = `SKU-${entry.item_name
//               .replace(/[^A-Za-z0-9]+/g, "-")
//               .replace(/^-+|-+$/g, "")
//               .toUpperCase()
//               .slice(0, 24)}`;

//             const payload = {
//               item_name: entry.item_name,
//               sku: existing?.sku || generatedSku,
//               category: existing?.category || "General",
//               price: Number(existing?.price) || 0,
//               stock,
//               status: existing?.status || "Active",
//             };

//             if (existing?.id) {
//               await axios.put(`${API_URL}${existing.id}/`, payload);
//             } else {
//               await axios.post(API_URL, payload);
//             }
//           }

//           let txSuccess = 0;
//           let txFailed = 0;
//           for (let index = 0; index < consolidatedRows.length; index += 1) {
//             const row = consolidatedRows[index];
//             const txPayload = {
//               transaction_id: `${row.transactionType === "INWARD" ? "IN" : "OUT"}_${row.date || "NA"}_${row.product}_${index + 1}`
//                 .replace(/[^A-Z0-9_]/gi, "_")
//                 .slice(0, 90),
//               item_name: row.product,
//               sku: "",
//               transaction_type: row.transactionType === "INWARD" ? "RECEIVE" : "CONSUME",
//               opening_stock: 0,
//               received_stock: row.transactionType === "INWARD" ? row.quantity : 0,
//               consumed_stock: row.transactionType === "OUTWARD" ? row.quantity : 0,
//               transaction_date: row.date || getTodayISODate(),
//               reference: row.reference || "",
//               supplier: row.party || "",
//               notes: "Imported from consolidated inventory register",
//               created_by: "admin",
//             };

//             try {
//               await axios.post(`${TRANSACTIONS_API_URL}/`, txPayload);
//               txSuccess += 1;
//             } catch (txError) {
//               txFailed += 1;
//               console.error("Transaction import failed/skipped:", txError);
//             }
//           }

//           fetchItems();
//           setShowImportItems(false);
//           setImportFile(null);
//           alert(`Import complete. Items synced: ${itemEntries.length}. Transactions imported: ${txSuccess}. Failed: ${txFailed}.`);
//           return;
//         }
//       }

//       const uploadUrl = isConsumption
//         ? "http://127.0.0.1:8000/inventory/import-consumption/"
//         : "http://127.0.0.1:8000/inventory/import-items/";

//       const response = await axios.post(uploadUrl, formData, {
//         headers: {
//           "Content-Type": "multipart/form-data",
//         },
//         onUploadProgress: (progressEvent) => {
//           if (progressEvent.total) {
//             const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
//             setUploadProgress(percentCompleted);
//           }
//         },
//       });

//       console.log("Upload successful:", response.data);
//       fetchItems();

//       if (isConsumption) {
//         setShowImportConsumption(false);
//         setImportConsumptionFile(null);
//       } else {
//         setShowImportItems(false);
//         setImportFile(null);
//       }

//       alert(`File uploaded successfully! ${response.data.message || ""}`);
//     } catch (error) {
//       console.error("Upload error:", error);

//       if (error.response?.data) {
//         setUploadError(`Upload failed: ${JSON.stringify(error.response.data)}`);
//       } else if (error.code === "ERR_NETWORK") {
//         setUploadError("Network error. Please check if the server is running.");
//       } else {
//         setUploadError("Upload failed. Please try again.");
//       }
//     } finally {
//       setUploading(false);
//       setUploadProgress(0);
//     }
//   };

//   /* ================= FILE HANDLERS ================= */
//   const handleImportFileChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       setImportFile(file);
//       setUploadError("");
//     }
//   };

//   const handleImportConsumptionFileChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       setImportConsumptionFile(file);
//       setUploadError("");
//     }
//   };

//   /* ================= FILTER ================= */
//   useEffect(() => {
//     let data = [...items];

//     // Search filter
//     if (search) {
//       data = data.filter(i =>
//         i.item_name?.toLowerCase().includes(search.toLowerCase()) ||
//         i.sku?.toLowerCase().includes(search.toLowerCase()) ||
//         i.category?.toLowerCase().includes(search.toLowerCase())
//       );
//     }

//     // Category filter
//     if (filterCategory) {
//       data = data.filter(i => i.category === filterCategory);
//     }

//     // Stock status filter
//     if (filterStockStatus) {
//       if (filterStockStatus === "low") {
//         data = data.filter(i => normalizeStock(i.stock) <= (i.min_stock || 10));
//       } else if (filterStockStatus === "normal") {
//         data = data.filter(i => normalizeStock(i.stock) > (i.min_stock || 10));
//       }
//     }

//     // Status filter
//     if (filterItemStatus) {
//       data = data.filter(i => i.status === filterItemStatus);
//     }

//     // Price range filter
//     if (filterPriceMin !== "") {
//       const min = parseFloat(filterPriceMin);
//       if (!isNaN(min)) {
//         data = data.filter(i => parseFloat(i.price) >= min);
//       }
//     }

//     if (filterPriceMax !== "") {
//       const max = parseFloat(filterPriceMax);
//       if (!isNaN(max)) {
//         data = data.filter(i => parseFloat(i.price) <= max);
//       }
//     }

//     setFiltered(data);
//     setCurrentPage(1);
//   }, [search, items, filterCategory, filterStockStatus, filterItemStatus, filterPriceMin, filterPriceMax]);

//   /* ================= STATS ================= */
//   const getStats = () => {
//     const totalItems = items.length;
//     const lowStockItems = items.filter(i => normalizeStock(i.stock) <= (i.min_stock || 10)).length;
    
//     let topStockItem = { name: "—", avgPerDay: 0 };
    
//     if (items.length > 0) {
//       const mostStock = items.reduce((prev, current) => 
//         normalizeStock(prev.stock) > normalizeStock(current.stock) ? prev : current
//       );
//       topStockItem = { 
//         name: mostStock.item_name || "—", 
//         avgPerDay: 0 
//       };
//     }

//     return { totalItems, lowStockItems, topStockItem };
//   };

//   const stats = getStats();

//   /* ================= ACTIONS ================= */
//   const openAdd = () => {
//     setMode("add");
//     setError("");
//     setForm({ 
//       ...emptyForm,
//       sku: `SKU-${items.length + 2000}`,
//       category: "General"
//     });
//     setShowModal(true);
//   };

//   const openEdit = (item) => {
//     setMode("edit");
//     setEditId(item.id);
//     setForm({
//       item_name: item.item_name || "",
//       sku: item.sku || "",
//       category: item.category || "General",
//       price: parseFloat(item.price) || 0,
//       stock: normalizeStock(item.stock),
//       inward: 0,
//       outward: 0,
//       transaction_date: getTodayISODate(),
//     });
//     setShowModal(true);
//   };

//   const openView = (item) => {
//     setMode("view");
//     setForm({
//       ...item,
//       price: parseFloat(item.price) || 0,
//       stock: normalizeStock(item.stock),
//       inward: 0,
//       outward: 0,
//       transaction_date: getTodayISODate(),
//     });
//     setShowModal(true);
//   };

//   const deleteItem = async (id) => {
//     if (!window.confirm("Are you sure you want to delete this item?")) return;
//     try {
//       await axios.delete(`${API_URL}${id}/`);
//       fetchItems();
//     } catch (error) {
//       console.error("Error deleting item:", error);
//       alert("Failed to delete item. Please try again.");
//     }
//   };

//   const saveItem = async () => {
//     setError("");
    
//     if (!form.item_name.trim()) {
//       setError("Item Name is required");
//       return;
//     }
//     if (!form.sku.trim()) {
//       setError("SKU is required");
//       return;
//     }
//     if (!form.category.trim()) {
//       setError("Category is required");
//       return;
//     }
//     if (isNaN(form.price) || form.price < 0) {
//       setError("Valid Price is required");
//       return;
//     }
//     if (isNaN(form.stock) || form.stock < 0) {
//       setError("Valid Stock quantity is required");
//       return;
//     }
//     if (mode === "add") {
//       if (isNaN(form.inward) || Number(form.inward) < 0) {
//         setError("Valid Inward quantity is required");
//         return;
//       }
//       if (isNaN(form.outward) || Number(form.outward) < 0) {
//         setError("Valid Outward quantity is required");
//         return;
//       }
//       if (!form.transaction_date) {
//         setError("Valid Date is required");
//         return;
//       }
//     }
    
//     try {
//       const dataToSend = {
//         item_name: form.item_name.trim(),
//         sku: form.sku.trim(),
//         category: form.category.trim(),
//         price: Number(form.price) || 0,
//         stock: Number(form.stock) || 0,
//         status: "Active"
//       };
      
//       console.log("Sending data:", dataToSend);
      
//       let response;
//       if (mode === "add") {
//         response = await axios.post(API_URL, dataToSend);
//         const inwardQty = Number(form.inward) || 0;
//         const outwardQty = Number(form.outward) || 0;

//         if (inwardQty > 0 || outwardQty > 0) {
//           const createdItem = response?.data || {};
//           const generatedTxnId = `ADD_${Date.now()}_${String(dataToSend.sku || "").replace(/[^A-Z0-9_]/gi, "_").slice(0, 40)}`;
//           const openingStock = Math.max((Number(form.stock) || 0) - inwardQty + outwardQty, 0);
//           const txPayload = {
//             transaction_id: generatedTxnId.slice(0, 90),
//             item_name: createdItem.item_name || dataToSend.item_name,
//             sku: createdItem.sku || dataToSend.sku,
//             transaction_type: inwardQty >= outwardQty ? "RECEIVE" : "CONSUME",
//             opening_stock: openingStock,
//             received_stock: inwardQty,
//             consumed_stock: outwardQty,
//             transaction_date: form.transaction_date || getTodayISODate(),
//             reference: "Manual add item",
//             supplier: "",
//             notes: "Created from Item Master Add form",
//             created_by: "admin",
//           };

//           try {
//             await axios.post(`${TRANSACTIONS_API_URL}/`, txPayload);
//           } catch (txError) {
//             console.error("Failed to save add-item transaction:", txError);
//           }
//         }
//       } else {
//         response = await axios.put(`${API_URL}${editId}/`, dataToSend);
//       }
      
//       console.log("Success:", response.data);
//       setShowModal(false);
//       fetchItems();
//     } catch (error) {
//       console.error("Error saving item:", error);
      
//       if (error.response?.data) {
//         if (typeof error.response.data === 'object') {
//           const errors = Object.entries(error.response.data)
//             .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
//             .join('\n');
//           setError(errors);
//         } else {
//           setError(JSON.stringify(error.response.data));
//         }
//       } else {
//         setError(error.message);
//       }
//     }
//   };

//   const openConsumeModal = (item) => {
//     setSelectedItem({ ...item, stock: normalizeStock(item?.stock) });
//     setConsumeForm({
//       quantity: "",
//       startDate: getTodayISODate(),
//       endDate: getTodayISODate(),
//       department: "",
//       notes: "",
//     });
//     setShowConsumeModal(true);
//   };

//   const openReceiveModal = (item) => {
//     setSelectedItem({ ...item, stock: normalizeStock(item?.stock) });
//     setReceiveForm({
//       quantity: "",
//       date: getTodayISODate(),
//       supplier: "",
//       notes: "",
//     });
//     setShowReceiveModal(true);
//   };

//   const handleConsumeSubmit = async () => {
//     const qty = Number(consumeForm.quantity);
//     if (!Number.isInteger(qty) || qty <= 0) {
//       alert("Please enter a valid whole number quantity");
//       return;
//     }
//     if (consumeForm.startDate > consumeForm.endDate) {
//       alert("Start date cannot be after end date");
//       return;
//     }
//     if (!selectedItem?.id) {
//       alert("No item selected");
//       return;
//     }
//     try {
//       const res = await axios.post(`${TRANSACTIONS_API_URL}/consume`, null, {
//         params: {
//           item_id: selectedItem.id,
//           quantity: qty,
//           transaction_date: consumeForm.endDate,
//           department: consumeForm.department || "",
//           notes: consumeForm.notes || "",
//         },
//       });

//       alert(res?.data?.message || `Consumed ${qty} units successfully`);
//       setShowConsumeModal(false);
//       setSelectedItem(null);
//       fetchItems();
//     } catch (error) {
//       console.error("Error recording consumption:", error);
//       const backendError = error?.response?.data?.detail;
//       if (backendError === "Insufficient stock") {
//         alert(
//           `Insufficient stock. Requested: ${qty}, Available: ${normalizeStock(selectedItem?.stock)}`
//         );
//       } else {
//         alert(backendError || "Failed to record consumption.");
//       }
//     }
//   };

//   const handleReceiveSubmit = async () => {
//     const qty = Number(receiveForm.quantity);
//     if (!Number.isInteger(qty) || qty <= 0) {
//       alert("Please enter a valid whole number quantity");
//       return;
//     }
//     if (!receiveForm.date) {
//       alert("Please select a valid date");
//       return;
//     }
//     if (!selectedItem?.id) {
//       alert("No item selected");
//       return;
//     }

//     try {
//       const res = await axios.post(`${TRANSACTIONS_API_URL}/receive`, null, {
//         params: {
//           item_id: selectedItem.id,
//           quantity: qty,
//           transaction_date: receiveForm.date,
//           supplier: receiveForm.supplier || "",
//           notes: receiveForm.notes || "",
//         },
//       });

//       alert(res?.data?.message || `Received ${qty} units successfully`);
//       setShowReceiveModal(false);
//       setSelectedItem(null);
//       fetchItems();
//     } catch (error) {
//       console.error("Error recording receipt:", error);
//       alert(error?.response?.data?.detail || "Failed to record receipt.");
//     }
//   };

//   const downloadTemplate = async () => {
//     try {
//       const response = await axios.get(`${API_URL}download`, {
//         responseType: "blob",
//       });

//       const contentDisposition = response.headers?.["content-disposition"] || "";
//       const match = contentDisposition.match(/filename="?([^"]+)"?/);
//       const filename = match?.[1] || "inventory_items.csv";

//       const blob = new Blob([response.data], { type: "text/csv" });
//       const url = window.URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = url;
//       a.download = filename;
//       a.click();
//       window.URL.revokeObjectURL(url);
//     } catch (err) {
//       console.error("Error downloading inventory:", err);
//       if (err?.response?.status === 404) {
//         alert("No inventory items found to download.");
//         return;
//       }
//       alert("Failed to download inventory data.");
//     }
//   };

//   const downloadConsumptionTemplate = () => {
//     const header = ["Item Name", "Date", "Quantity"];
//     const today = new Date().toISOString().split("T")[0];
//     const rows = [header];

//     if (items.length > 0) {
//       items.forEach(item => {
//         const name = item.item_name || item.name || "";
//         rows.push([name, today, "0"]);
//       });
//     } else {
//       rows.push(["", today, "0"]);
//     }

//     const csv = rows
//       .map(row =>
//         row
//           .map(value => `"${String(value).replace(/"/g, '""')}"`)
//           .join(",")
//       )
//       .join("\n");

//     const blob = new Blob([csv], { type: "text/csv" });
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "consumption_template.csv";
//     a.click();
//   };

//   const clearFilters = () => {
//     setFilterCategory("");
//     setFilterStockStatus("");
//     setFilterItemStatus("");
//     setFilterPriceMin("");
//     setFilterPriceMax("");
//   };

//   const getUniqueCategories = () => {
//     const categories = items.map(item => item.category).filter(Boolean);
//     return [...new Set(categories)];
//   };

//   /* ================= PAGINATION ================= */
//   const paginatedItems = filtered.slice(
//     (currentPage - 1) * pageSize,
//     currentPage * pageSize
//   );
//   const modalTransactionSummary = getItemTransactionSummary({ sku: form.sku });

//   const totalPages = Math.ceil(filtered.length / pageSize);

//   /* ================= RENDER ================= */
//   return (
//     <div className="itemmaster-container">
//       {/* Last Updated */}
//       <div className="last-updated">
//         Last updated: {new Date().toLocaleString()}
//       </div>

//       {/* Error Display */}
//       {error && (
//         <div className="error-message">
//           <AlertCircle size={16} />
//           <span>{error}</span>
//           <button onClick={() => setError("")} className="error-close">
//             <X size={14} />
//           </button>
//         </div>
//       )}

//       {/* ===== TOP SUMMARY CARDS ===== */}
//       <div className="im-summary">
//         <div className="summary-card">
//           <div className="icon blue"><Package size={20} /></div>
//           <div>
//             <div className="card-header">
//               <span style={{ fontWeight: 600 }}>Total Items</span>
//               <span title="Unique inventory items">
//                 <Info size={14} style={{ color: '#94a3b8', cursor: 'help' }} />
//               </span>
//             </div>
//             <h3>{stats.totalItems}</h3>
//             <span className="card-subtitle">Unique inventory items</span>
//           </div>
//         </div>

//         <div className="summary-card">
//           <div className="icon green"><TrendingUp size={20} /></div>
//           <div>
//             <div className="card-header">
//               <span style={{ fontWeight: 600 }}>Top Stock Item</span>
//               <span title="Item with highest stock">
//                 <Info size={14} style={{ color: '#94a3b8', cursor: 'help' }} />
//               </span>
//             </div>
//             <h3>{stats.topStockItem.name}</h3>
//             <span className="card-subtitle">Highest stock item</span>
//           </div>
//         </div>

//         <div className="summary-card">
//           <div className="icon red"><AlertCircle size={20} /></div>
//           <div>
//             <div className="card-header">
//               <span style={{ fontWeight: 600 }}>Low Stock Items</span>
//               <span title="At or below minimum level">
//                 <Info size={14} style={{ color: '#94a3b8', cursor: 'help' }} />
//               </span>
//             </div>
//             <h3>{stats.lowStockItems}</h3>
//             <span className="card-subtitle">At or below minimum level</span>
//           </div>
//         </div>
//       </div>

//       {/* ===== ACTION BAR ===== */}
//       <div className="im-actions">
//         <div className="left-actions">
//           <button className="btn primary" onClick={openAdd}>
//             <Plus size={16} /> Add Item
//           </button>
//           <button className="btn outline" onClick={fetchItems}>Refresh</button>
//           <button className="btn outline" onClick={() => setShowImportItems(true)}>
//             <TableIcon size={14} /> Import Items
//           </button>
//           <button className="btn outline" onClick={() => setShowImportConsumption(true)}>
//             <FileSpreadsheet size={14} /> Import Consumption
//           </button>
//         </div>

//         <div className="right-actions">
//           <div className="search-filter-container">
//             <div className="search-box">
//               <Search size={14} />
//               <input
//                 placeholder="Search items..."
//                 value={search}
//                 onChange={e => setSearch(e.target.value)}
//               />
//               {search && <X size={14} onClick={() => setSearch("")} className="clear-search" />}
//             </div>
//             <button 
//               className="btn outline" 
//               onClick={() => setShowFilter(!showFilter)}
//               style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
//             >
//               <Filter size={14} />
//               Filter
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* ===== FILTER DROPDOWN ===== */}
//       {showFilter && (
//         <div className="filter-dropdown">
//           <div className="filter-grid">
//             <div className="form-group">
//               <label>Category</label>
//               <select 
//                 value={filterCategory} 
//                 onChange={e => setFilterCategory(e.target.value)}
//               >
//                 <option value="">All Categories</option>
//                 {getUniqueCategories().map(cat => (
//                   <option key={cat} value={cat}>{cat}</option>
//                 ))}
//               </select>
//             </div>
//             <div className="form-group">
//               <label>Stock Status</label>
//               <select 
//                 value={filterStockStatus} 
//                 onChange={e => setFilterStockStatus(e.target.value)}
//               >
//                 <option value="">All</option>
//                 <option value="low">Low Stock</option>
//                 <option value="normal">Normal Stock</option>
//               </select>
//             </div>
//             <div className="form-group">
//               <label>Status</label>
//               <select 
//                 value={filterItemStatus} 
//                 onChange={e => setFilterItemStatus(e.target.value)}
//               >
//                 <option value="">All Status</option>
//                 <option value="Active">Active</option>
//                 <option value="Inactive">Inactive</option>
//               </select>
//             </div>
//             <div className="form-group">
//               <label>Price Range</label>
//               <div className="price-range-inputs">
//                 <input 
//                   type="number" 
//                   placeholder="Min" 
//                   value={filterPriceMin}
//                   onChange={e => setFilterPriceMin(e.target.value)}
//                 />
//                 <input 
//                   type="number" 
//                   placeholder="Max" 
//                   value={filterPriceMax}
//                   onChange={e => setFilterPriceMax(e.target.value)}
//                 />
//               </div>
//             </div>
//           </div>
//           <div className="filter-actions">
//             <button 
//               className="btn outline" 
//               onClick={clearFilters}
//             >
//               Clear
//             </button>
//             <button 
//               className="btn primary" 
//               onClick={() => setShowFilter(false)}
//             >
//               Apply Filters
//             </button>
//           </div>
//         </div>
//       )}

//       {/* ===== ITEMS CONTAINER ===== */}
//       <div className="items-container">
//         <div className="items-header">
//           <div className="items-title">
//             Items
//             <span className="items-count">{filtered.length}</span>
//           </div>
//         </div>
        
//         <div className="items-content">
//           {loading ? (
//             <div className="loading-state">
//               <div className="loading-spinner"></div>
//               <p>Loading items...</p>
//             </div>
//           ) : filtered.length === 0 ? (
//             <div className="empty-state">
//               <Package size={48} />
//               <p>No items found</p>
//               {(search || filterCategory || filterStockStatus || filterItemStatus || filterPriceMin || filterPriceMax) && (
//                 <button 
//                   onClick={() => {
//                     setSearch("");
//                     clearFilters();
//                   }}
//                   className="btn-clear-search"
//                 >
//                   Clear all filters
//                 </button>
//               )}
//             </div>
//           ) : (
//             <>
//               <table className="items-table">
//                 <thead>
//                   <tr>
//                     <th>ID</th>
//                     <th>Category</th>
//                     <th>Item Name</th>
//                     <th>SKU</th>
//                     <th>Current Stock</th>
//                     <th>Inward Quantity</th>
//                     <th>Outward Quantity</th>
//                     <th>Last Updated Date</th>
//                     <th>Price (₹)</th>
//                     <th>Actions</th>
//                     <th>Status</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {paginatedItems.map((item, index) => (
//                     <tr key={item.id} className={normalizeStock(item.stock) <= (item.min_stock || 10) ? 'low-stock' : ''}>
//                       <td>{String((currentPage - 1) * pageSize + index + 1).padStart(2, "0")}</td>
//                       <td>
//                         <span className="category-tag">
//                           {item.category || "—"}
//                         </span>
//                       </td>
//                       <td>
//                         <div className="item-name">{item.item_name}</div>
//                       </td>
//                       <td>{item.sku || "—"}</td>
//                       <td>
//                         <span className={`stock-badge ${normalizeStock(item.stock) <= (item.min_stock || 10) ? 'low' : ''}`}>
//                           {normalizeStock(item.stock)}
//                         </span>
//                       </td>
//                       <td>{getItemTransactionSummary(item).inward}</td>
//                       <td>{getItemTransactionSummary(item).outward}</td>
//                       <td>{formatDate(getItemTransactionSummary(item).lastUpdatedDate)}</td>
//                       <td>₹ {(parseFloat(item.price) || 0).toLocaleString()}</td>
//                       <td>
//                         <div className="action-buttons">
//                           <button className="icon-btn" onClick={() => openEdit(item)} title="Edit">
//                             <PenLine size={16} />
//                           </button>
//                           <button className="icon-btn" onClick={() => openView(item)} title="View">
//                             <Eye size={16} />
//                           </button>
//                           <button className="icon-btn delete" onClick={() => deleteItem(item.id)} title="Delete">
//                             <Trash2 size={16} />
//                           </button>
//                           <button 
//                             className="circle-btn consume" 
//                             onClick={() => openConsumeModal(item)}
//                             title="Consume"
//                           >
//                             C
//                           </button>
//                           <button 
//                             className="circle-btn receive" 
//                             onClick={() => openReceiveModal(item)}
//                             title="Receive"
//                           >
//                             R
//                           </button>
//                         </div>
//                       </td>
//                       <td>
//                         <span className={`status-badge ${item.status === 'Active' ? 'active' : 'inactive'}`}>
//                           {item.status || "Active"}
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>

//               {/* ===== PAGINATION ===== */}
//               {filtered.length > 0 && (
//                 <div className="pagination">
//                   <button 
//                     onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
//                     disabled={currentPage === 1}
//                   >
//                     ← Previous
//                   </button>
                  
//                   <div className="page-numbers">
//                     {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//                       let pageNum;
//                       if (totalPages <= 5) {
//                         pageNum = i + 1;
//                       } else if (currentPage <= 3) {
//                         pageNum = i + 1;
//                       } else if (currentPage >= totalPages - 2) {
//                         pageNum = totalPages - 4 + i;
//                       } else {
//                         pageNum = currentPage - 2 + i;
//                       }
                      
//                       if (pageNum > totalPages) return null;
                      
//                       return (
//                         <button
//                           key={pageNum}
//                           onClick={() => setCurrentPage(pageNum)}
//                           className={currentPage === pageNum ? 'active' : ''}
//                         >
//                           {pageNum}
//                         </button>
//                       );
//                     })}
                    
//                     {totalPages > 5 && currentPage < totalPages - 2 && (
//                       <>
//                         <span>...</span>
//                         <button onClick={() => setCurrentPage(totalPages)}>
//                           {totalPages}
//                         </button>
//                       </>
//                     )}
//                   </div>
                  
//                   <button 
//                     onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
//                     disabled={currentPage === totalPages}
//                   >
//                     Next →
//                   </button>
                  
//                   <select 
//                     value={pageSize} 
//                     onChange={e => {
//                       setPageSize(Number(e.target.value));
//                       setCurrentPage(1);
//                     }}
//                     className="page-size-select"
//                   >
//                     <option value="5">5 / page</option>
//                     <option value="10">10 / page</option>
//                     <option value="20">20 / page</option>
//                     <option value="50">50 / page</option>
//                   </select>
//                 </div>
//               )}
//             </>
//           )}
//         </div>
//       </div>

//       {/* ===== ADD / EDIT / VIEW MODAL ===== */}
//       {showModal && (
//         <Modal onClose={() => setShowModal(false)} width="800px">
//           <h3>
//             {mode === "add" ? "Add Item" : 
//              mode === "edit" ? "Edit Item" : "Item Details"}
//           </h3>

//           {/* Modal Error Display */}
//           {error && (
//             <div className="modal-error">
//               <AlertCircle size={16} />
//               <span>{error}</span>
//             </div>
//           )}

//           <div className="form-grid">
//             <div className="form-group">
//               <label>Item Name *</label>
//               <input 
//                 disabled={mode === "view"} 
//                 value={form.item_name}
//                 onChange={e => setForm({ ...form, item_name: e.target.value })} 
//                 placeholder="Enter item name"
//               />
//             </div>

//             <div className="form-group">
//               <label>SKU *</label>
//               <input 
//                 disabled={mode === "view"} 
//                 value={form.sku}
//                 onChange={e => setForm({ ...form, sku: e.target.value })} 
//                 placeholder="Enter SKU"
//               />
//             </div>

//             <div className="form-group">
//               <label>Category *</label>
//               <input 
//                 disabled={mode === "view"} 
//                 value={form.category}
//                 onChange={e => setForm({ ...form, category: e.target.value })} 
//                 placeholder="Enter category (required)"
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Price (₹) *</label>
//               <input 
//                 type="number" 
//                 disabled={mode === "view"} 
//                 value={form.price}
//                 onChange={e => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} 
//                 placeholder="Enter price"
//                 min="0"
//                 step="0.01"
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Current Stock *</label>
//               <input 
//                 type="number" 
//                 disabled={mode === "view"} 
//                 value={form.stock}
//                 onChange={e => setForm({ ...form, stock: parseInt(e.target.value) || 0 })} 
//                 placeholder="Enter stock quantity"
//                 min="0"
//                 required
//               />
//             </div>

//             {mode === "add" ? (
//               <>
//                 <div className="form-group">
//                   <label>Inward Quantity</label>
//                   <input
//                     type="number"
//                     value={form.inward}
//                     min="0"
//                     onChange={e => setForm({ ...form, inward: parseInt(e.target.value) || 0 })}
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Outward Quantity</label>
//                   <input
//                     type="number"
//                     value={form.outward}
//                     min="0"
//                     onChange={e => setForm({ ...form, outward: parseInt(e.target.value) || 0 })}
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Date</label>
//                   <input
//                     type="date"
//                     value={form.transaction_date || getTodayISODate()}
//                     onChange={e => setForm({ ...form, transaction_date: e.target.value })}
//                   />
//                 </div>
//               </>
//             ) : (
//               <>
//                 <div className="form-group">
//                   <label>Inward Quantity</label>
//                   <input
//                     type="number"
//                     value={modalTransactionSummary.inward || 0}
//                     disabled
//                     readOnly
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Outward Quantity</label>
//                   <input
//                     type="number"
//                     value={modalTransactionSummary.outward || 0}
//                     disabled
//                     readOnly
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Last Updated Date</label>
//                   <input
//                     type="text"
//                     value={formatDate(modalTransactionSummary.lastUpdatedDate)}
//                     disabled
//                     readOnly
//                   />
//                 </div>
//               </>
//             )}
//           </div>

//           <div className="modal-actions">
//             <button className="secondary" onClick={() => {
//               setShowModal(false);
//               setError("");
//             }}>
//               Cancel
//             </button>
//             {mode !== "view" && (
//               <button className="primary" onClick={saveItem}>
//                 {mode === "add" ? "Save Item" : "Update Item"}
//               </button>
//             )}
//           </div>
//         </Modal>
//       )}

//       {/* ===== CONSUME MODAL ===== */}
//       {showConsumeModal && selectedItem && (
//         <Modal onClose={() => setShowConsumeModal(false)} width="500px">
//           <div className="consume-modal-header">
//             <div className="modal-icon consume">
//               <AlertCircle size={20} />
//             </div>
//             <div className="modal-header-content">
//               <h3>Record Consumption</h3>
//               <p>{selectedItem.item_name}</p>
//             </div>
//           </div>

//           <div className="quantity-grid">
//             <div className="quantity-box">
//               <h4>Current Quantity</h4>
//               <p>{normalizeStock(selectedItem?.stock)} {selectedItem.unit || "units"}</p>
//             </div>
//             <div className="quantity-box">
//               <h4>Transaction Quantity</h4>
//               <p>{consumeForm.quantity || 0} {selectedItem.unit || "units"}</p>
//             </div>
//             <div className="quantity-box">
//               <h4>Projected Quantity</h4>
//               <p>
//                 {Math.max(normalizeStock(selectedItem?.stock) - (Number(consumeForm.quantity) || 0), 0)} {selectedItem.unit || "units"}
//               </p>
//             </div>
//           </div>

//           <div className="modal-form-group">
//             <label><span className="required">*</span> Quantity</label>
//             <div className="quantity-input-group">
//               <input
//                 type="number"
//                 id="consumeQuantity"
//                 placeholder="Enter quantity"
//                 min="0"
//                 step="1"
//                 value={consumeForm.quantity}
//                 onChange={(e) => setConsumeForm({ ...consumeForm, quantity: e.target.value })}
//               />
//               <div className="unit-display">
//                 {selectedItem.unit || "units"}
//               </div>
//             </div>
//           </div>

//           <div className="modal-form-group">
//             <label><span className="required">*</span> Date Range</label>
//             <div className="date-range-inputs">
//               <input
//                 type="date"
//                 value={consumeForm.startDate}
//                 onChange={(e) => setConsumeForm({ ...consumeForm, startDate: e.target.value })}
//               />
//               <div className="date-separator">
//                 <ChevronRight size={16} />
//               </div>
//               <input
//                 type="date"
//                 value={consumeForm.endDate}
//                 onChange={(e) => setConsumeForm({ ...consumeForm, endDate: e.target.value })}
//               />
//             </div>
//           </div>

//           <div className="modal-form-group">
//             <label>Department</label>
//             <select
//               value={consumeForm.department}
//               onChange={(e) => setConsumeForm({ ...consumeForm, department: e.target.value })}
//             >
//               <option value="">Department (optional)</option>
//               <option value="Production">Production</option>
//               <option value="Maintenance">Maintenance</option>
//               <option value="Quality">Quality Control</option>
//               <option value="R&D">Research & Development</option>
//               <option value="Other">Other</option>
//             </select>
//           </div>

//           <div className="modal-form-group">
//             <label>Notes</label>
//             <textarea
//               placeholder="Additional notes (optional)"
//               value={consumeForm.notes}
//               onChange={(e) => setConsumeForm({ ...consumeForm, notes: e.target.value })}
//             />
//           </div>

//           <div className="modal-actions">
//             <button 
//               className="secondary"
//               onClick={() => {
//                 setShowConsumeModal(false);
//                 setSelectedItem(null);
//               }}
//             >
//               Cancel
//             </button>
//             <button 
//               className="primary"
//               onClick={handleConsumeSubmit}
//             >
//               Record Consumption
//             </button>
//           </div>
//         </Modal>
//       )}

//       {/* ===== RECEIVE MODAL ===== */}
//       {showReceiveModal && selectedItem && (
//         <Modal onClose={() => setShowReceiveModal(false)} width="500px">
//           <div className="consume-modal-header">
//             <div className="modal-icon receive">
//               <Package size={20} />
//             </div>
//             <div className="modal-header-content">
//               <h3>Receive Stock</h3>
//               <p>{selectedItem.item_name}</p>
//             </div>
//           </div>

//           <div className="quantity-grid">
//             <div className="quantity-box">
//               <h4>Current Quantity</h4>
//               <p>{normalizeStock(selectedItem?.stock)} {selectedItem.unit || "units"}</p>
//             </div>
//             <div className="quantity-box">
//               <h4>Received Quantity</h4>
//               <p>{receiveForm.quantity || 0} {selectedItem.unit || "units"}</p>
//             </div>
//             <div className="quantity-box">
//               <h4>Projected Quantity</h4>
//               <p>{normalizeStock(selectedItem?.stock) + (Number(receiveForm.quantity) || 0)} {selectedItem.unit || "units"}</p>
//             </div>
//           </div>

//           <div className="modal-form-group">
//             <label><span className="required">*</span> Quantity</label>
//             <div className="quantity-input-group">
//               <input
//                 type="number"
//                 id="receiveQuantity"
//                 placeholder="Enter quantity"
//                 min="0"
//                 step="1"
//                 value={receiveForm.quantity}
//                 onChange={(e) => setReceiveForm({ ...receiveForm, quantity: e.target.value })}
//               />
//               <div className="unit-display">
//                 {selectedItem.unit || "units"}
//               </div>
//             </div>
//           </div>

//           <div className="modal-form-group">
//             <label><span className="required">*</span> Date</label>
//             <input
//               type="date"
//               value={receiveForm.date}
//               onChange={(e) => setReceiveForm({ ...receiveForm, date: e.target.value })}
//             />
//           </div>

//           <div className="modal-form-group">
//             <label>Supplier</label>
//             <input
//               type="text"
//               placeholder="Supplier name (optional)"
//               value={receiveForm.supplier}
//               onChange={(e) => setReceiveForm({ ...receiveForm, supplier: e.target.value })}
//             />
//           </div>

//           <div className="modal-form-group">
//             <label>Notes</label>
//             <textarea
//               placeholder="Additional notes (optional)"
//               value={receiveForm.notes}
//               onChange={(e) => setReceiveForm({ ...receiveForm, notes: e.target.value })}
//             />
//           </div>

//           <div className="modal-actions">
//             <button 
//               className="secondary"
//               onClick={() => {
//                 setShowReceiveModal(false);
//                 setSelectedItem(null);
//               }}
//             >
//               Cancel
//             </button>
//             <button 
//               className="primary"
//               onClick={handleReceiveSubmit}
//             >
//               Receive Stock
//             </button>
//           </div>
//         </Modal>
//       )}

//       {/* ===== IMPORT ITEMS MODAL (FIXED) ===== */}
//       {showImportItems && (
//         <Modal onClose={() => {
//           setShowImportItems(false);
//           setImportFile(null);
//           setUploadError("");
//         }} width="500px">
//           <h3>
//             <TableIcon size={20} /> Import Items
//           </h3>
          
//           <div className="import-instructions">
//             <p>Download the current inventory data, update it, and upload it.</p>
//           </div>
          
//           <div className="import-section">
//             <label>Step 1: Download Current Data</label>
//             <button 
//               className="btn outline full-width" 
//               onClick={downloadTemplate}
//               disabled={uploading}
//             >
//               <Download size={16} /> Download Excel (Real Data)
//             </button>
//           </div>
          
//           <div className="import-section">
//             <label>Step 2: Upload File</label>
//             <input 
//               type="file" 
//               accept=".csv,.xlsx,.xls" 
//               className="file-input" 
//               onChange={handleImportFileChange}
//               disabled={uploading}
//             />
//             {importFile && (
//               <div className="file-info">
//                 <FileText size={14} />
//                 <span>{importFile.name} ({(importFile.size / 1024).toFixed(1)} KB)</span>
//                 <button 
//                   onClick={() => setImportFile(null)} 
//                   className="file-remove"
//                   disabled={uploading}
//                 >
//                   <X size={12} />
//                 </button>
//               </div>
//             )}
//             <p className="hint">Supports CSV, Excel (.xlsx, .xls) formats</p>
//           </div>
          
//           {/* Progress Bar */}
//           {uploading && (
//             <div className="upload-progress">
//               <div className="progress-bar">
//                 <div 
//                   className="progress-fill" 
//                   style={{ width: `${uploadProgress}%` }}
//                 ></div>
//               </div>
//               <span className="progress-text">{uploadProgress}%</span>
//             </div>
//           )}
          
//           {/* Error Display */}
//           {uploadError && (
//             <div className="upload-error">
//               <AlertCircle size={14} />
//               <span>{uploadError}</span>
//             </div>
//           )}
          
//           <div className="modal-actions">
//             <button 
//               className="secondary" 
//               onClick={() => {
//                 setShowImportItems(false);
//                 setImportFile(null);
//                 setUploadError("");
//               }}
//               disabled={uploading}
//             >
//               Cancel
//             </button>
//             <button 
//               className="primary" 
//               onClick={() => handleFileUpload(importFile, false)}
//               disabled={!importFile || uploading}
//             >
//               {uploading ? (
//                 <>
//                   <RefreshCw size={14} className="spinning" />
//                   Uploading...
//                 </>
//               ) : (
//                 <>
//                   <Upload size={14} />
//                   Upload Items
//                 </>
//               )}
//             </button>
//           </div>
//         </Modal>
//       )}

//       {/* ===== IMPORT CONSUMPTION MODAL (FIXED) ===== */}
//       {showImportConsumption && (
//         <Modal onClose={() => {
//           setShowImportConsumption(false);
//           setImportConsumptionFile(null);
//           setUploadError("");
//         }} width="700px">
//           <h3>
//             <FileSpreadsheet size={20} /> Import Consumption
//           </h3>
          
//           <div className="import-instructions info-box">
//             <strong>Important:</strong> Items must exist before importing consumption records.
//           </div>
          
//           <div className="import-section">
//             <label>Step 1: Download Template</label>
//             <button 
//               className="btn outline full-width" 
//               onClick={downloadConsumptionTemplate}
//               disabled={uploading}
//             >
//               <Download size={16} /> Download Consumption Template
//             </button>
//             <p className="hint">Excel file with sample consumption records</p>
//           </div>
          
//           <div className="divider"></div>
          
//           <div className="import-section">
//             <label>Step 2: Select File</label>
//             <input 
//               type="file" 
//               accept=".csv,.xlsx,.xls" 
//               className="file-input" 
//               onChange={handleImportConsumptionFileChange}
//               disabled={uploading}
//             />
//             {importConsumptionFile && (
//               <div className="file-info">
//                 <FileText size={14} />
//                 <span>{importConsumptionFile.name} ({(importConsumptionFile.size / 1024).toFixed(1)} KB)</span>
//                 <button 
//                   onClick={() => setImportConsumptionFile(null)} 
//                   className="file-remove"
//                   disabled={uploading}
//                 >
//                   <X size={12} />
//                 </button>
//               </div>
//             )}
//           </div>
          
//           <div className="requirements-box">
//             <h4>📋 File Requirements:</h4>
//             <p><strong>Supported Formats:</strong></p>
//             <ul>
//               <li><strong>WIDE Format:</strong> One row per item, dates as column headers</li>
//               <li><strong>TALL Format:</strong> One row per item per date</li>
//             </ul>
//           </div>
          
//           {/* Progress Bar */}
//           {uploading && (
//             <div className="upload-progress">
//               <div className="progress-bar">
//                 <div 
//                   className="progress-fill" 
//                   style={{ width: `${uploadProgress}%` }}
//                 ></div>
//               </div>
//               <span className="progress-text">{uploadProgress}%</span>
//             </div>
//           )}
          
//           {/* Error Display */}
          
//           {uploadError && (
//             <div className="upload-error">
//               <AlertCircle size={14} />
//               <span>{uploadError}</span>
//             </div>
//           )}
          
//           <div className="modal-actions">
//             <button 
//               className="secondary" 
//               onClick={() => {
//                 setShowImportConsumption(false);
//                 setImportConsumptionFile(null);
//                 setUploadError("");
//               }}
//               disabled={uploading}
//             >
//               Cancel
//             </button>
//             <button 
//               className="primary" 
//               onClick={() => handleFileUpload(importConsumptionFile, true)}
//               disabled={!importConsumptionFile || uploading}
//             >
//               {uploading ? (
//                 <>
//                   <RefreshCw size={14} className="spinning" />
//                   Uploading...
//                 </>
//               ) : (
//                 <>
//                   <Upload size={14} />
//                   Upload
//                 </>
//               )}
//             </button>
//           </div>
//         </Modal>
//       )}
//     </div>
//   );
// }

import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus, Search, X, Eye, Edit, Trash2,
  Package, TrendingUp, AlertCircle, Upload,
  Download, FileSpreadsheet, TableIcon,
  PenLine, Info, RefreshCw, Calendar,
  Building, FileText, ChevronRight, Filter
} from "lucide-react";
import { parseConsolidatedInventoryFile } from "../../utils/inventoryConsolidatedParser";
import {
  INVENTORY_IMPORT_CONSUMPTION_API,
  INVENTORY_IMPORT_ITEMS_API,
  INVENTORY_ITEMS_API,
  TRANSACTIONS_API,
} from "../api";
import "./ItemMaster.css";

const API_URL = INVENTORY_ITEMS_API;
const TRANSACTIONS_API_URL = TRANSACTIONS_API;

const getTodayISODate = () => new Date().toISOString().split("T")[0];
const normalizeStock = (value) => {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 0;
  return Math.max(numericValue, 0);
};

const emptyForm = {
  item_name: "",
  sku: "",
  category: "",  
  price: 0,      
  stock: 0,      
  inward: 0,
  outward: 0,
  transaction_date: getTodayISODate(),
};

/* ===== MODAL WRAPPER ===== */
function Modal({ children, onClose, width = "500px" }) {
  return (
    <div className="modal-overlay">
      <div className="modal" style={{ width }}>
        <span className="close" onClick={onClose}>×</span>
        {children}
      </div>
    </div>
  );
}

export default function ItemMaster() {
  type GroupedImportItem = {
    item_name: string;
    inward: number;
    outward: number;
  };

  const [items, setItems] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showFilter, setShowFilter] = useState(false);
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStockStatus, setFilterStockStatus] = useState("");
  const [filterItemStatus, setFilterItemStatus] = useState("");
  const [filterPriceMin, setFilterPriceMin] = useState("");
  const [filterPriceMax, setFilterPriceMax] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [showImportItems, setShowImportItems] = useState(false);
  const [showImportConsumption, setShowImportConsumption] = useState(false);
  const [showConsumeModal, setShowConsumeModal] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const [mode, setMode] = useState("add");
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // NEW STATE FOR FILE UPLOAD
  const [importFile, setImportFile] = useState(null);
  const [importConsumptionFile, setImportConsumptionFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [transactionSummary, setTransactionSummary] = useState({});
  const [consumeForm, setConsumeForm] = useState({
    quantity: "",
    startDate: getTodayISODate(),
    endDate: getTodayISODate(),
    department: "",
    notes: "",
  });
  const [receiveForm, setReceiveForm] = useState({
    quantity: "",
    date: getTodayISODate(),
    supplier: "",
    notes: "",
  });

  /* ================= LOAD ================= */
  const formatDate = (value) => {
    if (!value) return "—";
    const dateObj = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(dateObj.getTime())) return "—";
    return dateObj.toLocaleDateString("en-GB");
  };
  const normalizeItemFromApi = (item = {}) => {
    const stockValue =
      item.stock ??
      item.current_stock ??
      Math.max((Number(item.inward_quantity) || 0) - (Number(item.outward_quantity) || 0), 0);

    return {
      ...item,
      stock: normalizeStock(stockValue),
      price: parseFloat(item.price) || 0,
      unit: item.unit || "PCS",
      min_stock: item.min_stock || 10,
      inward_quantity: Number(item.inward_quantity) || 0,
      outward_quantity: Number(item.outward_quantity) || 0,
      last_updated_date: item.last_updated_date || null,
    };
  };
  const getItemTransactionSummary = (item) => {
    const skuKey = (item?.sku || "").trim().toUpperCase();
    if (!skuKey || !transactionSummary[skuKey]) {
      return { inward: 0, outward: 0, outwardDate: null, lastUpdatedDate: null };
    }
    return transactionSummary[skuKey];
  };

  const buildTransactionSummary = (transactions = []) => {
    const summary = {};

    transactions.forEach((tx) => {
      const skuKey = (tx?.sku || "").trim().toUpperCase();
      if (!skuKey) return;

      if (!summary[skuKey]) {
        summary[skuKey] = { inward: 0, outward: 0, outwardDate: null, lastUpdatedDate: null };
      }

      summary[skuKey].inward += Number(tx?.received_stock) || 0;
      summary[skuKey].outward += Number(tx?.consumed_stock) || 0;

      if (tx?.transaction_date) {
        const txDate = new Date(tx.transaction_date);
        if (!Number.isNaN(txDate.getTime())) {
          if (!summary[skuKey].lastUpdatedDate || txDate > summary[skuKey].lastUpdatedDate) {
            summary[skuKey].lastUpdatedDate = txDate;
          }
          if ((Number(tx?.consumed_stock) || 0) > 0) {
            if (!summary[skuKey].outwardDate || txDate > summary[skuKey].outwardDate) {
              summary[skuKey].outwardDate = txDate;
            }
          }
        }
      }
    });

    setTransactionSummary(summary);
  };

  const fetchItems = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(API_URL);
      console.log("Fetched items:", res.data);
      
      const formattedItems = (Array.isArray(res.data) ? res.data : []).map(normalizeItemFromApi);
      
      setItems(formattedItems);
      setFiltered(formattedItems);

      try {
        const txRes = await axios.get(`${TRANSACTIONS_API_URL}/`);
        buildTransactionSummary(Array.isArray(txRes.data) ? txRes.data : []);
      } catch (txError) {
        console.error("Error fetching transactions:", txError);
        setTransactionSummary({});
      }
    } catch (error) {
      console.error("Error fetching items:", error);
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const isDevProxyBackendDown =
          import.meta.env.DEV &&
          status === 500 &&
          typeof error.config?.url === "string" &&
          error.config.url.startsWith("/inventory/");

        if (!error.response || isDevProxyBackendDown) {
          setError(`Unable to reach API: ${API_URL}. Start backend or set VITE_API_URL.`);
        } else {
          setError(`Items API error (${status}).`);
        }
      } else {
        setError("Failed to load items. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  /* ================= NEW FILE UPLOAD FUNCTION ================= */
  const handleFileUpload = async (file, isConsumption = false) => {
    if (!file) {
      setUploadError("Please select a file first!");
      return;
    }

    const validExtensions = [".csv", ".xlsx", ".xls"];
    const fileExtension = "." + file.name.split(".").pop().toLowerCase();

    if (!validExtensions.includes(fileExtension)) {
      setUploadError("Please upload a CSV or Excel file (.csv, .xlsx, .xls)");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadError("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("uploaded_at", new Date().toISOString());

    try {
      if (!isConsumption) {
        const consolidatedRows = await parseConsolidatedInventoryFile(file).catch(() => []);
        if (consolidatedRows.length > 0) {
          const groupedItems: Record<string, GroupedImportItem> = {};
          consolidatedRows.forEach((row) => {
            const key = row.product.trim().toUpperCase();
            if (!key) return;
            if (!groupedItems[key]) {
              groupedItems[key] = { item_name: row.product.trim(), inward: 0, outward: 0 };
            }
            if (row.transactionType === "INWARD") groupedItems[key].inward += row.quantity;
            if (row.transactionType === "OUTWARD") groupedItems[key].outward += row.quantity;
          });

          const existingItemsRes = await axios.get(API_URL);
          const existingItems = Array.isArray(existingItemsRes.data) ? existingItemsRes.data : [];
          const existingItemsMap = {};
          existingItems.forEach((item) => {
            const key = (item?.item_name || "").trim().toUpperCase();
            if (key) existingItemsMap[key] = item;
          });

          const itemEntries = Object.values(groupedItems);
          for (let i = 0; i < itemEntries.length; i += 1) {
            const entry = itemEntries[i];
            setUploadProgress(Math.round(((i + 1) * 100) / (itemEntries.length || 1)));

            const stock = Math.max(Number(entry.inward || 0) - Number(entry.outward || 0), 0);
            const existing = existingItemsMap[entry.item_name.trim().toUpperCase()];
            const generatedSku = `SKU-${entry.item_name
              .replace(/[^A-Za-z0-9]+/g, "-")
              .replace(/^-+|-+$/g, "")
              .toUpperCase()
              .slice(0, 24)}`;

            const payload = {
              item_name: entry.item_name,
              sku: existing?.sku || generatedSku,
              category: existing?.category || "General",
              price: Number(existing?.price) || 0,
              stock,
              status: existing?.status || "Active",
            };

            if (existing?.id) {
              await axios.put(`${API_URL}${existing.id}/`, payload);
            } else {
              await axios.post(API_URL, payload);
            }
          }

          let txSuccess = 0;
          let txFailed = 0;
          for (let index = 0; index < consolidatedRows.length; index += 1) {
            const row = consolidatedRows[index];
            const txPayload = {
              transaction_id: `${row.transactionType === "INWARD" ? "IN" : "OUT"}_${row.date || "NA"}_${row.product}_${index + 1}`
                .replace(/[^A-Z0-9_]/gi, "_")
                .slice(0, 90),
              item_name: row.product,
              sku: "",
              transaction_type: row.transactionType === "INWARD" ? "RECEIVE" : "CONSUME",
              opening_stock: 0,
              received_stock: row.transactionType === "INWARD" ? row.quantity : 0,
              consumed_stock: row.transactionType === "OUTWARD" ? row.quantity : 0,
              transaction_date: row.date || getTodayISODate(),
              reference: row.reference || "",
              supplier: row.party || "",
              notes: "Imported from consolidated inventory register",
              created_by: "admin",
            };

            try {
              await axios.post(`${TRANSACTIONS_API_URL}/`, txPayload);
              txSuccess += 1;
            } catch (txError) {
              txFailed += 1;
              console.error("Transaction import failed/skipped:", txError);
            }
          }

          fetchItems();
          setShowImportItems(false);
          setImportFile(null);
          alert(`Import complete. Items synced: ${itemEntries.length}. Transactions imported: ${txSuccess}. Failed: ${txFailed}.`);
          return;
        }
      }

      const uploadUrl = isConsumption
        ? INVENTORY_IMPORT_CONSUMPTION_API
        : INVENTORY_IMPORT_ITEMS_API;

      const response = await axios.post(uploadUrl, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        },
      });

      console.log("Upload successful:", response.data);
      fetchItems();

      if (isConsumption) {
        setShowImportConsumption(false);
        setImportConsumptionFile(null);
      } else {
        setShowImportItems(false);
        setImportFile(null);
      }

      alert(`File uploaded successfully! ${response.data.message || ""}`);
    } catch (error) {
      console.error("Upload error:", error);

      if (error.response?.data) {
        setUploadError(`Upload failed: ${JSON.stringify(error.response.data)}`);
      } else if (error.code === "ERR_NETWORK") {
        setUploadError("Network error. Please check if the server is running.");
      } else {
        setUploadError("Upload failed. Please try again.");
      }
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  /* ================= FILE HANDLERS ================= */
  const handleImportFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImportFile(file);
      setUploadError("");
    }
  };

  const handleImportConsumptionFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImportConsumptionFile(file);
      setUploadError("");
    }
  };

  /* ================= FILTER ================= */
  useEffect(() => {
    let data = [...items];

    // Search filter
    if (search) {
      data = data.filter(i =>
        i.item_name?.toLowerCase().includes(search.toLowerCase()) ||
        i.sku?.toLowerCase().includes(search.toLowerCase()) ||
        i.category?.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Category filter
    if (filterCategory) {
      data = data.filter(i => i.category === filterCategory);
    }

    // Stock status filter
    if (filterStockStatus) {
      if (filterStockStatus === "low") {
        data = data.filter(i => normalizeStock(i.stock) <= (i.min_stock || 10));
      } else if (filterStockStatus === "normal") {
        data = data.filter(i => normalizeStock(i.stock) > (i.min_stock || 10));
      }
    }

    // Status filter
    if (filterItemStatus) {
      data = data.filter(i => i.status === filterItemStatus);
    }

    // Price range filter
    if (filterPriceMin !== "") {
      const min = parseFloat(filterPriceMin);
      if (!isNaN(min)) {
        data = data.filter(i => parseFloat(i.price) >= min);
      }
    }

    if (filterPriceMax !== "") {
      const max = parseFloat(filterPriceMax);
      if (!isNaN(max)) {
        data = data.filter(i => parseFloat(i.price) <= max);
      }
    }

    setFiltered(data);
    setCurrentPage(1);
  }, [search, items, filterCategory, filterStockStatus, filterItemStatus, filterPriceMin, filterPriceMax]);

  /* ================= STATS ================= */
  const getStats = () => {
    const totalItems = items.length;
    const lowStockItems = items.filter(i => normalizeStock(i.stock) <= (i.min_stock || 10)).length;
    
    let topStockItem = { name: "—", avgPerDay: 0 };
    
    if (items.length > 0) {
      const mostStock = items.reduce((prev, current) => 
        normalizeStock(prev.stock) > normalizeStock(current.stock) ? prev : current
      );
      topStockItem = { 
        name: mostStock.item_name || "—", 
        avgPerDay: 0 
      };
    }

    return { totalItems, lowStockItems, topStockItem };
  };

  const stats = getStats();

  /* ================= ACTIONS ================= */
  const openAdd = () => {
    setMode("add");
    setError("");
    setForm({ 
      ...emptyForm,
      sku: `SKU-${items.length + 2000}`,
      category: "General"
    });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setMode("edit");
    setEditId(item.id);
    setForm({
      item_name: item.item_name || "",
      sku: item.sku || "",
      category: item.category || "General",
      price: parseFloat(item.price) || 0,
      stock: normalizeStock(item.stock),
      inward: 0,
      outward: 0,
      transaction_date: getTodayISODate(),
    });
    setShowModal(true);
  };

  const openView = (item) => {
    setMode("view");
    setForm({
      ...item,
      price: parseFloat(item.price) || 0,
      stock: normalizeStock(item.stock),
      inward: 0,
      outward: 0,
      transaction_date: getTodayISODate(),
    });
    setShowModal(true);
  };

  const deleteItem = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await axios.delete(`${API_URL}${id}/`);
      fetchItems();
    } catch (error) {
      console.error("Error deleting item:", error);
      alert("Failed to delete item. Please try again.");
    }
  };

  const saveItem = async () => {
    setError("");
    
    if (!form.item_name.trim()) {
      setError("Item Name is required");
      return;
    }
    if (!form.sku.trim()) {
      setError("SKU is required");
      return;
    }
    if (!form.category.trim()) {
      setError("Category is required");
      return;
    }
    if (isNaN(form.price) || form.price < 0) {
      setError("Valid Price is required");
      return;
    }
    if (isNaN(form.stock) || form.stock < 0) {
      setError("Valid Stock quantity is required");
      return;
    }
    if (mode === "add") {
      if (isNaN(form.inward) || Number(form.inward) < 0) {
        setError("Valid Inward quantity is required");
        return;
      }
      if (isNaN(form.outward) || Number(form.outward) < 0) {
        setError("Valid Outward quantity is required");
        return;
      }
      if (!form.transaction_date) {
        setError("Valid Date is required");
        return;
      }
    }
    
    try {
      const dataToSend = {
        item_name: form.item_name.trim(),
        sku: form.sku.trim(),
        category: form.category.trim(),
        price: Number(form.price) || 0,
        stock: Number(form.stock) || 0,
        status: "Active"
      };
      
      console.log("Sending data:", dataToSend);
      
      let response;
      if (mode === "add") {
        response = await axios.post(API_URL, dataToSend);
        const inwardQty = Number(form.inward) || 0;
        const outwardQty = Number(form.outward) || 0;

        if (inwardQty > 0 || outwardQty > 0) {
          const createdItem = response?.data || {};
          const generatedTxnId = `ADD_${Date.now()}_${String(dataToSend.sku || "").replace(/[^A-Z0-9_]/gi, "_").slice(0, 40)}`;
          const openingStock = Math.max((Number(form.stock) || 0) - inwardQty + outwardQty, 0);
          const txPayload = {
            transaction_id: generatedTxnId.slice(0, 90),
            item_name: createdItem.item_name || dataToSend.item_name,
            sku: createdItem.sku || dataToSend.sku,
            transaction_type: inwardQty >= outwardQty ? "RECEIVE" : "CONSUME",
            opening_stock: openingStock,
            received_stock: inwardQty,
            consumed_stock: outwardQty,
            transaction_date: form.transaction_date || getTodayISODate(),
            reference: "Manual add item",
            supplier: "",
            notes: "Created from Item Master Add form",
            created_by: "admin",
          };

          try {
            await axios.post(`${TRANSACTIONS_API_URL}/`, txPayload);
          } catch (txError) {
            console.error("Failed to save add-item transaction:", txError);
          }
        }
      } else {
        response = await axios.put(`${API_URL}${editId}/`, dataToSend);
      }
      
      console.log("Success:", response.data);
      setShowModal(false);
      fetchItems();
    } catch (error) {
      console.error("Error saving item:", error);
      
      if (error.response?.data) {
        if (typeof error.response.data === 'object') {
          const errors = Object.entries(error.response.data)
            .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
            .join('\n');
          setError(errors);
        } else {
          setError(JSON.stringify(error.response.data));
        }
      } else {
        setError(error.message);
      }
    }
  };

  const openConsumeModal = (item) => {
    setSelectedItem({ ...item, stock: normalizeStock(item?.stock) });
    setConsumeForm({
      quantity: "",
      startDate: getTodayISODate(),
      endDate: getTodayISODate(),
      department: "",
      notes: "",
    });
    setShowConsumeModal(true);
  };

  const openReceiveModal = (item) => {
    setSelectedItem({ ...item, stock: normalizeStock(item?.stock) });
    setReceiveForm({
      quantity: "",
      date: getTodayISODate(),
      supplier: "",
      notes: "",
    });
    setShowReceiveModal(true);
  };

  const handleConsumeSubmit = async () => {
    const qty = Number(consumeForm.quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      alert("Please enter a valid whole number quantity");
      return;
    }
    if (consumeForm.startDate > consumeForm.endDate) {
      alert("Start date cannot be after end date");
      return;
    }
    if (!selectedItem?.id) {
      alert("No item selected");
      return;
    }
    try {
      const res = await axios.post(`${TRANSACTIONS_API_URL}/consume`, null, {
        params: {
          item_id: selectedItem.id,
          quantity: qty,
          transaction_date: consumeForm.endDate,
          department: consumeForm.department || "",
          notes: consumeForm.notes || "",
        },
      });

      alert(res?.data?.message || `Consumed ${qty} units successfully`);
      setShowConsumeModal(false);
      setSelectedItem(null);
      fetchItems();
    } catch (error) {
      console.error("Error recording consumption:", error);
      const backendError = error?.response?.data?.detail;
      if (backendError === "Insufficient stock") {
        alert(
          `Insufficient stock. Requested: ${qty}, Available: ${normalizeStock(selectedItem?.stock)}`
        );
      } else {
        alert(backendError || "Failed to record consumption.");
      }
    }
  };

  const handleReceiveSubmit = async () => {
    const qty = Number(receiveForm.quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      alert("Please enter a valid whole number quantity");
      return;
    }
    if (!receiveForm.date) {
      alert("Please select a valid date");
      return;
    }
    if (!selectedItem?.id) {
      alert("No item selected");
      return;
    }

    try {
      const res = await axios.post(`${TRANSACTIONS_API_URL}/receive`, null, {
        params: {
          item_id: selectedItem.id,
          quantity: qty,
          transaction_date: receiveForm.date,
          supplier: receiveForm.supplier || "",
          notes: receiveForm.notes || "",
        },
      });

      alert(res?.data?.message || `Received ${qty} units successfully`);
      setShowReceiveModal(false);
      setSelectedItem(null);
      fetchItems();
    } catch (error) {
      console.error("Error recording receipt:", error);
      alert(error?.response?.data?.detail || "Failed to record receipt.");
    }
  };

  const downloadTemplate = async () => {
    try {
      const response = await axios.get(`${API_URL}download`, {
        responseType: "blob",
      });

      const contentDisposition = response.headers?.["content-disposition"] || "";
      const match = contentDisposition.match(/filename="?([^"]+)"?/);
      const filename = match?.[1] || "inventory_items.csv";

      const blob = new Blob([response.data], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading inventory:", err);
      if (err?.response?.status === 404) {
        alert("No inventory items found to download.");
        return;
      }
      alert("Failed to download inventory data.");
    }
  };

  const downloadConsumptionTemplate = () => {
    const header = ["Item Name", "Date", "Quantity"];
    const today = new Date().toISOString().split("T")[0];
    const rows = [header];

    if (items.length > 0) {
      items.forEach(item => {
        const name = item.item_name || item.name || "";
        rows.push([name, today, "0"]);
      });
    } else {
      rows.push(["", today, "0"]);
    }

    const csv = rows
      .map(row =>
        row
          .map(value => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "consumption_template.csv";
    a.click();
  };

  const clearFilters = () => {
    setFilterCategory("");
    setFilterStockStatus("");
    setFilterItemStatus("");
    setFilterPriceMin("");
    setFilterPriceMax("");
  };

  const getUniqueCategories = () => {
    const categories = items.map(item => item.category).filter(Boolean);
    return [...new Set(categories)];
  };

  /* ================= PAGINATION ================= */
  const paginatedItems = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );
  const modalTransactionSummary = getItemTransactionSummary({ sku: form.sku });

  const totalPages = Math.ceil(filtered.length / pageSize);

  /* ================= RENDER ================= */
  return (
    <div className="itemmaster-container">
      {/* Last Updated */}
      <div className="last-updated">
        Last updated: {new Date().toLocaleString()}
      </div>

      {/* Error Display */}
      {error && (
        <div className="error-message">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button onClick={() => setError("")} className="error-close">
            <X size={14} />
          </button>
        </div>
      )}

      {/* ===== TOP SUMMARY CARDS ===== */}
      <div className="im-summary">
        <div className="summary-card">
          <div className="icon blue"><Package size={20} /></div>
          <div>
            <div className="card-header">
              <span style={{ fontWeight: 600 }}>Total Items</span>
              <span title="Unique inventory items">
                <Info size={14} style={{ color: '#94a3b8', cursor: 'help' }} />
              </span>
            </div>
            <h3>{stats.totalItems}</h3>
            <span className="card-subtitle">Unique inventory items</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="icon green"><TrendingUp size={20} /></div>
          <div>
            <div className="card-header">
              <span style={{ fontWeight: 600 }}>Top Stock Item</span>
              <span title="Item with highest stock">
                <Info size={14} style={{ color: '#94a3b8', cursor: 'help' }} />
              </span>
            </div>
            <h3>{stats.topStockItem.name}</h3>
            <span className="card-subtitle">Highest stock item</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="icon red"><AlertCircle size={20} /></div>
          <div>
            <div className="card-header">
              <span style={{ fontWeight: 600 }}>Low Stock Items</span>
              <span title="At or below minimum level">
                <Info size={14} style={{ color: '#94a3b8', cursor: 'help' }} />
              </span>
            </div>
            <h3>{stats.lowStockItems}</h3>
            <span className="card-subtitle">At or below minimum level</span>
          </div>
        </div>
      </div>

      {/* ===== ACTION BAR ===== */}
      <div className="im-actions">
        <div className="left-actions">
          <button className="btn primary" onClick={openAdd}>
            <Plus size={16} /> Add Item
          </button>
          <button className="btn outline" onClick={fetchItems}>Refresh</button>
          <button className="btn outline" onClick={() => setShowImportItems(true)}>
            <TableIcon size={14} /> Import Items
          </button>
          <button className="btn outline" onClick={() => setShowImportConsumption(true)}>
            <FileSpreadsheet size={14} /> Import Consumption
          </button>
        </div>

        <div className="right-actions">
          <div className="search-filter-container">
            <div className="search-box">
              <Search size={14} />
              <input
                placeholder="Search items..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && <X size={14} onClick={() => setSearch("")} className="clear-search" />}
            </div>
            <button 
              className="btn outline" 
              onClick={() => setShowFilter(!showFilter)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Filter size={14} />
              Filter
            </button>
          </div>
        </div>
      </div>

      {/* ===== FILTER DROPDOWN ===== */}
      {showFilter && (
        <div className="filter-dropdown">
          <div className="filter-grid">
            <div className="form-group">
              <label>Category</label>
              <select 
                value={filterCategory} 
                onChange={e => setFilterCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {getUniqueCategories().map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Stock Status</label>
              <select 
                value={filterStockStatus} 
                onChange={e => setFilterStockStatus(e.target.value)}
              >
                <option value="">All</option>
                <option value="low">Low Stock</option>
                <option value="normal">Normal Stock</option>
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select 
                value={filterItemStatus} 
                onChange={e => setFilterItemStatus(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="form-group">
              <label>Price Range</label>
              <div className="price-range-inputs">
                <input 
                  type="number" 
                  placeholder="Min" 
                  value={filterPriceMin}
                  onChange={e => setFilterPriceMin(e.target.value)}
                />
                <input 
                  type="number" 
                  placeholder="Max" 
                  value={filterPriceMax}
                  onChange={e => setFilterPriceMax(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="filter-actions">
            <button 
              className="btn outline" 
              onClick={clearFilters}
            >
              Clear
            </button>
            <button 
              className="btn primary" 
              onClick={() => setShowFilter(false)}
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* ===== ITEMS CONTAINER ===== */}
      <div className="items-container">
        <div className="items-header">
          <div className="items-title">
            Items
            <span className="items-count">{filtered.length}</span>
          </div>
        </div>
        
        <div className="items-content">
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading items...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <Package size={48} />
              <p>No items found</p>
              {(search || filterCategory || filterStockStatus || filterItemStatus || filterPriceMin || filterPriceMax) && (
                <button 
                  onClick={() => {
                    setSearch("");
                    clearFilters();
                  }}
                  className="btn-clear-search"
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <>
              <table className="items-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Category</th>
                    <th>Item Name</th>
                    <th>SKU</th>
                    <th>Current Stock</th>
                    <th>Inward Quantity</th>
                    <th>Outward Quantity</th>
                    <th>Last Updated Date</th>
                    <th>Price (₹)</th>
                    <th>Actions</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedItems.map((item, index) => (
                    <tr key={item.id} className={normalizeStock(item.stock) <= (item.min_stock || 10) ? 'low-stock' : ''}>
                      <td>{String((currentPage - 1) * pageSize + index + 1).padStart(2, "0")}</td>
                      <td>
                        <span className="category-tag">
                          {item.category || "—"}
                        </span>
                      </td>
                      <td>
                        <div className="item-name">{item.item_name}</div>
                      </td>
                      <td>{item.sku || "—"}</td>
                      <td>
                        <span className={`stock-badge ${normalizeStock(item.stock) <= (item.min_stock || 10) ? 'low' : ''}`}>
                          {normalizeStock(item.stock)}
                        </span>
                      </td>
                      <td>{getItemTransactionSummary(item).inward}</td>
                      <td>{getItemTransactionSummary(item).outward}</td>
                      <td>{formatDate(getItemTransactionSummary(item).lastUpdatedDate)}</td>
                      <td>₹ {(parseFloat(item.price) || 0).toLocaleString()}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="icon-btn" onClick={() => openEdit(item)} title="Edit">
                            <PenLine size={16} />
                          </button>
                          <button className="icon-btn" onClick={() => openView(item)} title="View">
                            <Eye size={16} />
                          </button>
                          <button className="icon-btn delete" onClick={() => deleteItem(item.id)} title="Delete">
                            <Trash2 size={16} />
                          </button>
                          <button 
                            className="circle-btn consume" 
                            onClick={() => openConsumeModal(item)}
                            title="Consume"
                          >
                            C
                          </button>
                          <button 
                            className="circle-btn receive" 
                            onClick={() => openReceiveModal(item)}
                            title="Receive"
                          >
                            R
                          </button>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${item.status === 'Active' ? 'active' : 'inactive'}`}>
                          {item.status || "Active"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* ===== PAGINATION ===== */}
              {filtered.length > 0 && (
                <div className="pagination">
                  <button 
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    ← Previous
                  </button>
                  
                  <div className="page-numbers">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      if (pageNum > totalPages) return null;
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={currentPage === pageNum ? 'active' : ''}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    
                    {totalPages > 5 && currentPage < totalPages - 2 && (
                      <>
                        <span>...</span>
                        <button onClick={() => setCurrentPage(totalPages)}>
                          {totalPages}
                        </button>
                      </>
                    )}
                  </div>
                  
                  <button 
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Next →
                  </button>
                  
                  <select 
                    value={pageSize} 
                    onChange={e => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="page-size-select"
                  >
                    <option value="5">5 / page</option>
                    <option value="10">10 / page</option>
                    <option value="20">20 / page</option>
                    <option value="50">50 / page</option>
                  </select>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* ===== ADD / EDIT / VIEW MODAL ===== */}
      {showModal && (
        <Modal onClose={() => setShowModal(false)} width="800px">
          <h3>
            {mode === "add" ? "Add Item" : 
             mode === "edit" ? "Edit Item" : "Item Details"}
          </h3>

          {/* Modal Error Display */}
          {error && (
            <div className="modal-error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label>Item Name *</label>
              <input 
                disabled={mode === "view"} 
                value={form.item_name}
                onChange={e => setForm({ ...form, item_name: e.target.value })} 
                placeholder="Enter item name"
              />
            </div>

            <div className="form-group">
              <label>SKU *</label>
              <input 
                disabled={mode === "view"} 
                value={form.sku}
                onChange={e => setForm({ ...form, sku: e.target.value })} 
                placeholder="Enter SKU"
              />
            </div>

            <div className="form-group">
              <label>Category *</label>
              <input 
                disabled={mode === "view"} 
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })} 
                placeholder="Enter category (required)"
                required
              />
            </div>

            <div className="form-group">
              <label>Price (₹) *</label>
              <input 
                type="number" 
                disabled={mode === "view"} 
                value={form.price}
                onChange={e => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} 
                placeholder="Enter price"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label>Current Stock *</label>
              <input 
                type="number" 
                disabled={mode === "view"} 
                value={form.stock}
                onChange={e => setForm({ ...form, stock: parseInt(e.target.value) || 0 })} 
                placeholder="Enter stock quantity"
                min="0"
                required
              />
            </div>

            {mode === "add" ? (
              <>
                <div className="form-group">
                  <label>Inward Quantity</label>
                  <input
                    type="number"
                    value={form.inward}
                    min="0"
                    onChange={e => setForm({ ...form, inward: parseInt(e.target.value) || 0 })}
                  />
                </div>

                <div className="form-group">
                  <label>Outward Quantity</label>
                  <input
                    type="number"
                    value={form.outward}
                    min="0"
                    onChange={e => setForm({ ...form, outward: parseInt(e.target.value) || 0 })}
                  />
                </div>

                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    value={form.transaction_date || getTodayISODate()}
                    onChange={e => setForm({ ...form, transaction_date: e.target.value })}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label>Inward Quantity</label>
                  <input
                    type="number"
                    value={modalTransactionSummary.inward || 0}
                    disabled
                    readOnly
                  />
                </div>

                <div className="form-group">
                  <label>Outward Quantity</label>
                  <input
                    type="number"
                    value={modalTransactionSummary.outward || 0}
                    disabled
                    readOnly
                  />
                </div>

                <div className="form-group">
                  <label>Last Updated Date</label>
                  <input
                    type="text"
                    value={formatDate(modalTransactionSummary.lastUpdatedDate)}
                    disabled
                    readOnly
                  />
                </div>
              </>
            )}
          </div>

          <div className="modal-actions">
            <button className="secondary" onClick={() => {
              setShowModal(false);
              setError("");
            }}>
              Cancel
            </button>
            {mode !== "view" && (
              <button className="primary" onClick={saveItem}>
                {mode === "add" ? "Save Item" : "Update Item"}
              </button>
            )}
          </div>
        </Modal>
      )}

      {/* ===== CONSUME MODAL ===== */}
      {showConsumeModal && selectedItem && (
        <Modal onClose={() => setShowConsumeModal(false)} width="500px">
          <div className="consume-modal-header">
            <div className="modal-icon consume">
              <AlertCircle size={20} />
            </div>
            <div className="modal-header-content">
              <h3>Record Consumption</h3>
              <p>{selectedItem.item_name}</p>
            </div>
          </div>

          <div className="quantity-grid">
            <div className="quantity-box">
              <h4>Current Quantity</h4>
              <p>{normalizeStock(selectedItem?.stock)} {selectedItem.unit || "units"}</p>
            </div>
            <div className="quantity-box">
              <h4>Transaction Quantity</h4>
              <p>{consumeForm.quantity || 0} {selectedItem.unit || "units"}</p>
            </div>
            <div className="quantity-box">
              <h4>Projected Quantity</h4>
              <p>
                {Math.max(normalizeStock(selectedItem?.stock) - (Number(consumeForm.quantity) || 0), 0)} {selectedItem.unit || "units"}
              </p>
            </div>
          </div>

          <div className="modal-form-group">
            <label><span className="required">*</span> Quantity</label>
            <div className="quantity-input-group">
              <input
                type="number"
                id="consumeQuantity"
                placeholder="Enter quantity"
                min="0"
                step="1"
                value={consumeForm.quantity}
                onChange={(e) => setConsumeForm({ ...consumeForm, quantity: e.target.value })}
              />
              <div className="unit-display">
                {selectedItem.unit || "units"}
              </div>
            </div>
          </div>

          <div className="modal-form-group">
            <label><span className="required">*</span> Date Range</label>
            <div className="date-range-inputs">
              <input
                type="date"
                value={consumeForm.startDate}
                onChange={(e) => setConsumeForm({ ...consumeForm, startDate: e.target.value })}
              />
              <div className="date-separator">
                <ChevronRight size={16} />
              </div>
              <input
                type="date"
                value={consumeForm.endDate}
                onChange={(e) => setConsumeForm({ ...consumeForm, endDate: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-form-group">
            <label>Department</label>
            <select
              value={consumeForm.department}
              onChange={(e) => setConsumeForm({ ...consumeForm, department: e.target.value })}
            >
              <option value="">Department (optional)</option>
              <option value="Production">Production</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Quality">Quality Control</option>
              <option value="R&D">Research & Development</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="modal-form-group">
            <label>Notes</label>
            <textarea
              placeholder="Additional notes (optional)"
              value={consumeForm.notes}
              onChange={(e) => setConsumeForm({ ...consumeForm, notes: e.target.value })}
            />
          </div>

          <div className="modal-actions">
            <button 
              className="secondary"
              onClick={() => {
                setShowConsumeModal(false);
                setSelectedItem(null);
              }}
            >
              Cancel
            </button>
            <button 
              className="primary"
              onClick={handleConsumeSubmit}
            >
              Record Consumption
            </button>
          </div>
        </Modal>
      )}

      {/* ===== RECEIVE MODAL ===== */}
      {showReceiveModal && selectedItem && (
        <Modal onClose={() => setShowReceiveModal(false)} width="500px">
          <div className="consume-modal-header">
            <div className="modal-icon receive">
              <Package size={20} />
            </div>
            <div className="modal-header-content">
              <h3>Receive Stock</h3>
              <p>{selectedItem.item_name}</p>
            </div>
          </div>

          <div className="quantity-grid">
            <div className="quantity-box">
              <h4>Current Quantity</h4>
              <p>{normalizeStock(selectedItem?.stock)} {selectedItem.unit || "units"}</p>
            </div>
            <div className="quantity-box">
              <h4>Received Quantity</h4>
              <p>{receiveForm.quantity || 0} {selectedItem.unit || "units"}</p>
            </div>
            <div className="quantity-box">
              <h4>Projected Quantity</h4>
              <p>{normalizeStock(selectedItem?.stock) + (Number(receiveForm.quantity) || 0)} {selectedItem.unit || "units"}</p>
            </div>
          </div>

          <div className="modal-form-group">
            <label><span className="required">*</span> Quantity</label>
            <div className="quantity-input-group">
              <input
                type="number"
                id="receiveQuantity"
                placeholder="Enter quantity"
                min="0"
                step="1"
                value={receiveForm.quantity}
                onChange={(e) => setReceiveForm({ ...receiveForm, quantity: e.target.value })}
              />
              <div className="unit-display">
                {selectedItem.unit || "units"}
              </div>
            </div>
          </div>

          <div className="modal-form-group">
            <label><span className="required">*</span> Date</label>
            <input
              type="date"
              value={receiveForm.date}
              onChange={(e) => setReceiveForm({ ...receiveForm, date: e.target.value })}
            />
          </div>

          <div className="modal-form-group">
            <label>Supplier</label>
            <input
              type="text"
              placeholder="Supplier name (optional)"
              value={receiveForm.supplier}
              onChange={(e) => setReceiveForm({ ...receiveForm, supplier: e.target.value })}
            />
          </div>

          <div className="modal-form-group">
            <label>Notes</label>
            <textarea
              placeholder="Additional notes (optional)"
              value={receiveForm.notes}
              onChange={(e) => setReceiveForm({ ...receiveForm, notes: e.target.value })}
            />
          </div>

          <div className="modal-actions">
            <button 
              className="secondary"
              onClick={() => {
                setShowReceiveModal(false);
                setSelectedItem(null);
              }}
            >
              Cancel
            </button>
            <button 
              className="primary"
              onClick={handleReceiveSubmit}
            >
              Receive Stock
            </button>
          </div>
        </Modal>
      )}

      {/* ===== IMPORT ITEMS MODAL (FIXED) ===== */}
      {showImportItems && (
        <Modal onClose={() => {
          setShowImportItems(false);
          setImportFile(null);
          setUploadError("");
        }} width="500px">
          <h3>
            <TableIcon size={20} /> Import Items
          </h3>
          
          <div className="import-instructions">
            <p>Download the current inventory data, update it, and upload it.</p>
          </div>
          
          <div className="import-section">
            <label>Step 1: Download Current Data</label>
            <button 
              className="btn outline full-width" 
              onClick={downloadTemplate}
              disabled={uploading}
            >
              <Download size={16} /> Download Excel (Real Data)
            </button>
          </div>
          
          <div className="import-section">
            <label>Step 2: Upload File</label>
            <input 
              type="file" 
              accept=".csv,.xlsx,.xls" 
              className="file-input" 
              onChange={handleImportFileChange}
              disabled={uploading}
            />
            {importFile && (
              <div className="file-info">
                <FileText size={14} />
                <span>{importFile.name} ({(importFile.size / 1024).toFixed(1)} KB)</span>
                <button 
                  onClick={() => setImportFile(null)} 
                  className="file-remove"
                  disabled={uploading}
                >
                  <X size={12} />
                </button>
              </div>
            )}
            <p className="hint">Supports CSV, Excel (.xlsx, .xls) formats</p>
          </div>
          
          {/* Progress Bar */}
          {uploading && (
            <div className="upload-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <span className="progress-text">{uploadProgress}%</span>
            </div>
          )}
          
          {/* Error Display */}
          {uploadError && (
            <div className="upload-error">
              <AlertCircle size={14} />
              <span>{uploadError}</span>
            </div>
          )}
          
          <div className="modal-actions">
            <button 
              className="secondary" 
              onClick={() => {
                setShowImportItems(false);
                setImportFile(null);
                setUploadError("");
              }}
              disabled={uploading}
            >
              Cancel
            </button>
            <button 
              className="primary" 
              onClick={() => handleFileUpload(importFile, false)}
              disabled={!importFile || uploading}
            >
              {uploading ? (
                <>
                  <RefreshCw size={14} className="spinning" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={14} />
                  Upload Items
                </>
              )}
            </button>
          </div>
        </Modal>
      )}

      {/* ===== IMPORT CONSUMPTION MODAL (FIXED) ===== */}
      {showImportConsumption && (
        <Modal onClose={() => {
          setShowImportConsumption(false);
          setImportConsumptionFile(null);
          setUploadError("");
        }} width="700px">
          <h3>
            <FileSpreadsheet size={20} /> Import Consumption
          </h3>
          
          <div className="import-instructions info-box">
            <strong>Important:</strong> Items must exist before importing consumption records.
          </div>
          
          <div className="import-section">
            <label>Step 1: Download Template</label>
            <button 
              className="btn outline full-width" 
              onClick={downloadConsumptionTemplate}
              disabled={uploading}
            >
              <Download size={16} /> Download Consumption Template
            </button>
            <p className="hint">Excel file with sample consumption records</p>
          </div>
          
          <div className="divider"></div>
          
          <div className="import-section">
            <label>Step 2: Select File</label>
            <input 
              type="file" 
              accept=".csv,.xlsx,.xls" 
              className="file-input" 
              onChange={handleImportConsumptionFileChange}
              disabled={uploading}
            />
            {importConsumptionFile && (
              <div className="file-info">
                <FileText size={14} />
                <span>{importConsumptionFile.name} ({(importConsumptionFile.size / 1024).toFixed(1)} KB)</span>
                <button 
                  onClick={() => setImportConsumptionFile(null)} 
                  className="file-remove"
                  disabled={uploading}
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>
          
          <div className="requirements-box">
            <h4>📋 File Requirements:</h4>
            <p><strong>Supported Formats:</strong></p>
            <ul>
              <li><strong>WIDE Format:</strong> One row per item, dates as column headers</li>
              <li><strong>TALL Format:</strong> One row per item per date</li>
            </ul>
          </div>
          
          {/* Progress Bar */}
          {uploading && (
            <div className="upload-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <span className="progress-text">{uploadProgress}%</span>
            </div>
          )}
          
          {/* Error Display */}
          
          {uploadError && (
            <div className="upload-error">
              <AlertCircle size={14} />
              <span>{uploadError}</span>
            </div>
          )}
          
          <div className="modal-actions">
            <button 
              className="secondary" 
              onClick={() => {
                setShowImportConsumption(false);
                setImportConsumptionFile(null);
                setUploadError("");
              }}
              disabled={uploading}
            >
              Cancel
            </button>
            <button 
              className="primary" 
              onClick={() => handleFileUpload(importConsumptionFile, true)}
              disabled={!importConsumptionFile || uploading}
            >
              {uploading ? (
                <>
                  <RefreshCw size={14} className="spinning" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={14} />
                  Upload
                </>
              )}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}


