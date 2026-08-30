import React, { useState } from 'react';
import { Layers, RefreshCw, CheckCircle2, ArrowRight, Truck, Package, User, IndianRupee, Calculator, Scale, PieChart, Thermometer, Zap, AlertTriangle, ShieldCheck, Route } from 'lucide-react';
import ConductorLuggageHold from './ConductorLuggageHold.tsx';
import CropMicroInsuranceCard from './CropMicroInsuranceCard.tsx';
import TransitCarbonEstimatorCard from './TransitCarbonEstimatorCard.tsx';
import AntiMisinformationShieldCard from './AntiMisinformationShieldCard.tsx';

const RuralLogisticsTab: React.FC = () => {
  // Interactive Load Consolidation Proportional Rent State
  const [totalRentAmount, setTotalRentAmount] = useState<number>(1150);
  const [farmer1Kg, setFarmer1Kg] = useState<number>(300);
  const [farmer2Kg, setFarmer2Kg] = useState<number>(250);
  const [farmer3Kg, setFarmer3Kg] = useState<number>(350);

  const totalLoadKg = farmer1Kg + farmer2Kg + farmer3Kg;
  const ratePerKg = totalLoadKg > 0 ? (totalRentAmount / totalLoadKg) : 0;

  const farmer1Rent = Math.round(farmer1Kg * ratePerKg);
  const farmer2Rent = Math.round(farmer2Kg * ratePerKg);
  const farmer3Rent = Math.round(farmer3Kg * ratePerKg);

  // Perishable Priority Queueing Active Items
  const perishableQueueItems = [
    {
      crop: 'Fresh Milk Cans (400L)',
      category: 'Critical Perishable',
      tier: 1,
      producer: 'Suresh Jadhav [VEND-4412]',
      shelfLife: '< 6 Hours',
      vehicle: 'MSRTC Bus MH-15-ST-4821',
      slotAction: '⚡ PREEMPTED SLOT 1 (Instant Dispatch)',
      statusColor: 'text-rose-400 font-bold bg-rose-500/10 border-rose-500/30'
    },
    {
      crop: 'Ripe Tomatoes & Strawberries (650kg)',
      category: 'Critical Perishable',
      tier: 1,
      producer: 'Ramesh Shinde [FAR-8821]',
      shelfLife: '< 24 Hours',
      vehicle: '1.5-Ton EV Truck MH-15-AB-1234',
      slotAction: '⚡ PREEMPTED SLOT 2 (Priority Allocation)',
      statusColor: 'text-rose-400 font-bold bg-rose-500/10 border-rose-500/30'
    },
    {
      crop: 'Pomegranates & Grapes (950kg)',
      category: 'Moderate Perishable',
      tier: 2,
      producer: 'Ganesh Deshmukh [VEND-2204]',
      shelfLife: '3 - 7 Days',
      vehicle: 'Cold-Chain Van MH-15-TR-5520',
      slotAction: '🟡 QUEUED SLOT 3 (Standard Dispatch)',
      statusColor: 'text-amber-400 font-bold bg-amber-500/10 border-amber-500/30'
    },
    {
      crop: 'Wheat & Grain Sacks (1.5 Ton)',
      category: 'Non-Perishable',
      tier: 3,
      producer: 'Gurpreet Singh [FAR-7712]',
      shelfLife: '> 6 Months',
      vehicle: '10-Wheel Truck PB-10-CZ-8812',
      slotAction: '⚪ FLEXIBLE STANDBY (Yielded Slot for Milk)',
      statusColor: 'text-slate-400 font-medium bg-slate-500/10 border-slate-500/30'
    }
  ];

  // Multi-Hop Transit Routes
  const multiHopRoutes = [
    {
      origin: 'Remote Nighoj Village (Interior Gram Panchayat)',
      destination: 'Kopargaon APMC Main Mandi',
      legs: [
        { mode: '🛺 Shared E-Rickshaw', detail: 'Nighoj ➔ Sangamner Bus Stand (3 km, 12 mins)', fare: '₹20' },
        { mode: '🚌 MSRTC Bus Luggage', detail: 'Sangamner Stand ➔ Kopargaon Junction (32 km, 45 mins)', fare: '₹60' },
        { mode: '🚛 Agri Bolero Cargo', detail: 'Kopargaon Junction ➔ APMC Mandi (4 km, 10 mins)', fare: '₹30' }
      ],
      totalTime: '1h 07m',
      totalFare: '₹110',
      producer: 'Ramesh Shinde [FAR-8821]'
    },
    {
      origin: 'Remote Pimpalgaon Tribal Hamlet',
      destination: 'Nashik Central APMC Mandi',
      legs: [
        { mode: '🚜 Agri Tractor Trailer', detail: 'Pimpalgaon ➔ Yeola Feeder Hub (5 km, 15 mins)', fare: '₹35' },
        { mode: '⚡ 1.5-Ton EV Truck', detail: 'Yeola Hub ➔ Nashik Highway Junction (40 km, 50 mins)', fare: '₹80' },
        { mode: '🛻 Mini Pickup E-Cart', detail: 'Highway ➔ Nashik Central APMC (3 km, 10 mins)', fare: '₹30' }
      ],
      totalTime: '1h 15m',
      totalFare: '₹145',
      producer: 'Anil Patil [FAR-5590]'
    }
  ];

  const activeShipments = [
    {
      id: 'AGRI-204',
      farmerName: 'Ramesh Shinde',
      farmerId: 'FAR-8821',
      type: 'Farmer',
      origin: 'Sangamner Rural (Ahmednagar)',
      product: 'Vegetables (650kg)',
      vehicle: 'MH-15-AB-1234',
      eta: '5:08 PM',
      risk: 'LOW',
      status: 'Rerouting',
      statusColor: 'text-indigo-400 font-semibold'
    },
    {
      id: 'AGRI-205',
      farmerName: 'Suresh Jadhav',
      farmerId: 'VEND-4412',
      type: 'Vendor',
      origin: 'Rahata Village (Ahmednagar)',
      product: 'Milk (400L)',
      vehicle: 'MH-15-CX-9921',
      eta: '4:15 PM',
      risk: 'LOW',
      status: 'In Transit',
      statusColor: 'text-cyan-400 font-semibold'
    },
    {
      id: 'AGRI-206',
      farmerName: 'Anil Patil',
      farmerId: 'FAR-5590',
      type: 'Farmer',
      origin: 'Pimplgaon Baswant (Nashik)',
      product: 'Tomatoes & Vegetables (800kg)',
      vehicle: 'MH-15-BX-1102',
      eta: '4:45 PM',
      risk: 'LOW',
      status: 'Delivered',
      statusColor: 'text-emerald-400 font-semibold'
    },
    {
      id: 'AGRI-207',
      farmerName: 'Prakash Pawar',
      farmerId: 'FAR-9901',
      type: 'Farmer',
      origin: 'Lasalgaon Village (Nashik)',
      product: 'Onions & Wheat (1.2 Ton)',
      vehicle: 'MH-15-KK-3344',
      eta: '6:20 PM',
      risk: 'MODERATE',
      status: 'Scheduled',
      statusColor: 'text-amber-400 font-semibold'
    },
    {
      id: 'AGRI-208',
      farmerName: 'Ganesh Deshmukh',
      farmerId: 'VEND-2204',
      type: 'Vendor',
      origin: 'Yeola Village (Nashik)',
      product: 'Pomegranates (950kg)',
      vehicle: 'MH-15-TR-5520',
      eta: '5:40 PM',
      risk: 'LOW',
      status: 'In Transit',
      statusColor: 'text-cyan-400 font-semibold'
    },
    {
      id: 'AGRI-209',
      farmerName: 'Gurpreet Singh',
      farmerId: 'FAR-7712',
      type: 'Farmer',
      origin: 'Samrala Village (Ludhiana)',
      product: 'Basmati Rice (1.5 Ton)',
      vehicle: 'PB-10-CZ-8812',
      eta: '7:10 PM',
      risk: 'LOW',
      status: 'Dispatched',
      statusColor: 'text-emerald-400 font-semibold'
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Top 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Card 1: Smart Load Consolidation & Proportional Rent Distribution */}
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 flex flex-col justify-between shadow-xl backdrop-blur space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Layers className="text-cyan-400 w-5 h-5" /> Smart Consolidation & Auto-Proportional Rent
            </h3>
            <span className="text-[11px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-1 rounded-md uppercase tracking-wider">
              [AUTO-CALCULATED]
            </span>
          </div>

          {/* AUTO-PROPORTIONAL RENT DISTRIBUTION TABLE */}
          <div className="bg-slate-900/90 border border-slate-700/80 p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
              <span className="font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-emerald-400" /> Rent Split by Material Weight (kg)
              </span>
              <span className="text-slate-400">Total Rent: <strong className="text-emerald-400 font-mono text-sm">₹{totalRentAmount}</strong></span>
            </div>

            <div className="space-y-2 text-xs">
              
              {/* Farmer 1 */}
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/80 border border-slate-800">
                <div>
                  <span className="font-bold text-slate-200 block">Ramesh Shinde <span className="font-mono text-indigo-400 text-[10px]">[FAR-8821]</span></span>
                  <span className="text-[10px] text-slate-400">Rahata Village</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={farmer1Kg}
                      onChange={(e) => setFarmer1Kg(parseInt(e.target.value) || 0)}
                      className="w-16 bg-slate-900 border border-slate-700 text-center font-bold text-cyan-400 px-1 py-0.5 rounded"
                    />
                    <span className="text-slate-400 text-[10px]">kg</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20 text-xs">
                    ₹{farmer1Rent}
                  </span>
                </div>
              </div>

              {/* Vendor 2 */}
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/80 border border-slate-800">
                <div>
                  <span className="font-bold text-slate-200 block">Suresh Jadhav <span className="font-mono text-indigo-400 text-[10px]">[VEND-4412]</span></span>
                  <span className="text-[10px] text-slate-400">Sangamner Rural</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={farmer2Kg}
                      onChange={(e) => setFarmer2Kg(parseInt(e.target.value) || 0)}
                      className="w-16 bg-slate-900 border border-slate-700 text-center font-bold text-cyan-400 px-1 py-0.5 rounded"
                    />
                    <span className="text-slate-400 text-[10px]">kg</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20 text-xs">
                    ₹{farmer2Rent}
                  </span>
                </div>
              </div>

              {/* Farmer 3 */}
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/80 border border-slate-800">
                <div>
                  <span className="font-bold text-slate-200 block">Anil Patil <span className="font-mono text-indigo-400 text-[10px]">[FAR-5590]</span></span>
                  <span className="text-[10px] text-slate-400">Pimplgaon Baswant</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={farmer3Kg}
                      onChange={(e) => setFarmer3Kg(parseInt(e.target.value) || 0)}
                      className="w-16 bg-slate-900 border border-slate-700 text-center font-bold text-cyan-400 px-1 py-0.5 rounded"
                    />
                    <span className="text-slate-400 text-[10px]">kg</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20 text-xs">
                    ₹{farmer3Rent}
                  </span>
                </div>
              </div>

            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px]">
              <span className="text-slate-400">Merged Truck Payload: <strong className="text-slate-200 font-mono">{totalLoadKg} kg / 1.5T</strong></span>
              <span className="text-emerald-400 font-bold">Pro-Rata Rate: ₹{ratePerKg.toFixed(2)} / kg</span>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-3 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-cyan-400" />
              <div>
                <span className="font-bold text-slate-200">Vehicle: MH-15-AB-1234</span>
                <span className="text-[10px] text-slate-400 block">3 Shipments Merged into 1 EV Truck</span>
              </div>
            </div>
            <div className="text-emerald-400 font-bold">Saved ₹1,150 vs Separate Trips</div>
          </div>
        </div>

        {/* Card 2: Predictive Return Load */}
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 flex flex-col justify-between shadow-xl backdrop-blur">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <RefreshCw className="text-emerald-400 w-5 h-5" /> Predictive Return Load & Rent Offset
            </h3>
            <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-md uppercase tracking-wider">
              [AI OPTIMIZED]
            </span>
          </div>

          <div className="space-y-4 flex-1 flex flex-col justify-center">
            {/* Upper Vehicle Risk Container */}
            <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-4 flex items-center justify-between">
              <div>
                <div className="font-mono font-bold text-slate-200 text-sm flex items-center gap-2">
                  MH-15-AB-1234
                  <span className="text-[10px] text-indigo-300 bg-indigo-500/20 px-2 py-0.5 rounded font-normal">Assigned: Ramesh Shinde [FAR-8821]</span>
                </div>
                <div className="text-slate-400 text-xs mt-0.5">Kopargaon Market → Rahata Village</div>
              </div>
              <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-lg text-xs font-semibold">
                Empty Return Risk
              </span>
            </div>

            {/* Lower Match Found Container */}
            <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" /> Match Found: Return Agri Freight
              </div>
              <p className="text-slate-300 text-xs leading-relaxed">
                500 kg Fertilizer waiting at Market bound for Farmer Ramesh Shinde (FAR-8821) at Rahata Village.
              </p>
              <div className="flex items-center justify-between pt-1 border-t border-emerald-500/20 text-xs">
                <span className="text-emerald-400 font-bold">+32% Capacity Utilization</span>
                <span className="text-emerald-300 font-mono font-bold">Return Credit Offset: - ₹200</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* MULTI-HOP VILLAGE-TO-MANDI TRANSIT MATRIX CARD */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/80 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Route className="text-cyan-400 w-5 h-5" /> Multi-Hop Village-to-Mandi Transit Networks
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Calculates multi-leg routes (e.g. Remote Village ➔ Shared E-Rickshaw ➔ Taluka Bus Stand ➔ District APMC Mandi) for remote areas lacking direct bus lines.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 px-3 py-1.5 rounded-xl">
            <Zap className="w-4 h-4 text-cyan-400" /> 3-LEG SYNCHRONIZED TRANSIT ACTIVE
          </div>
        </div>

        {/* Multi-Hop Active Route Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {multiHopRoutes.map((m, idx) => (
            <div key={idx} className="bg-slate-900/90 border border-slate-700/90 p-4 rounded-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Origin Remote Village</span>
                  <span className="font-bold text-slate-100 text-xs">{m.origin}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 block">
                    {m.totalFare} Total
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{m.totalTime}</span>
                </div>
              </div>

              <div className="space-y-2">
                {m.legs.map((leg, legIdx) => (
                  <div key={legIdx} className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-cyan-400 font-mono text-[10px]">{leg.mode}</span>
                      <span className="text-slate-300">{leg.detail}</span>
                    </div>
                    <span className="font-mono text-slate-400 font-semibold">{leg.fare}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800">
                <span>Assigned Producer: <strong className="text-indigo-300 font-mono">{m.producer}</strong></span>
                <span className="text-cyan-400 font-semibold">Zero Mandi Idle Time ⏱️</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PERISHABLE PRIORITY QUEUEING ENGINE MATRIX */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/80 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Thermometer className="text-rose-400 w-5 h-5 animate-pulse" /> Perishable Priority Queueing Engine (Slot Preemption Rules)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Automatically prioritizes time-sensitive crops (Milk, Tomatoes, Flowers, Leafy Greens) over non-perishable grains (Wheat, Pulses) when matching limited bus/freight slots.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold bg-rose-950/60 border border-rose-500/40 text-rose-300 px-3 py-1.5 rounded-xl">
            <Zap className="w-4 h-4 text-rose-400" /> INSTANT SLOT PREEMPTION ACTIVE
          </div>
        </div>

        {/* Priority Tiers Guide Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-rose-950/40 border border-rose-500/40 p-3.5 rounded-xl space-y-1.5">
            <div className="font-bold text-rose-400 flex items-center justify-between">
              <span>🔴 Tier 1: Critical Perishable</span>
              <span className="text-[10px] font-mono bg-rose-500/20 px-2 py-0.5 rounded border border-rose-500/30">Priority 1</span>
            </div>
            <p className="text-slate-300 text-[11px]">Milk, Dairy, Tomatoes, Flowers, Leafy Greens (Shelf-life: &lt; 6-24 hrs)</p>
            <div className="text-[10px] text-rose-300 font-bold pt-1">⚡ Bumps non-perishables for instant slot dispatch.</div>
          </div>

          <div className="bg-amber-950/40 border border-amber-500/40 p-3.5 rounded-xl space-y-1.5">
            <div className="font-bold text-amber-400 flex items-center justify-between">
              <span>🟡 Tier 2: Moderate Perishable</span>
              <span className="text-[10px] font-mono bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30">Priority 2</span>
            </div>
            <p className="text-slate-300 text-[11px]">Pomegranates, Grapes, Onions, Potatoes (Shelf-life: 3-30 Days)</p>
            <div className="text-[10px] text-amber-300 font-bold pt-1">🚚 Standard queueing; scheduled within 1-2 hours.</div>
          </div>

          <div className="bg-slate-900 border border-slate-700 p-3.5 rounded-xl space-y-1.5">
            <div className="font-bold text-slate-300 flex items-center justify-between">
              <span>⚪ Tier 3: Non-Perishable</span>
              <span className="text-[10px] font-mono bg-slate-800 px-2 py-0.5 rounded border border-slate-700">Priority 3</span>
            </div>
            <p className="text-slate-400 text-[11px]">Wheat Sacks, Basmati Rice, Pulses, Grains (Shelf-life: &gt; 6 Months)</p>
            <div className="text-[10px] text-slate-400 font-medium pt-1">🌾 Flexible standby; yields slot when milk/tomatoes arrive.</div>
          </div>
        </div>

        {/* Live Slot Queue Preemption Table */}
        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-700/80 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 px-3 font-semibold">CROP & MATERIAL</th>
                <th className="py-2.5 px-3 font-semibold">PRODUCER / CLIENT</th>
                <th className="py-2.5 px-3 font-semibold">SHELF-LIFE LIMIT</th>
                <th className="py-2.5 px-3 font-semibold">TARGET VEHICLE</th>
                <th className="py-2.5 px-3 font-semibold">PREEMPTION RULE ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/40 text-xs">
              {perishableQueueItems.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-700/30 transition-colors">
                  <td className="py-3 px-3 font-semibold text-slate-100 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                    {item.crop}
                  </td>
                  <td className="py-3 px-3 font-mono text-indigo-300">{item.producer}</td>
                  <td className="py-3 px-3 font-mono font-bold text-rose-300">{item.shelfLife}</td>
                  <td className="py-3 px-3 font-medium text-slate-300">{item.vehicle}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2.5 py-1 rounded text-[11px] border ${item.statusColor}`}>
                      {item.slotAction}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* DYNAMIC LUGGAGE-HOLD SPACE ESTIMATION (BUS CONDUCTOR PWA INTERFACE) */}
      <ConductorLuggageHold />

      {/* Transit Carbon Credit & ESG Offset Estimator Component */}
      <TransitCarbonEstimatorCard />

      {/* Real-Time Anti-Misinformation & Content Quarantine Shield Component */}
      <AntiMisinformationShieldCard />

      {/* Automated Crop Transit Micro-Insurance Component */}
      <CropMicroInsuranceCard />

      {/* Bottom Table: Active Agricultural Shipments */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Package className="text-indigo-400 w-5 h-5" /> Active Agricultural Shipments & Proportional Rent Allocations
          </h3>
          <span className="text-[11px] font-bold text-slate-400 bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-md uppercase tracking-wider">
            [LIVE DATA]
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-700/80 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4 font-semibold">ID</th>
                <th className="py-3 px-4 font-semibold">FARMER / VENDOR</th>
                <th className="py-3 px-4 font-semibold">ORIGIN</th>
                <th className="py-3 px-4 font-semibold">PRODUCT</th>
                <th className="py-3 px-4 font-semibold">ASSIGNED VEHICLE</th>
                <th className="py-3 px-4 font-semibold">RENT SHARE</th>
                <th className="py-3 px-4 font-semibold">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/40 text-sm">
              {activeShipments.map((shipment, idx) => {
                const rentShare = idx === 0 ? 383 : idx === 1 ? 319 : idx === 2 ? 448 : 520;
                return (
                  <tr key={shipment.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-slate-400 text-xs">{shipment.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-200 text-xs flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-indigo-400" /> {shipment.farmerName}
                      </div>
                      <div className="text-[10px] font-mono text-indigo-300 bg-indigo-500/10 px-1.5 py-0.5 rounded w-max mt-0.5 border border-indigo-500/20">
                        ID: {shipment.farmerId} ({shipment.type})
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-300 text-xs">{shipment.origin}</td>
                    <td className="py-3.5 px-4 text-slate-300 text-xs">{shipment.product}</td>
                    <td className="py-3.5 px-4 font-mono text-xs text-emerald-400 font-bold flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-emerald-400" /> {shipment.vehicle}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs font-bold text-emerald-400">
                      ₹{rentShare} <span className="text-[10px] text-slate-400 font-normal">(Pro-rata)</span>
                    </td>
                    <td className={`py-3.5 px-4 text-xs ${shipment.statusColor}`}>{shipment.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default RuralLogisticsTab;
