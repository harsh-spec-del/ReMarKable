'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface BarChartProps {
  data: any[];
  dataKey: string;
  xKey?: string;
  color?: string;
  height?: number;
  horizontal?: boolean;
}

export function BarChartComponent({
  data,
  dataKey,
  xKey = 'name',
  color = '#4F8F72',
  height = 300,
  horizontal = false,
}: BarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout={horizontal ? 'vertical' : 'horizontal'}
        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
        {horizontal ? (
          <>
            <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
            <YAxis type="category" dataKey={xKey} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} width={100} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
          </>
        )}
        <Tooltip
          contentStyle={{
            borderRadius: '12px',
            background: '#18181b',
            border: 'none',
            color: '#fafafa',
            boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
            padding: '8px 12px',
          }}
          labelStyle={{ color: '#a1a1aa' }}
        />
        <Bar
          dataKey={dataKey}
          fill={color}
          radius={[4, 4, 0, 0]}
          maxBarSize={40}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
