import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

type Point = { day: string; value: number; fullDate?: string };

const currency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <span>{label}</span>
      <strong>{currency(Number(payload[0].value))}</strong>
      <small>Illustrative revenue</small>
    </div>
  );
}

export default function RevenueChart({ data }: { data: Point[] }) {
  if (!data.length) {
    return <div className="chart-empty">Revenue records will appear here when available.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 14, right: 12, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="asterloomRevenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#456b58" stopOpacity={0.25} />
            <stop offset="90%" stopColor="#456b58" stopOpacity={0.015} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#ebe9e2" vertical={false} strokeDasharray="3 5" />
        <XAxis
          dataKey="day"
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#92958c', fontSize: 11 }}
          dy={11}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#a0a196', fontSize: 10 }}
          tickFormatter={(value) => value >= 1000 ? '$' + (value / 1000).toFixed(0) + 'k' : '$' + value}
          width={43}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#9aa99c', strokeDasharray: '4 4' }} />
        <Area
          type="monotone"
          dataKey="value"
          stroke="#456b58"
          strokeWidth={3}
          fill="url(#asterloomRevenueFill)"
          activeDot={{ r: 5, fill: '#456b58', stroke: '#fff', strokeWidth: 3 }}
          dot={{ r: 2.5, fill: '#456b58', stroke: '#fff', strokeWidth: 2 }}
          isAnimationActive
          animationDuration={700}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
