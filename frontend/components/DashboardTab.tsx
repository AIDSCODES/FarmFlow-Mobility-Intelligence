import React from 'react';
import { Package, Truck, IndianRupee, RefreshCw, Activity, AlertTriangle, Play, Map as MapIcon, Plus } from 'lucide-react';

interface DashboardTabProps {
  onSelectTab?: (tabId: number) => void;
}

const DashboardTab: React.FC<DashboardTabProps> = ({ onSelectTab }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Alert Banner */}
      <div className="bg-amber-500/10 border border-amber-500/50 rounded-lg p-4 flex items-start space-x-3">
        <AlertTriangle className="text-amber-400 w-6 h-6 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="text-amber-400 font-semibold">Predicted Congestion Alert</h4>
          <p className="text-amber-200/80 text-sm mt-1">
            Predicted Congestion on Route A (4:15–5:00 PM near Kopargaon Junction). 3 shipments automatically rerouted via Route B.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={<Package className="text-cyan-400" />} title="Active Shipments" value="18" />
        <StatCard icon={<Truck className="text-indigo-400" />} title="Active Vehicles" value="12" />
        <StatCard icon={<IndianRupee className="text-emerald-400" />} title="Cost Saved Today" value="₹14,200" valueColor="text-emerald-400" />
        <StatCard icon={<RefreshCw className="text-amber-400" />} title="Empty Returns Avoided" value="8" />
        <StatCard icon={<Activity className="text-indigo-400" />} title="Avg Fleet Util." value="78%" subtext="+28% vs baseline" subtextColor="text-emerald-400" />
      </div>

      {/* Quick Actions */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-slate-200 mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-4">
          <button 
            onClick={() => onSelectTab?.(2)}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Shipment</span>
          </button>
          <button 
            onClick={() => onSelectTab?.(4)}
            className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors border border-slate-600 cursor-pointer"
          >
            <Play className="w-4 h-4 text-emerald-400" />
            <span>Run Optimization Simulation</span>
          </button>
          <button 
            onClick={() => onSelectTab?.(1)}
            className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors border border-slate-600 cursor-pointer"
          >
            <MapIcon className="w-4 h-4 text-cyan-400" />
            <span>View Mobility Map</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, valueColor = "text-white", subtext, subtextColor }: any) => (
  <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 flex flex-col justify-between">
    <div className="flex items-center justify-between mb-4">
      <span className="text-slate-400 text-sm font-medium">{title}</span>
      <div className="p-2 bg-slate-900 rounded-lg">{icon}</div>
    </div>
    <div>
      <div className={`text-3xl font-bold ${valueColor}`}>{value}</div>
      {subtext && <div className={`text-xs mt-1 font-medium ${subtextColor}`}>{subtext}</div>}
    </div>
  </div>
);

export default DashboardTab;
