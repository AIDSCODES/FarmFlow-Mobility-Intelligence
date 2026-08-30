import React from 'react';
import { Camera, Server, Brain, Navigation, Truck, Database, Sparkles, CheckCircle2 } from 'lucide-react';

const ArchitectureTab: React.FC = () => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900/40 to-slate-800 border border-indigo-500/30 rounded-2xl p-6">
        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Sparkles className="text-indigo-400" /> System Architecture & Predictive AI Pipeline
        </h2>
        <p className="text-slate-400 mt-1">
          End-to-End System Architecture: Edge Computer Vision → Google Cloud Vertex AI → Dynamic GIS Fleet Routing.
        </p>
      </div>

      {/* Pipeline Diagram Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
        
        {/* Step 1: Input Data */}
        <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-5 relative flex flex-col justify-between shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-lg border border-cyan-500/30">
              <Camera className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase font-semibold">Stage 1</div>
              <h3 className="font-bold text-slate-100 text-sm">Edge Sensors & CV</h3>
            </div>
          </div>
          <ul className="text-xs text-slate-300 space-y-2">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /> Traffic CCTV Video Streams</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /> Vehicle Type Recognition</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /> Village Produce Registrations</li>
          </ul>
        </div>

        {/* Step 2: Backend Proxy & Ingestion */}
        <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-5 relative flex flex-col justify-between shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/30">
              <Server className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase font-semibold">Stage 2</div>
              <h3 className="font-bold text-slate-100 text-sm">Node Backend Proxy</h3>
            </div>
          </div>
          <ul className="text-xs text-slate-300 space-y-2">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" /> Secure Token Management</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" /> Rate Limiting & Auth</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" /> WebSocket Streaming Proxy</li>
          </ul>
        </div>

        {/* Step 3: Vertex AI Engine */}
        <div className="bg-slate-800/90 border border-indigo-500/50 rounded-xl p-5 relative flex flex-col justify-between shadow-xl shadow-indigo-500/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-indigo-600 text-white rounded-lg shadow-lg shadow-indigo-500/30">
              <Brain className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="text-xs text-indigo-400 uppercase font-semibold">Stage 3 (Core)</div>
              <h3 className="font-bold text-slate-100 text-sm">Vertex AI & Gemini</h3>
            </div>
          </div>
          <ul className="text-xs text-slate-300 space-y-2">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Predict Congestion Hotspots</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Smart Load Merging Algorithm</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Return Load Matching</li>
          </ul>
        </div>

        {/* Step 4: Dispatch & GIS Output */}
        <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-5 relative flex flex-col justify-between shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/30">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase font-semibold">Stage 4</div>
              <h3 className="font-bold text-slate-100 text-sm">GIS Map & Dispatch</h3>
            </div>
          </div>
          <ul className="text-xs text-slate-300 space-y-2">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Live Google Maps Tracking</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Automated Driver Notifications</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Zero Empty Return Trips</li>
          </ul>
        </div>

      </div>

    </div>
  );
};

export default ArchitectureTab;
