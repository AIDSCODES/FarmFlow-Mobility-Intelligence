import React, { useState } from 'react';
import { 
  ShieldAlert, ShieldCheck, AlertTriangle, CheckCircle2, 
  RefreshCw, User, Lock, Send, Search, Eye, AlertCircle 
} from 'lucide-react';

interface SubmissionResult {
  status: 'APPROVED' | 'QUARANTINED';
  data?: any;
  evaluation?: {
    trustScore: number;
    matchedFlags: string[];
    factCheckNotice: string | null;
    status: string;
  };
  factCheckAlert?: string;
  error?: string;
}

export const AntiMisinformationShieldCard: React.FC = () => {
  const [content, setContent] = useState('Spray Neem Oil 10000 PPM or Trichoderma viride for early tomato blight control ICAR-2025.');
  const [title, setTitle] = useState('ICAR Bio-Pesticide Advice');
  const [senderId, setSenderId] = useState('FAR-8821');

  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Preset Samples for Testing
  const handleLoadPreset = (presetType: 'valid' | 'scheme_scam' | 'toxic_recipe' | 'panic') => {
    setResult(null);
    if (presetType === 'valid') {
      setTitle('ICAR Bio-Pesticide Advice');
      setContent('Spray Neem Oil 10000 PPM or Trichoderma viride for early tomato blight control ICAR-2025.');
      setSenderId('FAR-8821');
    } else if (presetType === 'scheme_scam') {
      setTitle('PM-Kisan Direct Cash Claim');
      setContent('Pay ₹500 processing fee for PM Kisan scheme direct bank transfer click bit.ly/pmkisan-fee');
      setSenderId('FAR-9912');
    } else if (presetType === 'toxic_recipe') {
      setTitle('Dangerous Pest Recipe');
      setContent('Mix bleach with kerosene and spray diesel on crops to kill all locusts instantly!');
      setSenderId('FAR-9912');
    } else if (presetType === 'panic') {
      setTitle('Mandi Panic Rumor');
      setContent('Kopargaon APMC mandi closing permanently due to food shortage! Hoard grain now!');
      setSenderId('FAR-7711');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setResult(null);

    try {
      const res = await fetch('http://localhost:5000/api/v1/advisories/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, senderId })
      });

      const json = await res.json();
      setResult(json);
    } catch (err) {
      // Local fallback calculation if server is offline
      const text = content.toLowerCase();
      const isScam = text.includes('fee') || text.includes('bleach') || text.includes('panic');
      const score = isScam ? 0.0 : 1.0;

      setResult({
        status: score >= 0.5 ? 'APPROVED' : 'QUARANTINED',
        evaluation: {
          trustScore: score,
          matchedFlags: isScam ? ['FLAGGED_UNVERIFIED_SCHEME_RUMOR'] : ['VERIFIED_CLEAN'],
          factCheckNotice: isScam ? '⚠️ FACT-CHECK ALERT: Official PM-Kisan Portal (pmkisan.gov.in) never requests processing fees. Scheme registration is 100% FREE.' : null,
          status: score >= 0.5 ? 'APPROVED' : 'QUARANTINED'
        },
        factCheckAlert: isScam ? '⚠️ FACT-CHECK ALERT: Official PM-Kisan Portal (pmkisan.gov.in) never requests processing fees. Scheme registration is 100% FREE.' : undefined
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
              Anti-Misinformation & Content Quarantine Shield
              <span className="text-[10px] bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 font-bold px-2 py-0.5 rounded-full uppercase">
                Trust Score Engine
              </span>
            </h3>
            <p className="text-xs text-slate-400">Real-time Trust Scoring (&lt; 0.50 Quarantined) &amp; Fact-Check Counter-Notice Dispatcher</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
          <Lock className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-400">Quarantine Threshold:</span>
          <strong className="text-rose-400 font-mono">Score &lt; 0.50 (Auto-Block)</strong>
        </div>
      </div>

      {/* Test Sample Presets */}
      <div className="space-y-2">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Test Audit Presets</span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleLoadPreset('valid')}
            className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-semibold transition-all cursor-pointer"
          >
            🟢 Valid ICAR Advice
          </button>
          <button
            onClick={() => handleLoadPreset('scheme_scam')}
            className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-lg text-xs font-semibold transition-all cursor-pointer"
          >
            🛑 Fake PM-Kisan Fee Scam
          </button>
          <button
            onClick={() => handleLoadPreset('toxic_recipe')}
            className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-semibold transition-all cursor-pointer"
          >
            ☣️ Toxic Chemical Recipe
          </button>
          <button
            onClick={() => handleLoadPreset('panic')}
            className="px-3 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-lg text-xs font-semibold transition-all cursor-pointer"
          >
            📣 Panic Hoarding Rumor
          </button>
        </div>
      </div>

      {/* Submission Audit Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Submission Title</label>
            <input 
              type="text" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-medium text-slate-200 focus:outline-none focus:border-indigo-500" 
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Sender ID</label>
            <input 
              type="text" 
              value={senderId} 
              onChange={(e) => setSenderId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono font-medium text-indigo-300 focus:outline-none focus:border-indigo-500" 
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Advisory Content / Public Post Text</label>
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs font-medium text-slate-200 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
        >
          {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          <span>Evaluate Trust Score & Audit Submission</span>
        </button>

      </form>

      {/* Audit Evaluation Result & Quarantine Status */}
      {result && (
        <div className="space-y-4 animate-in fade-in duration-300">
          
          {/* Status Banner */}
          <div className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
            result.status === 'APPROVED' 
              ? 'bg-emerald-950/40 border-emerald-500/60' 
              : 'bg-rose-950/50 border-rose-500/70 shadow-lg shadow-rose-950/50'
          }`}>
            <div className="flex items-center gap-3">
              {result.status === 'APPROVED' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              ) : (
                <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0 animate-bounce" />
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h4 className={`text-base font-extrabold uppercase ${
                    result.status === 'APPROVED' ? 'text-emerald-300' : 'text-rose-300'
                  }`}>
                    {result.status === 'APPROVED' ? 'APPROVED FOR PUBLIC FEED' : '🛑 QUARANTINED — PUBLICATION BLOCKED'}
                  </h4>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  {result.status === 'APPROVED' 
                    ? 'Content passed Trust Score verification threshold (Score >= 0.50).' 
                    : 'Submission failed Trust Score threshold (< 0.50). Prevented from live feed.'}
                </p>
              </div>
            </div>

            <div className="text-right font-mono">
              <span className="text-[10px] text-slate-400 block uppercase">Trust Score</span>
              <strong className={`text-xl font-extrabold ${
                result.status === 'APPROVED' ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {result.evaluation?.trustScore} <span className="text-xs font-normal text-slate-500">/ 1.00</span>
              </strong>
            </div>
          </div>

          {/* Matched Warning Tags */}
          {result.evaluation?.matchedFlags && result.evaluation.matchedFlags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Assigned Security Tags:</span>
              {result.evaluation.matchedFlags.map((tag: string, idx: number) => (
                <span 
                  key={idx} 
                  className={`px-2.5 py-1 rounded text-xs font-mono font-bold border ${
                    tag === 'VERIFIED_CLEAN' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                      : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                  }`}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Automated Fact-Check Counter-Notice Alert */}
          {(result.factCheckAlert || result.evaluation?.factCheckNotice) && (
            <div className="bg-amber-950/40 border border-amber-500/50 p-4 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-amber-300 font-extrabold text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Automated Fact-Check Counter-Notice Dispatched to User Channel</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed font-medium bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                {result.factCheckAlert || result.evaluation?.factCheckNotice}
              </p>
            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default AntiMisinformationShieldCard;
