import React, { useState } from 'react';
import { LayoutDashboard, Map, Brain, Boxes, Sliders, Bell, UserCircle, Zap, ShieldCheck, LogOut, Key, User, Mic } from 'lucide-react';
import DashboardTab from './components/DashboardTab.tsx';
import MapTab from './components/MapTab.tsx';
import ShipmentTab from './components/ShipmentTab.tsx';
import RuralLogisticsTab from './components/RuralLogisticsTab.tsx';
import SimulatorTab from './components/SimulatorTab.tsx';
import WhatsAppVoiceAssistant from './components/WhatsAppVoiceAssistant.tsx';
import AuthModal, { UserProfile, DEMO_USERS } from './components/AuthModal.tsx';
import NotificationsPopover from './components/NotificationsPopover.tsx';

const App: React.FC = () => {
  // Default to 3 ("Rural Logistics")
  const [activeTab, setActiveTab] = useState(3);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(4);
  
  // Default logged-in user: Ramesh Shinde (Farmer)
  const [user, setUser] = useState<UserProfile | null>(DEMO_USERS[0]);

  const tabs = [
    { id: 0, name: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 1, name: 'Live Traffic & CV', icon: <Map className="w-4 h-4" /> },
    { id: 2, name: 'AI Predictions', icon: <Brain className="w-4 h-4" /> },
    { id: 3, name: 'Rural Logistics', icon: <Boxes className="w-4 h-4" /> },
    { id: 5, name: 'FarmFlow Voice AI Bot', icon: <Mic className="w-4 h-4 text-emerald-400" /> },
    { id: 4, name: 'Simulation Lab', icon: <Sliders className="w-4 h-4" /> },
  ];

  const handleNavigateFromNotif = (tabId: number) => {
    setActiveTab(tabId);
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  return (
    <div className="min-h-screen bg-[#0b101d] text-slate-200 flex flex-col font-sans selection:bg-indigo-500/30">
      
      {/* Header Bar */}
      <header className="bg-[#070b14] border-b border-slate-800/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo & Brand Title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <span className="font-extrabold text-white text-lg leading-none">F</span>
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-100 leading-tight tracking-tight">FarmFlow Mobility Intelligence</h1>
              <p className="text-[9px] text-slate-400 uppercase tracking-widest font-semibold">PREDICTIVE TRAFFIC + AGRI LOGISTICS</p>
            </div>
          </div>
          
          {/* Status Badges & Controls */}
          <div className="flex items-center gap-3 text-xs">
            <div className="hidden md:flex items-center gap-2 bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-300">
              <span className="text-slate-400 font-medium">AI Engine:</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> ONLINE
              </span>
            </div>

            <div className="hidden lg:flex items-center gap-2 bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-300">
              <span className="text-slate-400 font-medium">Cameras:</span>
              <span className="text-emerald-400 font-bold">8/10 ONLINE</span>
            </div>

            <div className="hidden xl:flex items-center gap-1.5 bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 px-3 py-1.5 rounded-lg font-semibold text-[11px] tracking-wide">
              <Zap className="w-3.5 h-3.5 text-indigo-400" /> HYBRID SIM/LIVE
            </div>

            <div className="h-6 w-px bg-slate-800 hidden sm:block"></div>

            {/* Notification Bell with Interactive Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className={`transition-all relative p-2 rounded-xl border cursor-pointer ${
                  isNotifOpen 
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md shadow-amber-500/10' 
                    : 'text-slate-400 hover:text-amber-400 hover:bg-slate-900 border-slate-800'
                }`}
                title="System Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 bg-amber-500 text-slate-950 text-[10px] font-extrabold rounded-full flex items-center justify-center px-1 animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              <NotificationsPopover
                isOpen={isNotifOpen}
                onClose={() => setIsNotifOpen(false)}
                onNavigateTab={handleNavigateFromNotif}
              />
            </div>

            {/* User Profile / Registration Button */}
            {user ? (
              <button 
                onClick={() => setIsAuthOpen(true)}
                className="flex items-center gap-2 bg-slate-900/90 hover:bg-slate-800 border border-indigo-500/40 px-3 py-1.5 rounded-xl shadow-md transition-all cursor-pointer group"
                title="Click to view Profile & Sign Out"
              >
                <div className="w-6 h-6 rounded-full bg-indigo-600/30 text-indigo-300 border border-indigo-500/50 flex items-center justify-center font-bold text-xs">
                  {user.name.charAt(0)}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-bold text-slate-100 leading-none group-hover:text-indigo-300 transition-colors">{user.name}</div>
                  <div className="text-[10px] font-mono text-indigo-400 font-semibold">{user.id} ({user.role})</div>
                </div>
                <User className="w-3.5 h-3.5 text-indigo-400 ml-1" />
              </button>
            ) : (
              <button 
                onClick={() => setIsAuthOpen(true)}
                className="flex items-center gap-2 text-xs font-bold text-white transition-all bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 px-3.5 py-1.5 rounded-xl shadow-lg shadow-indigo-600/30 cursor-pointer"
              >
                <UserCircle className="w-4 h-4" />
                <span>Register / Sign In</span>
              </button>
            )}

          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar Navigation */}
        <aside className="w-full lg:w-56 flex-shrink-0">
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 hide-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap text-xs font-medium cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.15)] font-semibold'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent'
                }`}
              >
                {tab.icon}
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Tab Content */}
        <div className="flex-1 min-w-0">
          {activeTab === 0 && <DashboardTab onSelectTab={setActiveTab} />}
          {activeTab === 1 && <MapTab />}
          {activeTab === 2 && <ShipmentTab />}
          {activeTab === 3 && <RuralLogisticsTab />}
          {activeTab === 5 && <WhatsAppVoiceAssistant />}
          {activeTab === 4 && <SimulatorTab />}
        </div>

      </main>

      {/* Auth & Profile Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={user}
        onLoginSuccess={(loggedInUser) => setUser(loggedInUser)}
        onSignOut={() => setUser(null)}
      />
    </div>
  );
};

export default App;
