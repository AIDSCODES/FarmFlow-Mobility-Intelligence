export const costComparisonData = [
  { name: 'Legacy System', cost: 12500, fill: '#64748b' },
  { name: 'AI Engine', cost: 9100, fill: '#10b981' },
];

export const utilizationData = [
  { name: 'Utilized Capacity', value: 76, fill: '#6366f1' },
  { name: 'Unused Capacity', value: 24, fill: '#334155' },
];

export const travelTimeData = [
  { time: '06:00', legacy: 45, ai: 35 },
  { time: '09:00', legacy: 65, ai: 42 },
  { time: '12:00', legacy: 50, ai: 38 },
  { time: '15:00', legacy: 55, ai: 40 },
  { time: '18:00', legacy: 80, ai: 48 },
  { time: '21:00', legacy: 40, ai: 32 },
];

export const returnLoads = [
  {
    id: 'RL-101',
    state: 'Maharashtra',
    type: 'Consolidation',
    status: 'Consolidation Active',
    route: 'Rahata Village + Sangamner → Kopargaon Market',
    items: 'Tomatoes (400kg) + Onions (600kg)',
    vehicle: 'MH-17-AB-1234',
    savings: '₹850',
    time: 'Departs 14:30'
  },
  {
    id: 'RL-102',
    state: 'Maharashtra',
    type: 'Return Trip',
    status: 'Return Trip Booked',
    route: 'Lasalgaon Mandi → Yeola Village',
    items: 'Organic Fertilizers (800kg)',
    vehicle: 'MH-15-BX-8821',
    savings: '₹1,200',
    time: 'Departs 16:15'
  },
  {
    id: 'RL-103',
    state: 'Punjab',
    type: 'Consolidation',
    status: 'Capacity Reached',
    route: 'Samrala + Jagraon → Khanna Grain Market',
    items: 'Wheat & Mustard (2.5 Tons)',
    vehicle: 'PB-10-CC-9900',
    savings: '₹1,400',
    time: 'Departs 15:00'
  },
  {
    id: 'RL-104',
    state: 'Uttar Pradesh',
    type: 'Consolidation',
    status: 'Consolidation Active',
    route: 'Shamli + Baraut → Muzaffarnagar APMC',
    items: 'Sugarcane & Vegetables (1.8 Tons)',
    vehicle: 'UP-12-EX-4512',
    savings: '₹1,100',
    time: 'Departs 17:00'
  },
  {
    id: 'RL-105',
    state: 'Karnataka',
    type: 'Return Trip',
    status: 'Return Trip Booked',
    route: 'Kolar APMC Market → Malur Village',
    items: 'Drip Irrigation Equipment (600kg)',
    vehicle: 'KA-07-MK-7721',
    savings: '₹950',
    time: 'Departs 18:30'
  },
  {
    id: 'RL-106',
    state: 'Gujarat',
    type: 'Consolidation',
    status: 'Consolidation Active',
    route: 'Gondal + Jasdan → Rajkot APMC Yard',
    items: 'Groundnuts & Spices (3.0 Tons)',
    vehicle: 'GJ-03-TR-3390',
    savings: '₹1,800',
    time: 'Departs 16:45'
  }
];
