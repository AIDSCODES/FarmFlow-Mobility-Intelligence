import React, { useState } from 'react';
import { Bell, AlertTriangle, Truck, CheckCircle2, Video, X, Check, ShieldAlert } from 'lucide-react';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'traffic' | 'logistics' | 'system' | 'camera';
  read: boolean;
  tabTarget?: number; // Tab ID to navigate to
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'NOTIF-NIGHT-1',
    title: '🌙 NIGHT-TIME ROAD HAZARD DETECTED',
    message: 'Vision Probe detected unlit Sugarcane Tractor Trailer (14 km/h) on unlit SH-44 State Highway. Proximity warning broadcasted to oncoming drivers.',
    time: 'Just now',
    type: 'traffic',
    read: false,
    tabTarget: 1 // Live Traffic & CV
  },
  {
    id: 'NOTIF-0',
    title: '🚨 CRITICAL PERISHABLE DELAY ALERT',
    message: 'Camera 01 detected +28m delay on Kopargaon Flyover. Fresh Milk Cans (400L) on Bus MH-15-ST-4821 exceeds 6h safe transit window! Emergency bypass reroute auto-dispatched.',
    time: '2 mins ago',
    type: 'traffic',
    read: false,
    tabTarget: 1 // Live Traffic & CV
  },
  {
    id: 'NOTIF-1',
    title: 'High Traffic Congestion Alert',
    message: 'Road Congestion Index at Sangamner Highway reached 7.8/10. AI Rerouting active.',
    time: '2 mins ago',
    type: 'traffic',
    read: false,
    tabTarget: 1 // Live Traffic & CV
  },
  {
    id: 'NOTIF-2',
    title: 'Vehicle Rent & Dispatch Confirmed',
    message: 'Vehicle MH-15-AB-1234 assigned to Ramesh Shinde (FAR-8821). Pro-rata rent: ₹383.',
    time: '12 mins ago',
    type: 'logistics',
    read: false,
    tabTarget: 3 // Rural Logistics
  },
  {
    id: 'NOTIF-3',
    title: 'Return Cargo Load Matched 🔄',
    message: '500 kg Fertilizer return load matched at Kopargaon Mandi. Rent offset saved ₹200.',
    time: '25 mins ago',
    type: 'logistics',
    read: false,
    tabTarget: 3
  },
  {
    id: 'NOTIF-4',
    title: 'MSRTC Bus Luggage Bay Updated',
    message: 'Conductor Ramesh Patil set Bus MH-15-ST-4821 cargo space to 50% Full (250kg available).',
    time: '40 mins ago',
    type: 'system',
    read: false,
    tabTarget: 3
  },
  {
    id: 'NOTIF-5',
    title: 'NVIDIA NIM Vision Probe Online',
    message: 'LocateAnything-3B open-vocabulary vision probe active on Cam 01 Rahata.',
    time: '1 hour ago',
    type: 'camera',
    read: true,
    tabTarget: 1
  }
];

interface NotificationsPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tabId: number) => void;
}

const NotificationsPopover: React.FC<NotificationsPopoverProps> = ({
  isOpen,
  onClose,
  onNavigateTab
}) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState<'all' | 'traffic' | 'logistics'>('all');

  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  const filtered = notifications.filter(n => {
    if (filter === 'all') return true;
    return n.type === filter;
  });

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleNotificationClick = (item: NotificationItem) => {
    // Mark as read
    setNotifications(prev => prev.map(n => n.id === item.id ? { ...n, read: true } : n));
    if (item.tabTarget !== undefined) {
      onNavigateTab(item.tabTarget);
      onClose();
    }
  };

  return (
    <div className="absolute right-0 top-12 w-80 sm:w-96 bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 backdrop-blur-xl">
      
      {/* Header */}
      <div className="bg-slate-950/90 p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-400" />
          <h3 className="font-bold text-slate-100 text-sm">System Notifications</h3>
          {unreadCount > 0 && (
            <span className="text-[10px] font-extrabold bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full">
              {unreadCount} NEW
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button 
              onClick={markAllAsRead} 
              className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Check className="w-3 h-3" /> Read All
            </button>
          )}
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900/80 border-b border-slate-800 text-[11px]">
        <div className="flex gap-1.5">
          {(['all', 'traffic', 'logistics'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2.5 py-1 rounded-lg capitalize font-semibold transition-all cursor-pointer ${
                filter === f 
                  ? 'bg-indigo-600 text-white' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <span className="text-[10px] text-slate-500 font-mono">{filtered.length} items</span>
      </div>

      {/* Notifications List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/80 text-xs">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-500 space-y-2">
            <Bell className="w-8 h-8 mx-auto opacity-30" />
            <p>No notifications in this category.</p>
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => handleNotificationClick(n)}
              className={`p-3.5 transition-all cursor-pointer hover:bg-slate-800/60 flex items-start gap-3 relative ${
                !n.read ? 'bg-indigo-950/20' : ''
              }`}
            >
              {!n.read && (
                <span className="absolute top-4 left-2 w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              )}

              {/* Icon per type */}
              <div className="mt-0.5 p-1.5 rounded-lg flex-shrink-0 bg-slate-800 border border-slate-700">
                {n.type === 'traffic' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
                {n.type === 'logistics' && <Truck className="w-4 h-4 text-emerald-400" />}
                {n.type === 'system' && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                {n.type === 'camera' && <Video className="w-4 h-4 text-indigo-400" />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <h4 className={`font-semibold truncate ${!n.read ? 'text-slate-100' : 'text-slate-300'}`}>
                    {n.title}
                  </h4>
                  <span className="text-[10px] text-slate-500 font-mono flex-shrink-0">{n.time}</span>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px] line-clamp-2">
                  {n.message}
                </p>
                {n.tabTarget !== undefined && (
                  <span className="text-[10px] text-indigo-400 font-medium inline-block mt-1 hover:underline">
                    View Details →
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="bg-slate-950/90 p-2.5 border-t border-slate-800 text-center">
        <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
          <ShieldAlert className="w-3 h-3 text-emerald-400" /> Real-time Telemetry & Logistics Event Stream Active
        </span>
      </div>

    </div>
  );
};

export default NotificationsPopover;
