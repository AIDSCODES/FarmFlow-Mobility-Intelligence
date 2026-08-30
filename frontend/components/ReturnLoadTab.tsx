import React, { useState } from 'react';
import { returnLoads } from '../data/mockData.ts';
import { RefreshCw, PackagePlus, ArrowRight, Truck, IndianRupee, Search, MapPin } from 'lucide-react';

const ReturnLoadTab: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStateFilter, setSelectedStateFilter] = useState('All');

  const states = ['All', 'Maharashtra', 'Punjab', 'Uttar Pradesh', 'Karnataka', 'Gujarat'];

  const filteredLoads = returnLoads.filter(load => {
    const matchesState = selectedStateFilter === 'All' || load.state === selectedStateFilter;
    const matchesQuery = load.route.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         load.items.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         load.vehicle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesState && matchesQuery;
  });

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Pan-India Dynamic Load Matching Engine</h2>
          <p className="text-slate-400 text-sm mt-1">AI-driven consolidation & empty return elimination across Indian agricultural corridors.</p>
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-medium flex items-center gap-1">
            <RefreshCw className="w-3 h-3" /> 18 Empty Trips Avoided Nationwide
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 mb-6 flex flex-col md:flex-row gap-4 justify-between">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search any Indian village, market or cargo type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* State Filter Buttons */}
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs text-slate-400 font-medium mr-1 flex items-center gap-1"><MapPin className="w-3 h-3 text-indigo-400" /> State:</span>
          {states.map(st => (
            <button
              key={st}
              onClick={() => setSelectedStateFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedStateFilter === st 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-700'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredLoads.length === 0 ? (
          <div className="bg-slate-800 border border-dashed border-slate-700 rounded-xl p-8 text-center text-slate-400">
            No return loads found matching your search. Try selecting "All" or typing another Indian village/market name.
          </div>
        ) : (
          filteredLoads.map((load) => (
          <div key={load.id} className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-indigo-500/50 transition-colors group">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              {/* Left Section: Status & Route */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Badge type={load.type} status={load.status} />
                  <span className="text-slate-500 text-xs font-mono">{load.id}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200 font-medium text-lg">
                  {load.route.split('→').map((part, i, arr) => (
                    <React.Fragment key={i}>
                      <span>{part.trim()}</span>
                      {i < arr.length - 1 && <ArrowRight className="w-4 h-4 text-slate-500" />}
                    </React.Fragment>
                  ))}
                </div>
                <div className="text-slate-400 text-sm mt-1 flex items-center gap-2">
                  <PackagePlus className="w-4 h-4 text-cyan-400" /> {load.items}
                </div>
              </div>

              {/* Right Section: Vehicle & Savings */}
              <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 md:gap-2 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50 min-w-[200px]">
                <div className="flex items-center gap-2 text-slate-300 text-sm">
                  <Truck className="w-4 h-4 text-indigo-400" /> {load.vehicle}
                </div>
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <IndianRupee className="w-4 h-4" /> Saved {load.savings}
                </div>
                <div className="text-xs text-slate-500 w-full text-right md:text-center mt-1">
                  {load.time}
                </div>
              </div>

            </div>
          </div>
        )))}
      </div>
    </div>
  );
};

const Badge = ({ type, status }: { type: string, status: string }) => {
  let colorClass = "bg-slate-500/10 text-slate-400 border-slate-500/20";
  
  if (status === 'Consolidation Active') colorClass = "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
  if (status === 'Return Trip Booked') colorClass = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  if (status === 'Capacity Reached') colorClass = "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";

  return (
    <span className={`px-2.5 py-1 rounded text-xs font-semibold border ${colorClass}`}>
      {status}
    </span>
  );
};

export default ReturnLoadTab;
