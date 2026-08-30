import React from 'react';
import { costComparisonData, utilizationData, travelTimeData } from '../data/mockData.ts';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { TrendingDown, TrendingUp, Zap } from 'lucide-react';

const SimulatorTab: React.FC = () => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900/40 to-slate-800 border border-indigo-500/30 rounded-xl p-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Zap className="text-amber-400" /> Side-by-Side Impact Analysis
          </h2>
          <p className="text-slate-400 mt-1">Legacy / Standard System vs. FarmFlow AI Engine</p>
        </div>
        <div className="hidden md:block text-right">
          <div className="text-sm text-slate-400">Simulation Period</div>
          <div className="font-mono text-indigo-300">Last 30 Days</div>
        </div>
      </div>

      {/* Comparative Table */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/80 border-b border-slate-700">
              <th className="p-4 text-slate-400 font-medium">Metric</th>
              <th className="p-4 text-slate-400 font-medium">Legacy System</th>
              <th className="p-4 text-indigo-400 font-medium">FarmFlow AI Engine</th>
              <th className="p-4 text-slate-400 font-medium">% Improvement</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            <TableRow metric="Fleet Vehicles Required" legacy="10 Vehicles" ai="7 Vehicles" imp="30% Reduction" impType="good" />
            <TableRow metric="Avg Capacity Utilization" legacy="48%" ai="76%" imp="+28% Points" impType="good" />
            <TableRow metric="Empty Return Trips" legacy="4 Trips/day" ai="1 Trip/day" imp="75% Reduction" impType="good" />
            <TableRow metric="Avg Delivery Time" legacy="3.8 Hours" ai="2.9 Hours" imp="24% Faster" impType="good" />
            <TableRow metric="Total Operational Cost" legacy="₹12,500/day" ai="₹9,100/day" imp="27% Cost Saved" impType="good" />
          </tbody>
        </table>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Cost Comparison */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4 text-center">Daily Operational Cost</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costComparisonData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
                <Tooltip 
                  cursor={{fill: '#1e293b'}}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                  formatter={(value: any) => [`₹${value}`, 'Cost']}
                />
                <Bar dataKey="cost" radius={[4, 4, 0, 0]}>
                  {costComparisonData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Utilization Donut */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 relative">
          <h3 className="text-sm font-semibold text-slate-300 mb-4 text-center">AI Vehicle Utilization Ratio</h3>
          <div className="h-64 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={utilizationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {utilizationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                  formatter={(value: any) => [`${value}%`, '']}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold text-indigo-400">76%</span>
              <span className="text-xs text-slate-400">Utilized</span>
            </div>
          </div>
        </div>

        {/* Chart 3: Travel Times Line */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4 text-center">Travel Time (Mins) over 24h</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={travelTimeData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="time" stroke="#94a3b8" tick={{fill: '#94a3b8', fontSize: 12}} axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8', fontSize: 12}} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="legacy" name="Legacy" stroke="#64748b" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="ai" name="AI Predicted" stroke="#10b981" strokeWidth={2} dot={{r: 3, fill: '#10b981'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

const TableRow = ({ metric, legacy, ai, imp, impType }: any) => (
  <tr className="hover:bg-slate-800/50 transition-colors">
    <td className="p-4 text-slate-300 font-medium">{metric}</td>
    <td className="p-4 text-slate-400">{legacy}</td>
    <td className="p-4 text-indigo-300 font-semibold bg-indigo-900/10">{ai}</td>
    <td className="p-4">
      <span className={`flex items-center gap-1 text-sm font-bold ${impType === 'good' ? 'text-emerald-400' : 'text-amber-400'}`}>
        {impType === 'good' ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
        {imp}
      </span>
    </td>
  </tr>
);

export default SimulatorTab;
