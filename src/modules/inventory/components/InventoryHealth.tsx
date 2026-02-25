// // @ts-nocheck
// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer,
//   Cell
// } from "recharts";
// import {
//   FaBoxes,
//   FaWarehouse,
//   FaArrowDown,
//   FaHeartbeat
// } from "react-icons/fa";
// import { INVENTORY_ITEMS_API } from "../api";
// import "./InventoryHealth.css";

// const API_URL = INVENTORY_ITEMS_API;
// const ROP_LIMIT = 5;
// const DAILY_USAGE = 1;

// const InventoryHealth = () => {
//   const [items, setItems] = useState([]);

//   useEffect(() => {
//     axios.get(API_URL).then(res => setItems(res.data));
//   }, []);

//   /* ================= SUMMARY ================= */
//   const totalItems = items.length;
//   const totalStock = items.reduce((a, b) => a + b.stock, 0);

//   const belowROP = items.filter(i => i.stock <= ROP_LIMIT);
//   const aboveROP = items.filter(i => i.stock > ROP_LIMIT);

//   const status = belowROP.length > aboveROP.length ? "Critical" : "Healthy";

//   /* ================= DAYS LEFT ================= */
//   const daysLeftItems = items
//     .map(i => ({
//       name: i.item_name,
//       days: Math.max(1, Math.floor(i.stock / DAILY_USAGE)),
//       stock: i.stock
//     }))
//     .sort((a, b) => a.days - b.days)
//     .slice(0, 20);

//   const barColor = (days) => {
//     if (days <= 7) return "#ef4444";
//     if (days <= 15) return "#f59e0b";
//     if (days <= 30) return "#8b5cf6";
//     return "#22c55e";
//   };

//   /* ================= RANGE ================= */
//   const ranges = {
//     "1-7 days": 0,
//     "7-15 days": 0,
//     "15-30 days": 0,
//     "30-60 days": 0,
//     "60+ days": 0
//   };

//   items.forEach(i => {
//     const days = Math.max(1, Math.floor(i.stock / DAILY_USAGE));
//     if (days <= 7) ranges["1-7 days"]++;
//     else if (days <= 15) ranges["7-15 days"]++;
//     else if (days <= 30) ranges["15-30 days"]++;
//     else if (days <= 60) ranges["30-60 days"]++;
//     else ranges["60+ days"]++;
//   });

//   const rangeData = Object.keys(ranges).map(key => ({
//     range: key,
//     value: ranges[key]
//   }));

//   const avgDaysLeft = daysLeftItems.length
//     ? Math.round(daysLeftItems.reduce((sum, i) => sum + i.days, 0) / daysLeftItems.length)
//     : 0;
//   const criticalRate = totalItems ? Math.round((belowROP.length / totalItems) * 100) : 0;
//   const topRange = rangeData.reduce(
//     (max, cur) => (cur.value > max.value ? cur : max),
//     { range: "—", value: 0 }
//   );

//   return (
//     <div className="inventory-health">
//       <div className="health-header">
//         <div>
//           <h1>Inventory Health</h1>
//           <p className="subtitle">Risk, coverage, and stock readiness at a glance</p>
//         </div>
//       </div>

//       {/* ================= SUMMARY ================= */}
//       <div className="summary-grid">

//         <div className="summary-card blue">
//           <div className="icon"><FaBoxes /></div>
//           <div>
//             <p>Total Items</p>
//             <h2>{totalItems}</h2>
//           </div>
//         </div>

//         <div className="summary-card green">
//           <div className="icon"><FaWarehouse /></div>
//           <div>
//             <p>Total Stock</p>
//             <h2>{totalStock}</h2>
//           </div>
//         </div>

//         <div className="summary-card orange">
//           <div className="icon"><FaArrowDown /></div>
//           <div>
//             <p>Consumed Entries</p>
//             <h2>—</h2>
//           </div>
//         </div>

//         <div className={`summary-card red`}>
//           <div className="icon"><FaHeartbeat /></div>
//           <div>
//             <p>Status</p>
//             <h2>{status}</h2>
//           </div>
//         </div>

//       </div>

//       {/* ================= ANALYTICS STRIP ================= */}
//       <div className="analytics-strip">
//         <div className="analytics-card">
//           <span>Critical Rate</span>
//           <h3>{criticalRate}%</h3>
//           <p>Items below ROP</p>
//         </div>
//         <div className="analytics-card">
//           <span>Avg Days Left</span>
//           <h3>{avgDaysLeft}</h3>
//           <p>Based on current stock</p>
//         </div>
//         <div className="analytics-card">
//           <span>Top Coverage Band</span>
//           <h3>{topRange.range}</h3>
//           <p>{topRange.value} items</p>
//         </div>
//         <div className="analytics-card">
//           <span>Status</span>
//           <h3>{status}</h3>
//           <p>{status === "Critical" ? "Immediate action" : "Stable inventory"}</p>
//         </div>
//       </div>

//       {/* ================= RANGE ================= */}
//       <div className="card">
//         <h3>Stock Coverage by Days Range</h3>
//         <p className="sub">Item distribution by stock days</p>

//         <ResponsiveContainer width="100%" height={260}>
//           <BarChart data={rangeData} barSize={120}>
//             <XAxis dataKey="range" />
//             <YAxis allowDecimals={false} />
//             <Tooltip />
//             <Bar dataKey="value" radius={[12, 12, 0, 0]}>
//               {rangeData.map((_, i) => (
//                 <Cell
//                   key={i}
//                   fill={["#06b6d4", "#f59e0b", "#8b5cf6", "#06b6d4", "#22c55e"][i]}
//                 />
//               ))}
//             </Bar>
//           </BarChart>
//         </ResponsiveContainer>
//       </div>

//       {/* ================= BOTTOM GRID ================= */}
//       <div className="grid-2">

//         {/* DAYS LEFT */}
//         <div className="card chart-card">
//           <h3>Days Left per Item</h3>
//           <p className="sub">Stock & days visibility</p>

//           <ResponsiveContainer width="100%" height={320}>
//             <BarChart data={daysLeftItems} barSize={33}>
//               <XAxis
//                 dataKey="name"
//                 angle={-45}
//                 textAnchor="end"
//                 height={80}
//               />
//               <YAxis />
//               <Tooltip />
//               <Bar dataKey="days">
//                 {daysLeftItems.map((i, index) => (
//                   <Cell key={index} fill={barColor(i.days)} />
//                 ))}
//               </Bar>
//             </BarChart>
//           </ResponsiveContainer>
//         </div>

//         {/* ROP */}
//         <div className="card rop">
//           <h3>SKUs Below ROP</h3>
//           <p className="sub">ROP ≤ {ROP_LIMIT}</p>

//           <div className="circle">
//             <h2>{totalItems ? Math.round((belowROP.length / totalItems) * 100) : 0}%</h2>
//             <span>Below ROP</span>
//           </div>

//           <div className="rop-stats">
//             <div>
//               <b>{belowROP.length}</b>
//               <span>Below ROP</span>
//             </div>
//             <div>
//               <b>{aboveROP.length}</b>
//               <span>Above ROP</span>
//             </div>
//             <div>
//               <b>{totalItems}</b>
//               <span>Total SKUs</span>
//             </div>
//           </div>
//         </div>

//       </div>
//     </div>
//   );
// };

// export default InventoryHealth;



// @ts-nocheck
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";
import {
  FaBoxes,
  FaWarehouse,
  FaArrowDown,
  FaHeartbeat
} from "react-icons/fa";
import { INVENTORY_ITEMS_API } from "../api";
import "./InventoryHealth.css";

const API_URL = INVENTORY_ITEMS_API;
const ROP_LIMIT = 5;
const DAILY_USAGE = 1;

const InventoryHealth = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    axios.get(API_URL).then(res => setItems(res.data));
  }, []);

  /* ================= SUMMARY ================= */
  const totalItems = items.length;
  const totalStock = items.reduce((a, b) => a + (b.stock || 0), 0);

  const belowROP = items.filter(i => i.stock <= ROP_LIMIT);
  const aboveROP = items.filter(i => i.stock > ROP_LIMIT);

  const status = belowROP.length > aboveROP.length ? "Critical" : "Healthy";

  /* ================= DAYS LEFT ================= */
  const daysLeftItems = items
    .map(i => ({
      name: i.item_name || i.name || `Item ${i.id}`,
      days: Math.max(1, Math.floor((i.stock || 0) / DAILY_USAGE)),
      stock: i.stock || 0
    }))
    .sort((a, b) => a.days - b.days)
    .slice(0, 20);

  const barColor = (days) => {
    if (days <= 7) return "#ef4444";
    if (days <= 15) return "#f59e0b";
    if (days <= 30) return "#8b5cf6";
    return "#22c55e";
  };

  /* ================= RANGE ================= */
  const ranges = {
    "1-7 days": 0,
    "7-15 days": 0,
    "15-30 days": 0,
    "30-60 days": 0,
    "60+ days": 0
  };

  items.forEach(i => {
    const days = Math.max(1, Math.floor((i.stock || 0) / DAILY_USAGE));
    if (days <= 7) ranges["1-7 days"]++;
    else if (days <= 15) ranges["7-15 days"]++;
    else if (days <= 30) ranges["15-30 days"]++;
    else if (days <= 60) ranges["30-60 days"]++;
    else ranges["60+ days"]++;
  });

  const rangeData = Object.keys(ranges).map(key => ({
    range: key,
    value: ranges[key]
  }));

  const avgDaysLeft = daysLeftItems.length
    ? Math.round(daysLeftItems.reduce((sum, i) => sum + i.days, 0) / daysLeftItems.length)
    : 0;
  const criticalRate = totalItems ? Math.round((belowROP.length / totalItems) * 100) : 0;
  const topRange = rangeData.reduce(
    (max, cur) => (cur.value > max.value ? cur : max),
    { range: "—", value: 0 }
  );

  return (
    <div className="inventory-health">
      <div className="health-header">
        <div>
          <h1>Inventory Health</h1>
          <p className="subtitle">Risk, coverage, and stock readiness at a glance</p>
        </div>
      </div>

      {/* ================= SUMMARY ================= */}
      <div className="summary-grid">

        <div className="summary-card blue">
          <div className="icon"><FaBoxes /></div>
          <div>
            <p>Total Items</p>
            <h2>{totalItems}</h2>
          </div>
        </div>

        <div className="summary-card green">
          <div className="icon"><FaWarehouse /></div>
          <div>
            <p>Total Stock</p>
            <h2>{totalStock}</h2>
          </div>
        </div>

        <div className="summary-card orange">
          <div className="icon"><FaArrowDown /></div>
          <div>
            <p>Consumed Entries</p>
            <h2>—</h2>
          </div>
        </div>

        <div className={`summary-card red`}>
          <div className="icon"><FaHeartbeat /></div>
          <div>
            <p>Status</p>
            <h2>{status}</h2>
          </div>
        </div>

      </div>

      {/* ================= ANALYTICS STRIP ================= */}
      <div className="analytics-strip">
        <div className="analytics-card">
          <span>Critical Rate</span>
          <h3>{criticalRate}%</h3>
          <p>Items below ROP</p>
        </div>
        <div className="analytics-card">
          <span>Avg Days Left</span>
          <h3>{avgDaysLeft}</h3>
          <p>Based on current stock</p>
        </div>
        <div className="analytics-card">
          <span>Top Coverage Band</span>
          <h3>{topRange.range}</h3>
          <p>{topRange.value} items</p>
        </div>
        <div className="analytics-card">
          <span>Status</span>
          <h3>{status}</h3>
          <p>{status === "Critical" ? "Immediate action" : "Stable inventory"}</p>
        </div>
      </div>

      {/* ================= RANGE ================= */}
      <div className="card">
        <h3>Stock Coverage by Days Range</h3>
        <p className="sub">Item distribution by stock days</p>

        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={rangeData} barSize={120}>
            <XAxis dataKey="range" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="value" radius={[12, 12, 0, 0]}>
              {rangeData.map((_, i) => (
                <Cell
                  key={i}
                  fill={["#06b6d4", "#f59e0b", "#8b5cf6", "#06b6d4", "#22c55e"][i]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ================= BOTTOM GRID ================= */}
      <div className="grid-2">

        {/* DAYS LEFT */}
        <div className="card chart-card">
          <h3>Days Left per Item</h3>
          <p className="sub">Stock & days visibility</p>

          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={daysLeftItems} barSize={33}>
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={80}
                interval={0}
              />
              <YAxis />
              <Tooltip />
              <Bar dataKey="days">
                {daysLeftItems.map((i, index) => (
                  <Cell key={index} fill={barColor(i.days)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* ROP */}
        <div className="card rop">
          <h3>SKUs Below ROP</h3>
          <p className="sub">ROP ≤ {ROP_LIMIT}</p>

          <div className="circle">
            <h2>{totalItems ? Math.round((belowROP.length / totalItems) * 100) : 0}%</h2>
            <span>Below ROP</span>
          </div>

          <div className="rop-stats">
            <div>
              <b>{belowROP.length}</b>
              <span>Below ROP</span>
            </div>
            <div>
              <b>{aboveROP.length}</b>
              <span>Above ROP</span>
            </div>
            <div>
              <b>{totalItems}</b>
              <span>Total SKUs</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default InventoryHealth;