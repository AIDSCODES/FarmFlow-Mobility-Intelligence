import React, { useState } from 'react';
import { 
  Brain, CheckCircle2, Clock, MapPin, Truck, IndianRupee, RefreshCw, 
  AlertCircle, Package, Search, User, ShieldCheck, Zap, Filter, Check, Thermometer, Calculator, Tag, Scale, AlertTriangle, ShieldAlert, Route
} from 'lucide-react';
import { INDIAN_VILLAGES, DESTINATION_MARKETS } from '../data/locations.ts';
import MandiPriceOptimizerCard from './MandiPriceOptimizerCard.tsx';

interface AvailableVehicle {
  regNo: string;
  type: string;
  category: 'EV' | 'Pickup' | 'Heavy' | 'Refrigerated' | 'Bus Luggage';
  ownerName: string;
  ownerId: string;
  location: string;
  totalCapKg: number;
  availableCapKg: number;
  ratePerKm: number;
  status: 'AVAILABLE' | 'IN_TRANSIT' | 'CHARGING' | 'PWA_ACTIVE';
  icon: string;
}

export interface CropType {
  name: string;
  category: 'Critical Perishable' | 'Moderate Perishable' | 'Non-Perishable';
  priorityTier: 1 | 2 | 3;
  shelfLife: string;
  icon: string;
  badgeColor: string;
}

export const CROP_CATEGORIES: CropType[] = [
  { name: 'Fresh Milk & Dairy', category: 'Critical Perishable', priorityTier: 1, shelfLife: '< 6 hrs', icon: '🥛', badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/30' },
  { name: 'Ripe Tomatoes & Strawberries', category: 'Critical Perishable', priorityTier: 1, shelfLife: '< 24 hrs', icon: '🍅', badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/30' },
  { name: 'Fresh Flowers & Jasmine', category: 'Critical Perishable', priorityTier: 1, shelfLife: '< 8 hrs', icon: '🌸', badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/30' },
  { name: 'Leafy Vegetables & Spinach', category: 'Critical Perishable', priorityTier: 1, shelfLife: '< 12 hrs', icon: '🥬', badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/30' },
  { name: 'Pomegranates & Grapes', category: 'Moderate Perishable', priorityTier: 2, shelfLife: '3 - 7 days', icon: '🍇', badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
  { name: 'Onions & Potatoes', category: 'Moderate Perishable', priorityTier: 2, shelfLife: '14 - 30 days', icon: '🧅', badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
  { name: 'Wheat & Grain Sacks', category: 'Non-Perishable', priorityTier: 3, shelfLife: '> 6 months', icon: '🌾', badgeColor: 'bg-slate-500/10 text-slate-400 border-slate-500/30' },
  { name: 'Pulses & Dry Legumes', category: 'Non-Perishable', priorityTier: 3, shelfLife: '> 1 year', icon: '🫘', badgeColor: 'bg-slate-500/10 text-slate-400 border-slate-500/30' },
];

const AVAILABLE_VEHICLES_FLEET: AvailableVehicle[] = [
  {
    regNo: 'MH-15-AB-1234',
    type: '1.5-Ton Multi-Axle EV Truck',
    category: 'EV',
    ownerName: 'Rahul Deshmukh',
    ownerId: 'VEH-1092',
    location: 'Rahata Village Depot',
    totalCapKg: 1500,
    availableCapKg: 900,
    ratePerKm: 12,
    status: 'AVAILABLE',
    icon: '⚡'
  },
  {
    regNo: 'MH-15-CX-9921',
    type: 'Mini Pickup Bolero (Agri Express)',
    category: 'Pickup',
    ownerName: 'Vikas Shinde',
    ownerId: 'VEH-4110',
    location: 'Sangamner Rural Depot',
    totalCapKg: 800,
    availableCapKg: 500,
    ratePerKm: 9,
    status: 'AVAILABLE',
    icon: '🛻'
  },
  {
    regNo: 'MH-15-BX-1102',
    type: '3.5-Ton Heavy Grain Truck',
    category: 'Heavy',
    ownerName: 'Subhash Patil',
    ownerId: 'VEH-3301',
    location: 'Pimplgaon Mandi Hub',
    totalCapKg: 3500,
    availableCapKg: 1800,
    ratePerKm: 16,
    status: 'AVAILABLE',
    icon: '🚛'
  },
  {
    regNo: 'MH-15-TR-5520',
    type: 'Cold-Chain Refrigerated Produce Van',
    category: 'Refrigerated',
    ownerName: 'Ganesh Deshmukh',
    ownerId: 'VEND-2204',
    location: 'Yeola Village Hub',
    totalCapKg: 1200,
    availableCapKg: 950,
    ratePerKm: 15,
    status: 'AVAILABLE',
    icon: '❄️'
  },
  {
    regNo: 'PB-10-CZ-8812',
    type: '10-Wheel Punjab Heavy Hauler',
    category: 'Heavy',
    ownerName: 'Gurpreet Singh',
    ownerId: 'FAR-7712',
    location: 'Samrala Grain Hub',
    totalCapKg: 5000,
    availableCapKg: 2500,
    ratePerKm: 20,
    status: 'AVAILABLE',
    icon: '🌾'
  },
  {
    regNo: 'MH-15-ST-4821',
    type: 'MSRTC Bus Luggage-Hold (PWA Sync)',
    category: 'Bus Luggage',
    ownerName: 'Ramesh Patil',
    ownerId: 'COND-3011',
    location: 'Kopargaon → Shirdi Route',
    totalCapKg: 500,
    availableCapKg: 250,
    ratePerKm: 5,
    status: 'PWA_ACTIVE',
    icon: '🚌'
  }
];

const ShipmentTab: React.FC = () => {
  const [isCalculating, setIsCalculating] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [isDispatched, setIsDispatched] = useState(false);
  const [selectedState, setSelectedState] = useState<string>('All');
  const [pickupVillage, setPickupVillage] = useState<string>('Rahata Village (Ahmednagar)');
  const [customVillage, setCustomVillage] = useState<string>('');
  const [destinationMarket, setDestinationMarket] = useState<string>(DESTINATION_MARKETS[0]);
  
  // Crop & Perishable Priority State
  const [selectedCrop, setSelectedCrop] = useState<CropType>(CROP_CATEGORIES[0]);

  // Multi-Hop Transit Toggle State
  const [isMultiHopEnabled, setIsMultiHopEnabled] = useState<boolean>(true);

  // Farmer / Vendor Identity State
  const [farmerName, setFarmerName] = useState<string>('Ramesh Shinde');
  const [farmerId, setFarmerId] = useState<string>('FAR-8821');
  const [userRole, setUserRole] = useState<string>('Farmer');
  const [quantityKg, setQuantityKg] = useState<number>(500);

  // Selected Vehicle State
  const [selectedVehicle, setSelectedVehicle] = useState<AvailableVehicle>(AVAILABLE_VEHICLES_FLEET[0]);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Fault Tolerance & Zero-Downtime State
  const [storageStatus, setStorageStatus] = useState<string>('HEALTHY_PRIMARY_ONLINE');
  const [dbCorrupted, setDbCorrupted] = useState<boolean>(false);
  const [walLogsCount, setWalLogsCount] = useState<number>(0);
  const [apiTelemetryResponse, setApiTelemetryResponse] = useState<any>(null);

  const handleSimulateDbCorruption = async () => {
    try {
      const res = await fetch('/api/simulate-db-corruption', { method: 'POST' });
      const data = await res.json();
      setDbCorrupted(true);
      setStorageStatus(data.storage_status || 'CORRUPTED_WIPED_RECOVERED_LIVE');
      setApiTelemetryResponse(data);
    } catch (err: any) {
      setDbCorrupted(true);
      setStorageStatus('CORRUPTED_WIPED_RECOVERED_LIVE');
    }
  };

  const handleExecuteResilientBooking = async () => {
    try {
      const res = await fetch('/api/resilient-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerId,
          farmerName,
          crop: selectedCrop.name,
          weightKg: quantityKg,
          assignedVehicle: selectedVehicle.regNo,
          fare: netRentPayable
        })
      });
      const data = await res.json();
      setStorageStatus(data.storage_status || 'CORRUPTED_WIPED_RECOVERED_LIVE');
      if (data.source === 'emergency_wal_logged' || data.walEntryAppended) {
        setWalLogsCount(prev => prev + 1);
      }
      setApiTelemetryResponse(data);
    } catch (err: any) {
      console.error('Fetch error:', err);
    }
  };

  const handleFetchCachedBooking = async () => {
    try {
      const res = await fetch(`/api/resilient-booking/${farmerId}`);
      const data = await res.json();
      setStorageStatus(data.storage_status || 'CORRUPTED_WIPED_RECOVERED_LIVE');
      setApiTelemetryResponse(data);
    } catch (err: any) {
      console.error('Fetch error:', err);
    }
  };

  const handleRestoreDb = async () => {
    try {
      const res = await fetch('/api/restore-db', { method: 'POST' });
      const data = await res.json();
      setDbCorrupted(false);
      setStorageStatus('HEALTHY_PRIMARY_ONLINE');
      setWalLogsCount(0);
      setApiTelemetryResponse(data);
    } catch (err: any) {
      console.error('Restore error:', err);
    }
  };

  const estDistanceKm = 45; // Estimated route distance
  const baseRent = estDistanceKm * selectedVehicle.ratePerKm;
  const loadSharingDiscount = Math.round(baseRent * 0.25);
  const netRentPayable = baseRent - loadSharingDiscount;

  const uniqueStates = ['All', ...Array.from(new Set(INDIAN_VILLAGES.map(v => v.state)))];

  const filteredVillages = selectedState === 'All' 
    ? INDIAN_VILLAGES 
    : INDIAN_VILLAGES.filter(v => v.state === selectedState);

  const filteredVehicles = categoryFilter === 'All'
    ? AVAILABLE_VEHICLES_FLEET
    : AVAILABLE_VEHICLES_FLEET.filter(v => v.category === categoryFilter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCalculating(true);
    setShowResult(false);
    setIsDispatched(false);
    // Simulate AI calculation delay
    setTimeout(() => {
      setIsCalculating(false);
      setShowResult(true);
    }, 1500);
  };

  const handleDispatch = () => {
    setIsDispatched(true);
  };

  const finalPickupLocation = pickupVillage === 'CUSTOM' ? (customVillage || 'Custom Village, India') : pickupVillage;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Government APMC Mandi Price & Transit Arbitrage Optimizer Component */}
      <MandiPriceOptimizerCard />

      {/* Main Grid: Input Form & Real-Time Fault-Tolerance Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Shipment Booking Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h2 className="text-xl font-bold text-slate-100 mb-6 flex items-center gap-2">
            <MapPin className="text-emerald-400" /> New Shipment & Multi-Hop Route Allocation
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Farmer / Vendor Identity Fields */}
            <div className="bg-slate-900/90 border border-slate-700/80 p-3.5 rounded-xl space-y-3">
              <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-4 h-4 text-indigo-400" /> Registered Farmer / Vendor Identity
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Type</label>
                  <select
                    value={userRole}
                    onChange={(e) => setUserRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-semibold"
                  >
                    <option value="Farmer">🌾 Farmer</option>
                    <option value="Vendor">🏪 Vendor / Trader</option>
                    <option value="Cooperative">🚜 Agri Co-op</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Farmer / Vendor Name</label>
                  <input 
                    type="text" 
                    value={farmerName} 
                    onChange={(e) => setFarmerName(e.target.value)} 
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium" 
                    placeholder="e.g. Ramesh Shinde"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Registration ID</label>
                  <input 
                    type="text" 
                    value={farmerId} 
                    onChange={(e) => setFarmerId(e.target.value)} 
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-indigo-300 focus:outline-none focus:border-indigo-500 font-bold uppercase" 
                    placeholder="e.g. FAR-8821"
                  />
                </div>
              </div>
            </div>

            {/* CROP PERISHABILITY CATEGORY SELECTOR */}
            <div className="bg-slate-900/90 border border-rose-500/40 p-3.5 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Thermometer className="w-4 h-4 text-rose-400 animate-pulse" /> Perishable Priority Queueing Category
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${selectedCrop.badgeColor}`}>
                  TIER {selectedCrop.priorityTier}: {selectedCrop.category.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Select Crop / Material</label>
                  <select
                    value={selectedCrop.name}
                    onChange={(e) => {
                      const found = CROP_CATEGORIES.find(c => c.name === e.target.value);
                      if (found) setSelectedCrop(found);
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500 font-semibold"
                  >
                    {CROP_CATEGORIES.map(c => (
                      <option key={c.name} value={c.name}>
                        {c.icon} {c.name} ({c.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Quantity (kg)</label>
                  <input 
                    type="number" 
                    value={quantityKg}
                    onChange={(e) => setQuantityKg(parseInt(e.target.value) || 500)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-bold" 
                  />
                </div>
              </div>
            </div>

            {/* MULTI-HOP VILLAGE-TO-MANDI TRANSIT TOGGLE */}
            <div className="bg-slate-900/90 border border-cyan-500/40 p-3 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Route className="w-5 h-5 text-cyan-400" />
                <div>
                  <span className="text-xs font-bold text-slate-100 block">Multi-Hop Village-to-Mandi Transit</span>
                  <span className="text-[10px] text-slate-400 block">Calculates 3-Leg routes for remote interior villages without direct bus lines</span>
                </div>
              </div>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={isMultiHopEnabled}
                  onChange={(e) => setIsMultiHopEnabled(e.target.checked)}
                  className="form-checkbox h-5 w-5 text-cyan-500 rounded border-slate-700 bg-slate-950 focus:ring-cyan-500 cursor-pointer" 
                />
                <span className="text-xs font-bold text-cyan-400">{isMultiHopEnabled ? 'ENABLED 🔀' : 'DIRECT ONLY'}</span>
              </label>
            </div>

            {/* Selected Vehicle Quick Badge & Rent Banner */}
            <div className="bg-slate-900/90 border border-emerald-500/40 p-3 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">{selectedVehicle.icon}</span>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Selected Main Leg Transport</span>
                  <span className="text-xs font-bold text-emerald-400 font-mono">{selectedVehicle.regNo} ({selectedVehicle.type})</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30 block">
                  ₹{selectedVehicle.ratePerKm} / km
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 block">Est Rent: ₹{baseRent}</span>
              </div>
            </div>

            {/* State Filter */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Filter State</label>
                <select 
                  value={selectedState} 
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                >
                  {uniqueStates.map(state => (
                    <option key={state} value={state}>{state} Villages</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Pickup Village / Origin</label>
                <select 
                  value={pickupVillage}
                  onChange={(e) => setPickupVillage(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                >
                  {filteredVillages.map(v => (
                    <option key={v.name} value={v.name}>{v.name}</option>
                  ))}
                  <option value="CUSTOM">➕ Type Custom Remote Village / Gram Panchayat...</option>
                </select>
              </div>
            </div>

            {/* Custom Village Text Input if CUSTOM selected */}
            {pickupVillage === 'CUSTOM' && (
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Enter Any Village / Gram Panchayat Name in India</label>
                <input 
                  type="text" 
                  placeholder="e.g. Remote Nighoj Village, District Ahmednagar, MH"
                  value={customVillage}
                  onChange={(e) => setCustomVillage(e.target.value)}
                  className="w-full bg-slate-900 border border-indigo-500/50 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Destination Market / APMC Mandi</label>
              <select 
                value={destinationMarket}
                onChange={(e) => setDestinationMarket(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                {DESTINATION_MARKETS.map(market => (
                  <option key={market} value={market}>{market}</option>
                ))}
              </select>
            </div>

            <button 
              type="submit" 
              disabled={isCalculating}
              className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {isCalculating ? (
                <><RefreshCw className="w-5 h-5 animate-spin" /> Computing Multi-Hop Legs & Vehicle Sync...</>
              ) : (
                <><Brain className="w-5 h-5" /> Calculate AI Route & Multi-Hop Transit ({selectedVehicle.regNo})</>
              )}
            </button>
          </form>
        </div>
      </div>

        {/* Right Column - AI Result */}
        <div className="lg:col-span-5 relative">
          {!showResult && !isCalculating && (
            <div className="absolute inset-0 border-2 border-dashed border-slate-700 rounded-xl flex flex-col items-center justify-center text-slate-500 p-6 text-center">
              <Brain className="w-12 h-12 mb-4 opacity-50" />
              <p>Select origin village & run AI engine to calculate Multi-Hop Transit (E-Rickshaw ➔ MSRTC Bus ➔ Mandi Pickup).</p>
            </div>
          )}

          {isCalculating && (
            <div className="absolute inset-0 bg-slate-800/50 border border-slate-700 rounded-xl flex flex-col items-center justify-center text-indigo-400">
              <div className="relative w-16 h-16 mb-4">
                <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-cyan-500 rounded-full border-t-transparent animate-spin"></div>
                <Brain className="absolute inset-0 m-auto w-6 h-6 animate-pulse" />
              </div>
              <p className="font-medium animate-pulse">Calculating 3-Leg Multi-Hop transit for {finalPickupLocation}...</p>
            </div>
          )}

          {showResult && (
            <div className="bg-slate-800 border border-indigo-500/50 rounded-xl p-6 shadow-[0_0_30px_rgba(99,102,241,0.1)] animate-in slide-in-from-right-8 duration-500 space-y-5">
              <div className="flex items-center gap-3 border-b border-slate-700 pb-4">
                <div className="bg-indigo-500/20 p-2 rounded-lg">
                  <CheckCircle2 className="text-indigo-400 w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-100">Multi-Hop Transit Route Calculated</h2>
                  <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> 3-Leg Synchronized Transport Ready
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                
                {/* MULTI-HOP VISUAL TRANSIT DIAGRAM */}
                {isMultiHopEnabled && (
                  <div className="bg-slate-950/90 border border-cyan-500/40 p-4 rounded-xl space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Route className="w-4 h-4 text-cyan-400" /> Multi-Leg Village-to-Mandi Itinerary
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        Total Time: 1h 07m
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      {/* Leg 1 */}
                      <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🛺</span>
                          <div>
                            <div className="font-bold text-slate-200">Leg 1: First-Mile Micro Feeder</div>
                            <div className="text-[10px] text-slate-400">{finalPickupLocation} ➔ Taluka Bus Stand (Shared E-Rickshaw)</div>
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="text-cyan-400 font-bold">12 mins</div>
                          <div className="text-[10px] text-slate-400">₹20 fare</div>
                        </div>
                      </div>

                      {/* Leg 2 */}
                      <div className="bg-slate-900 border border-indigo-500/30 p-2.5 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{selectedVehicle.icon}</span>
                          <div>
                            <div className="font-bold text-slate-200">Leg 2: Middle-Mile Trunk ({selectedVehicle.type})</div>
                            <div className="text-[10px] text-slate-400">Taluka Bus Stand ➔ Highway Express Junction ({selectedVehicle.regNo})</div>
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="text-indigo-400 font-bold">45 mins</div>
                          <div className="text-[10px] text-slate-400">₹{netRentPayable} rent</div>
                        </div>
                      </div>

                      {/* Leg 3 */}
                      <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🚛</span>
                          <div>
                            <div className="font-bold text-slate-200">Leg 3: Last-Mile Mandi Delivery</div>
                            <div className="text-[10px] text-slate-400">Highway Junction ➔ {destinationMarket} (Agri Bolero Cargo)</div>
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="text-emerald-400 font-bold">10 mins</div>
                          <div className="text-[10px] text-slate-400">₹30 fare</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Farmer / Vendor Result Badge */}
                <div className="bg-indigo-950/60 border border-indigo-500/30 p-3.5 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <User className="w-5 h-5 text-indigo-400" />
                    <div>
                      <div className="text-xs text-slate-400">Registered Producer / Client</div>
                      <div className="text-sm font-bold text-slate-100">{farmerName}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-indigo-300 bg-indigo-500/20 px-2 py-1 rounded border border-indigo-500/30 block">
                      ID: {farmerId}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Role: {userRole}</span>
                  </div>
                </div>

                <ResultRow 
                  icon={<Truck className="text-emerald-400" />} 
                  label="Assigned Vehicle & Registration" 
                  value={
                    <span className="text-emerald-400 font-mono font-bold text-base flex items-center gap-2">
                      {selectedVehicle.regNo} <span className="text-xs font-normal text-slate-300">({selectedVehicle.type})</span>
                    </span>
                  } 
                />

                <ResultRow icon={<MapPin />} label="Recommended Route" value={`${finalPickupLocation} → National Highway Corridor → ${destinationMarket} (${estDistanceKm} km)`} />

                {/* DETAILED VEHICLE RENT & FARE BREAKDOWN CARD */}
                <div className="bg-slate-900/90 border border-indigo-500/40 p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <IndianRupee className="w-4 h-4 text-emerald-400" /> Vehicle Rent Breakdown ({selectedVehicle.regNo})
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">Rate: ₹{selectedVehicle.ratePerKm} / km</span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span className="text-slate-400">Base Trip Rent ({estDistanceKm} km × ₹{selectedVehicle.ratePerKm}/km):</span>
                      <span className="font-mono text-slate-200">₹{baseRent}</span>
                    </div>

                    <div className="flex justify-between text-emerald-400">
                      <span className="text-slate-400">AI Multi-Farmer Load Sharing Discount:</span>
                      <span className="font-mono font-bold">- ₹{loadSharingDiscount}</span>
                    </div>

                    <div className="flex justify-between text-amber-400 pt-1.5 border-t border-slate-800/80 text-sm font-extrabold">
                      <span className="text-slate-200">Total Net Vehicle Rent:</span>
                      <span className="font-mono text-emerald-400 font-bold text-base">₹{netRentPayable}</span>
                    </div>

                    {/* AUTO-PRO-RATA RENT DISTRIBUTION BY MATERIAL WEIGHT (KG) */}
                    <div className="pt-2 border-t border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                          <Calculator className="w-3.5 h-3.5 text-emerald-400" /> Auto-Distributed Rent Split by Material Weight (kg)
                        </span>
                        <span className="text-[10px] text-emerald-400 font-mono font-bold">
                          ₹{(netRentPayable / Math.max(1, quantityKg + 400)).toFixed(2)} / kg
                        </span>
                      </div>

                      <div className="space-y-1.5 text-[11px]">
                        {/* Current User */}
                        <div className="bg-slate-950 p-2 rounded-lg border border-indigo-500/40 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-slate-100 flex items-center gap-1">
                              🌾 {farmerName} <span className="font-mono text-indigo-400 text-[10px]">[{farmerId}]</span>
                            </span>
                            <span className="text-[10px] text-slate-400">Material Weight: <strong className="text-cyan-400 font-mono">{quantityKg} kg</strong></span>
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-bold text-emerald-400 text-xs block">
                              ₹{Math.round(netRentPayable * (quantityKg / Math.max(1, quantityKg + 400)))}
                            </span>
                            <span className="text-[9px] text-slate-500 font-mono">
                              ({((quantityKg / Math.max(1, quantityKg + 400)) * 100).toFixed(0)}% Share)
                            </span>
                          </div>
                        </div>

                        {/* Co-Farmer B */}
                        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-slate-300 flex items-center gap-1">
                              🏪 Suresh Jadhav <span className="font-mono text-indigo-400 text-[10px]">[VEND-4412]</span>
                            </span>
                            <span className="text-[10px] text-slate-400">Material Weight: <strong className="text-cyan-400 font-mono">250 kg</strong></span>
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-bold text-emerald-400 text-xs block">
                              ₹{Math.round(netRentPayable * (250 / Math.max(1, quantityKg + 400)))}
                            </span>
                            <span className="text-[9px] text-slate-500 font-mono">
                              ({((250 / Math.max(1, quantityKg + 400)) * 100).toFixed(0)}% Share)
                            </span>
                          </div>
                        </div>

                        {/* Co-Farmer C */}
                        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-slate-300 flex items-center gap-1">
                              🌾 Anil Patil <span className="font-mono text-indigo-400 text-[10px]">[FAR-5590]</span>
                            </span>
                            <span className="text-[10px] text-slate-400">Material Weight: <strong className="text-cyan-400 font-mono">150 kg</strong></span>
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-bold text-emerald-400 text-xs block">
                              ₹{Math.round(netRentPayable * (150 / Math.max(1, quantityKg + 400)))}
                            </span>
                            <span className="text-[9px] text-slate-500 font-mono">
                              ({((150 / Math.max(1, quantityKg + 400)) * 100).toFixed(0)}% Share)
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {isDispatched ? (
                <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/50 rounded-lg text-emerald-400 flex items-center justify-center gap-2 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" /> Multi-Hop Route Booked & Vehicle {selectedVehicle.regNo} Dispatched!
                </div>
              ) : (
                <button 
                  onClick={handleDispatch}
                  className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors shadow-lg shadow-emerald-900/20 cursor-pointer"
                >
                  Confirm Multi-Hop Route & Dispatch {selectedVehicle.regNo}
                </button>
              )}
            </div>
          )}
        </div>

      </div>

      {/* FAULT-TOLERANT DATABASE & ZERO-DOWNTIME SURVIVAL ENGINE CARD */}
      <div className="bg-slate-900/90 border border-indigo-500/40 rounded-2xl p-6 shadow-xl backdrop-blur space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <ShieldCheck className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                Production Fault-Tolerance & DB Survival Engine
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-extrabold px-2.5 py-0.5 rounded-full border border-indigo-500/40 uppercase tracking-wider">
                  100% ZERO-DOWNTIME SLA
                </span>
              </h3>
              <p className="text-xs text-slate-400">Wraps PostgreSQL queries (`safeDbQuery`), logs emergency WAL on local disk during DB wipes, and serves reads from fallback memory cache</p>
            </div>
          </div>

          {/* Live Status Indicators */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold">
            <span className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
              dbCorrupted 
                ? 'bg-rose-950/80 text-rose-300 border-rose-500/50 animate-pulse' 
                : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
            }`}>
              <Zap className="w-3.5 h-3.5" />
              STORAGE_STATUS: {storageStatus}
            </span>
          </div>
        </div>

        {/* Control Actions Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            onClick={handleSimulateDbCorruption}
            disabled={dbCorrupted}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              dbCorrupted
                ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                : 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-900/30 border border-rose-500/50'
            }`}
          >
            💥 Drop/Wipe DB Mid-Flight
          </button>

          <button
            onClick={handleExecuteResilientBooking}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/30 border border-indigo-500/50 cursor-pointer"
          >
            ⚡ Inflight Write (`safeDbQuery`)
          </button>

          <button
            onClick={handleFetchCachedBooking}
            className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-900/30 border border-cyan-500/50 cursor-pointer"
          >
            📥 Read Booking (Fallback Cache)
          </button>

          <button
            onClick={handleRestoreDb}
            disabled={!dbCorrupted}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              !dbCorrupted
                ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-900/30 border border-emerald-500/50'
            }`}
          >
            ✅ Restore DB & Replay WAL
          </button>
        </div>

        {/* Real-time Telemetry & Log Console */}
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-xs font-mono border-b border-slate-800 pb-2">
            <span className="text-slate-300 font-bold flex items-center gap-2">
              <Brain className="w-4 h-4 text-indigo-400" /> Resilient Wrapper Runtime Telemetry & Headers
            </span>
            <span className="text-emerald-400 font-bold">
              Pending WAL Logs on Disk: <strong className="text-amber-300 font-mono">{walLogsCount}</strong>
            </span>
          </div>

          {apiTelemetryResponse ? (
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg text-xs font-mono space-y-1 text-slate-200 overflow-x-auto">
              <div className="text-indigo-300 font-bold flex items-center justify-between">
                <span>Latest Transaction API Response Payload:</span>
                <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  X-Database-Survival-Status: {storageStatus}
                </span>
              </div>
              <pre className="text-[11px] text-emerald-300">{JSON.stringify(apiTelemetryResponse, null, 2)}</pre>
            </div>
          ) : (
            <p className="text-xs text-slate-500 font-mono py-2">Click any action button above to test zero-downtime database survival, inflight transaction WAL logging, and memory fallback caching.</p>
          )}
        </div>
      </div>

      {/* BOTTOM FULL-WIDTH DIRECTORY: LIST OF VEHICLES AVAILABLE WITH RENTAL RATES */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/80 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Truck className="text-emerald-400 w-5 h-5" /> Vehicle Fleet Rental Directory (Per-KM Rates & Trip Estimates)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Select any available vehicle to instantly view rental fare breakdown & assign to your shipment.</p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            {['All', 'EV', 'Pickup', 'Heavy', 'Refrigerated', 'Bus Luggage'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  categoryFilter === cat ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat === 'All' ? 'All Vehicles' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Vehicles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVehicles.map((v) => {
            const isSelected = selectedVehicle.regNo === v.regNo;
            const tripRent = estDistanceKm * v.ratePerKm;
            const discRent = Math.round(tripRent * 0.75);

            return (
              <div
                key={v.regNo}
                className={`bg-slate-900/90 border-2 rounded-xl p-4 transition-all flex flex-col justify-between relative group ${
                  isSelected 
                    ? 'border-emerald-500 bg-emerald-950/20 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/30' 
                    : 'border-slate-700/80 hover:border-indigo-500/50'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{v.icon}</span>
                      <div>
                        <span className="text-sm font-bold font-mono text-slate-100 block">{v.regNo}</span>
                        <span className="text-[11px] text-slate-400 font-medium block">{v.type}</span>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      v.status === 'AVAILABLE' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                      v.status === 'PWA_ACTIVE' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' :
                      'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    }`}>
                      {v.status}
                    </span>
                  </div>

                  {/* Owner, Location & RENT DETAILS */}
                  <div className="space-y-1 text-xs pt-1 border-t border-slate-800">
                    <div className="flex justify-between text-slate-300">
                      <span className="text-slate-400">Owner / Driver:</span>
                      <span className="font-semibold text-slate-200">{v.ownerName} <span className="font-mono text-indigo-400 text-[10px]">[{v.ownerId}]</span></span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span className="text-slate-400">Current Depot:</span>
                      <span className="font-medium text-slate-300">{v.location}</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span className="text-slate-400">Open Payload Space:</span>
                      <span className="font-bold text-emerald-400">{v.availableCapKg} kg <span className="text-slate-400 font-normal">/ {v.totalCapKg} kg</span></span>
                    </div>

                    {/* VEHICLE RENT DISPLAY */}
                    <div className="flex justify-between items-center p-2 rounded-lg bg-slate-950/80 border border-slate-800 mt-2">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Base Vehicle Rent</span>
                        <span className="text-xs font-bold text-emerald-400 font-mono">₹{v.ratePerKm} / km</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">Est Rent ({estDistanceKm}km):</span>
                        <span className="text-xs font-extrabold text-amber-400 font-mono">₹{discRent} <span className="text-[9px] font-normal text-slate-500 line-through">₹{tripRent}</span></span>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Selection Action Button */}
                <button
                  onClick={() => setSelectedVehicle(v)}
                  className={`w-full mt-4 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white border border-slate-700'
                  }`}
                >
                  {isSelected ? (
                    <><Check className="w-4 h-4" /> Selected (Rent: ₹{discRent})</>
                  ) : (
                    <>Rent Vehicle {v.regNo} (₹{v.ratePerKm}/km)</>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

const ResultRow = ({ icon, label, value, valueClass = "text-slate-200 font-medium" }: any) => (
  <div className="flex items-start gap-3">
    <div className="text-slate-500 mt-0.5">{React.cloneElement(icon, { className: 'w-5 h-5' })}</div>
    <div>
      <div className="text-xs text-slate-400 mb-0.5">{label}</div>
      <div className={valueClass}>{value}</div>
    </div>
  </div>
);

export default ShipmentTab;
