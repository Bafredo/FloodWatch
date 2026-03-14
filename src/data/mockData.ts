import { RegisteredUser, Station } from '@/types/flood';

export const stations: Station[] = [
  { id: 's1', name: 'Tana Bridge', river: 'Tana River', lat: -0.4572, lng: 39.6462, warningLevel: 4.5, criticalLevel: 6.0, status: 'active', region: 'Tana River County' },
  { id: 's2', name: 'Nyando Weir', river: 'Nyando River', lat: -0.1357, lng: 34.9286, warningLevel: 3.8, criticalLevel: 5.2, status: 'active', region: 'Kisumu County' },
  { id: 's3', name: 'Athi Plains', river: 'Athi River', lat: -1.4580, lng: 36.9539, warningLevel: 5.0, criticalLevel: 7.0, status: 'active', region: 'Machakos County' },
  { id: 's4', name: 'Nzoia Delta', river: 'Nzoia River', lat: 0.0866, lng: 34.0161, warningLevel: 4.2, criticalLevel: 5.8, status: 'active', region: 'Busia County' },
  { id: 's5', name: 'Ewaso Bridge', river: 'Ewaso Ng\'iro', lat: 0.5235, lng: 37.4521, warningLevel: 3.5, criticalLevel: 4.8, status: 'offline', region: 'Isiolo County' },
  { id: 's6', name: 'Sabaki Gauge', river: 'Sabaki River', lat: -3.1582, lng: 40.1211, warningLevel: 4.0, criticalLevel: 5.5, status: 'active', region: 'Kilifi County' },
  { id: 's7', name: 'Migori Station', river: 'Migori River', lat: -1.0634, lng: 34.4731, warningLevel: 3.2, criticalLevel: 4.5, status: 'active', region: 'Migori County' },
  { id: 's8', name: 'Turkwel Dam', river: 'Turkwel River', lat: 1.9008, lng: 35.3414, warningLevel: 6.0, criticalLevel: 8.0, status: 'maintenance', region: 'Turkana County' },
  { id: 's9', name: 'Mathioya Falls', river: 'Mathioya River', lat: -0.7176, lng: 37.0033, warningLevel: 3.0, criticalLevel: 4.2, status: 'active', region: 'Murang\'a County' },
  { id: 's10', name: 'Yala Swamp', river: 'Yala River', lat: 0.0873, lng: 34.1677, warningLevel: 3.5, criticalLevel: 4.8, status: 'active', region: 'Siaya County' },
];

export const sampleUsers: RegisteredUser[] = [
  { id: 'u1', phone: '+254712345678', location: { lat: -0.14, lng: 34.93 }, locationLabel: 'Ahero', language: 'en', verified: true, subscribedStations: ['s2', 's4'], registeredAt: '2024-01-15T08:00:00Z' },
  { id: 'u2', phone: '+254723456789', location: { lat: -0.46, lng: 39.65 }, locationLabel: 'Garissa Town', language: 'sw', verified: true, subscribedStations: ['s1'], registeredAt: '2024-02-20T10:30:00Z' },
  { id: 'u3', phone: '+254734567890', location: { lat: 0.09, lng: 34.02 }, locationLabel: 'Budalangi', language: 'en', verified: false, subscribedStations: ['s4', 's10'], registeredAt: '2024-03-01T14:00:00Z' },
  { id: 'u4', phone: '+254745678901', location: { lat: -3.16, lng: 40.12 }, locationLabel: 'Malindi North', language: 'hi', verified: true, subscribedStations: ['s6'], registeredAt: '2024-03-12T06:45:00Z' },
];
