'use client';

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { DetectionResult } from '@/types';

interface Props {
  result: DetectionResult;
}

const tooltipStyle = {
  backgroundColor: '#0d1f3c',
  border: '1px solid #1a3a6b',
  borderRadius: 8,
  color: '#e2e8f0',
  fontSize: 12,
};

export default function SecurityCharts({ result }: Props) {
  const anomalyData = result.anomaly_distribution.map((v, i) => ({ bin: i, value: +(v * 100).toFixed(1) }));
  const lossData = result.loss_distribution.map((v, i) => ({ bin: i, value: +(v * 100).toFixed(1) }));
  const trendData = result.risk_trend.map((v, i) => ({ session: `S-${i + 1}`, score: v }));
  const labelErrData = [
    { name: 'Clean', value: +((1 - result.label_error_rate) * 100).toFixed(1) },
    { name: 'Label Error', value: +(result.label_error_rate * 100).toFixed(1) },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      {/* Anomaly Distribution */}
      <div className="panel p-5">
        <h3 className="text-xs text-slate-400 uppercase tracking-wider mb-4">Anomaly Distribution</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={anomalyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a3a6b" />
            <XAxis dataKey="bin" tick={{ fill: '#4a6080', fontSize: 10 }} />
            <YAxis tick={{ fill: '#4a6080', fontSize: 10 }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="value" fill="#00f5ff" radius={[2, 2, 0, 0]} opacity={0.8} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Loss Distribution */}
      <div className="panel p-5">
        <h3 className="text-xs text-slate-400 uppercase tracking-wider mb-4">Loss Distribution</h3>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={lossData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="lossGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a3a6b" />
            <XAxis dataKey="bin" tick={{ fill: '#4a6080', fontSize: 10 }} />
            <YAxis tick={{ fill: '#4a6080', fontSize: 10 }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="value" stroke="#8b5cf6" fill="url(#lossGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Label Error Rate */}
      <div className="panel p-5">
        <h3 className="text-xs text-slate-400 uppercase tracking-wider mb-4">Label Error Rate</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={labelErrData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a3a6b" />
            <XAxis dataKey="name" tick={{ fill: '#4a6080', fontSize: 11 }} />
            <YAxis tick={{ fill: '#4a6080', fontSize: 10 }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {labelErrData.map((entry, index) => (
                <rect
                  key={index}
                  fill={index === 0 ? '#10b981' : '#ff2d55'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-2 justify-center">
          <span className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Clean
          </span>
          <span className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-threat-red" /> Label Error
          </span>
        </div>
      </div>

      {/* Risk Score Trend */}
      <div className="panel p-5">
        <h3 className="text-xs text-slate-400 uppercase tracking-wider mb-4">Risk Score Trend</h3>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={trendData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0080ff" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#0080ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a3a6b" />
            <XAxis dataKey="session" tick={{ fill: '#4a6080', fontSize: 10 }} />
            <YAxis domain={[0, 100]} tick={{ fill: '#4a6080', fontSize: 10 }} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}`, 'Risk Score']} />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#0080ff"
              strokeWidth={2}
              dot={{ fill: '#0080ff', r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
