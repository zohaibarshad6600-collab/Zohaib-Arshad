
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrafficData } from '../types';

interface TrafficChartProps {
  data: TrafficData[];
  showComparison: boolean;
}

export const TrafficChart: React.FC<TrafficChartProps> = ({ data, showComparison }) => {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorPrev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#64748b" stopOpacity={0.1}/>
              <stop offset="95%" stopColor="#64748b" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
          <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
            itemStyle={{ color: '#f59e0b' }}
            labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
          />
          {showComparison && (
            <Area 
              type="monotone" 
              dataKey="prevVisits" 
              name="Previous Period"
              stroke="#64748b" 
              strokeDasharray="5 5"
              fillOpacity={1} 
              fill="url(#colorPrev)" 
            />
          )}
          <Area 
            type="monotone" 
            dataKey="visits" 
            name="Current Period"
            stroke="#f59e0b" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorVisits)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
