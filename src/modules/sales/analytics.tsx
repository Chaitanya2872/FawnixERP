"use client";

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SalesLayout } from "./layout";
import { useSalesOrders } from "./hooks";

type TrendView = "daily" | "weekly" | "monthly";

type TrendBucket = {
  key: string;
  label: string;
  orders: number;
  revenue: number;
};

type TrendBucketWithGrowth = TrendBucket & {
  growth: number;
};

function getWeekStart(date: Date) {
  const copy = new Date(date);
  const day = copy.getDay();
  const diff = copy.getDate() - day + (day === 0 ? -6 : 1);
  copy.setDate(diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCurrencyCompact(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatBucketLabel(date: Date, view: TrendView) {
  if (view === "daily") {
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
  }

  if (view === "weekly") {
    const weekEnd = new Date(date);
    weekEnd.setDate(date.getDate() + 6);
    const start = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
    const end = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(weekEnd);
    return `${start} - ${end}`;
  }

  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(date);
}

function getBucketDate(orderDate: Date, view: TrendView) {
  if (view === "daily") {
    const day = new Date(orderDate);
    day.setHours(0, 0, 0, 0);
    return day;
  }

  if (view === "weekly") {
    return getWeekStart(orderDate);
  }

  return new Date(orderDate.getFullYear(), orderDate.getMonth(), 1);
}

export default function SalesAnalyticsPage() {
  const navigate = useNavigate();
  const { orders, loading, error } = useSalesOrders();
  const [view, setView] = useState<TrendView>("daily");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const trend = useMemo(() => {
    const map = new Map<string, TrendBucket>();

    orders.forEach((order) => {
      const bucketDate = getBucketDate(order.orderDate, view);
      const key = bucketDate.toISOString();
      const current = map.get(key);

      if (!current) {
        map.set(key, {
          key,
          label: formatBucketLabel(bucketDate, view),
          orders: 1,
          revenue: order.totalAmount,
        });
      } else {
        current.orders += 1;
        current.revenue += order.totalAmount;
      }
    });

    return Array.from(map.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-12);
  }, [orders, view]);

  const totals = useMemo(() => {
    const totalOrders = trend.reduce((sum, item) => sum + item.orders, 0);
    const totalRevenue = trend.reduce((sum, item) => sum + item.revenue, 0);
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return { totalOrders, totalRevenue, avgOrderValue };
  }, [trend]);

  const trendWithGrowth = useMemo<TrendBucketWithGrowth[]>(() => {
    return trend.map((item, index) => {
      if (index === 0) {
        return { ...item, growth: 0 };
      }
      const previous = trend[index - 1].revenue;
      if (previous === 0) {
        return { ...item, growth: 0 };
      }
      return { ...item, growth: ((item.revenue - previous) / previous) * 100 };
    });
  }, [trend]);

  const growth = useMemo(() => {
    if (trendWithGrowth.length === 0) {
      return 0;
    }
    return trendWithGrowth[trendWithGrowth.length - 1].growth;
  }, [trendWithGrowth]);

  const growthScore = useMemo(() => {
    if (view === "daily") return 20;
    if (view === "weekly") return 50;
    return 70;
  }, [view]);
  const gaugeSegmentCount = 18;
  const activeGaugeSegments =
    trendWithGrowth.length === 0
      ? 0
      : Math.max(2, Math.round((growthScore / 100) * gaugeSegmentCount));

  useEffect(() => {
    setActiveIndex(trendWithGrowth.length > 0 ? trendWithGrowth.length - 1 : null);
  }, [trendWithGrowth]);

  const activeBucket =
    activeIndex !== null && trendWithGrowth[activeIndex]
      ? trendWithGrowth[activeIndex]
      : trendWithGrowth[trendWithGrowth.length - 1];

  const chart = useMemo(() => {
    const width = 920;
    const height = 340;
    const padding = { top: 20, right: 24, bottom: 56, left: 56 };
    const plotWidth = width - padding.left - padding.right;
    const plotHeight = height - padding.top - padding.bottom;

    const maxRevenue = Math.max(...trendWithGrowth.map((item) => item.revenue), 1);
    const maxOrders = Math.max(...trendWithGrowth.map((item) => item.orders), 1);
    const slotWidth = trendWithGrowth.length > 0 ? plotWidth / trendWithGrowth.length : plotWidth;
    const pairWidth = Math.max(28, slotWidth * 0.6);
    const innerGap = Math.max(4, pairWidth * 0.1);
    const barWidth = (pairWidth - innerGap) / 2;

    const bars = trendWithGrowth.map((item, index) => {
      const left = padding.left + slotWidth * index + (slotWidth - pairWidth) / 2;
      const revenueHeight = (item.revenue / maxRevenue) * plotHeight;
      const revenueY = padding.top + (plotHeight - revenueHeight);
      const scaledOrderRevenue = (item.orders / maxOrders) * maxRevenue;
      const orderHeight = (scaledOrderRevenue / maxRevenue) * plotHeight;
      const orderY = padding.top + (plotHeight - orderHeight);

      return {
        index,
        item,
        left,
        revenueX: left,
        revenueY,
        revenueHeight,
        orderX: left + barWidth + innerGap,
        orderY,
        orderHeight,
      };
    });

    const grid = Array.from({ length: 5 }, (_, i) => {
      const ratio = i / 4;
      const y = padding.top + ratio * plotHeight;
      const value = maxRevenue * (1 - ratio);
      return { y, value };
    });

    return {
      width,
      height,
      padding,
      plotWidth,
      plotHeight,
      bars,
      grid,
      slotWidth,
      barWidth,
      pairWidth,
    };
  }, [trendWithGrowth]);

  const actions = (
    <button
      onClick={() => navigate("/sales")}
      className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
    >
      Back to Orders
    </button>
  );

  return (
    <SalesLayout
      title="Sales Analytics"
      description="Daily, weekly, and monthly sales trend overview"
      showCreateButton={false}
      actions={actions}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["daily", "weekly", "monthly"] as TrendView[]).map((option) => (
            <button
              key={option}
              onClick={() => setView(option)}
              className={`rounded-md px-4 py-2 text-sm font-medium capitalize transition-colors ${
                view === option
                  ? "bg-blue-600 text-white"
                  : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <p className={`text-sm font-medium ${growth >= 0 ? "text-emerald-600" : "text-red-600"}`}>
          {growth >= 0 ? "+" : "-"}
          {Math.abs(growth).toFixed(1)}% vs previous period
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-blue-100 bg-gradient-to-r from-blue-600 to-blue-500 p-5 text-white shadow-sm">
          <p className="text-sm text-blue-100">Total Revenue</p>
          <p className="mt-2 text-3xl font-bold">{formatCurrency(totals.totalRevenue)}</p>
          <p className="mt-2 text-xs text-blue-100">Current {view} trend</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Orders</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{totals.totalOrders}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Avg Order Value</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{formatCurrency(totals.avgOrderValue)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Growth</p>
          <p className={`mt-2 text-3xl font-bold ${growth >= 0 ? "text-emerald-600" : "text-red-600"}`}>
            {growth >= 0 ? "+" : "-"}
            {Math.abs(growth).toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Revenue & Orders</h3>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-gray-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-violet-400" /> Revenue
                </span>
                <span className="inline-flex items-center gap-1.5 text-gray-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Order
                </span>
              </div>
              <button className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100">
                Filter
              </button>
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-gray-500">Loading analytics...</p>
          ) : error ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : trendWithGrowth.length === 0 ? (
            <p className="text-sm text-gray-500">No sales data available.</p>
          ) : (
            <div className="space-y-4">
              {activeBucket && (
                <div className="inline-flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{activeBucket.label}</p>
                    <p className={`text-xs ${activeBucket.growth >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                      {activeBucket.growth >= 0 ? "+" : "-"}
                      {Math.abs(activeBucket.growth).toFixed(1)}% vs previous
                    </p>
                  </div>
                  <div className="h-10 w-px bg-gray-200" />
                  <div>
                    <p className="text-xs text-gray-500">Total Sales</p>
                    <p className="text-sm font-semibold text-gray-900">{activeBucket.orders}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Total Revenue</p>
                    <p className="text-sm font-semibold text-gray-900">{formatCurrency(activeBucket.revenue)}</p>
                  </div>
                </div>
              )}

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chart.width} ${chart.height}`}
                  className="min-w-[760px] w-full"
                  onMouseLeave={() => setActiveIndex(trendWithGrowth.length - 1)}
                >
                  {chart.grid.map((line) => (
                    <g key={`grid-${line.y}`}>
                      <line
                        x1={chart.padding.left}
                        y1={line.y}
                        x2={chart.width - chart.padding.right}
                        y2={line.y}
                        stroke="#e5e7eb"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={chart.padding.left - 8}
                        y={line.y + 4}
                        textAnchor="end"
                        className="fill-gray-400 text-[11px]"
                      >
                        {formatCurrencyCompact(line.value)}
                      </text>
                    </g>
                  ))}

                  {chart.bars.map((bar) => (
                    <g key={`bar-${bar.item.key}`}>
                      <rect
                        x={bar.revenueX}
                        y={bar.revenueY}
                        width={chart.barWidth}
                        height={Math.max(bar.revenueHeight, 2)}
                        rx={6}
                        fill="#a78bfa"
                        opacity={activeIndex === null || activeIndex === bar.index ? "0.9" : "0.45"}
                      />
                      <rect
                        x={bar.orderX}
                        y={bar.orderY}
                        width={chart.barWidth}
                        height={Math.max(bar.orderHeight, 2)}
                        rx={6}
                        fill="#2563eb"
                        opacity={activeIndex === null || activeIndex === bar.index ? "0.95" : "0.45"}
                      />

                      <text
                        x={bar.left + chart.pairWidth / 2}
                        y={chart.height - 18}
                        textAnchor="middle"
                        className="fill-gray-500 text-[11px]"
                      >
                        {bar.item.label}
                      </text>
                    </g>
                  ))}

                  {chart.bars.map((bar) => (
                    <rect
                      key={`hit-${bar.item.key}`}
                      x={bar.left - (chart.slotWidth - chart.pairWidth) / 2}
                      y={chart.padding.top}
                      width={chart.slotWidth}
                      height={chart.plotHeight}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setActiveIndex(bar.index)}
                    />
                  ))}
                </svg>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-semibold text-gray-900">Sales Overview</h3>
            <button className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:bg-gray-50">
              ...
            </button>
          </div>

          <div className="relative mx-auto mt-1 mb-10 h-64 w-full max-w-[360px] overflow-hidden">
            <div className="absolute left-1/2 top-[62%] h-0 w-0">
              {Array.from({ length: gaugeSegmentCount }).map((_, index) => {
                const angle = -170 + (index * 340) / (gaugeSegmentCount - 1);
                const isActive = index < activeGaugeSegments;

                return (
                  <span
                    key={`gauge-segment-${index}`}
                    className={
                      isActive
                        ? `sales-segment-active ${growth >= 0 ? "sales-segment-positive" : "sales-segment-low"}`
                        : "sales-segment-inactive"
                    }
                    style={{
                      transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-84px)`,
                      animationDelay: isActive ? `${index * 0.08}s` : undefined,
                    }}
                  />
                );
              })}
            </div>

            <div className="absolute left-1/2 top-[62%] w-[190px] -translate-x-1/2 -translate-y-1/2 text-center">
              <p className="text-[36px] font-bold leading-[1] text-gray-900">{growthScore.toFixed(1)}%</p>
              <p className="mt-2.5 text-sm text-gray-500">Sales Growth</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Number of Sales</p>
              <div className="mt-2 flex items-center gap-2">
                <p className="text-3xl font-bold text-gray-900">{totals.totalOrders}</p>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                  {growth >= 0 ? `+${Math.abs(growth).toFixed(1)}%` : `-${Math.abs(growth).toFixed(1)}%`}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Total Revenue</p>
              <div className="mt-2 flex items-center gap-2">
                <p className="text-3xl font-bold text-gray-900">{formatCurrencyCompact(totals.totalRevenue)}</p>
                <span className="rounded-full bg-gray-900 px-2 py-0.5 text-xs font-semibold text-white">
                  {growth >= 0 ? `+${Math.abs(growth).toFixed(1)}%` : `-${Math.abs(growth).toFixed(1)}%`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes salesPulse {
          0%, 100% { opacity: 0.55; filter: brightness(1); }
          50% { opacity: 1; filter: brightness(1.2); }
        }

        .sales-segment-active {
          position: absolute;
          width: 14px;
          height: 34px;
          border-radius: 9999px;
          animation: salesPulse 2.4s ease-in-out infinite;
        }

        .sales-segment-positive {
          background: linear-gradient(180deg, #60a5fa 0%, #2563eb 100%);
          box-shadow: 0 0 10px rgba(37, 99, 235, 0.45);
        }

        .sales-segment-low {
          background: linear-gradient(180deg, #fbbf24 0%, #f97316 100%);
          box-shadow: 0 0 10px rgba(249, 115, 22, 0.45);
        }

        .sales-segment-inactive {
          position: absolute;
          width: 14px;
          height: 34px;
          border-radius: 9999px;
          background: #e5e7eb;
        }
      `}</style>

      <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Period</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Orders</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {trendWithGrowth.map((bucket) => (
              <tr key={`${bucket.key}-row`}>
                <td className="px-4 py-2.5 text-gray-800">{bucket.label}</td>
                <td className="px-4 py-2.5 text-gray-800">{bucket.orders}</td>
                <td className="px-4 py-2.5 font-semibold text-gray-900">{formatCurrency(bucket.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SalesLayout>
  );
}
