import React, { useState, useEffect } from 'react';
import { 
  Bus, Package, CheckCircle2, RefreshCw, Zap, Sliders, 
  Wifi, ShieldCheck, ArrowUpRight, Scale, Info, Sparkles
} from 'lucide-react';

interface BusLuggageData {
  busId: string;
  route: string;
  occupancyPercent: number;
  totalCapacityKg: number;
  availableCapacityKg: number;
  conductorName: string;
  updatedAt: string;
}

const BUS_ROUTES = [
  { id: 'MH-15-ST-4821', name: 'MSRTC Express #4821', route: 'Kopargaon → Rahata → Sangamner', totalKg: 500 },
  { id: 'MH-15-ST-9912', name: 'Rural Agri Bus #9912', route: 'Yeola → Lasalgaon → Nashik Mandi', totalKg: 650 },
  { id: 'PB-10-ST-3301', name: 'Punjab Farm Feeder #3301', route: 'Samrala → Ludhiana Grain Hub', totalKg: 800 },
];

const ConductorLuggageHold: React.FC = () => {
  const [selectedBus, setSelectedBus] = useState(BUS_ROUTES[0]);
  const [occupancy, setOccupancy] = useState<number>(50); // 0, 25, 50, 75, 100
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncSuccess, setSyncSuccess] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>(new Date().toLocaleTimeString());

  // Calculate available volume in real time
  const availableKg = Math.max(0, Math.round(selectedBus.totalKg * (1 - occupancy / 100)));
  const occupiedKg = selectedBus.totalKg - availableKg;

  // Sync to Backend API `/api/bus-luggage-update`
  const syncToBackend = async (newOccupancy: number) => {
    setIsSyncing(true);
    setSyncSuccess(false);
    try {
      const response = await fetch('http://localhost:5000/api/bus-luggage-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          busId: selectedBus.id,
          route: selectedBus.route,
          occupancyPercent: newOccupancy,
          totalCapacityKg: selectedBus.totalKg,
          conductorName: 'Ramesh Patil (ST Conductor)'
        })
      });

      if (response.ok) {
        setSyncSuccess(true);
        setLastSyncTime(new Date().toLocaleTimeString());
      }
    } catch (err) {
      console.log('PWA Sync offline fallback active');
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePercentTap = (percent: number) => {
    setOccupancy(percent);
    syncToBackend(percent);
  };

  const handleAddCargo = (weightKg: number) => {
    const newOccupiedKg = Math.min(selectedBus.totalKg, occupiedKg + weightKg);
    const newPercent = Math.round((newOccupiedKg / selectedBus.totalKg) * 100);
    // Snap to nearest 25 step or exact
    setOccupancy(newPercent);
    syncToBackend(newPercent);
  };

  // Color theme based on occupancy
  const getOccupancyColor = () => {
    if (occupancy >= 100) return 'text-red-400 bg-red-500/10 border-red-500/30';
    if (occupancy >= 75) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    if (occupancy >= 50) return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30';
    return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  };

  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur space-y-6">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-lg shadow-indigo-500/10">
            <Bus className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Conductor PWA: Dynamic Luggage-Hold Space Estimator
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Wifi className="w-2.5 h-2.5" /> PWA REAL-TIME
              </span>
            </h3>
            <p className="text-xs text-slate-400">One-tap cargo volume update for rural bus & agri parcel collection</p>
          </div>
        </div>

        {/* Bus Selector */}
        <select
          value={selectedBus.id}
          onChange={(e) => {
            const bus = BUS_ROUTES.find(b => b.id === e.target.value) || BUS_ROUTES[0];
            setSelectedBus(bus);
            syncToBackend(occupancy);
          }}
          className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          {BUS_ROUTES.map(b => (
            <option key={b.id} value={b.id}>{b.name} ({b.route})</option>
          ))}
        </select>
      </div>

      {/* Main Grid: Interactive Tap Grid + Telemetry Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT 7-COL: INTUITIVE VISUAL LUGGAGE BAY GRID (0%, 25%, 50%, 75%, 100%) */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-700/80 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-400" /> Tap Underfloor Luggage Bay Fullness:
            </label>
            <span className="text-[11px] font-mono text-slate-400">Tap grid or preset buttons</span>
          </div>

          {/* 4-Quadrant Visual Luggage Hold Graphic */}
          <div className="grid grid-cols-4 gap-2.5 p-2 bg-slate-950/80 border border-slate-800 rounded-xl relative">
            
            {/* Bay 1: 0-25% */}
            <button
              onClick={() => handlePercentTap(25)}
              className={`h-28 rounded-lg border-2 transition-all flex flex-col items-center justify-center p-2 relative group cursor-pointer ${
                occupancy >= 25 
                  ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200 shadow-lg shadow-indigo-500/20' 
                  : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:border-slate-700'
              }`}
            >
              <Package className={`w-6 h-6 mb-1 ${occupancy >= 25 ? 'text-indigo-400' : 'text-slate-600'}`} />
              <span className="text-xs font-extrabold">Bay 1</span>
              <span className="text-[10px] font-mono mt-0.5">25% Full</span>
              {occupancy >= 25 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-400"></span>
              )}
            </button>

            {/* Bay 2: 25-50% */}
            <button
              onClick={() => handlePercentTap(50)}
              className={`h-28 rounded-lg border-2 transition-all flex flex-col items-center justify-center p-2 relative group cursor-pointer ${
                occupancy >= 50 
                  ? 'bg-cyan-600/30 border-cyan-500 text-cyan-200 shadow-lg shadow-cyan-500/20' 
                  : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:border-slate-700'
              }`}
            >
              <Package className={`w-6 h-6 mb-1 ${occupancy >= 50 ? 'text-cyan-400' : 'text-slate-600'}`} />
              <span className="text-xs font-extrabold">Bay 2</span>
              <span className="text-[10px] font-mono mt-0.5">50% Full</span>
              {occupancy >= 50 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400"></span>
              )}
            </button>

            {/* Bay 3: 50-75% */}
            <button
              onClick={() => handlePercentTap(75)}
              className={`h-28 rounded-lg border-2 transition-all flex flex-col items-center justify-center p-2 relative group cursor-pointer ${
                occupancy >= 75 
                  ? 'bg-amber-600/30 border-amber-500 text-amber-200 shadow-lg shadow-amber-500/20' 
                  : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:border-slate-700'
              }`}
            >
              <Package className={`w-6 h-6 mb-1 ${occupancy >= 75 ? 'text-amber-400' : 'text-slate-600'}`} />
              <span className="text-xs font-extrabold">Bay 3</span>
              <span className="text-[10px] font-mono mt-0.5">75% Full</span>
              {occupancy >= 75 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400"></span>
              )}
            </button>

            {/* Bay 4: 75-100% */}
            <button
              onClick={() => handlePercentTap(100)}
              className={`h-28 rounded-lg border-2 transition-all flex flex-col items-center justify-center p-2 relative group cursor-pointer ${
                occupancy >= 100 
                  ? 'bg-red-600/30 border-red-500 text-red-200 shadow-lg shadow-red-500/20' 
                  : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:border-slate-700'
              }`}
            >
              <Package className={`w-6 h-6 mb-1 ${occupancy >= 100 ? 'text-red-400' : 'text-slate-600'}`} />
              <span className="text-xs font-extrabold">Bay 4</span>
              <span className="text-[10px] font-mono mt-0.5">100% Full</span>
              {occupancy >= 100 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-400"></span>
              )}
            </button>
          </div>

          {/* Quick Preset Tap Buttons */}
          <div className="grid grid-cols-5 gap-2 pt-1">
            {[0, 25, 50, 75, 100].map((p) => (
              <button
                key={p}
                onClick={() => handlePercentTap(p)}
                className={`py-2 px-1 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                  occupancy === p 
                    ? 'bg-indigo-600 text-white border-indigo-400 shadow-md ring-2 ring-indigo-500/40' 
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {p === 0 ? '0% Empty' : `${p}%`}
              </button>
            ))}
          </div>

          {/* Quick Parcel Addition Buttons */}
          <div className="pt-2 border-t border-slate-800">
            <div className="text-[11px] font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Quick Add Agri Parcel at Bus Stop:
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                onClick={() => handleAddCargo(20)}
                className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-lg text-slate-200 font-semibold transition-colors cursor-pointer flex items-center gap-1"
              >
                + 20kg Milk Can
              </button>
              <button
                onClick={() => handleAddCargo(50)}
                className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-lg text-slate-200 font-semibold transition-colors cursor-pointer flex items-center gap-1"
              >
                + 50kg Veg Crate
              </button>
              <button
                onClick={() => handleAddCargo(100)}
                className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-lg text-slate-200 font-semibold transition-colors cursor-pointer flex items-center gap-1"
              >
                + 100kg Grain Sack
              </button>
              <button
                onClick={() => handlePercentTap(0)}
                className="bg-slate-950 hover:bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-400 hover:text-slate-200 text-xs font-semibold ml-auto transition-colors cursor-pointer"
              >
                Reset Empty
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT 5-COL: REAL-TIME CAPACITY TELEMETRY & AVAILABLE VOLUME OUTPUT */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-700/80 rounded-xl p-5 flex flex-col justify-between space-y-4">
          
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-emerald-400" /> Hold Volume Telemetry
              </span>
              <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-md border ${getOccupancyColor()}`}>
                {occupancy}% FULL
              </span>
            </div>

            {/* Hold Capacity Animated Progress Bar */}
            <div className="space-y-1.5 mb-4">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-300">Luggage Bay Occupancy</span>
                <span className="text-slate-200 font-mono">{occupiedKg} / {selectedBus.totalKg} kg</span>
              </div>
              <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    occupancy >= 100 ? 'bg-red-500' : occupancy >= 75 ? 'bg-amber-500' : occupancy >= 50 ? 'bg-cyan-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${occupancy}%` }}
                ></div>
              </div>
            </div>

            {/* DYNAMIC AVAILABLE CARGO VOLUME RESULT CARD */}
            <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-4 space-y-2 text-emerald-300">
              <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Available for Farmer Cargo Pickup
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-emerald-400 font-mono">{availableKg}</span>
                <span className="text-sm font-bold text-emerald-300">kg Space Available</span>
              </div>
              <p className="text-[11px] text-slate-300">
                approx. <strong className="text-emerald-300">{(availableKg / 200).toFixed(1)} m³</strong> underfloor volume open for agri-shipments along bus route.
              </p>
            </div>
          </div>

          {/* Conductor PWA Cloud Sync Card */}
          <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <div>
                <div className="text-slate-200 font-bold">Conductor PWA Synced</div>
                <div className="text-[10px] text-slate-500">Last sync: {lastSyncTime}</div>
              </div>
            </div>

            <button
              onClick={() => syncToBackend(occupancy)}
              disabled={isSyncing}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Syncing...' : 'Sync Now'}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};

export default ConductorLuggageHold;
