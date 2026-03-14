import { create } from 'zustand';
import {
  Alert,
  AppSnapshot,
  Language,
  RegisteredUser,
  RegistrationInput,
  RiskLevel,
  SensorReading,
  StationStatus,
  StationWithReading,
} from '@/types/flood';
import {
  advanceSnapshot,
  getStationHistory as getStoredStationHistory,
  loadSnapshot,
  registerUser as persistRegisteredUser,
  resetSnapshot,
  saveSnapshot,
  sendManualAlert as persistManualAlert,
  updateStationStatus as persistStationStatus,
  updateStationThresholds as persistStationThresholds,
} from '@/lib/demoSystem';

interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;
  stationsData: StationWithReading[];
  alerts: Alert[];
  users: RegisteredUser[];
  history: Record<string, SensorReading[]>;
  lastRefreshAt: string;
  refreshData: () => void;
  registerUser: (input: RegistrationInput) => void;
  sendManualAlert: (input: { stationId: string; riskLevel: RiskLevel; message: string }) => void;
  updateStationStatus: (stationId: string, status: StationStatus) => void;
  updateStationThresholds: (input: { stationId: string; warningLevel: number; criticalLevel: number }) => void;
  getStationHistory: (stationId: string, hours?: number) => SensorReading[];
  resetDemo: () => void;
}

const initialSnapshot = loadSnapshot();

function applySnapshot(snapshot: AppSnapshot) {
  saveSnapshot(snapshot);
  return {
    language: snapshot.language,
    stationsData: snapshot.stationsData,
    alerts: snapshot.alerts,
    users: snapshot.users,
    history: snapshot.history,
    lastRefreshAt: snapshot.lastRefreshAt,
  };
}

export const useAppStore = create<AppState>((set, get) => ({
  ...applySnapshot(initialSnapshot),
  setLanguage: (lang) => {
    const snapshot: AppSnapshot = {
      language: lang,
      stationsData: get().stationsData,
      alerts: get().alerts,
      users: get().users,
      history: get().history,
      lastRefreshAt: get().lastRefreshAt,
    };
    set(applySnapshot(snapshot));
  },
  refreshData: () => {
    const snapshot: AppSnapshot = {
      language: get().language,
      stationsData: get().stationsData,
      alerts: get().alerts,
      users: get().users,
      history: get().history,
      lastRefreshAt: get().lastRefreshAt,
    };
    set(applySnapshot(advanceSnapshot(snapshot)));
  },
  registerUser: (input) => {
    const snapshot: AppSnapshot = {
      language: get().language,
      stationsData: get().stationsData,
      alerts: get().alerts,
      users: get().users,
      history: get().history,
      lastRefreshAt: get().lastRefreshAt,
    };
    set(applySnapshot(persistRegisteredUser(snapshot, input)));
  },
  sendManualAlert: (input) => {
    const snapshot: AppSnapshot = {
      language: get().language,
      stationsData: get().stationsData,
      alerts: get().alerts,
      users: get().users,
      history: get().history,
      lastRefreshAt: get().lastRefreshAt,
    };
    set(applySnapshot(persistManualAlert(snapshot, input)));
  },
  updateStationStatus: (stationId, status) => {
    const snapshot: AppSnapshot = {
      language: get().language,
      stationsData: get().stationsData,
      alerts: get().alerts,
      users: get().users,
      history: get().history,
      lastRefreshAt: get().lastRefreshAt,
    };
    set(applySnapshot(persistStationStatus(snapshot, stationId, status)));
  },
  updateStationThresholds: (input) => {
    const snapshot: AppSnapshot = {
      language: get().language,
      stationsData: get().stationsData,
      alerts: get().alerts,
      users: get().users,
      history: get().history,
      lastRefreshAt: get().lastRefreshAt,
    };
    set(applySnapshot(persistStationThresholds(snapshot, input)));
  },
  getStationHistory: (stationId, hours) => getStoredStationHistory(get().history, stationId, hours),
  resetDemo: () => set(applySnapshot(resetSnapshot())),
}));
