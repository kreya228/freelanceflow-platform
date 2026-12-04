"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import usePayments from "../../hooks/usePayments";
import useToday from "../../hooks/useToday";

const formatRupees = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const formatAxisValue = (value) => {
  if (value === 0) return "₹0";
  return `₹${Math.round(value / 1000)}k`;
};

function EarningsTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-[#eeedf4] bg-white px-3 py-2 shadow-lg">
      <p className="text-[11px] text-[#85869a]">{label} {payload[0].payload.year}</p>
      <p className="mt-1 text-[13px] font-semibold text-[#4936aa]">
        {formatRupees(payload[0].value)}
      </p>
    </div>
  );
}

export default function EarningsChart() {
  const [period, setPeriod] = useState("monthly");
  const { payments } = usePayments();
  const today = useToday();
  const chartData = useMemo(() => {
    const [currentYear, currentMonth] = today.split("-").map(Number);
    const startMonth = period === "monthly" ? currentMonth - 6 : 1;
    const monthCount = period === "monthly" ? 6 : currentMonth;
    return Array.from({ length: monthCount }, (_, index) => {
      const monthDate = new Date(Date.UTC(currentYear, startMonth + index, 1));
      const year = monthDate.getUTCFullYear();
      const monthNumber = monthDate.getUTCMonth() + 1;
      const key = `${year}-${String(monthNumber).padStart(2, "0")}`;
      const earnings = payments.reduce(
        (total, payment) =>
          payment.paymentDate?.slice(0, 7) === key
            ? total + (Number(payment.amount) || 0)
            : total,
        0,
      );
      return {
        month: new Intl.DateTimeFormat("en-IN", {
          month: "short",
          timeZone: "UTC",
        }).format(monthDate),
        year,
        earnings,
      };
    });
  }, [payments, period, today]);
  const year = today.slice(0, 4);
  const maximum = Math.max(...chartData.map((item) => item.earnings));
  const tickInterval = Math.ceil(maximum / 3 / 10000) * 10000;
  const ticks = [0, tickInterval, tickInterval * 2, tickInterval * 3];

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[22px] font-bold tracking-tight text-[#29283d]">
            {formatRupees(
              chartData.reduce((total, item) => total + item.earnings, 0),
            )}
          </p>
          <p className="mt-1 text-[10px] text-[#9999a9]">
            {period === "monthly" ? "Earnings · Last 6 months" : `Earnings · ${year}`}
          </p>
        </div>
        <div
          aria-label="Earnings chart period"
          className="flex rounded-lg bg-[#f5f4f9] p-1"
          role="group"
        >
          {["monthly", "yearly"].map((option) => (
            <button
              aria-pressed={period === option}
              className={`rounded-md px-3 py-1.5 text-[10px] font-medium capitalize transition ${
                period === option
                  ? "bg-white text-violet-700 shadow-sm"
                  : "text-[#85869a] hover:text-[#55556a]"
              }`}
              key={option}
              onClick={() => setPeriod(option)}
              type="button"
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[205px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 4, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="earningsFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#8469ee" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#8469ee" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="#f0eff5"
              strokeDasharray="4 5"
              vertical={false}
            />
            <XAxis
              axisLine={false}
              dataKey="month"
              tick={{ fill: "#9999a9", fontSize: 10 }}
              tickLine={false}
              dy={8}
              interval={period === "yearly" ? 1 : 0}
            />
            <YAxis
              axisLine={false}
              domain={[0, ticks[3]]}
              tick={{ fill: "#9999a9", fontSize: 9 }}
              tickFormatter={formatAxisValue}
              tickLine={false}
              ticks={ticks}
            />
            <Tooltip
              content={<EarningsTooltip />}
              cursor={{ stroke: "#d9d2fa" }}
            />
            <Area
              activeDot={{
                r: 5,
                fill: "#795ee8",
                stroke: "#fff",
                strokeWidth: 3,
              }}
              dataKey="earnings"
              fill="url(#earningsFill)"
              isAnimationActive={false}
              stroke="#795ee8"
              strokeWidth={2.5}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
