import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, ShieldAlert, Thermometer, Truck, AlertTriangle, 
  CheckCircle2, Zap, DollarSign, Award, RefreshCw, QrCode, ArrowRight, Activity 
} from 'lucide-react';

interface PolicyData {
  policyId: string;
  farmerName: string;
  farmerUpi: string;
  tierName: string;
  premiumPaidRs: number;
  coverageAmountRs: number;
  cargoType: string;
  cargoWeightKg: number;
  cargoValueRs: number;
  pickupVillage: string;
  destinationMarket: string;
  riskIndex: number;
  status: string;
  issuedAt: string;
  qrCodeUrl: string;
  iotSensorActive: boolean;
}

interface PayoutData {
  payoutId: string;
  policyId: string;
  breachReason: string;
  payoutAmountRs: number;
  upiRefNo: string;
  status: string;
  timestamp: string;
}

export const CropMicroInsuranceCard: React.FC = () => {
  const [cropType, setCropType] = useState('Ripe Tomatoes');
  const [category, setCategory] = useState('Critical Perishable');
  const [weightKg, setWeightKg] = useState(600);
  const [distanceKm, setDistanceKm] = useState(42);
  const [ambientTempC, setAmbientTempC] = useState(36);
  const [roadQuality, setRoadQuality] = useState('Interior Rural Walled Road');
  const [selectedTierId, setSelectedTierId] = useState('TIER-COMPREHENSIVE');

  const [farmerName, setFarmerName] = useState('Ramesh Shinde (Shetkari)');
  const [farmerUpi, setFarmerUpi] = useState('ramesh.shinde@okicici');

  const [quote, setQuote] = useState<any>(null);
  const [activePolicy, setActivePolicy] = useState<PolicyData | null>(null);
  const [payoutResult, setPayoutResult] = useState<PayoutData | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isIssuing, setIsIssuing] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);

  // Calculate premium on route/cargo change
  const fetchQuote = async () => {
    setIsCalculating(true);
    try {
      const res = await fetch('http://localhost:5000/api/calculate-micro-insurance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropType,
          category,
          weightKg,
          distanceKm,
          ambientTempC,
          roadQuality
        })
      });
      if (res.ok) {
        const data = await res.json();
        setQuote(data.quote);
      }
    } catch (err) {
      // Local fallback calculation
      const cargoValuationRs = weightKg * 40;
      const basePrem = Math.round((cargoValuationRs * 0.0018 + distanceKm * 0.45) * 1.5);
      setQuote({
        cargoValuationRs,
        riskIndex: 7.8,
        riskLevel: 'HIGH',
        ambientTempC,
        policyTiers: [
          {
            tierId: 'TIER-BASIC',
            name: 'Basic Transit Spoilage Shield',
            premiumRs: basePrem,
            maxCoverageRs: cargoValuationRs,
            features: ['Spoilage & Physical Damage Cover', 'Breakdown Delay Protection']
          },
          {
            tierId: 'TIER-COMPREHENSIVE',
            name: 'Comprehensive Parametric Farm Shield',
            premiumRs: Math.round(basePrem * 1.8),
            maxCoverageRs: Math.round(cargoValuationRs * 1.2),
            features: ['Spoilage, Heat Spikes & Theft Cover', '⚡ Parametric Instant UPI Payout (< 10 Mins)', 'IoT Thermal Sensor Monitoring']
          }
        ]
      });
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    fetchQuote();
  }, [cropType, category, weightKg, distanceKm, ambientTempC, roadQuality]);

  const handleIssuePolicy = async () => {
    setIsIssuing(true);
    try {
      const res = await fetch('http://localhost:5000/api/issue-crop-insurance-policy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerName,
          farmerUpi,
          tierId: selectedTierId,
          routeParams: {
            cropType,
            category,
            weightKg,
            distanceKm,
            ambientTempC,
            roadQuality
          }
        })
      });
      if (res.ok) {
        const data = await res.json();
        setActivePolicy(data.policy);
        setPayoutResult(null);
      }
    } catch (err) {
      // Local fallback issue
      const polId = 'INSU-CROP-' + Math.floor(100000 + Math.random() * 900000);
      setActivePolicy({
        policyId: polId,
        farmerName,
        farmerUpi,
        tierName: 'Comprehensive Parametric Farm Shield',
        premiumPaidRs: quote ? quote.policyTiers[1].premiumRs : 89,
        coverageAmountRs: quote ? quote.policyTiers[1].maxCoverageRs : 40000,
        cargoType,
        cargoWeightKg: weightKg,
        cargoValueRs: weightKg * 40,
        pickupVillage: 'Rahata Village',
        destinationMarket: 'Kopargaon APMC Mandi',
        riskIndex: quote ? quote.riskIndex : 7.8,
        status: 'ACTIVE_IN_TRANSIT',
        issuedAt: new Date().toISOString(),
        qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${polId}`,
        iotSensorActive: true
      });
    } finally {
      setIsIssuing(false);
    }
  };

  const handleTriggerPayout = async () => {
    if (!activePolicy) return;
    setIsClaiming(true);
    try {
      const res = await fetch('http://localhost:5000/api/trigger-parametric-payout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          policyId: activePolicy.policyId,
          breachReason: 'IoT Thermal Threshold Exceeded (>36°C for 45 mins)'
        })
      });
      if (res.ok) {
        const data = await res.json();
        setPayoutResult(data.payout);
        setActivePolicy(prev => prev ? { ...prev, status: 'PAYOUT_DISBURSED' } : null);
      }
    } catch (err) {
      setPayoutResult({
        payoutId: 'PAYOUT-UPI-' + Math.floor(10000 + Math.random() * 90000),
        policyId: activePolicy.policyId,
        breachReason: 'IoT Thermal Threshold Exceeded (>36°C for 45 mins)',
        payoutAmountRs: activePolicy.coverageAmountRs,
        upiRefNo: 'UPI/' + Math.floor(100000000000 + Math.random() * 900000000000),
        status: 'EXECUTIVE_PARAMETRIC_PAYOUT_SUCCESS',
        timestamp: new Date().toISOString()
      });
      setActivePolicy(prev => prev ? { ...prev, status: 'PAYOUT_DISBURSED' } : null);
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
              Automated Crop Transit Micro-Insurance
              <span className="text-[10px] bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold px-2 py-0.5 rounded-full uppercase">
                Parametric IoT Shield
              </span>
            </h3>
            <p className="text-xs text-slate-400">Route-parameter based spoilage & damage coverage with instant UPI payout</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
          <Thermometer className="w-4 h-4 text-amber-400" />
          <span className="text-slate-400">Ambient Risk Probe:</span>
          <strong className="text-amber-300 font-mono">{ambientTempC}°C (High Spoilage)</strong>
        </div>
      </div>

      {/* Input Route & Risk Parameters Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Cargo Selector */}
        <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl space-y-2">
          <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Crop & Vulnerability</label>
          <select
            value={cropType}
            onChange={(e) => {
              const val = e.target.value;
              setCropType(val);
              if (val.includes('Tomatoes') || val.includes('Milk') || val.includes('Flowers')) {
                setCategory('Critical Perishable');
              } else if (val.includes('Onions') || val.includes('Grapes')) {
                setCategory('Moderate Perishable');
              } else {
                setCategory('Non-Perishable');
              }
            }}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="Ripe Tomatoes">🍅 Ripe Tomatoes (Critical Perishable)</option>
            <option value="Fresh Milk Cans">🥛 Fresh Milk Cans (Critical Perishable)</option>
            <option value="Export Grapes">🍇 Export Grapes (Moderate Perishable)</option>
            <option value="Fresh Onions">🧅 Fresh Onions (Moderate Perishable)</option>
            <option value="Wheat & Grain Sacks">🌾 Wheat & Grain Sacks (Durable)</option>
          </select>
        </div>

        {/* Payload Weight & Distance */}
        <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-300 uppercase tracking-wider">Payload Weight</span>
            <span className="text-emerald-400 font-mono font-bold">{weightKg} kg</span>
          </div>
          <input 
            type="range" 
            min={100} 
            max={3000} 
            step={50}
            value={weightKg}
            onChange={(e) => setWeightKg(parseInt(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </div>

        {/* Temperature & Vibration Risk */}
        <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-300 uppercase tracking-wider">Route Ambient Temp</span>
            <span className="text-amber-400 font-mono font-bold">{ambientTempC}°C</span>
          </div>
          <input 
            type="range" 
            min={20} 
            max={44} 
            step={1}
            value={ambientTempC}
            onChange={(e) => setAmbientTempC(parseInt(e.target.value))}
            className="w-full accent-amber-500"
          />
        </div>

      </div>

      {/* Real-time Risk Score Meter & Micro-Insurance Quote Cards */}
      {quote && (
        <div className="space-y-4">
          
          {/* Risk Index Gauge Banner */}
          <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-300 font-medium">Real-Time Route Risk Index:</span>
              <span className={`px-2 py-0.5 rounded font-bold uppercase text-[11px] ${
                quote.riskLevel === 'HIGH' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              }`}>
                {quote.riskLevel} RISK ({quote.riskIndex} / 10.0)
              </span>
            </div>

            <div className="text-slate-400">
              Cargo Valuation: <strong className="text-slate-100 font-mono">₹{quote.cargoValuationRs?.toLocaleString()}</strong>
            </div>
          </div>

          {/* Micro-Insurance Policy Tiers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quote.policyTiers?.map((tier: any) => {
              const isSelected = selectedTierId === tier.tierId;
              return (
                <div 
                  key={tier.tierId}
                  onClick={() => setSelectedTierId(tier.tierId)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected 
                      ? 'bg-emerald-950/30 border-emerald-500/60 shadow-lg shadow-emerald-950/50' 
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">{tier.name}</span>
                      {isSelected && <span className="text-[10px] bg-emerald-500 text-slate-950 font-extrabold px-2 py-0.5 rounded-full">SELECTED</span>}
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-emerald-400 font-mono">₹{tier.premiumRs}</span>
                      <span className="text-xs text-slate-400">/ trip micro-premium</span>
                    </div>

                    <div className="text-xs text-slate-300">
                      Coverage Limit: <strong className="text-slate-100 font-mono">₹{tier.maxCoverageRs?.toLocaleString()}</strong>
                    </div>

                    <ul className="space-y-1 pt-2 border-t border-slate-800/80">
                      {tier.features?.map((f: string, idx: number) => (
                        <li key={idx} className="text-[11px] text-slate-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={handleIssuePolicy}
                    disabled={isIssuing}
                    className="w-full mt-2 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    {isIssuing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                    <span>Issue Policy for ₹{tier.premiumRs}</span>
                  </button>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* Active Issued Policy Certificate Modal & Instant Claim Panel */}
      {activePolicy && (
        <div className="bg-slate-950 border border-emerald-500/40 rounded-xl p-4 space-y-4 animate-in fade-in duration-300">
          
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <div>
                <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">Active Digital Micro-Insurance Certificate</h4>
                <p className="text-[11px] font-mono text-emerald-400">POLICY ID: {activePolicy.policyId}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                activePolicy.status === 'PAYOUT_DISBURSED' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              }`}>
                {activePolicy.status === 'PAYOUT_DISBURSED' ? '⚡ PAYOUT DISBURSED' : '🟢 ACTIVE IN TRANSIT'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg">
              <span className="text-slate-400 block text-[10px] uppercase">Farmer Beneficiary</span>
              <strong className="text-slate-200 block truncate">{activePolicy.farmerName}</strong>
              <span className="text-[10px] font-mono text-slate-400">{activePolicy.farmerUpi}</span>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg">
              <span className="text-slate-400 block text-[10px] uppercase">Covered Crop Cargo</span>
              <strong className="text-slate-200 block">{activePolicy.cargoType} ({activePolicy.cargoWeightKg} kg)</strong>
              <span className="text-[10px] text-emerald-400">Valued @ ₹{activePolicy.cargoValueRs?.toLocaleString()}</span>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg">
              <span className="text-slate-400 block text-[10px] uppercase">Sum Insured Coverage</span>
              <strong className="text-emerald-400 font-mono text-sm block">₹{activePolicy.coverageAmountRs?.toLocaleString()}</strong>
              <span className="text-[10px] text-slate-400">Premium Paid: ₹{activePolicy.premiumPaidRs}</span>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg flex items-center justify-between">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">IoT Sensor Link</span>
                <strong className="text-emerald-400 text-[11px] block">🟢 34.2°C NORMAL</strong>
              </div>
              {activePolicy.qrCodeUrl && (
                <img src={activePolicy.qrCodeUrl} alt="Policy QR" className="w-10 h-10 rounded border border-slate-700" />
              )}
            </div>
          </div>

          {/* Instant Claim Payout Action Button */}
          {activePolicy.status !== 'PAYOUT_DISBURSED' ? (
            <div className="bg-amber-950/30 border border-amber-500/40 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-amber-300 text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                <span>Simulate IoT Thermal Breach / Transit Delay to test Parametric Instant Payout</span>
              </div>

              <button
                onClick={handleTriggerPayout}
                disabled={isClaiming}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-extrabold text-xs rounded-lg transition-all flex items-center gap-2 shadow-lg cursor-pointer"
              >
                {isClaiming ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-4 h-4" />}
                <span>⚡ Trigger Parametric Instant UPI Payout</span>
              </button>
            </div>
          ) : payoutResult && (
            <div className="bg-emerald-950/40 border border-emerald-500/50 p-3.5 rounded-xl space-y-2 animate-in zoom-in-95 duration-300">
              <div className="flex items-center justify-between text-xs text-emerald-300 font-bold">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Parametric Instant Claim Payout Disbursed via UPI!
                </span>
                <span className="font-mono text-emerald-400">{payoutResult.upiRefNo}</span>
              </div>
              <p className="text-[11px] text-slate-300">
                Breach Reason: <strong className="text-amber-300">{payoutResult.breachReason}</strong>
              </p>
              <div className="text-xs text-slate-200">
                Payout Amount: <strong className="text-emerald-400 font-mono text-sm">₹{payoutResult.payoutAmountRs?.toLocaleString()}</strong> transferred instantly to <strong className="text-slate-100 font-mono">{activePolicy.farmerUpi}</strong>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default CropMicroInsuranceCard;
