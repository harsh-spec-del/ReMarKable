'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

interface PieChartProps {
  data: any[];
  dataKey?: string;
  nameKey?: string;
  height?: number;
  innerRadius?: number;
}

const COLORS = ['#4F8F72', '#E8C4C4', '#D4E8D4', '#C4A8B8', '#A8C4C4', '#D4C4A8', '#B8C8D4', '#E8D4C4'];

export function PieChartComponent({
  data,
  dataKey = 'value',
  nameKey = 'name',
  height = 300,
  innerRadius = 60,
}: PieChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={innerRadius}
          outerRadius={innerRadius + 40}
          dataKey={dataKey}
          nameKey={nameKey}
          paddingAngle={2}
          stroke="none"
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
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
      </PieChart>
    </ResponsiveContainer>
  );
}
