export type RiskLevel = 'green' | 'yellow' | 'orange' | 'red';
export type StationStatus = 'active' | 'offline' | 'maintenance';
export type AlertSource = 'automatic' | 'manual';

export interface Station {
  id: string;
  name: string;
  river: string;
  lat: number;
  lng: number;
  warningLevel: number;
  criticalLevel: number;
  status: StationStatus;
  region: string;
}

export interface SensorReading {
  stationId: string;
  timestamp: string;
  waterLevel: number;
  rainfall: number;
  soilMoisture: number;
  battery: number;
  rateOfRise: number;
}

export interface FloodPrediction {
  stationId: string;
  timestamp: string;
  prob6h: number;
  prob12h: number;
  prob24h: number;
  peakLevel: number;
  riskLevel: RiskLevel;
  confidence: number;
}

export interface Alert {
  id: string;
  stationId: string;
  stationName: string;
  riskLevel: RiskLevel;
  message: string;
  affectedArea: string;
  sentAt: string;
  recipientCount: number;
  source: AlertSource;
}

export interface RegisteredUser {
  id: string;
  phone: string;
  location: { lat: number; lng: number };
  locationLabel: string;
  language: string;
  verified: boolean;
  subscribedStations: string[];
  registeredAt: string;
}

export interface StationWithReading extends Station {
  latestReading: SensorReading;
  prediction: FloodPrediction;
  lastUpdated: string;
}

export type Language = 'en' | 'sw' | 'hi';

export interface Translations {
  [key: string]: { en: string; sw: string; hi: string };
}

export interface AppSnapshot {
  language: Language;
  stationsData: StationWithReading[];
  alerts: Alert[];
  users: RegisteredUser[];
  history: Record<string, SensorReading[]>;
  lastRefreshAt: string;
}

export interface RegistrationInput {
  phone: string;
  language: Language;
  subscribedStations: string[];
  locationLabel: string;
}
