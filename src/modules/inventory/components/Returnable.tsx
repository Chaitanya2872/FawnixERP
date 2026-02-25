// import { useEffect, useState } from "react";
// import axios from "axios";
// import { Eye, Edit, Trash2, Download, Search, Filter, Plus, X, CheckCircle, Clock, AlertCircle, Package, User, Calendar, RotateCcw } from "lucide-react";
// import "./Returnable.css";
// import * as XLSX from "xlsx";

// const API_URL = "http://127.0.0.1:8000/returnables/";

// const emptyForm = {
//   returnable_id: "",
//   item_name: "",
//   sku: "",
//   issued_to: "",
//   issue_date: "",
//   expected_return: "",
//   actual_return: "",
//   qty_issued: 1,
//   qty_returned: 0,
//   status: "Issued",
//   condition: "Good",
//   remarks: "",
// };

// export default function Returnable() {
//   const [items, setItems] = useState([]);
//   const [filtered, setFiltered] = useState([]);
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [conditionFilter, setConditionFilter] = useState("all");
//   const [showModal, setShowModal] = useState(false);
//   const [mode, setMode] = useState("add");
//   const [form, setForm] = useState(emptyForm);
//   const [selectedId, setSelectedId] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // ================= LOAD =================
//   const loadData = async () => {
//     setLoading(true);
//     try {
//       const res = await axios.get(API_URL);
//       setItems(res.data);
//       setFiltered(res.data);
//     } catch (error) {
//       console.error("Error loading returnables:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadData();
//   }, []);

//   // ================= FILTER =================
//   useEffect(() => {
//     let data = [...items];

//     if (search) {
//       const searchLower = search.toLowerCase();
//       data = data.filter((r) =>
//         r.returnable_id?.toLowerCase().includes(searchLower) ||
//         r.item_name?.toLowerCase().includes(searchLower) ||
//         r.sku?.toLowerCase().includes(searchLower) ||
//         r.issued_to?.toLowerCase().includes(searchLower) ||
//         r.remarks?.toLowerCase().includes(searchLower)
//       );
//     }

//     if (statusFilter !== "all") {
//       data = data.filter((r) => r.status === statusFilter);
//     }

//     if (conditionFilter !== "all") {
//       data = data.filter((r) => r.condition === conditionFilter);
//     }

//     setFiltered(data);
//   }, [search, statusFilter, conditionFilter, items]);

//   // ================= EXPORT =================
//   const exportToExcel = () => {
//     const exportData = filtered.map((r, index) => ({
//       "#": index + 1,
//       "Returnable ID": r.returnable_id,
//       "Item Name": r.item_name,
//       "SKU": r.sku,
//       "Issued To": r.issued_to,
//       "Issue Date": r.issue_date,
//       "Expected Return": r.expected_return,
//       "Actual Return": r.actual_return,
//       "Qty Issued": r.qty_issued,
//       "Qty Returned": r.qty_returned,
//       "Status": r.status,
//       "Condition": r.condition,
//       "Remarks": r.remarks,
//     }));

//     const worksheet = XLSX.utils.json_to_sheet(exportData);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "Returnables");
    
//     // Auto-size columns
//     const maxWidth = exportData.reduce((w, r) => Math.max(w, r["Item Name"]?.length || 0), 10);
//     worksheet['!cols'] = [{ wch: maxWidth + 2 }];
    
//     XLSX.writeFile(workbook, `returnables_${new Date().toISOString().split('T')[0]}.xlsx`);
//   };

//   // ================= ACTIONS =================
//   const openAdd = () => {
//     setMode("add");
//     setForm({
//       ...emptyForm,
//       returnable_id: `RET-${Date.now().toString().slice(-8)}`,
//       issue_date: new Date().toISOString().split("T")[0],
//       expected_return: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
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
//     if (!window.confirm("Are you sure you want to delete this returnable item?")) return;
//     try {
//       await axios.delete(`${API_URL}${id}/`);
//       loadData();
//     } catch (error) {
//       console.error("Error deleting returnable:", error);
//     }
//   };

//   // ================= QUICK ACTIONS =================
//   const markAsReturned = async (id) => {
//     try {
//       const item = items.find(r => r.id === id);
//       if (item && item.status !== "Returned") {
//         const updatedData = {
//           ...item,
//           status: "Returned",
//           actual_return: new Date().toISOString().split("T")[0],
//           qty_returned: item.qty_issued
//         };
//         await axios.put(`${API_URL}${id}/`, updatedData);
//         loadData();
//       }
//     } catch (error) {
//       console.error("Error marking as returned:", error);
//     }
//   };

//   const updateStatus = async (id, newStatus) => {
//     try {
//       const item = items.find(r => r.id === id);
//       if (item) {
//         const updatedData = { ...item, status: newStatus };
//         if (newStatus === "Returned" && !item.actual_return) {
//           updatedData.actual_return = new Date().toISOString().split("T")[0];
//           updatedData.qty_returned = item.qty_issued;
//         }
//         await axios.put(`${API_URL}${id}/`, updatedData);
//         loadData();
//       }
//     } catch (error) {
//       console.error("Error updating status:", error);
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
//         qty_issued: Number(form.qty_issued || 0),
//         qty_returned: Number(form.qty_returned || 0),
//       };

//       // Auto-calculate if returned quantity equals issued quantity
//       if (payload.qty_returned === payload.qty_issued && payload.status !== "Returned") {
//         payload.status = "Returned";
//         if (!payload.actual_return) {
//           payload.actual_return = new Date().toISOString().split("T")[0];
//         }
//       }

//       if (mode === "add") {
//         await axios.post(API_URL, payload);
//       } else if (mode === "edit") {
//         await axios.put(`${API_URL}${selectedId}/`, payload);
//       }

//       setShowModal(false);
//       setForm(emptyForm);
//       loadData();
//     } catch (error) {
//       console.error("Error saving returnable:", error);
//     }
//   };

//   // ================= RENDER =================
//   return (
//     <div className="returnable-container">
//       {/* HEADER */}
//       <div className="returnable-header">
//         <div className="header-left">
//           <h1 className="page-title">Returnable Items</h1>
//           <div className="stats">
//             <span className="stat-badge">Total: {items.length}</span>
//             <span className="stat-badge">Issued: {items.filter(r => r.status === 'Issued').length}</span>
//             <span className="stat-badge">Returned: {items.filter(r => r.status === 'Returned').length}</span>
//             <span className="stat-badge">Pending: {items.filter(r => 
//               r.status === 'Issued' && 
//               r.expected_return && 
//               new Date(r.expected_return) < new Date()
//             ).length}</span>
//           </div>
//         </div>

//         <div className="header-right">
//           <div className="search-container">
//             <Search className="search-icon" size={18} />
//             <input
//               className="search-input"
//               placeholder="Search returnable items..."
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
//               <option value="Issued">Issued</option>
//               <option value="Returned">Returned</option>
//               <option value="Overdue">Overdue</option>
//               <option value="Damaged">Damaged</option>
//             </select>
//           </div>

//           <div className="filter-container">
//             <Package size={18} />
//             <select
//               className="filter-select"
//               value={conditionFilter}
//               onChange={(e) => setConditionFilter(e.target.value)}
//             >
//               <option value="all">All Condition</option>
//               <option value="Good">Good</option>
//               <option value="Fair">Fair</option>
//               <option value="Damaged">Damaged</option>
//               <option value="Under Repair">Under Repair</option>
//             </select>
//           </div>

//           <button className="btn-export" onClick={exportToExcel}>
//             <Download size={18} />
//             Export Excel
//           </button>

//           <button className="btn-primary" onClick={openAdd}>
//             <Plus size={18} />
//             Add Returnable
//           </button>
//         </div>
//       </div>

//       {/* TABLE CONTAINER */}
//       <div className="table-container">
//         <div className="table-wrapper">
//           <table className="returnable-table">
//             <thead>
//               <tr>
//                 <th>#</th>
//                 <th>Returnable ID</th>
//                 <th>Item</th>
//                 <th>SKU</th>
//                 <th>Issued To</th>
//                 <th>Issue Date</th>
//                 <th>Expected Return</th>
//                 <th>Actual Return</th>
//                 <th>Qty Issued</th>
//                 <th>Qty Returned</th>
//                 <th>Status</th>
//                 <th>Condition</th>
//                 <th>Remarks</th>
//                 <th>Actions</th>
//               </tr>
//             </thead>

//             <tbody>
//               {loading ? (
//                 <tr>
//                   <td colSpan="14" className="loading-row">
//                     <div className="loading-spinner"></div>
//                     Loading returnable items...
//                   </td>
//                 </tr>
//               ) : filtered.length === 0 ? (
//                 <tr>
//                   <td colSpan="14" className="empty-row">
//                     <div className="empty-state">
//                       <Package size={48} />
//                       <p>No returnable items found</p>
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
//                 filtered.map((r, i) => {
//                   const isOverdue = r.status === 'Issued' && 
//                     r.expected_return && 
//                     new Date(r.expected_return) < new Date();
                  
//                   const status = isOverdue ? 'Overdue' : r.status;
                  
//                   return (
//                     <tr key={r.id} className={`table-row ${isOverdue ? 'overdue-row' : ''}`}>
//                       <td className="serial">{i + 1}</td>
//                       <td className="returnable-id">{r.returnable_id}</td>
//                       <td className="item-name">{r.item_name}</td>
//                       <td className="sku">{r.sku}</td>
//                       <td className="issued-to">
//                         <div className="issued-badge">
//                           <User size={12} />
//                           {r.issued_to}
//                         </div>
//                       </td>
//                       <td className="date">
//                         <div className="date-with-icon">
//                           <Calendar size={12} />
//                           {r.issue_date}
//                         </div>
//                       </td>
//                       <td className="date">
//                         <div className={`date-with-icon ${isOverdue ? 'overdue-date' : ''}`}>
//                           <Calendar size={12} />
//                           {r.expected_return}
//                           {isOverdue && <AlertCircle size={12} className="overdue-icon" />}
//                         </div>
//                       </td>
//                       <td className="date">
//                         {r.actual_return ? (
//                           <div className="date-with-icon returned">
//                             <Calendar size={12} />
//                             {r.actual_return}
//                           </div>
//                         ) : (
//                           <span className="not-returned">Not returned</span>
//                         )}
//                       </td>
//                       <td className="numeric">{r.qty_issued}</td>
//                       <td className="numeric">
//                         <span className={`qty-returned ${r.qty_returned === r.qty_issued ? 'complete' : 'partial'}`}>
//                           {r.qty_returned}
//                         </span>
//                       </td>
//                       <td>
//                         <div className="status-container">
//                           <span className={`status-badge status-${status.toLowerCase()}`}>
//                             {status === 'Issued' && <Clock size={12} />}
//                             {status === 'Returned' && <CheckCircle size={12} />}
//                             {status === 'Overdue' && <AlertCircle size={12} />}
//                             {status === 'Damaged' && <AlertCircle size={12} />}
//                             {status}
//                           </span>
//                           {mode !== "view" && r.status !== "Returned" && (
//                             <select 
//                               className="quick-status"
//                               value={r.status}
//                               onChange={(e) => updateStatus(r.id, e.target.value)}
//                             >
//                               <option value="Issued">Issued</option>
//                               <option value="Returned">Returned</option>
//                               <option value="Damaged">Damaged</option>
//                             </select>
//                           )}
//                         </div>
//                       </td>
//                       <td>
//                         <span className={`condition-badge condition-${r.condition?.toLowerCase().replace(' ', '-')}`}>
//                           {r.condition}
//                         </span>
//                       </td>
//                       <td className="remarks">
//                         <div className="remarks-text" title={r.remarks}>
//                           {r.remarks?.substring(0, 25)}
//                           {r.remarks?.length > 25 && "..."}
//                         </div>
//                       </td>
//                       <td className="actions">
//                         <div className="action-buttons">
//                           {r.status !== "Returned" && (
//                             <button 
//                               className="btn-action mark-returned" 
//                               onClick={() => markAsReturned(r.id)}
//                               title="Mark as Returned"
//                             >
//                               <RotateCcw size={16} />
//                               <span>Return</span>
//                             </button>
//                           )}
//                           <button 
//                             className="btn-action view" 
//                             onClick={() => openView(r)}
//                             title="View Details"
//                           >
//                             <Eye size={16} />
//                             <span>View</span>
//                           </button>
//                           <button 
//                             className="btn-action edit" 
//                             onClick={() => openEdit(r)}
//                             title="Edit"
//                           >
//                             <Edit size={16} />
//                             <span>Edit</span>
//                           </button>
//                           <button 
//                             className="btn-action delete" 
//                             onClick={() => handleDelete(r.id)}
//                             title="Delete"
//                           >
//                             <Trash2 size={16} />
//                             <span>Delete</span>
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
//             Showing {filtered.length} of {items.length} returnable items
//             {items.filter(r => r.status === 'Issued' && r.expected_return && new Date(r.expected_return) < new Date()).length > 0 && (
//               <span className="overdue-alert">
//                 • {items.filter(r => r.status === 'Issued' && r.expected_return && new Date(r.expected_return) < new Date()).length} overdue
//               </span>
//             )}
//           </div>
//           <div className="footer-actions">
//             <button className="btn-secondary" onClick={exportToExcel}>
//               <Download size={16} />
//               Export Returnables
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
//                 {mode === "add" ? "Add New Returnable Item" :
//                  mode === "edit" ? "Edit Returnable Item" : "Returnable Item Details"}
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
//                   <label>Returnable ID *</label>
//                   <input
//                     name="returnable_id"
//                     value={form.returnable_id}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     placeholder="e.g., RET-001"
//                     required
//                   />
//                 </div>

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
//                   <label>Issued To *</label>
//                   <input
//                     name="issued_to"
//                     value={form.issued_to}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     placeholder="Person/Department"
//                     required
//                   />
//                 </div>

//                 {/* Row 2 */}
//                 <div className="form-group">
//                   <label>Issue Date *</label>
//                   <input
//                     name="issue_date"
//                     type="date"
//                     value={form.issue_date}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     required
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Expected Return Date *</label>
//                   <input
//                     name="expected_return"
//                     type="date"
//                     value={form.expected_return}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     required
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Actual Return Date</label>
//                   <input
//                     name="actual_return"
//                     type="date"
//                     value={form.actual_return}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Quantity Issued *</label>
//                   <input
//                     name="qty_issued"
//                     type="number"
//                     value={form.qty_issued}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     min="1"
//                     required
//                   />
//                 </div>

//                 {/* Row 3 */}
//                 <div className="form-group">
//                   <label>Quantity Returned</label>
//                   <input
//                     name="qty_returned"
//                     type="number"
//                     value={form.qty_returned}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     min="0"
//                     max={form.qty_issued}
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Status</label>
//                   <select
//                     name="status"
//                     value={form.status}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                   >
//                     <option value="Issued">Issued</option>
//                     <option value="Returned">Returned</option>
//                     <option value="Damaged">Damaged</option>
//                     <option value="Lost">Lost</option>
//                   </select>
//                 </div>

//                 <div className="form-group">
//                   <label>Condition</label>
//                   <select
//                     name="condition"
//                     value={form.condition}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                   >
//                     <option value="Good">Good</option>
//                     <option value="Fair">Fair</option>
//                     <option value="Damaged">Damaged</option>
//                     <option value="Under Repair">Under Repair</option>
//                     <option value="Lost">Lost</option>
//                   </select>
//                 </div>

//                 {/* Row 4 - Full Width */}
//                 <div className="form-group full-width">
//                   <label>Remarks</label>
//                   <textarea
//                     name="remarks"
//                     value={form.remarks}
//                     onChange={handleChange}
//                     disabled={mode === "view"}
//                     placeholder="Additional remarks or condition details"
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
//                   {mode === "add" ? "Add Returnable" : "Update Returnable"}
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
import { Eye, Edit, Trash2, Download, Search, Filter, Plus, X, CheckCircle, Clock, AlertCircle, Package, User, Calendar, RotateCcw } from "lucide-react";
import "./Returnable.css";
import * as XLSX from "xlsx";

const API_URL = "http://127.0.0.1:8000/returnables/";

interface ReturnableItem {
  id: number;
  returnable_id: string;
  item_name: string;
  sku: string;
  issued_to: string;
  issue_date: string;
  expected_return: string;
  actual_return: string;
  qty_issued: number;
  qty_returned: number;
  status: string;
  condition: string;
  remarks: string;
}

const emptyForm: ReturnableItem = {
  id: 0,
  returnable_id: "",
  item_name: "",
  sku: "",
  issued_to: "",
  issue_date: "",
  expected_return: "",
  actual_return: "",
  qty_issued: 1,
  qty_returned: 0,
  status: "Issued",
  condition: "Good",
  remarks: "",
};

export default function Returnable() {
  const [items, setItems] = useState<ReturnableItem[]>([]);
  const [filtered, setFiltered] = useState<ReturnableItem[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [conditionFilter, setConditionFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [mode, setMode] = useState("add");
  const [form, setForm] = useState<ReturnableItem>(emptyForm);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URL);
      setItems(res.data);
      setFiltered(res.data);
    } catch (error) {
      console.error("Error loading returnables:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  useEffect(() => {
    let data = [...items];
    if (search) {
      const searchLower = search.toLowerCase();
      data = data.filter((r) =>
        r.returnable_id?.toLowerCase().includes(searchLower) ||
        r.item_name?.toLowerCase().includes(searchLower) ||
        r.sku?.toLowerCase().includes(searchLower) ||
        r.issued_to?.toLowerCase().includes(searchLower) ||
        r.remarks?.toLowerCase().includes(searchLower)
      );
    }
    if (statusFilter !== "all") data = data.filter((r) => r.status === statusFilter);
    if (conditionFilter !== "all") data = data.filter((r) => r.condition === conditionFilter);
    setFiltered(data);
  }, [search, statusFilter, conditionFilter, items]);

  const exportToExcel = () => {
    const exportData = filtered.map((r, index) => ({
      "#": index + 1,
      "Returnable ID": r.returnable_id,
      "Item Name": r.item_name,
      "SKU": r.sku,
      "Issued To": r.issued_to,
      "Issue Date": r.issue_date,
      "Expected Return": r.expected_return,
      "Actual Return": r.actual_return,
      "Qty Issued": r.qty_issued,
      "Qty Returned": r.qty_returned,
      "Status": r.status,
      "Condition": r.condition,
      "Remarks": r.remarks,
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Returnables");
    const maxWidth = exportData.reduce((w: number, r) => Math.max(w, r["Item Name"]?.length || 0), 10);
    worksheet['!cols'] = [{ wch: maxWidth + 2 }];
    XLSX.writeFile(workbook, `returnables_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const openAdd = () => {
    setMode("add");
    setForm({
      ...emptyForm,
      returnable_id: `RET-${Date.now().toString().slice(-8)}`,
      issue_date: new Date().toISOString().split("T")[0],
      expected_return: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    });
    setShowModal(true);
  };

  const openView = (row: ReturnableItem) => { setMode("view"); setForm(row); setShowModal(true); };
  const openEdit = (row: ReturnableItem) => { setMode("edit"); setSelectedId(row.id); setForm(row); setShowModal(true); };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this returnable item?")) return;
    try {
      await axios.delete(`${API_URL}${id}/`);
      loadData();
    } catch (error) {
      console.error("Error deleting returnable:", error);
    }
  };

  const markAsReturned = async (id: number) => {
    try {
      const item = items.find(r => r.id === id);
      if (item && item.status !== "Returned") {
        const updatedData = { ...item, status: "Returned", actual_return: new Date().toISOString().split("T")[0], qty_returned: item.qty_issued };
        await axios.put(`${API_URL}${id}/`, updatedData);
        loadData();
      }
    } catch (error) {
      console.error("Error marking as returned:", error);
    }
  };

  const updateStatus = async (id: number, newStatus: string) => {
    try {
      const item = items.find(r => r.id === id);
      if (item) {
        const updatedData: ReturnableItem = { ...item, status: newStatus };
        if (newStatus === "Returned" && !item.actual_return) {
          updatedData.actual_return = new Date().toISOString().split("T")[0];
          updatedData.qty_returned = item.qty_issued;
        }
        await axios.put(`${API_URL}${id}/`, updatedData);
        loadData();
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm({ ...form, [name]: type === 'number' ? parseFloat(value) || 0 : value });
  };

  const handleSave = async () => {
    try {
      const payload = { ...form, qty_issued: Number(form.qty_issued || 0), qty_returned: Number(form.qty_returned || 0) };
      if (payload.qty_returned === payload.qty_issued && payload.status !== "Returned") {
        payload.status = "Returned";
        if (!payload.actual_return) payload.actual_return = new Date().toISOString().split("T")[0];
      }
      if (mode === "add") await axios.post(API_URL, payload);
      else if (mode === "edit") await axios.put(`${API_URL}${selectedId}/`, payload);
      setShowModal(false);
      setForm(emptyForm);
      loadData();
    } catch (error) {
      console.error("Error saving returnable:", error);
    }
  };

  return (
    <div className="returnable-container">
      <div className="returnable-header">
        <div className="header-left">
          <h1 className="page-title">Returnable Items</h1>
          <div className="stats">
            <span className="stat-badge">Total: {items.length}</span>
            <span className="stat-badge">Issued: {items.filter(r => r.status === 'Issued').length}</span>
            <span className="stat-badge">Returned: {items.filter(r => r.status === 'Returned').length}</span>
            <span className="stat-badge">Pending: {items.filter(r => r.status === 'Issued' && r.expected_return && new Date(r.expected_return) < new Date()).length}</span>
          </div>
        </div>

        <div className="header-right">
          <div className="search-container">
            <Search className="search-icon" size={18} />
            <input className="search-input" placeholder="Search returnable items..." value={search} onChange={(e) => setSearch(e.target.value)} />
            {search && <X className="clear-search" size={16} onClick={() => setSearch("")} />}
          </div>
          <div className="filter-container">
            <Filter size={18} />
            <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="Issued">Issued</option>
              <option value="Returned">Returned</option>
              <option value="Overdue">Overdue</option>
              <option value="Damaged">Damaged</option>
            </select>
          </div>
          <div className="filter-container">
            <Package size={18} />
            <select className="filter-select" value={conditionFilter} onChange={(e) => setConditionFilter(e.target.value)}>
              <option value="all">All Condition</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Damaged">Damaged</option>
              <option value="Under Repair">Under Repair</option>
            </select>
          </div>
          <button className="btn-export" onClick={exportToExcel}><Download size={18} />Export Excel</button>
          <button className="btn-primary" onClick={openAdd}><Plus size={18} />Add Returnable</button>
        </div>
      </div>

      <div className="table-container">
        <div className="table-wrapper">
          <table className="returnable-table">
            <thead>
              <tr>
                <th>#</th><th>Returnable ID</th><th>Item</th><th>SKU</th><th>Issued To</th>
                <th>Issue Date</th><th>Expected Return</th><th>Actual Return</th>
                <th>Qty Issued</th><th>Qty Returned</th><th>Status</th><th>Condition</th><th>Remarks</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={14} className="loading-row"><div className="loading-spinner"></div>Loading returnable items...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={14} className="empty-row"><div className="empty-state"><Package size={48} /><p>No returnable items found</p>{search && <button className="btn-clear-search" onClick={() => setSearch("")}>Clear search</button>}</div></td></tr>
              ) : (
                filtered.map((r, i) => {
                  const isOverdue = r.status === 'Issued' && r.expected_return && new Date(r.expected_return) < new Date();
                  const status = isOverdue ? 'Overdue' : r.status;
                  return (
                    <tr key={r.id} className={`table-row ${isOverdue ? 'overdue-row' : ''}`}>
                      <td className="serial">{i + 1}</td>
                      <td className="returnable-id">{r.returnable_id}</td>
                      <td className="item-name">{r.item_name}</td>
                      <td className="sku">{r.sku}</td>
                      <td className="issued-to"><div className="issued-badge"><User size={12} />{r.issued_to}</div></td>
                      <td className="date"><div className="date-with-icon"><Calendar size={12} />{r.issue_date}</div></td>
                      <td className="date">
                        <div className={`date-with-icon ${isOverdue ? 'overdue-date' : ''}`}>
                          <Calendar size={12} />{r.expected_return}
                          {isOverdue && <AlertCircle size={12} className="overdue-icon" />}
                        </div>
                      </td>
                      <td className="date">
                        {r.actual_return ? <div className="date-with-icon returned"><Calendar size={12} />{r.actual_return}</div> : <span className="not-returned">Not returned</span>}
                      </td>
                      <td className="numeric">{r.qty_issued}</td>
                      <td className="numeric"><span className={`qty-returned ${r.qty_returned === r.qty_issued ? 'complete' : 'partial'}`}>{r.qty_returned}</span></td>
                      <td>
                        <div className="status-container">
                          <span className={`status-badge status-${status.toLowerCase()}`}>
                            {status === 'Issued' && <Clock size={12} />}
                            {status === 'Returned' && <CheckCircle size={12} />}
                            {(status === 'Overdue' || status === 'Damaged') && <AlertCircle size={12} />}
                            {status}
                          </span>
                          {mode !== "view" && r.status !== "Returned" && (
                            <select className="quick-status" value={r.status} onChange={(e) => updateStatus(r.id, e.target.value)}>
                              <option value="Issued">Issued</option>
                              <option value="Returned">Returned</option>
                              <option value="Damaged">Damaged</option>
                            </select>
                          )}
                        </div>
                      </td>
                      <td><span className={`condition-badge condition-${r.condition?.toLowerCase().replace(' ', '-')}`}>{r.condition}</span></td>
                      <td className="remarks"><div className="remarks-text" title={r.remarks}>{r.remarks?.substring(0, 25)}{r.remarks?.length > 25 && "..."}</div></td>
                      <td className="actions">
                        <div className="action-buttons">
                          {r.status !== "Returned" && <button className="btn-action mark-returned" onClick={() => markAsReturned(r.id)} title="Mark as Returned"><RotateCcw size={16} /><span>Return</span></button>}
                          <button className="btn-action view" onClick={() => openView(r)} title="View Details"><Eye size={16} /><span>View</span></button>
                          <button className="btn-action edit" onClick={() => openEdit(r)} title="Edit"><Edit size={16} /><span>Edit</span></button>
                          <button className="btn-action delete" onClick={() => handleDelete(r.id)} title="Delete"><Trash2 size={16} /><span>Delete</span></button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <div className="footer-info">
            Showing {filtered.length} of {items.length} returnable items
            {items.filter(r => r.status === 'Issued' && r.expected_return && new Date(r.expected_return) < new Date()).length > 0 && (
              <span className="overdue-alert"> • {items.filter(r => r.status === 'Issued' && r.expected_return && new Date(r.expected_return) < new Date()).length} overdue</span>
            )}
          </div>
          <div className="footer-actions">
            <button className="btn-secondary" onClick={exportToExcel}><Download size={16} />Export Returnables</button>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{mode === "add" ? "Add New Returnable Item" : mode === "edit" ? "Edit Returnable Item" : "Returnable Item Details"}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Returnable ID *</label>
                  <input name="returnable_id" value={form.returnable_id} onChange={handleChange} disabled={mode === "view"} placeholder="e.g., RET-001" required />
                </div>
                <div className="form-group">
                  <label>Item Name *</label>
                  <input name="item_name" value={form.item_name} onChange={handleChange} disabled={mode === "view"} placeholder="Enter item name" required />
                </div>
                <div className="form-group">
                  <label>SKU</label>
                  <input name="sku" value={form.sku} onChange={handleChange} disabled={mode === "view"} placeholder="Stock keeping unit" />
                </div>
                <div className="form-group">
                  <label>Issued To *</label>
                  <input name="issued_to" value={form.issued_to} onChange={handleChange} disabled={mode === "view"} placeholder="Person/Department" required />
                </div>
                <div className="form-group">
                  <label>Issue Date *</label>
                  <input name="issue_date" type="date" value={form.issue_date} onChange={handleChange} disabled={mode === "view"} required />
                </div>
                <div className="form-group">
                  <label>Expected Return Date *</label>
                  <input name="expected_return" type="date" value={form.expected_return} onChange={handleChange} disabled={mode === "view"} required />
                </div>
                <div className="form-group">
                  <label>Actual Return Date</label>
                  <input name="actual_return" type="date" value={form.actual_return} onChange={handleChange} disabled={mode === "view"} />
                </div>
                <div className="form-group">
                  <label>Quantity Issued *</label>
                  <input name="qty_issued" type="number" value={form.qty_issued} onChange={handleChange} disabled={mode === "view"} min="1" required />
                </div>
                <div className="form-group">
                  <label>Quantity Returned</label>
                  <input name="qty_returned" type="number" value={form.qty_returned} onChange={handleChange} disabled={mode === "view"} min="0" max={form.qty_issued} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={form.status} onChange={handleChange} disabled={mode === "view"}>
                    <option value="Issued">Issued</option>
                    <option value="Returned">Returned</option>
                    <option value="Damaged">Damaged</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Condition</label>
                  <select name="condition" value={form.condition} onChange={handleChange} disabled={mode === "view"}>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Damaged">Damaged</option>
                    <option value="Under Repair">Under Repair</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>
                <div className="form-group full-width">
                  <label>Remarks</label>
                  <textarea name="remarks" value={form.remarks} onChange={handleChange} disabled={mode === "view"} placeholder="Additional remarks or condition details" rows={3} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              {mode !== "view" && <button className="btn-primary" onClick={handleSave}>{mode === "add" ? "Add Returnable" : "Update Returnable"}</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

