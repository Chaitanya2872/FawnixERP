// @ts-nocheck
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  FiBox,
  FiPackage,
  FiAlertTriangle,
  FiTrendingUp,
  FiRefreshCw,
} from "react-icons/fi";
import {
  INVENTORY_EXECUTIVE_OVERVIEW_API,
  INVENTORY_MONTHLY_CONSUMPTION_API,
} from "../api";
import "./InventoryExecutiveOverview.css";

export default function InventoryExecutiveOverview() {
  const [kpis, setKpis] = useState(null);
  const [trend, setTrend] = useState([]);

  useEffect(() => {
    fetchKpis();
    fetchTrend();
  }, []);

  const fetchKpis = async () => {
    const res = await axios.get(INVENTORY_EXECUTIVE_OVERVIEW_API);
    setKpis(res.data);
  };

  const fetchTrend = async () => {
    const res = await axios.get(INVENTORY_MONTHLY_CONSUMPTION_API);
    setTrend(res.data?.data || []);
  };

  if (!kpis) {
    return <div className="loading">Loading Executive Overview...</div>;
  }

  const totalConsumption = trend.reduce((acc, row) => acc + Number(row.value || 0), 0);
  const avgConsumption = trend.length ? Math.round((totalConsumption / trend.length) * 10) / 10 : 0;
  const peakRow = trend.reduce(
    (max, row) => (Number(row.value || 0) > Number(max.value || 0) ? row : max),
    trend[0] || { month: "-", value: 0 }
  );

  const renderTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    return (
      <div className="exec-tooltip">
        <small>{label}</small>
        <strong>Value: {Number(payload[0].value || 0).toLocaleString()}</strong>
      </div>
    );
  };

  return (
    <div className="exec-container">
      <div className="exec-header">
        <div>
          <h1>Executive Overview Dashboard</h1>
          <p>Real-time insights | Inventory performance</p>
        </div>
        <button className="refresh-btn" onClick={() => { fetchKpis(); fetchTrend(); }}>
          <FiRefreshCw /> Refresh
        </button>
      </div>

      <div className="kpi-grid">
        <KpiCard
          icon={<FiTrendingUp />}
          title="Stock Value in Hand"
          value={`Rs ${(kpis.total_stock_value || 0).toLocaleString()}`}
          trend="+8.7%"
        />
        <KpiCard
          icon={<FiPackage />}
          title="Total Items"
          value={kpis.total_items || 0}
          trend="+4.2%"
        />
        <KpiCard
          icon={<FiAlertTriangle />}
          title="Low Stock Items"
          value={kpis.low_stock_items || 0}
          danger
          trend="-16.8%"
        />
        <KpiCard
          icon={<FiBox />}
          title="Total Stock Quantity"
          value={kpis.total_stock_quantity || 0}
          trend="-14.1%"
        />
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-head">
            <h3>Monthly Consumed Stock Value Trend</h3>
            <span className="chart-pill">Avg: {avgConsumption.toLocaleString()}</span>
          </div>

          {trend.length === 0 ? (
            <p className="chart-empty">No consumption data available</p>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip content={renderTooltip} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#1d4ed8"
                  strokeWidth={3}
                  dot={{ r: 4, stroke: "#1d4ed8", strokeWidth: 2, fill: "#fff" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card wave">
          <div className="wave-header">
            <h3>Wave Consumption Trend</h3>
            <div className="wave-subtitle">
              <span className="chart-pill">Peak: {peakRow.month}</span>
              <span className="chart-pill">Total: {totalConsumption.toLocaleString()}</span>
            </div>
          </div>

          {trend.length === 0 ? (
            <p className="chart-empty">No consumption data available</p>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={trend} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="execWaveFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip content={renderTooltip} />
                <Area
                  type="natural"
                  dataKey="value"
                  stroke="#2563eb"
                  strokeWidth={3}
                  fill="url(#execWaveFill)"
                  dot={{ r: 3, stroke: "#2563eb", strokeWidth: 2, fill: "#ffffff" }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon, title, value, trend, danger }) {
  return (
    <div className={`kpi-card ${danger ? "danger" : ""}`}>
      <div className="kpi-top">
        <div className={`kpi-icon ${danger ? "danger" : ""}`}>{icon}</div>
        <span className={trend.startsWith("-") ? "down" : "up"}>{trend}</span>
      </div>

      <p className="kpi-title">{title}</p>
      <h2 className="kpi-value">{value}</h2>
    </div>
  );
}
