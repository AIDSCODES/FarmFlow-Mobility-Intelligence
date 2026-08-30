import React, { useState } from 'react';
import { 
  UserCircle, Lock, Key, ShieldCheck, CheckCircle2, 
  X, Sparkles, Copy, Truck, Bus, Store, Tractor, Phone, MapPin, ArrowRight, LogOut, RefreshCw, User
} from 'lucide-react';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  role: 'Farmer' | 'Vendor' | 'Vehicle Owner' | 'Bus Conductor' | 'Admin';
  location: string;
  assignedVehicle?: string;
  password?: string;
  createdAt: string;
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onLoginSuccess: (user: UserProfile) => void;
  onSignOut: () => void;
}

// Preset Quick Logins
export const DEMO_USERS: UserProfile[] = [
  {
    id: 'FAR-8821',
    name: 'Ramesh Shinde',
    phone: '98220 12345',
    role: 'Farmer',
    location: 'Rahata Village (Ahmednagar)',
    password: 'pass123',
    createdAt: '2026-08-01'
  },
  {
    id: 'VEND-4412',
    name: 'Suresh Jadhav',
    phone: '98900 67890',
    role: 'Vendor',
    location: 'Sangamner Rural (Ahmednagar)',
    password: 'pass123',
    createdAt: '2026-08-10'
  },
  {
    id: 'VEH-1092',
    name: 'Rahul Deshmukh',
    phone: '97654 32109',
    role: 'Vehicle Owner',
    assignedVehicle: 'MH-15-AB-1234 (1.5-Ton Multi-Axle EV)',
    location: 'Kopargaon Mandi Hub',
    password: 'pass123',
    createdAt: '2026-08-15'
  },
  {
    id: 'COND-3011',
    name: 'Ramesh Patil',
    phone: '94231 11223',
    role: 'Bus Conductor',
    assignedVehicle: 'MSRTC Bus #MH-15-ST-4821',
    location: 'Kopargaon → Rahata → Sangamner Route',
    password: 'pass123',
    createdAt: '2026-08-20'
  }
];

const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, onClose, currentUser, onLoginSuccess, onSignOut 
}) => {
  const [authMode, setAuthMode] = useState<'profile' | 'login' | 'register'>(
    currentUser ? 'profile' : 'register'
  );
  
  // Registration Form State
  const [role, setRole] = useState<'Farmer' | 'Vendor' | 'Vehicle Owner' | 'Bus Conductor'>('Farmer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [customPassword, setCustomPassword] = useState('');

  // Login Form State
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Success Credential Card State
  const [generatedUser, setGeneratedUser] = useState<UserProfile | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  if (!isOpen) return null;

  // Helper to generate Unique System ID
  const generateUniqueId = (selectedRole: string) => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    switch (selectedRole) {
      case 'Farmer': return `FAR-${randomNum}`;
      case 'Vendor': return `VEND-${randomNum}`;
      case 'Vehicle Owner': return `VEH-${randomNum}`;
      case 'Bus Conductor': return `COND-${randomNum}`;
      default: return `USR-${randomNum}`;
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      alert('Please fill in your Name and Mobile Number.');
      return;
    }

    const uniqueId = generateUniqueId(role);
    const assignedPass = customPassword.trim() || `Farm@${Math.floor(100 + Math.random() * 900)}`;
    const assignedVeh = role === 'Vehicle Owner' 
      ? (vehicleNumber.trim() || 'MH-15-AB-1234 (1.5-Ton Truck)') 
      : role === 'Bus Conductor' ? 'MSRTC Bus #MH-15-ST-4821' : undefined;

    const newUser: UserProfile = {
      id: uniqueId,
      name: name.trim(),
      phone: phone.trim(),
      role: role,
      location: location.trim() || 'Rahata Village, Ahmednagar',
      assignedVehicle: assignedVeh,
      password: assignedPass,
      createdAt: new Date().toISOString()
    };

    setGeneratedUser(newUser);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    
    // Find matching demo user or stored user
    const found = DEMO_USERS.find(
      u => u.id.toLowerCase() === loginId.trim().toLowerCase() || u.phone === loginId.trim()
    );

    if (found) {
      onLoginSuccess(found);
      onClose();
    } else if (loginId.trim()) {
      // Create transient login profile
      const transientUser: UserProfile = {
        id: loginId.trim().toUpperCase(),
        name: 'Registered User',
        phone: '98765 43210',
        role: 'Farmer',
        location: 'Rahata Village',
        createdAt: new Date().toISOString()
      };
      onLoginSuccess(transientUser);
      onClose();
    } else {
      setLoginError('Please enter a valid Unique ID or Mobile Number.');
    }
  };

  const handleDemoLogin = (demoUser: UserProfile) => {
    onLoginSuccess(demoUser);
    onClose();
  };

  const handleCopyCredentials = () => {
    const target = generatedUser || currentUser;
    if (target) {
      navigator.clipboard.writeText(`FarmFlow Credentials:\nID: ${target.id}\nPassword: ${target.password || '••••••••'}`);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const handleProceedAfterRegistration = () => {
    if (generatedUser) {
      onLoginSuccess(generatedUser);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative">
        
        {/* Top Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white font-extrabold text-sm shadow-md">
              F
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                {currentUser && authMode === 'profile' ? 'User Profile & Identity Pass' : 'FarmFlow Portal Sign In & Registration'}
              </h2>
              <p className="text-[10px] text-slate-400">Verified System Credentials & Fleet Allocation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PROFILE VIEW MODE (WHEN USER IS LOGGED IN) */}
        {currentUser && authMode === 'profile' && !generatedUser ? (
          <div className="p-6 space-y-5 animate-in zoom-in-95 duration-300">
            
            {/* User Profile Card Header */}
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/80 border-2 border-indigo-500/40 rounded-2xl p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center text-indigo-300 font-extrabold text-lg shadow-md">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                      {currentUser.name}
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </h3>
                    <span className="text-xs font-mono font-bold text-indigo-400">{currentUser.id}</span>
                  </div>
                </div>
                <span className="text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full uppercase">
                  {currentUser.role}
                </span>
              </div>

              {/* Profile Details List */}
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-indigo-400" /> Mobile Number:
                  </span>
                  <span className="font-semibold text-slate-200">{currentUser.phone}</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" /> Village / Location:
                  </span>
                  <span className="font-semibold text-slate-200">{currentUser.location}</span>
                </div>

                {currentUser.assignedVehicle && (
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300">
                    <span className="text-slate-400 flex items-center gap-2">
                      <Truck className="w-4 h-4 text-emerald-400" /> Assigned Vehicle:
                    </span>
                    <span className="font-bold font-mono text-xs text-emerald-400">{currentUser.assignedVehicle}</span>
                  </div>
                )}

                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> Account Status:
                  </span>
                  <span className="font-bold text-emerald-400 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> VERIFIED SYSTEM PRODUCER
                  </span>
                </div>
              </div>
            </div>

            {/* Account Actions Bar */}
            <div className="space-y-2.5">
              <div className="flex gap-2">
                <button
                  onClick={handleCopyCredentials}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4 text-indigo-400" />
                  {copiedId ? 'Credentials Copied!' : 'Copy Identity Pass'}
                </button>

                <button
                  onClick={() => setAuthMode('register')}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-indigo-300 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 text-indigo-400" />
                  <span>Switch Account</span>
                </button>
              </div>

              {/* SIGNOUT / LOGOUT BUTTON */}
              <button
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/40 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out of Account ({currentUser.id})</span>
              </button>
            </div>

          </div>
        ) : generatedUser ? (
          /* REGISTRATION CREDENTIAL CERTIFICATE CARD */
          <div className="p-6 space-y-5 animate-in zoom-in-95 duration-300">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-2xl mx-auto flex items-center justify-center mb-2 shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-100">Registration Successful!</h3>
              <p className="text-xs text-slate-400">Your unique system identity & vehicle allocation have been issued.</p>
            </div>

            {/* Official Credential ID Badge */}
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/80 border-2 border-indigo-500/40 rounded-xl p-5 shadow-2xl relative space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">FarmFlow Official ID Pass</span>
                </div>
                <span className="text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full uppercase">
                  {generatedUser.role}
                </span>
              </div>

              {/* ID & Password Display Box */}
              <div className="grid grid-cols-2 gap-3 bg-slate-900/90 border border-slate-800 p-3 rounded-lg font-mono">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Assigned Unique ID</span>
                  <span className="text-base font-extrabold text-indigo-400">{generatedUser.id}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Assigned Password</span>
                  <span className="text-base font-extrabold text-emerald-400">{generatedUser.password}</span>
                </div>
              </div>

              {/* User Details */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Full Name:</span>
                  <span className="font-bold text-slate-100">{generatedUser.name}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Mobile Number:</span>
                  <span className="font-medium text-slate-200">{generatedUser.phone}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Village / Location:</span>
                  <span className="font-medium text-slate-200">{generatedUser.location}</span>
                </div>
                {generatedUser.assignedVehicle && (
                  <div className="flex justify-between text-emerald-400 pt-1 border-t border-slate-800">
                    <span className="text-slate-400">Assigned Vehicle:</span>
                    <span className="font-bold font-mono text-[11px]">{generatedUser.assignedVehicle}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleCopyCredentials}
                className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Copy className="w-4 h-4 text-indigo-400" />
                {copiedId ? 'Copied to Clipboard!' : 'Copy Credentials'}
              </button>
              <button
                onClick={handleProceedAfterRegistration}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg shadow-indigo-600/30"
              >
                <span>Proceed to Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* Mode Switcher Tabs */}
            <div className="flex border-b border-slate-800 bg-slate-950/50">
              <button
                onClick={() => setAuthMode('register')}
                className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 ${
                  authMode === 'register'
                    ? 'border-indigo-500 text-indigo-400 bg-indigo-600/10'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                ✨ Register New Account
              </button>
              <button
                onClick={() => setAuthMode('login')}
                className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 ${
                  authMode === 'login'
                    ? 'border-indigo-500 text-indigo-400 bg-indigo-600/10'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                🔑 Sign In with Unique ID
              </button>
            </div>

            {/* TAB 1: REGISTRATION FORM */}
            {authMode === 'register' && (
              <form onSubmit={handleRegister} className="p-6 space-y-4">
                
                {/* Role Selector Grid */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Select Your Role:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'Farmer', label: '🌾 Farmer', desc: 'Crop Producer / Village' },
                      { id: 'Vendor', label: '🏪 Vendor / Trader', desc: 'Mandi Trader / Buyer' },
                      { id: 'Vehicle Owner', label: '🚚 Vehicle Owner', desc: 'Truck / EV Operator' },
                      { id: 'Bus Conductor', label: '🚌 Bus Conductor', desc: 'Luggage-Hold Operator' }
                    ].map(r => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id as any)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          role === r.id
                            ? 'bg-indigo-600/20 border-indigo-500 text-slate-100 shadow-md ring-1 ring-indigo-500/40'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-200">{r.label}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{r.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Shinde"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Mobile Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 98220 12345"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Village / District / Mandi Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Rahata Village, Ahmednagar, MH"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Conditional Fields for Vehicle Owner */}
                {role === 'Vehicle Owner' && (
                  <div className="bg-slate-950/80 border border-indigo-500/30 p-3 rounded-xl space-y-2">
                    <label className="block text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Truck className="w-4 h-4" /> Assigned Vehicle Details
                    </label>
                    <input
                      type="text"
                      placeholder="Vehicle Reg No. (e.g. MH-15-AB-1234)"
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Set Password <span className="text-slate-500">(Leave blank to auto-generate)</span>
                  </label>
                  <input
                    type="password"
                    placeholder="e.g. SecretPass@123"
                    value={customPassword}
                    onChange={(e) => setCustomPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full mt-4 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" /> Register & Assign Unique System ID
                </button>
              </form>
            )}

            {/* TAB 2: LOGIN FORM */}
            {authMode === 'login' && (
              <div className="p-6 space-y-5">
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  {loginError && (
                    <div className="bg-red-500/10 border border-red-500/40 text-red-400 p-2.5 rounded-lg text-xs font-semibold">
                      {loginError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Unique ID or Mobile Number</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. FAR-8821 or 9822012345"
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-indigo-300 focus:outline-none focus:border-indigo-500 uppercase font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer shadow-lg shadow-indigo-600/20"
                  >
                    Sign In to Portal
                  </button>
                </form>

                {/* Preset Quick Login Shortcuts */}
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Quick Demo Logins (Click to Sign In):
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-left">
                    {DEMO_USERS.map(u => (
                      <button
                        key={u.id}
                        onClick={() => handleDemoLogin(u)}
                        className="bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/50 p-2 rounded-lg text-xs transition-colors cursor-pointer text-left"
                      >
                        <div className="font-bold text-slate-200 text-[11px] truncate">{u.name}</div>
                        <div className="text-[10px] font-mono text-indigo-400">{u.id} ({u.role})</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default AuthModal;
