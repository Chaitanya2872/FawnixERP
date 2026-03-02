// @ts-nocheck
// import React, { useEffect, useState } from "react";
// import { FiPlus } from "react-icons/fi";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer
// } from "recharts";
// import { Search, Filter, X, Download, Upload, Package, TrendingUp, AlertCircle, CheckCircle, Tag, Eye, PenLine, Trash2 } from "lucide-react";
// import * as XLSX from "xlsx";
// import { parseConsolidatedInventoryFile } from "../../utils/inventoryConsolidatedParser";
// import "./Transactions.css";

// const API_URL = "http://127.0.0.1:8000/transactions/";
// const ITEMS_API_URL = "http://127.0.0.1:8000/inventory/items/";

// /* ================= EMPTY FORM ================= */
// const emptyForm = {
//   id: null,
//   transaction_id: "",
//   item_name: "",
//   sku: "",
//   transaction_type: "RECEIVE",
//   opening_stock: 0,
//   received_stock: 0,
//   consumed_stock: 0,
//   transaction_date: new Date().toISOString().split("T")[0],
//   reference: "",
//   supplier: "",
//   notes: "",
//   created_by: "admin"
// };

// const Transactions = () => {
//   const [transactions, setTransactions] = useState([]);
//   const [filtered, setFiltered] = useState([]);
//   const [showModal, setShowModal] = useState(false);
//   const [mode, setMode] = useState("add");
//   const [form, setForm] = useState(emptyForm);
//   const [items, setItems] = useState([]);

//   const [fromDate, setFromDate] = useState("");
//   const [toDate, setToDate] = useState("");
//   const [search, setSearch] = useState("");
//   const [typeFilter, setTypeFilter] = useState("all");
//   const [loading, setLoading] = useState(true);

//   const getDisplayTxnType = (txnType) => {
//     const normalized = String(txnType || "").toUpperCase();
//     if (normalized === "OPENING") return "OPENING";
//     if (normalized === "IN" || normalized === "RECEIVE") return "INWARD";
//     if (normalized === "OUT" || normalized === "CONSUME") return "OUTWARD";
//     if (normalized === "CLOSING") return "CLOSING";
//     return normalized || "-";
//   };

//   const getClosingValue = (t) =>
//     (Number(t?.opening_stock) || 0) +
//     (Number(t?.received_stock) || 0) -
//     (Number(t?.consumed_stock) || 0);

//   /* ================= FUNCTIONS ================= */
//   const extractModules = (itemName) => {
//     if (!itemName) return "-";
    
//     const moduleMatch = itemName.match(/\((\d+)\s*MODULE\)/i);
//     if (moduleMatch && moduleMatch[1]) {
//       return `${moduleMatch[1]} MODULE`;
//     }
    
//     return "-";
//   };

//   const getSkuOrModules = (item) => {
//     if (item.sku && item.sku !== "-" && item.sku.trim() !== "") {
//       return item.sku;
//     }
//     return extractModules(item.item_name);
//   };

//   /* ================= LOAD ================= */
//   useEffect(() => {
//     loadTransactions();
//     loadItems();
//   }, []);

//   const loadTransactions = async () => {
//     setLoading(true);
//     try {
//       const res = await fetch(API_URL);
//       if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
//       const data = await res.json();
//       setTransactions(data);
//       setFiltered(data);
//     } catch (error) {
//       console.error("Error loading transactions:", error);
//       alert("Failed to load transactions. Please check the server.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const loadItems = async () => {
//     try {
//       const res = await fetch(ITEMS_API_URL);
//       if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
//       const data = await res.json();
//       setItems(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Error loading items:", error);
//       setItems([]);
//     }
//   };

//   /* ================= FILTER ================= */
//   useEffect(() => {
//     let data = [...transactions];
    
//     if (search) {
//       const searchLower = search.toLowerCase();
//       data = data.filter(t =>
//         t.item_name?.toLowerCase().includes(searchLower) ||
//         t.transaction_id?.toLowerCase().includes(searchLower) ||
//         (t.sku && t.sku.toLowerCase().includes(searchLower)) ||
//         extractModules(t.item_name).toLowerCase().includes(searchLower) ||
//         t.reference?.toLowerCase().includes(searchLower) ||
//         t.supplier?.toLowerCase().includes(searchLower)
//       );
//     }
    
//     if (typeFilter !== "all") {
//       if (typeFilter === "OPENING") {
//         data = data.filter((t) => getDisplayTxnType(t.transaction_type) === "OPENING");
//       } else if (typeFilter === "INWARD") {
//         data = data.filter((t) => getDisplayTxnType(t.transaction_type) === "INWARD");
//       } else if (typeFilter === "OUTWARD") {
//         data = data.filter((t) => getDisplayTxnType(t.transaction_type) === "OUTWARD");
//       } else if (typeFilter === "CLOSING") {
//         data = data.filter((t) => getClosingValue(t) !== 0);
//       }
//     }
    
//     if (fromDate) {
//       data = data.filter(t => new Date(t.transaction_date) >= new Date(fromDate));
//     }
//     if (toDate) {
//       data = data.filter(t => new Date(t.transaction_date) <= new Date(toDate));
//     }
    
//     setFiltered(data);
//   }, [search, typeFilter, fromDate, toDate, transactions]);

//   /* ================= EXPORT ================= */
//   const exportToExcel = () => {
//     const exportData = filtered.map((item, index) => ({
//       "#": index + 1,
//       "Transaction ID": item.transaction_id,
//       "Item Name": item.item_name,
//       "SKU": getSkuOrModules(item),
//       "Type": item.transaction_type,
//       "Opening Stock": item.opening_stock || 0,
//       "Received Stock": item.received_stock || 0,
//       "Consumed Stock": item.consumed_stock || 0,
//       "Closing Stock": closing(item),
//       "Date": item.transaction_date?.split("T")[0],
//       "Reference": item.reference || "",
//       "Supplier": item.supplier || "",
//       "Notes": item.notes || "",
//       "Created By": item.created_by || "admin"
//     }));

//     const worksheet = XLSX.utils.json_to_sheet(exportData);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");
    
//     const maxWidth = exportData.reduce((w, r) => Math.max(w, r["Item Name"]?.length || 0), 10);
//     worksheet['!cols'] = [{ wch: maxWidth + 2 }];
    
//     XLSX.writeFile(workbook, `transactions_${new Date().toISOString().split('T')[0]}.xlsx`);
//   };

//   /* ================= IMPORT ================= */
//   const importFromExcel = () => {
//     const fileInput = document.createElement('input');
//     fileInput.type = 'file';
//     fileInput.accept = '.xlsx,.xls,.csv';
    
//     fileInput.onchange = async (e: Event) => {
//       const input = e.target as HTMLInputElement | null;
//       const file = input?.files?.[0];
//       if (!file) return;
      
//       try {
//         const consolidatedRows = await parseConsolidatedInventoryFile(file).catch(() => []);
//         if (consolidatedRows.length > 0) {
//           const confirmed = window.confirm(
//             `Found ${consolidatedRows.length} consolidated transactions. Import them into Transactions?`
//           );
//           if (!confirmed) return;

//           let successCount = 0;
//           let errorCount = 0;

//           for (const row of consolidatedRows) {
//             try {
//               const baseTxnId = `${row.transactionType === "INWARD" ? "IN" : "OUT"}_${row.date || "NA"}_${row.product}`;
//               const transactionData = {
//                 transaction_id: `${baseTxnId}`.replace(/[^A-Z0-9_]/gi, "_").slice(0, 90) + `_${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
//                 item_name: row.product,
//                 sku: extractModules(row.product),
//                 transaction_type: row.transactionType === "INWARD" ? "RECEIVE" : "CONSUME",
//                 opening_stock: 0,
//                 received_stock: row.transactionType === "INWARD" ? row.quantity : 0,
//                 consumed_stock: row.transactionType === "OUTWARD" ? row.quantity : 0,
//                 transaction_date: row.date || new Date().toISOString().split("T")[0],
//                 reference: row.reference || "",
//                 supplier: row.party || "",
//                 notes: "Imported from consolidated inventory register",
//                 created_by: "admin",
//               };

//               const response = await fetch(API_URL, {
//                 method: "POST",
//                 headers: { "Content-Type": "application/json" },
//                 body: JSON.stringify(transactionData),
//               });

//               if (response.ok) successCount += 1;
//               else errorCount += 1;
//             } catch (error) {
//               errorCount += 1;
//               console.error("Error importing consolidated transaction:", error);
//             }
//           }

//           loadTransactions();
//           alert(`Import completed!\n\nSuccess: ${successCount}\nFailed: ${errorCount}`);
//           return;
//         }

//         const reader = new FileReader();

//         reader.onload = async (event: ProgressEvent<FileReader>) => {
//           try {
//             const result = event.target?.result;
//             if (!(result instanceof ArrayBuffer)) {
//               alert("Invalid file data. Please try again.");
//               return;
//             }
//             const data = new Uint8Array(result);
//             const workbook = XLSX.read(data, { type: "array" });
//             const worksheet = workbook.Sheets[workbook.SheetNames[0]];
//             const jsonData = XLSX.utils.sheet_to_json(worksheet);

//             if (!jsonData.length) {
//               alert("No data found in the Excel file.");
//               return;
//             }

//             const confirmed = window.confirm(
//               `Found ${jsonData.length} transactions. Import them?\n\n` +
//                 "Note: Transaction ID must be unique."
//             );

//             if (!confirmed) return;

//             let successCount = 0;
//             let errorCount = 0;

//             for (const row of jsonData) {
//               try {
//                 const itemName = row["Item Name"] || row["item_name"] || "";
//                 const extractedModules = extractModules(itemName);

//                 const transactionData = {
//                   transaction_id:
//                     row["Transaction ID"] ||
//                     row["transaction_id"] ||
//                     `TXN${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
//                   item_name: itemName,
//                   sku: row["SKU"] || row["sku"] || extractedModules,
//                   transaction_type: row["Type"] || row["transaction_type"] || "IN",
//                   opening_stock: parseInt(row["Opening Stock"] || row["opening_stock"] || 0),
//                   received_stock: parseInt(row["Received Stock"] || row["received_stock"] || 0),
//                   consumed_stock: parseInt(row["Consumed Stock"] || row["consumed_stock"] || 0),
//                   transaction_date: row["Date"] || row["transaction_date"] || new Date().toISOString().split("T")[0],
//                   reference: row["Reference"] || row["reference"] || "",
//                   supplier: row["Supplier"] || row["supplier"] || "",
//                   notes: row["Notes"] || row["notes"] || "",
//                   created_by: row["Created By"] || row["created_by"] || "admin",
//                 };

//                 if (!transactionData.item_name || !transactionData.transaction_id) {
//                   errorCount++;
//                   continue;
//                 }

//                 const exists = transactions.some((t) => t.transaction_id === transactionData.transaction_id);
//                 if (exists) {
//                   errorCount++;
//                   continue;
//                 }

//                 const response = await fetch(API_URL, {
//                   method: "POST",
//                   headers: { "Content-Type": "application/json" },
//                   body: JSON.stringify(transactionData),
//                 });

//                 if (response.ok) {
//                   successCount++;
//                 } else {
//                   errorCount++;
//                 }
//               } catch (error) {
//                 errorCount++;
//                 console.error("Error importing transaction:", error);
//               }
//             }

//             loadTransactions();
//             alert(`Import completed!\n\nSuccess: ${successCount}\nFailed/Skipped: ${errorCount}`);
//           } catch (parseError) {
//             console.error("Error parsing Excel file:", parseError);
//             alert("Error parsing Excel file. Please check the file format.");
//           }
//         };

//         reader.readAsArrayBuffer(file);
//       } catch (error) {
//         console.error("Error importing file:", error);
//         alert("Error importing file. Please try again.");
//       }
//     };
    
//     fileInput.click();
//   };

//   /* ================= AUTO FIELD RULE ================= */
//   useEffect(() => {
//     if (form.transaction_type === "RECEIVE" || form.transaction_type === "IN") {
//       setForm(f => ({ ...f, consumed_stock: 0 }));
//     }
//     if (form.transaction_type === "CONSUME" || form.transaction_type === "OUT") {
//       setForm(f => ({ ...f, received_stock: 0 }));
//     }
//   }, [form.transaction_type]);

//   /* ================= CALCULATIONS ================= */
//   const closing = (t) => getClosingValue(t);

//   const totalOpening = filtered.reduce((s, t) => s + (t.opening_stock || 0), 0);
//   const totalReceived = filtered.reduce((s, t) => s + (t.received_stock || 0), 0);
//   const totalConsumed = filtered.reduce((s, t) => s + (t.consumed_stock || 0), 0);
//   const totalClosing = totalOpening + totalReceived - totalConsumed;

//   const chartData = [
//     { name: "Opening", value: totalOpening },
//     { name: "Inward", value: totalReceived },
//     { name: "Outward", value: totalConsumed }
//   ];

//   /* ================= ACTIONS ================= */
//   const openAdd = () => {
//     setMode("add");
//     setForm({
//       ...emptyForm,
//       transaction_id: `TXN_${String(transactions.length + 1).padStart(3, '0')}`,
//       transaction_type: "RECEIVE"
//     });
//     setShowModal(true);
//   };

//   const openView = txn => {
//     setMode("view");
//     setForm(txn);
//     setShowModal(true);
//   };

//   const openEdit = txn => {
//     setMode("edit");
//     setForm(txn);
//     setShowModal(true);
//   };

//   const handleDelete = async id => {
//     if (!window.confirm("Delete this transaction?")) return;
//     try {
//       const response = await fetch(`${API_URL}${id}`, { 
//         method: "DELETE" 
//       });
//       if (response.ok) {
//         loadTransactions();
//       } else {
//         alert("Failed to delete transaction.");
//       }
//     } catch (error) {
//       console.error("Error deleting transaction:", error);
//       alert("Error deleting transaction.");
//     }
//   };

//   /* ================= SAVE ================= */
//   const onSelectItem = (sku) => {
//     const selected = items.find((i) => i.sku === sku);
//     if (!selected) return;
//     setForm((f) => ({
//       ...f,
//       item_name: selected.item_name || "",
//       sku: selected.sku || "",
//       opening_stock: Number(selected.stock) || 0,
//     }));
//   };

//   const handleSubmit = async () => {
//     try {
//       let response;
      
//       if (mode === "add") {
//         const selected = items.find((i) => i.sku === form.sku);
//         if (!selected) {
//           alert("Please select a valid item from Item Master.");
//           return;
//         }

//         const isReceive = form.transaction_type === "RECEIVE" || form.transaction_type === "IN";
//         const qty = isReceive
//           ? Number(form.received_stock) || 0
//           : Number(form.consumed_stock) || 0;

//         if (qty <= 0) {
//           alert("Please enter a valid quantity.");
//           return;
//         }

//         const endpoint = isReceive ? `${API_URL}receive` : `${API_URL}consume`;
//         const params = isReceive
//           ? new URLSearchParams({
//               item_id: String(selected.id),
//               quantity: String(qty),
//               transaction_date: form.transaction_date,
//               supplier: form.supplier || "",
//               reference: form.reference || "",
//               notes: form.notes || "",
//             })
//           : new URLSearchParams({
//               item_id: String(selected.id),
//               quantity: String(qty),
//               transaction_date: form.transaction_date,
//               department: form.reference || "",
//               notes: form.notes || "",
//             });

//         response = await fetch(`${endpoint}?${params.toString()}`, {
//           method: "POST",
//         });
//       } else if (mode === "edit" && form.id) {
//         const payload = {
//           ...form,
//           opening_stock: Number(form.opening_stock) || 0,
//           received_stock: Number(form.received_stock) || 0,
//           consumed_stock: Number(form.consumed_stock) || 0,
//           transaction_date: form.transaction_date
//         };

//         response = await fetch(`${API_URL}${form.id}`, {
//           method: "PUT",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(payload)
//         });
//       }

//       if (response && response.ok) {
//         setShowModal(false);
//         loadTransactions();
//         loadItems();
//       } else {
//         alert("Failed to save transaction.");
//       }
//     } catch (error) {
//       console.error("Error saving transaction:", error);
//       alert("Error saving transaction.");
//     }
//   };

//   /* ================= RENDER ================= */
//   return (
//     <div className="transactions-container">
//       {/* HERO HEADER */}
//       <div className="transactions-hero">
//         <div className="hero-left">
//           <div className="hero-kicker">Inventory • Transactions</div>
//           <h1 className="page-title">Transactions Overview</h1>
//           <p className="hero-subtitle">
//             Monitor stock movements, filter by type and date, and manage transactions efficiently.
//           </p>
//           <div className="stats">
//             <span className="stat-badge">
//               <Package size={14} /> Total: {transactions.length}
//             </span>
//             <span className="stat-badge open">
//               <CheckCircle size={14} /> Opening: {transactions.filter(t => t.transaction_type === 'OPENING').length}
//             </span>
//             <span className="stat-badge in">
//               <TrendingUp size={14} /> Inward: {transactions.filter(t => t.transaction_type === 'IN' || t.transaction_type === 'RECEIVE').length}
//             </span>
//             <span className="stat-badge out">
//               <AlertCircle size={14} /> Outward: {transactions.filter(t => t.transaction_type === 'OUT' || t.transaction_type === 'CONSUME').length}
//             </span>
//           </div>
//         </div>

//         <div className="hero-actions">
//           <div className="search-container">
//             <Search className="search-icon" size={18} />
//             <input
//               className="search-input"
//               placeholder="Search transactions..."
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
//               value={typeFilter}
//               onChange={(e) => setTypeFilter(e.target.value)}
//             >
//               <option value="all">All Types</option>
//               <option value="OPENING">Opening</option>
//               <option value="INWARD">Inward</option>
//               <option value="OUTWARD">Outward</option>
//               <option value="CLOSING">Closing</option>
//             </select>
//           </div>

//           <div className="filter-container">
//             <input 
//               type="date" 
//               className="filter-select"
//               value={fromDate} 
//               onChange={e => setFromDate(e.target.value)} 
//               placeholder="From Date"
//             />
//           </div>

//           <div className="filter-container">
//             <input 
//               type="date" 
//               className="filter-select"
//               value={toDate} 
//               onChange={e => setToDate(e.target.value)} 
//               placeholder="To Date"
//             />
//           </div>

//           <button className="btn-import" onClick={importFromExcel}>
//             <Upload size={18} />
//             Import Excel
//           </button>

//           <button className="btn-export" onClick={exportToExcel}>
//             <Download size={18} />
//             Export Excel
//           </button>

//           <button className="btn-primary" onClick={openAdd}>
//             <FiPlus size={18} />
//             Add Transaction
//           </button>
//         </div>
//       </div>

//       {/* SUMMARY CARDS */}
//       <div className="summary-cards">
//         <div className="card open">
//           <h3>Opening Stock</h3>
//           <div className="card-value">{totalOpening}</div>
//           <div className="card-trend">Total Opening Quantity</div>
//         </div>
//         <div className="card in">
//           <h3>Inward Stock</h3>
//           <div className="card-value">{totalReceived}</div>
//           <div className="card-trend">Total Inward Quantity</div>
//         </div>
//         <div className="card used">
//           <h3>Outward Stock</h3>
//           <div className="card-value">{totalConsumed}</div>
//           <div className="card-trend">Total Outward Quantity</div>
//         </div>
//         <div className="card close">
//           <h3>Closing Stock</h3>
//           <div className="card-value">{totalClosing}</div>
//           <div className="card-trend">Total Closing Quantity</div>
//         </div>
//       </div>

//       {/* CHART */}
//       <div className="chart-container">
//         <div className="chart-header">
//           <h3>Stock Movement Overview</h3>
//           <span className="chart-subtitle">Opening vs Inward vs Outward</span>
//         </div>
//         <div className="chart-box">
//           <ResponsiveContainer width="90%" height={120}>
//             <BarChart data={chartData}>
//               <XAxis dataKey="name" />
//               <YAxis />
//               <Tooltip />
//               <Bar dataKey="value" fill="#2e698bff" />
//             </BarChart>
//           </ResponsiveContainer>
//         </div>
//       </div>

//       {/* TABLE CONTAINER */}
//       <div className="table-container">
//         <div className="table-wrapper">
//           <table className="transactions-table">
//             <thead>
//               <tr>
//                 <th>#</th>
//                 <th>TXN ID</th>
//                 <th>ITEM</th>
//                 <th>SKU/MODULES</th>
//                 <th>TYPE</th>
//                 <th>OPENING STOCK</th>
//                 <th>INWARD</th>
//                 <th>OUTWARD</th>
//                 <th>CLOSING STOCK</th>
//                 <th>DATE</th>
//                 <th>REFERENCE</th>
//                 <th>ACTIONS</th>
//               </tr>
//             </thead>

//             <tbody>
//               {loading ? (
//                 <tr>
//                   <td colSpan={12} className="loading-row">
//                     <div className="loading-spinner"></div>
//                     Loading transactions...
//                   </td>
//                 </tr>
//               ) : filtered.length === 0 ? (
//                 <tr>
//                   <td colSpan={12} className="empty-row">
//                     <div className="empty-state">
//                       <Package size={48} />
//                       <p>No transactions found</p>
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
//                 filtered.map((t, i) => {
//                   const skuModules = getSkuOrModules(t);
//                   const isModule = skuModules.includes("MODULE");
                  
//                   return (
//                     <tr key={t.id}>
//                       <td className="serial">{i + 1}</td>
//                       <td className="txn-id">{t.transaction_id}</td>
//                       <td className="item-name">
//                         <strong>{t.item_name}</strong>
//                       </td>
//                       <td className="sku">
//                         <span className={`sku-badge ${isModule ? 'module' : 'regular'}`}>
//                           {skuModules}
//                         </span>
//                       </td>
//                       <td>
//                         <span className={`type-badge ${getDisplayTxnType(t.transaction_type).toLowerCase()}`}>
//                           {getDisplayTxnType(t.transaction_type)}
//                         </span>
//                       </td>
//                       <td className="opening">{t.opening_stock || 0}</td>
//                       <td className="received">{t.received_stock || 0}</td>
//                       <td className="consumed">{t.consumed_stock || 0}</td>
//                       <td className="closing">
//                         <div className="closing-container">
//                           <div className="closing-value">{closing(t)}</div>
//                           <div className="closing-indicator">
//                             {closing(t) > 0 ? "📈" : "📉"}
//                           </div>
//                         </div>
//                       </td>
//                       <td className="date">{t.transaction_date?.split("T")[0]}</td>
//                       <td className="reference">{t.reference || "-"}</td>
//                       <td className="actions">
//                         <div className="txn-action-buttons">
//                           <button 
//                             className="txn-icon-btn view"
//                             onClick={() => openView(t)}
//                             title="View Details"
//                           >
//                             <Eye size={16} />
//                           </button>
//                           <button 
//                             className="txn-icon-btn edit"
//                             onClick={() => openEdit(t)}
//                             title="Edit Transaction"
//                           >
//                             <PenLine size={16} />
//                           </button>
//                           <button 
//                             className="txn-icon-btn delete"
//                             onClick={() => handleDelete(t.id)}
//                             title="Delete Transaction"
//                           >
//                             <Trash2 size={16} />
//                           </button>
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* TABLE FOOTER */}
//         <div className="table-footer">
//           <div className="footer-info">
//             Showing {filtered.length} of {transactions.length} transactions • 
//             Total Opening: {totalOpening} • Total Inward: {totalReceived} • 
//             Total Outward: {totalConsumed} • Total Closing: {totalClosing}
//           </div>
//           <div className="footer-actions">
//             <button className="btn-secondary" onClick={exportToExcel}>
//               <Download size={16} />
//               Export Transactions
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
//                 {mode === "add" ? "Add New Transaction" :
//                  mode === "edit" ? "Edit Transaction" : "Transaction Details"}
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
//                   <label>Transaction ID *</label>
//                   <input
//                     placeholder="Transaction ID"
//                     value={form.transaction_id}
//                     onChange={e => setForm({ ...form, transaction_id: e.target.value })}
//                     disabled={mode === "view"}
//                     required
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Item Name *</label>
//                   <select
//                     value={form.sku || ""}
//                     onChange={e => onSelectItem(e.target.value)}
//                     disabled={mode === "view"}
//                     required
//                   >
//                     <option value="">Select Item</option>
//                     {items.map((item) => (
//                       <option key={item.id} value={item.sku}>
//                         {item.item_name} ({item.sku})
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 <div className="form-group">
//                   <label>SKU/Modules</label>
//                   <input
//                     placeholder="SKU or Modules (e.g., 8 MODULE)"
//                     value={form.sku}
//                     onChange={e => setForm({ ...form, sku: e.target.value })}
//                     disabled
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Transaction Type *</label>
//                   <select
//                     value={form.transaction_type}
//                     onChange={e => setForm({ ...form, transaction_type: e.target.value })}
//                     disabled={mode === "view"}
//                     required
//                   >
//                     <option value="RECEIVE">RECEIVE</option>
//                     <option value="CONSUME">CONSUME</option>
//                     <option value="IN">IN (Legacy)</option>
//                     <option value="OUT">OUT (Legacy)</option>
//                   </select>
//                 </div>

//                 {/* Row 2 */}
//                 <div className="form-group">
//                   <label>Opening Stock</label>
//                   <input
//                     type="number"
//                     placeholder="Opening Stock"
//                     value={form.opening_stock}
//                     onChange={e => setForm({ ...form, opening_stock: Number(e.target.value) || 0 })}
//                     disabled
//                     min="0"
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Inward</label>
//                   <input
//                     type="number"
//                     placeholder="Inward"
//                     value={form.received_stock}
//                     onChange={e => setForm({ ...form, received_stock: Number(e.target.value) || 0 })}
//                     disabled={mode === "view" || !(form.transaction_type === "RECEIVE" || form.transaction_type === "IN")}
//                     min="0"
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Outward</label>
//                   <input
//                     type="number"
//                     placeholder="Outward"
//                     value={form.consumed_stock}
//                     onChange={e => setForm({ ...form, consumed_stock: Number(e.target.value) || 0 })}
//                     disabled={mode === "view" || !(form.transaction_type === "CONSUME" || form.transaction_type === "OUT")}
//                     min="0"
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Closing Stock</label>
//                   <input
//                     type="number"
//                     value={(Number(form.opening_stock) || 0) + (Number(form.received_stock) || 0) - (Number(form.consumed_stock) || 0)}
//                     disabled
//                     readOnly
//                   />
//                 </div>

//                 {/* Row 3 */}
//                 <div className="form-group">
//                   <label>Transaction Date *</label>
//                   <input
//                     type="date"
//                     value={form.transaction_date}
//                     onChange={e => setForm({ ...form, transaction_date: e.target.value })}
//                     disabled={mode === "view"}
//                     required
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Reference</label>
//                   <input
//                     placeholder="Reference"
//                     value={form.reference}
//                     onChange={e => setForm({ ...form, reference: e.target.value })}
//                     disabled={mode === "view"}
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
//                 <button className="btn-primary" onClick={handleSubmit}>
//                   {mode === "add" ? "Add Transaction" : "Update Transaction"}
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Transactions;
import React, { useEffect, useState } from "react";
import { FiPlus } from "react-icons/fi";
import { Search, Filter, X, Download, Upload, Package, Eye, PenLine, Trash2 } from "lucide-react";
import * as XLSX from "xlsx";
import { parseConsolidatedInventoryFile } from "../../utils/inventoryConsolidatedParser";
import { INVENTORY_ITEMS_API, TRANSACTIONS_API_WITH_SLASH } from "../api";
import { inventoryService } from "../../../services/inventory.services";
import "./Transactions.css";

const API_URL = TRANSACTIONS_API_WITH_SLASH;
const ITEMS_API_URL = INVENTORY_ITEMS_API;

/* ================= EMPTY FORM ================= */
const emptyForm = {
  id: null,
  transaction_id: "",
  item_name: "",
  sku: "",
  transaction_type: "RECEIVE",
  opening_stock: 0,
  received_stock: 0,
  consumed_stock: 0,
  transaction_date: new Date().toISOString().split("T")[0],
  reference: "",
  supplier: "",
  notes: "",
  created_by: "admin"
};

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [mode, setMode] = useState("add");
  const [form, setForm] = useState(emptyForm);
  const [items, setItems] = useState([]);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const getDisplayTxnType = (txnType) => {
    const normalized = String(txnType || "").toUpperCase();
    if (normalized === "OPENING") return "OPENING";
    if (normalized === "IN" || normalized === "RECEIVE") return "INWARD";
    if (normalized === "OUT" || normalized === "CONSUME") return "OUTWARD";
    if (normalized === "CLOSING") return "CLOSING";
    return normalized || "-";
  };

  const getClosingValue = (t) =>
    (Number(t?.opening_stock) || 0) +
    (Number(t?.received_stock) || 0) -
    (Number(t?.consumed_stock) || 0);

  const normalizeTransactionFromApi = (t = {}) => ({
    ...t,
    opening_stock: Number(t?.opening_stock) || 0,
    received_stock: Number(t?.received_stock) || 0,
    consumed_stock: Number(t?.consumed_stock) || 0,
  });

  /* ================= FUNCTIONS ================= */
  const extractModules = (itemName) => {
    if (!itemName) return "-";
    
    const moduleMatch = itemName.match(/\((\d+)\s*MODULE\)/i);
    if (moduleMatch && moduleMatch[1]) {
      return `${moduleMatch[1]} MODULE`;
    }
    
    return "-";
  };

  const getSkuOrModules = (item) => {
    if (item.sku && item.sku !== "-" && item.sku.trim() !== "") {
      return item.sku;
    }
    return extractModules(item.item_name);
  };

  /* ================= LOAD ================= */
  useEffect(() => {
    loadTransactions();
    loadItems();
  }, []);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      const normalized = (Array.isArray(data) ? data : []).map(normalizeTransactionFromApi);
      setTransactions(normalized);
      setFiltered(normalized);
    } catch (error) {
      console.error("Error loading transactions:", error);
      alert("Failed to load transactions. Please check the server.");
    } finally {
      setLoading(false);
    }
  };

  const loadItems = async () => {
    try {
      const res = await fetch(ITEMS_API_URL);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading items:", error);
      setItems([]);
    }
  };

  /* ================= FILTER ================= */
  useEffect(() => {
    let data = [...transactions];
    
    if (search) {
      const searchLower = search.toLowerCase();
      data = data.filter(t =>
        t.item_name?.toLowerCase().includes(searchLower) ||
        t.transaction_id?.toLowerCase().includes(searchLower) ||
        (t.sku && t.sku.toLowerCase().includes(searchLower)) ||
        extractModules(t.item_name).toLowerCase().includes(searchLower) ||
        t.reference?.toLowerCase().includes(searchLower) ||
        t.supplier?.toLowerCase().includes(searchLower)
      );
    }
    
    if (typeFilter !== "all") {
      if (typeFilter === "OPENING") {
        data = data.filter((t) => getDisplayTxnType(t.transaction_type) === "OPENING");
      } else if (typeFilter === "INWARD") {
        data = data.filter((t) => getDisplayTxnType(t.transaction_type) === "INWARD");
      } else if (typeFilter === "OUTWARD") {
        data = data.filter((t) => getDisplayTxnType(t.transaction_type) === "OUTWARD");
      } else if (typeFilter === "CLOSING") {
        data = data.filter((t) => getClosingValue(t) !== 0);
      }
    }
    
    if (fromDate) {
      data = data.filter(t => new Date(t.transaction_date) >= new Date(fromDate));
    }
    if (toDate) {
      data = data.filter(t => new Date(t.transaction_date) <= new Date(toDate));
    }
    
    setFiltered(data);
  }, [search, typeFilter, fromDate, toDate, transactions]);

  /* ================= EXPORT ================= */
  const exportToExcel = () => {
    const exportData = filtered.map((item, index) => ({
      "#": index + 1,
      "Transaction ID": item.transaction_id,
      "Item Name": item.item_name,
      "SKU": getSkuOrModules(item),
      "Type": item.transaction_type,
      "Opening Stock": item.opening_stock || 0,
      "Received Stock": item.received_stock || 0,
      "Consumed Stock": item.consumed_stock || 0,
      "Closing Stock": closing(item),
      "Date": item.transaction_date?.split("T")[0],
      "Reference": item.reference || "",
      "Supplier": item.supplier || "",
      "Notes": item.notes || "",
      "Created By": item.created_by || "admin"
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");
    
    const maxWidth = exportData.reduce((w, r) => Math.max(w, r["Item Name"]?.length || 0), 10);
    worksheet['!cols'] = [{ wch: maxWidth + 2 }];
    
    XLSX.writeFile(workbook, `transactions_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  /* ================= IMPORT ================= */
  const importFromExcel = () => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.xlsx,.xls,.csv';
    
    fileInput.onchange = async (e: Event) => {
      const input = e.target as HTMLInputElement | null;
      const file = input?.files?.[0];
      if (!file) return;
      
      try {
        const consolidatedRows = await parseConsolidatedInventoryFile(file).catch(() => []);
        if (consolidatedRows.length > 0) {
          const confirmed = window.confirm(
            `Found ${consolidatedRows.length} consolidated transactions. Import them into Transactions?`
          );
          if (!confirmed) return;

          let successCount = 0;
          let errorCount = 0;

          for (const row of consolidatedRows) {
            try {
              const baseTxnId = `${row.transactionType === "INWARD" ? "IN" : "OUT"}_${row.date || "NA"}_${row.product}`;
              const transactionData = {
                transaction_id: `${baseTxnId}`.replace(/[^A-Z0-9_]/gi, "_").slice(0, 90) + `_${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
                item_name: row.product,
                sku: extractModules(row.product),
                transaction_type: row.transactionType === "INWARD" ? "RECEIVE" : "CONSUME",
                opening_stock: 0,
                received_stock: row.transactionType === "INWARD" ? row.quantity : 0,
                consumed_stock: row.transactionType === "OUTWARD" ? row.quantity : 0,
                transaction_date: row.date || new Date().toISOString().split("T")[0],
                reference: row.reference || "",
                supplier: row.party || "",
                notes: "Imported from consolidated inventory register",
                created_by: "admin",
              };

              const response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(transactionData),
              });

              if (response.ok) successCount += 1;
              else errorCount += 1;
            } catch (error) {
              errorCount += 1;
              console.error("Error importing consolidated transaction:", error);
            }
          }

          loadTransactions();
          alert(`Import completed!\n\nSuccess: ${successCount}\nFailed: ${errorCount}`);
          return;
        }

        const reader = new FileReader();

        reader.onload = async (event: ProgressEvent<FileReader>) => {
          try {
            const result = event.target?.result;
            if (!(result instanceof ArrayBuffer)) {
              alert("Invalid file data. Please try again.");
              return;
            }
            const data = new Uint8Array(result);
            const workbook = XLSX.read(data, { type: "array" });
            const worksheet = workbook.Sheets[workbook.SheetNames[0]];
            const jsonData = XLSX.utils.sheet_to_json(worksheet);

            if (!jsonData.length) {
              alert("No data found in the Excel file.");
              return;
            }

            const confirmed = window.confirm(
              `Found ${jsonData.length} transactions. Import them?\n\n` +
                "Note: Transaction ID must be unique."
            );

            if (!confirmed) return;

            let successCount = 0;
            let errorCount = 0;

            for (const row of jsonData) {
              try {
                const itemName = row["Item Name"] || row["item_name"] || "";
                const extractedModules = extractModules(itemName);

                const transactionData = {
                  transaction_id:
                    row["Transaction ID"] ||
                    row["transaction_id"] ||
                    `TXN${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                  item_name: itemName,
                  sku: row["SKU"] || row["sku"] || extractedModules,
                  transaction_type: row["Type"] || row["transaction_type"] || "IN",
                  opening_stock: parseInt(row["Opening Stock"] || row["opening_stock"] || 0),
                  received_stock: parseInt(row["Received Stock"] || row["received_stock"] || 0),
                  consumed_stock: parseInt(row["Consumed Stock"] || row["consumed_stock"] || 0),
                  transaction_date: row["Date"] || row["transaction_date"] || new Date().toISOString().split("T")[0],
                  reference: row["Reference"] || row["reference"] || "",
                  supplier: row["Supplier"] || row["supplier"] || "",
                  notes: row["Notes"] || row["notes"] || "",
                  created_by: row["Created By"] || row["created_by"] || "admin",
                };

                if (!transactionData.item_name || !transactionData.transaction_id) {
                  errorCount++;
                  continue;
                }

                const exists = transactions.some((t) => t.transaction_id === transactionData.transaction_id);
                if (exists) {
                  errorCount++;
                  continue;
                }

                const response = await fetch(API_URL, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(transactionData),
                });

                if (response.ok) {
                  successCount++;
                } else {
                  errorCount++;
                }
              } catch (error) {
                errorCount++;
                console.error("Error importing transaction:", error);
              }
            }

            loadTransactions();
            alert(`Import completed!\n\nSuccess: ${successCount}\nFailed/Skipped: ${errorCount}`);
          } catch (parseError) {
            console.error("Error parsing Excel file:", parseError);
            alert("Error parsing Excel file. Please check the file format.");
          }
        };

        reader.readAsArrayBuffer(file);
      } catch (error) {
        console.error("Error importing file:", error);
        alert("Error importing file. Please try again.");
      }
    };
    
    fileInput.click();
  };

  /* ================= AUTO FIELD RULE ================= */
  useEffect(() => {
    if (form.transaction_type === "RECEIVE" || form.transaction_type === "IN") {
      setForm(f => ({ ...f, consumed_stock: 0 }));
    }
    if (form.transaction_type === "CONSUME" || form.transaction_type === "OUT") {
      setForm(f => ({ ...f, received_stock: 0 }));
    }
  }, [form.transaction_type]);

  /* ================= CALCULATIONS ================= */
  const closing = (t) => getClosingValue(t);
  const getQuantityLabel = (txnType) => {
    const displayType = getDisplayTxnType(txnType);
    if (displayType === "INWARD") return "Inward Quantity";
    if (displayType === "OUTWARD") return "Outward Quantity";
    return "Quantity";
  };

  const getQuantityValue = (txn) => {
    const displayType = getDisplayTxnType(txn?.transaction_type);
    if (displayType === "INWARD") return Number(txn?.received_stock) || 0;
    if (displayType === "OUTWARD") return Number(txn?.consumed_stock) || 0;
    return (Number(txn?.received_stock) || 0) + (Number(txn?.consumed_stock) || 0);
  };

  const totalOpening = filtered.reduce(
    (s, t) =>
      s +
      (getDisplayTxnType(t?.transaction_type) === "OPENING"
        ? (Number(t?.opening_stock) || 0)
        : 0),
    0
  );
  const totalReceived = filtered.reduce((s, t) => s + (Number(t?.received_stock) || 0), 0);
  const totalConsumed = filtered.reduce((s, t) => s + (Number(t?.consumed_stock) || 0), 0);
  const totalClosing = totalOpening + totalReceived - totalConsumed;

  /* ================= ACTIONS ================= */
  const openAdd = () => {
    setMode("add");
    setForm({
      ...emptyForm,
      transaction_id: `TXN_${String(transactions.length + 1).padStart(3, '0')}`,
      transaction_type: "RECEIVE"
    });
    setShowModal(true);
  };

  const openView = txn => {
    setMode("view");
    setForm(txn);
    setShowModal(true);
  };

  const openEdit = txn => {
    setMode("edit");
    setForm(txn);
    setShowModal(true);
  };

  const handleDelete = async id => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      const response = await fetch(`${API_URL}${id}`, { 
        method: "DELETE" 
      });
      if (response.ok) {
        loadTransactions();
      } else {
        alert("Failed to delete transaction.");
      }
    } catch (error) {
      console.error("Error deleting transaction:", error);
      alert("Error deleting transaction.");
    }
  };

  /* ================= SAVE ================= */
  const onSelectItem = (sku) => {
    const selected = items.find((i) => i.sku === sku);
    if (!selected) return;
    setForm((f) => ({
      ...f,
      item_name: selected.item_name || "",
      sku: selected.sku || "",
      opening_stock: Number(selected.stock) || 0,
    }));
  };

  const handleSubmit = async () => {
    try {
      let response;
      
      if (mode === "add") {
        const selected = items.find((i) => i.sku === form.sku);
        if (!selected) {
          alert("Please select a valid item from Item Master.");
          return;
        }

        const isReceive = form.transaction_type === "RECEIVE" || form.transaction_type === "IN";
        const qty = isReceive
          ? Number(form.received_stock) || 0
          : Number(form.consumed_stock) || 0;

        if (qty <= 0) {
          alert("Please enter a valid quantity.");
          return;
        }

        const endpoint = isReceive
          ? inventoryService.receive({
              itemId: selected.id,
              quantity: qty,
              transactionDate: form.transaction_date,
              supplier: form.supplier || "",
              reference: form.reference || "",
              notes: form.notes || "",
            })
          : inventoryService.consume({
              itemId: selected.id,
              quantity: qty,
              transactionDate: form.transaction_date,
              department: form.reference || "",
              purpose: form.notes || "",
              notes: form.notes || "",
            });

        response = await fetch(endpoint, {
          method: "POST",
        });
      } else if (mode === "edit" && form.id) {
        const payload = {
          ...form,
          opening_stock: Number(form.opening_stock) || 0,
          received_stock: Number(form.received_stock) || 0,
          consumed_stock: Number(form.consumed_stock) || 0,
          transaction_date: form.transaction_date
        };

        response = await fetch(`${API_URL}${form.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      if (response && response.ok) {
        setShowModal(false);
        loadTransactions();
        loadItems();
      } else {
        alert("Failed to save transaction.");
      }
    } catch (error) {
      console.error("Error saving transaction:", error);
      alert("Error saving transaction.");
    }
  };

  /* ================= RENDER ================= */
  return (
    <div className="transactions-container">
      {/* HERO HEADER */}
      <div className="transactions-hero">
        <div className="hero-left">
          <div className="hero-kicker">Inventory • Transactions</div>
          <h1 className="page-title">Transactions Overview</h1>
          <p className="hero-subtitle">
            Monitor stock movements, filter by type and date, and manage transactions efficiently.
          </p>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="summary-cards">
        <div className="card open">
          <h3>Opening Stock</h3>
          <div className="card-value">{totalOpening}</div>
          <div className="card-trend">Total Opening Quantity</div>
        </div>
        <div className="card in">
          <h3>Inward Stock</h3>
          <div className="card-value">{totalReceived}</div>
          <div className="card-trend">Total Inward Quantity</div>
        </div>
        <div className="card used">
          <h3>Outward Stock</h3>
          <div className="card-value">{totalConsumed}</div>
          <div className="card-trend">Total Outward Quantity</div>
        </div>
        <div className="card close">
          <h3>Closing Stock</h3>
          <div className="card-value">{totalClosing}</div>
          <div className="card-trend">Total Closing Quantity</div>
        </div>
      </div>

      <div className="hero-actions">
        <div className="search-container">
          <Search className="search-icon" size={18} />
          <input
            className="search-input"
            placeholder="Search transactions..."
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
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="OPENING">Opening</option>
            <option value="INWARD">Inward</option>
            <option value="OUTWARD">Outward</option>
            <option value="CLOSING">Closing</option>
          </select>
        </div>

        <div className="filter-container">
          <input
            type="date"
            className="filter-select"
            value={fromDate}
            onChange={e => setFromDate(e.target.value)}
            placeholder="From Date"
          />
        </div>

        <div className="filter-container">
          <input
            type="date"
            className="filter-select"
            value={toDate}
            onChange={e => setToDate(e.target.value)}
            placeholder="To Date"
          />
        </div>

        <button className="btn-import" onClick={importFromExcel}>
          <Upload size={18} />
          Import Excel
        </button>

        <button className="btn-export" onClick={exportToExcel}>
          <Download size={18} />
          Export Excel
        </button>

        <span className="action-separator" aria-hidden="true"></span>
        <button className="btn-primary btn-add-transaction" onClick={openAdd}>
          <FiPlus size={18} />
          Add Transaction
        </button>
      </div>

      {/* TABLE CONTAINER */}
      <div className="table-container">
        <div className="table-wrapper">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>#</th>
                <th>TXN ID</th>
                <th>ITEM</th>
                <th>SKU/MODULES</th>
                <th>TYPE</th>
                <th>OPENING STOCK</th>
                <th>CLOSING STOCK</th>
                <th>DATE</th>
                <th>REFERENCE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} className="loading-row">
                    <div className="loading-spinner"></div>
                    Loading transactions...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="empty-row">
                    <div className="empty-state">
                      <Package size={48} />
                      <p>No transactions found</p>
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
                filtered.map((t, i) => {
                  const skuModules = getSkuOrModules(t);
                  const isModule = skuModules.includes("MODULE");
                  
                  return (
                    <tr key={t.id}>
                      <td className="serial">{i + 1}</td>
                      <td className="txn-id">{t.transaction_id}</td>
                      <td className="item-name">
                        <strong>{t.item_name}</strong>
                      </td>
                      <td className="sku">
                        <span className={`sku-badge ${isModule ? 'module' : 'regular'}`}>
                          {skuModules}
                        </span>
                      </td>
                      <td>
                        <span className={`type-badge ${getDisplayTxnType(t.transaction_type).toLowerCase()}`}>
                          {getDisplayTxnType(t.transaction_type)}
                        </span>
                      </td>
                      <td className="opening">{t.opening_stock || 0}</td>
                      <td className="closing">
                        <div className="closing-container">
                          <div className="closing-value">{closing(t)}</div>
                          <div className="closing-indicator">
                            {closing(t) > 0 ? "📈" : "📉"}
                          </div>
                        </div>
                      </td>
                      <td className="date">{t.transaction_date?.split("T")[0]}</td>
                      <td className="reference">{t.reference || "-"}</td>
                      <td className="actions">
                        <div className="txn-action-buttons">
                          <button 
                            className="txn-icon-btn view"
                            onClick={() => openView(t)}
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            className="txn-icon-btn edit"
                            onClick={() => openEdit(t)}
                            title="Edit Transaction"
                          >
                            <PenLine size={16} />
                          </button>
                          <button 
                            className="txn-icon-btn delete"
                            onClick={() => handleDelete(t.id)}
                            title="Delete Transaction"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER */}
        <div className="table-footer">
          <div className="footer-info">
            Showing {filtered.length} of {transactions.length} transactions • 
            Total Opening: {totalOpening} • Total Inward: {totalReceived} • 
            Total Outward: {totalConsumed} • Total Closing: {totalClosing}
          </div>
          <div className="footer-actions">
            <button className="btn-secondary" onClick={exportToExcel}>
              <Download size={16} />
              Export Transactions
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
                {mode === "add" ? "Add New Transaction" :
                 mode === "edit" ? "Edit Transaction" : "Transaction Details"}
              </h2>
              <button 
                className="modal-close" 
                onClick={() => setShowModal(false)}
              >
                <X size={24} />
              </button>
            </div>

            <div className="modal-body">
              {mode === "view" ? (
                <div className="details-grid">
                  <div className="detail-item">
                    <span className="detail-label">Transaction ID</span>
                    <span className="detail-value">{form.transaction_id || "-"}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Item Name</span>
                    <span className="detail-value">{form.item_name || "-"}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">SKU/Modules</span>
                    <span className="detail-value">{form.sku || "-"}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Transaction Type</span>
                    <span className="detail-value">{getDisplayTxnType(form.transaction_type)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Opening Stock</span>
                    <span className="detail-value">{Number(form.opening_stock) || 0}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">{getQuantityLabel(form.transaction_type)}</span>
                    <span className="detail-value">{getQuantityValue(form)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Closing Stock</span>
                    <span className="detail-value">{closing(form)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Transaction Date</span>
                    <span className="detail-value">{form.transaction_date?.split("T")[0] || "-"}</span>
                  </div>
                  <div className="detail-item detail-item-full">
                    <span className="detail-label">Reference</span>
                    <span className="detail-value">{form.reference || "-"}</span>
                  </div>
                </div>
              ) : (
                <div className="form-grid">
                  {/* Row 1 */}
                  <div className="form-group">
                    <label>Transaction ID *</label>
                    <input
                      placeholder="Transaction ID"
                      value={form.transaction_id}
                      onChange={e => setForm({ ...form, transaction_id: e.target.value })}
                      disabled={mode === "view"}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Item Name *</label>
                    <select
                      value={form.sku || ""}
                      onChange={e => onSelectItem(e.target.value)}
                      disabled={mode === "view"}
                      required
                    >
                      <option value="">Select Item</option>
                      {items.map((item) => (
                        <option key={item.id} value={item.sku}>
                          {item.item_name} ({item.sku})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>SKU/Modules</label>
                    <input
                      placeholder="SKU or Modules (e.g., 8 MODULE)"
                      value={form.sku}
                      onChange={e => setForm({ ...form, sku: e.target.value })}
                      disabled
                    />
                  </div>

                  <div className="form-group">
                    <label>Transaction Type *</label>
                    <select
                      value={form.transaction_type}
                      onChange={e => setForm({ ...form, transaction_type: e.target.value })}
                      disabled={mode === "view"}
                      required
                    >
                      <option value="RECEIVE">RECEIVE</option>
                      <option value="CONSUME">CONSUME</option>
                      <option value="IN">IN (Legacy)</option>
                      <option value="OUT">OUT (Legacy)</option>
                    </select>
                  </div>

                  {/* Row 2 */}
                  <div className="form-group">
                    <label>Opening Stock</label>
                    <input
                      type="number"
                      placeholder="Opening Stock"
                      value={form.opening_stock}
                      onChange={e => setForm({ ...form, opening_stock: Number(e.target.value) || 0 })}
                      disabled
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label>Inward</label>
                    <input
                      type="number"
                      placeholder="Inward"
                      value={form.received_stock}
                      onChange={e => setForm({ ...form, received_stock: Number(e.target.value) || 0 })}
                      disabled={mode === "view" || !(form.transaction_type === "RECEIVE" || form.transaction_type === "IN")}
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label>Outward</label>
                    <input
                      type="number"
                      placeholder="Outward"
                      value={form.consumed_stock}
                      onChange={e => setForm({ ...form, consumed_stock: Number(e.target.value) || 0 })}
                      disabled={mode === "view" || !(form.transaction_type === "CONSUME" || form.transaction_type === "OUT")}
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label>Closing Stock</label>
                    <input
                      type="number"
                      value={(Number(form.opening_stock) || 0) + (Number(form.received_stock) || 0) - (Number(form.consumed_stock) || 0)}
                      disabled
                      readOnly
                    />
                  </div>

                  {/* Row 3 */}
                  <div className="form-group">
                    <label>Transaction Date *</label>
                    <input
                      type="date"
                      value={form.transaction_date}
                      onChange={e => setForm({ ...form, transaction_date: e.target.value })}
                      disabled={mode === "view"}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Reference</label>
                    <input
                      placeholder="Reference"
                      value={form.reference}
                      onChange={e => setForm({ ...form, reference: e.target.value })}
                      disabled={mode === "view"}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button 
                className="btn-secondary" 
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              {mode !== "view" && (
                <button className="btn-primary" onClick={handleSubmit}>
                  {mode === "add" ? "Add Transaction" : "Update Transaction"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
