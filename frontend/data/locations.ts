export interface IndianVillage {
  name: string;
  district: string;
  state: string;
  region: string;
  type: 'village' | 'mandi' | 'processing';
  coordinates?: { lat: number; lng: number };
}

export interface RegionConfig {
  id: string;
  name: string;
  state: string;
  center: { lat: number; lng: number };
  nodes: {
    pickup1: string;
    pickup2: string;
    market: string;
    routeA: string;
    routeB: string;
    routeC: string;
  };
}

export const INDIAN_REGIONS: RegionConfig[] = [
  {
    id: 'west-mh',
    name: 'Maharashtra (Nashik - Kopargaon Belt)',
    state: 'Maharashtra',
    center: { lat: 19.8824, lng: 74.4789 },
    nodes: {
      pickup1: 'Rahata Village',
      pickup2: 'Sangamner Village',
      market: 'Kopargaon Wholesale Market',
      routeA: 'Route A (Kopargaon Junction)',
      routeB: 'Route B (Bypass Road)',
      routeC: 'Route C (Rural Link)'
    }
  },
  {
    id: 'north-pb',
    name: 'Punjab & Haryana (Malwa & Doaba Belt)',
    state: 'Punjab',
    center: { lat: 30.7046, lng: 76.2163 },
    nodes: {
      pickup1: 'Samrala Village',
      pickup2: 'Jagraon Village',
      market: 'Khanna Grain Market',
      routeA: 'Route A (GT Road NH-44)',
      routeB: 'Route B (Ludhiana Bypass)',
      routeC: 'Route C (Canal Road)'
    }
  },
  {
    id: 'up-west',
    name: 'Western Uttar Pradesh (Sugarcane & Veg Belt)',
    state: 'Uttar Pradesh',
    center: { lat: 29.4727, lng: 77.7085 },
    nodes: {
      pickup1: 'Shamli Village',
      pickup2: 'Baraut Village',
      market: 'Muzaffarnagar Mandi',
      routeA: 'Route A (Delhi-Dehradun Highway)',
      routeB: 'Route B (Western Peripheral)',
      routeC: 'Route C (Yamuna Expressway Link)'
    }
  },
  {
    id: 'mp-central',
    name: 'Madhya Pradesh (Malwa Wheat & Soy Belt)',
    state: 'Madhya Pradesh',
    center: { lat: 22.7196, lng: 75.8577 },
    nodes: {
      pickup1: 'Sanwer Village',
      pickup2: 'Mhow Village',
      market: 'Indore APMC Mandi',
      routeA: 'Route A (Indore-Ujjain Highway)',
      routeB: 'Route B (Dewas Bypass)',
      routeC: 'Route C (Pithampur Link)'
    }
  },
  {
    id: 'gj-west',
    name: 'Gujarat (Saurashtra Groundnut Belt)',
    state: 'Gujarat',
    center: { lat: 22.3039, lng: 70.8022 },
    nodes: {
      pickup1: 'Gondal Village',
      pickup2: 'Jasdan Village',
      market: 'Rajkot APMC Yard',
      routeA: 'Route A (National Highway 27)',
      routeB: 'Route B (Ring Road Bypass)',
      routeC: 'Route C (Coastal Highway)'
    }
  },
  {
    id: 'ka-south',
    name: 'Karnataka & South (Kolar Horticulture Belt)',
    state: 'Karnataka',
    center: { lat: 13.1367, lng: 78.1291 },
    nodes: {
      pickup1: 'Malur Village',
      pickup2: 'Bangarapet Village',
      market: 'Kolar Tomato Market',
      routeA: 'Route A (Bengaluru-Chennai NH75)',
      routeB: 'Route B (Hosur Outer Ring Road)',
      routeC: 'Route C (Chintamani State Highway)'
    }
  }
];

export const INDIAN_VILLAGES: IndianVillage[] = [
  // Maharashtra
  { name: 'Rahata Village (Ahmednagar)', district: 'Ahmednagar', state: 'Maharashtra', region: 'West', type: 'village', coordinates: { lat: 19.6749, lng: 74.4816 } },
  { name: 'Sangamner Rural (Ahmednagar)', district: 'Ahmednagar', state: 'Maharashtra', region: 'West', type: 'village', coordinates: { lat: 19.5772, lng: 74.2081 } },
  { name: 'Pimplgaon Baswant (Nashik)', district: 'Nashik', state: 'Maharashtra', region: 'West', type: 'village', coordinates: { lat: 20.1741, lng: 73.9856 } },
  { name: 'Lasalgaon Village (Nashik)', district: 'Nashik', state: 'Maharashtra', region: 'West', type: 'village', coordinates: { lat: 20.1472, lng: 74.2341 } },
  { name: 'Yeola Village (Nashik)', district: 'Nashik', state: 'Maharashtra', region: 'West', type: 'village', coordinates: { lat: 20.0423, lng: 74.4892 } },
  { name: 'Manchar Village (Pune)', district: 'Pune', state: 'Maharashtra', region: 'West', type: 'village', coordinates: { lat: 19.0006, lng: 73.9427 } },
  { name: 'Khed Rural (Pune)', district: 'Pune', state: 'Maharashtra', region: 'West', type: 'village', coordinates: { lat: 18.8524, lng: 73.8863 } },
  { name: 'Baramati Village (Pune)', district: 'Pune', state: 'Maharashtra', region: 'West', type: 'village', coordinates: { lat: 18.1517, lng: 74.5770 } },
  { name: 'Raver Village (Jalgaon)', district: 'Jalgaon', state: 'Maharashtra', region: 'West', type: 'village', coordinates: { lat: 21.2464, lng: 76.0335 } },
  { name: 'Yawal Village (Jalgaon)', district: 'Jalgaon', state: 'Maharashtra', region: 'West', type: 'village', coordinates: { lat: 21.1687, lng: 75.6983 } },
  { name: 'Warud Village (Amravati)', district: 'Amravati', state: 'Maharashtra', region: 'West', type: 'village', coordinates: { lat: 21.4646, lng: 78.2676 } },

  // Punjab & Haryana
  { name: 'Samrala Village (Ludhiana)', district: 'Ludhiana', state: 'Punjab', region: 'North', type: 'village', coordinates: { lat: 30.8415, lng: 76.1925 } },
  { name: 'Jagraon Village (Ludhiana)', district: 'Ludhiana', state: 'Punjab', region: 'North', type: 'village', coordinates: { lat: 30.7876, lng: 75.4746 } },
  { name: 'Jandiala Guru (Amritsar)', district: 'Amritsar', state: 'Punjab', region: 'North', type: 'village', coordinates: { lat: 31.5636, lng: 75.0274 } },
  { name: 'Majitha Village (Amritsar)', district: 'Amritsar', state: 'Punjab', region: 'North', type: 'village', coordinates: { lat: 31.7612, lng: 74.9542 } },
  { name: 'Gharaunda Village (Karnal)', district: 'Karnal', state: 'Haryana', region: 'North', type: 'village', coordinates: { lat: 29.5381, lng: 76.9734 } },
  { name: 'Nilokheri Village (Karnal)', district: 'Karnal', state: 'Haryana', region: 'North', type: 'village', coordinates: { lat: 29.8358, lng: 76.9198 } },
  { name: 'Pehowa Village (Kurukshetra)', district: 'Kurukshetra', state: 'Haryana', region: 'North', type: 'village', coordinates: { lat: 29.9803, lng: 76.5816 } },

  // Uttar Pradesh
  { name: 'Shamli Village (Shamli)', district: 'Shamli', state: 'Uttar Pradesh', region: 'North', type: 'village', coordinates: { lat: 29.4490, lng: 77.3060 } },
  { name: 'Baraut Village (Baghpat)', district: 'Baghpat', state: 'Uttar Pradesh', region: 'North', type: 'village', coordinates: { lat: 29.1062, lng: 77.2576 } },
  { name: 'Khatauli Village (Muzaffarnagar)', district: 'Muzaffarnagar', state: 'Uttar Pradesh', region: 'North', type: 'village', coordinates: { lat: 29.2783, lng: 77.7329 } },
  { name: 'Fatehabad Village (Agra)', district: 'Agra', state: 'Uttar Pradesh', region: 'North', type: 'village', coordinates: { lat: 27.0984, lng: 78.3142 } },
  { name: 'Nawabganj Village (Bareilly)', district: 'Bareilly', state: 'Uttar Pradesh', region: 'North', type: 'village', coordinates: { lat: 28.5421, lng: 79.6358 } },
  { name: 'Gopiganj Village (Bhadohi)', district: 'Bhadohi', state: 'Uttar Pradesh', region: 'North', type: 'village', coordinates: { lat: 25.2816, lng: 82.4286 } },

  // Madhya Pradesh
  { name: 'Sanwer Village (Indore)', district: 'Indore', state: 'Madhya Pradesh', region: 'Central', type: 'village', coordinates: { lat: 22.9754, lng: 75.8286 } },
  { name: 'Mhow Rural (Indore)', district: 'Indore', state: 'Madhya Pradesh', region: 'Central', type: 'village', coordinates: { lat: 22.5534, lng: 75.7562 } },
  { name: 'Pipariya Village (Hoshangabad)', district: 'Hoshangabad', state: 'Madhya Pradesh', region: 'Central', type: 'village', coordinates: { lat: 22.7564, lng: 78.3541 } },
  { name: 'Jaora Village (Ratlam)', district: 'Ratlam', state: 'Madhya Pradesh', region: 'Central', type: 'village', coordinates: { lat: 23.6346, lng: 75.1278 } },
  { name: 'Malthone Village (Sagar)', district: 'Sagar', state: 'Madhya Pradesh', region: 'Central', type: 'village', coordinates: { lat: 24.3168, lng: 78.5358 } },

  // Gujarat
  { name: 'Gondal Village (Rajkot)', district: 'Rajkot', state: 'Gujarat', region: 'West', type: 'village', coordinates: { lat: 21.9619, lng: 70.7923 } },
  { name: 'Jasdan Village (Rajkot)', district: 'Rajkot', state: 'Gujarat', region: 'West', type: 'village', coordinates: { lat: 22.0354, lng: 71.2001 } },
  { name: 'Unjha Village (Mehsana)', district: 'Mehsana', state: 'Gujarat', region: 'West', type: 'village', coordinates: { lat: 23.8037, lng: 72.3926 } },
  { name: 'Borsad Village (Anand)', district: 'Anand', state: 'Gujarat', region: 'West', type: 'village', coordinates: { lat: 22.4116, lng: 72.9026 } },
  { name: 'Mahuva Village (Bhavnagar)', district: 'Bhavnagar', state: 'Gujarat', region: 'West', type: 'village', coordinates: { lat: 21.0914, lng: 71.7634 } },

  // Karnataka & South
  { name: 'Malur Village (Kolar)', district: 'Kolar', state: 'Karnataka', region: 'South', type: 'village', coordinates: { lat: 13.0038, lng: 77.9400 } },
  { name: 'Bangarapet Village (Kolar)', district: 'Kolar', state: 'Karnataka', region: 'South', type: 'village', coordinates: { lat: 12.9863, lng: 78.1754 } },
  { name: 'Chintamani Village (Chikballapur)', district: 'Chikballapur', state: 'Karnataka', region: 'South', type: 'village', coordinates: { lat: 13.4024, lng: 78.0583 } },
  { name: 'Tenali Village (Guntur)', district: 'Guntur', state: 'Andhra Pradesh', region: 'South', type: 'village', coordinates: { lat: 16.2430, lng: 80.6400 } },
  { name: 'Bapatla Village (Guntur)', district: 'Guntur', state: 'Andhra Pradesh', region: 'South', type: 'village', coordinates: { lat: 15.9042, lng: 80.4674 } },
  { name: 'Oddanchatram (Dindigul)', district: 'Dindigul', state: 'Tamil Nadu', region: 'South', type: 'village', coordinates: { lat: 10.4789, lng: 77.7478 } },
  { name: 'Pollachi Rural (Coimbatore)', district: 'Coimbatore', state: 'Tamil Nadu', region: 'South', type: 'village', coordinates: { lat: 10.6586, lng: 77.0080 } },
];

export const DESTINATION_MARKETS = [
  'Kopargaon Wholesale Market (Maharashtra)',
  'Lasalgaon Onion APMC Mandi (Maharashtra)',
  'Vashi APMC Market (Navi Mumbai)',
  'Azadpur Mandi (New Delhi)',
  'Khanna Grain Market (Punjab)',
  'Muzaffarnagar APMC Yard (Uttar Pradesh)',
  'Indore Karond Mandi (Madhya Pradesh)',
  'Rajkot APMC Market (Gujarat)',
  'Unjha Spices Market (Gujarat)',
  'Kolar Tomato APMC Yard (Karnataka)',
  'Guntur Chilli Market (Andhra Pradesh)',
  'Koyambedu Wholesale Market (Chennai)'
];
