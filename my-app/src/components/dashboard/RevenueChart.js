"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const revenue = [
  { month: "Jun", amount: 2800 },
  { month: "Jul", amount: 3400 },
  { month: "Aug", amount: 3100 },
  { month: "Sep", amount: 4600 },
  { month: "Oct", amount: 4200 },
  { month: "Nov", amount: 5900 },
];

function RevenueTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-[#eeedf4] bg-white px-3 py-2 shadow-lg">
      <p className="text-[11px] text-[#85869a]">{label}</p>
      <p className="mt-1 text-[13px] font-semibold text-[#4936aa]">
        ${payload[0].value.toLocaleString()}
      </p>
    </div>
  );
}

export default function RevenueChart() {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={revenue} margin={{ top: 12, right: 3, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#8469ee" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#8469ee" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#f0eff5" strokeDasharray="4 5" vertical={false} />
          <XAxis
            axisLine={false}
            tickLine={false}
            dataKey="month"
            tick={{ fill: "#9999a9", fontSize: 11 }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#9999a9", fontSize: 10 }}
            tickFormatter={(value) => `$${value / 1000}k`}
            ticks={[0, 2000, 4000, 6000]}
          />
          <Tooltip content={<RevenueTooltip />} cursor={{ stroke: "#d9d2fa" }} />
          <Area
            type="monotone"
            dataKey="amount"
            stroke="#795ee8"
            strokeWidth={2.5}
            fill="url(#revenueFill)"
            activeDot={{ r: 5, fill: "#795ee8", stroke: "#fff", strokeWidth: 3 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
