import { sampleUsers, stations } from '@/data/mockData';
import {
  Alert,
  AppSnapshot,
  FloodPrediction,
  RegisteredUser,
  RegistrationInput,
  RiskLevel,
  SensorReading,
  Station,
  StationStatus,
  StationWithReading,
} from '@/types/flood';
import { calculateRiskLevel } from '@/utils/riskCalculator';

const STORAGE_KEY = 'river-guardian-demo-v1';
const HISTORY_WINDOW = 24 * 7;

type StationProfile = {
  levelBias: number;
  rainfallBias: number;
  soilBias: number;
  batteryBias: number;
  riseBias: number;
  floodWindow: number;
};

const stationProfiles: Record<string, StationProfile> = {
  s1: { levelBias: 0.81, rainfallBias: 0.66, soilBias: 0.74, batteryBias: 0.96, riseBias: 0.18, floodWindow: 28 },
  s2: { levelBias: 1.02, rainfallBias: 0.92, soilBias: 0.86, batteryBias: 0.94, riseBias: 0.31, floodWindow: 18 },
  s3: { levelBias: 0.62, rainfallBias: 0.46, soilBias: 0.57, batteryBias: 0.98, riseBias: 0.09, floodWindow: 40 },
  s4: { levelBias: 0.94, rainfallBias: 0.79, soilBias: 0.84, batteryBias: 0.93, riseBias: 0.24, floodWindow: 20 },
  s5: { levelBias: 0.52, rainfallBias: 0.34, soilBias: 0.42, batteryBias: 0.62, riseBias: 0.02, floodWindow: 52 },
  s6: { levelBias: 0.86, rainfallBias: 0.68, soilBias: 0.72, batteryBias: 0.9, riseBias: 0.16, floodWindow: 34 },
  s7: { levelBias: 0.58, rainfallBias: 0.44, soilBias: 0.6, batteryBias: 0.95, riseBias: 0.07, floodWindow: 44 },
  s8: { levelBias: 0.66, rainfallBias: 0.38, soilBias: 0.56, batteryBias: 0.84, riseBias: 0.05, floodWindow: 60 },
  s9: { levelBias: 0.61, rainfallBias: 0.41, soilBias: 0.58, batteryBias: 0.97, riseBias: 0.04, floodWindow: 48 },
  s10: { levelBias: 0.76, rainfallBias: 0.61, soilBias: 0.69, batteryBias: 0.95, riseBias: 0.14, floodWindow: 32 },
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function round(value: number, digits = 2) {
  return Number(value.toFixed(digits));
}

function hash(value: string) {
  return Array.from(value).reduce((acc, char) => acc + char.charCodeAt(0), 0);
}

function getProfile(stationId: string) {
  return stationProfiles[stationId] || stationProfiles.s1;
}

function buildReading(station: Station, offsetHours: number, previous?: SensorReading): SensorReading {
  const profile = getProfile(station.id);
  const phase = hash(station.id) / 13;
  const timestamp = new Date(Date.now() + offsetHours * 60 * 60 * 1000).toISOString();
  const floodPulse = Math.max(0, 1 - Math.abs((offsetHours - profile.floodWindow) / 18)) * 0.24;
  const waterRatio = clamp(
    profile.levelBias + Math.sin((offsetHours + phase) / 7) * 0.08 + Math.cos((offsetHours + phase) / 13) * 0.05 + floodPulse,
    0.3,
    1.12,
  );
  const rainfall = clamp(
    10 + profile.rainfallBias * 38 + Math.sin((offsetHours + phase) / 5) * 12 + floodPulse * 85,
    0,
    95,
  );
  const soilMoisture = clamp(
    35 + profile.soilBias * 40 + Math.cos((offsetHours + phase) / 8) * 10 + floodPulse * 18,
    20,
    98,
  );
  const rawBattery = previous
    ? previous.battery - (station.status === 'active' ? 0.28 : 0.08)
    : 55 + profile.batteryBias * 40;
  const battery = clamp(rawBattery + Math.sin((offsetHours + phase) / 9) * 1.5, 18, 100);
  const waterLevel = clamp(round(station.criticalLevel * waterRatio), 0.2, round(station.criticalLevel * 1.18));
  const previousLevel = previous?.waterLevel ?? round(waterLevel - profile.riseBias);
  const rateOfRise = clamp(round(waterLevel - previousLevel), -0.6, 1.2);

  return {
    stationId: station.id,
    timestamp,
    waterLevel,
    rainfall: round(rainfall),
    soilMoisture: round(soilMoisture),
    battery: round(battery),
    rateOfRise,
  };
}

function buildPrediction(station: Station, reading: SensorReading): FloodPrediction {
  const riskLevel = calculateRiskLevel(reading, station);
  const severity = clamp(
    reading.waterLevel / station.criticalLevel * 0.55 +
      reading.rainfall / 100 * 0.2 +
      reading.soilMoisture / 100 * 0.15 +
      Math.max(reading.rateOfRise, 0) * 0.2,
    0,
    1.25,
  );
  const multiplier: Record<RiskLevel, number> = {
    green: 0.55,
    yellow: 0.8,
    orange: 0.95,
    red: 1.05,
  };
  const base = clamp(severity * multiplier[riskLevel], 0.08, 0.99);

  return {
    stationId: station.id,
    timestamp: reading.timestamp,
    prob6h: Math.round(clamp(base * 100, 8, 99)),
    prob12h: Math.round(clamp(base * 86, 6, 96)),
    prob24h: Math.round(clamp(base * 68, 4, 92)),
    peakLevel: round(reading.waterLevel + Math.max(reading.rateOfRise, 0) * 4.5),
    riskLevel,
    confidence: Math.round(clamp(74 + severity * 18 + (riskLevel === 'red' ? 4 : 0), 72, 98)),
  };
}

function buildStationHistory(station: Station): SensorReading[] {
  const history: SensorReading[] = [];
  for (let i = HISTORY_WINDOW; i >= 0; i -= 1) {
    const previous = history[history.length - 1];
    history.push(buildReading(station, -i, previous));
  }
  return history;
}

function buildInitialAlerts(stationsData: StationWithReading[], users: RegisteredUser[]): Alert[] {
  const alerts = stationsData
    .filter((station) => station.prediction.riskLevel !== 'green')
    .sort((a, b) => riskScore(b.prediction.riskLevel) - riskScore(a.prediction.riskLevel))
    .slice(0, 4)
    .map((station, index) =>
      createAlert({
        station,
        users,
        riskLevel: station.prediction.riskLevel,
        message: getAutomaticAlertMessage(station),
        sentAt: new Date(Date.now() - (index + 1) * 65 * 60 * 1000).toISOString(),
        source: 'automatic',
      }),
    );

  return alerts;
}

function riskScore(level: RiskLevel) {
  return { green: 0, yellow: 1, orange: 2, red: 3 }[level];
}

function getAutomaticAlertMessage(station: StationWithReading) {
  if (station.prediction.riskLevel === 'red') {
    return `Critical river conditions at ${station.name}. Immediate preparedness and evacuation checks are advised for low-lying communities.`;
  }
  if (station.prediction.riskLevel === 'orange') {
    return `Flood warning for ${station.region}. Water levels are rising quickly and communities should prepare for overflow within the next 6-12 hours.`;
  }
  return `Flood watch active near ${station.name}. Continue monitoring upstream rainfall and local drainage conditions.`;
}

function createAlert({
  station,
  users,
  riskLevel,
  message,
  sentAt,
  source,
}: {
  station: StationWithReading;
  users: RegisteredUser[];
  riskLevel: RiskLevel;
  message: string;
  sentAt?: string;
  source: Alert['source'];
}): Alert {
  const recipients = users.filter((user) => user.subscribedStations.includes(station.id)).length;

  return {
    id: `alert-${station.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    stationId: station.id,
    stationName: station.name,
    riskLevel,
    message,
    affectedArea: station.region,
    sentAt: sentAt || new Date().toISOString(),
    recipientCount: recipients || Math.round(800 + riskScore(riskLevel) * 450),
    source,
  };
}

function toStationWithReading(station: Station, latestReading: SensorReading): StationWithReading {
  return {
    ...station,
    latestReading,
    prediction: buildPrediction(station, latestReading),
    lastUpdated: latestReading.timestamp,
  };
}

export function createInitialSnapshot(): AppSnapshot {
  const history = Object.fromEntries(
    stations.map((station) => [station.id, buildStationHistory(station)]),
  ) as Record<string, SensorReading[]>;
  const stationsData = stations.map((station) => {
    const latestReading = history[station.id][history[station.id].length - 1];
    return toStationWithReading(station, latestReading);
  });
  const users = sampleUsers.map((user) => ({
    ...user,
    location: { ...user.location },
    subscribedStations: [...user.subscribedStations],
  }));

  return {
    language: 'en',
    stationsData,
    alerts: buildInitialAlerts(stationsData, users),
    users,
    history,
    lastRefreshAt: new Date().toISOString(),
  };
}

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadSnapshot(): AppSnapshot {
  if (!canUseStorage()) {
    return createInitialSnapshot();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = createInitialSnapshot();
    saveSnapshot(initial);
    return initial;
  }

  try {
    const parsed = JSON.parse(raw) as AppSnapshot;
    if (!parsed.stationsData || !parsed.history || !parsed.users || !parsed.alerts) {
      throw new Error('Invalid demo snapshot');
    }
    return parsed;
  } catch {
    const initial = createInitialSnapshot();
    saveSnapshot(initial);
    return initial;
  }
}

export function saveSnapshot(snapshot: AppSnapshot) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

export function resetSnapshot() {
  const initial = createInitialSnapshot();
  saveSnapshot(initial);
  return initial;
}

export function getStationHistory(history: Record<string, SensorReading[]>, stationId: string, hours = 72) {
  const readings = history[stationId] || [];
  return readings.slice(Math.max(readings.length - (hours + 1), 0));
}

export function advanceSnapshot(snapshot: AppSnapshot): AppSnapshot {
  const nextHistory = { ...snapshot.history };
  const previousByStation = Object.fromEntries(
    snapshot.stationsData.map((station) => [station.id, station]),
  ) as Record<string, StationWithReading>;

  const stationsData = snapshot.stationsData.map((station) => {
    const existingHistory = nextHistory[station.id] || [];
    const latest = existingHistory[existingHistory.length - 1] ?? station.latestReading;
    const nextReading = buildReading(station, 0, latest);
    const readings = [...existingHistory, nextReading].slice(-1 * (HISTORY_WINDOW + 1));
    nextHistory[station.id] = readings;
    return toStationWithReading(station, nextReading);
  });

  const newAlerts = stationsData.flatMap((station) => {
    const previousRisk = previousByStation[station.id]?.prediction.riskLevel;
    const riskRaised = riskScore(station.prediction.riskLevel) > riskScore(previousRisk || 'green');
    const isSevere = riskScore(station.prediction.riskLevel) >= riskScore('orange');
    if (!riskRaised && !isSevere) {
      return [];
    }

    const latestStationAlert = snapshot.alerts.find((alert) => alert.stationId === station.id);
    const minutesSinceAlert = latestStationAlert
      ? (Date.now() - new Date(latestStationAlert.sentAt).getTime()) / (1000 * 60)
      : Number.POSITIVE_INFINITY;
    if (!riskRaised && minutesSinceAlert < 90) {
      return [];
    }

    return [
      createAlert({
        station,
        users: snapshot.users,
        riskLevel: station.prediction.riskLevel,
        message: getAutomaticAlertMessage(station),
        source: 'automatic',
      }),
    ];
  });

  return {
    ...snapshot,
    stationsData,
    history: nextHistory,
    alerts: [...newAlerts, ...snapshot.alerts].slice(0, 25),
    lastRefreshAt: new Date().toISOString(),
  };
}

export function registerUser(snapshot: AppSnapshot, input: RegistrationInput): AppSnapshot {
  const fallbackStation = snapshot.stationsData.find((station) => station.id === input.subscribedStations[0]);
  const location = fallbackStation
    ? { lat: fallbackStation.lat, lng: fallbackStation.lng }
    : { lat: -0.0236, lng: 37.9062 };
  const existing = snapshot.users.find((user) => user.phone === input.phone);

  const nextUser: RegisteredUser = {
    id: existing?.id || `user-${Date.now()}`,
    phone: input.phone,
    location,
    locationLabel: input.locationLabel,
    language: input.language,
    verified: true,
    subscribedStations: input.subscribedStations,
    registeredAt: existing?.registeredAt || new Date().toISOString(),
  };

  const users = existing
    ? snapshot.users.map((user) => (user.phone === input.phone ? nextUser : user))
    : [nextUser, ...snapshot.users];

  return { ...snapshot, users };
}

export function sendManualAlert(
  snapshot: AppSnapshot,
  input: { stationId: string; riskLevel: RiskLevel; message: string },
): AppSnapshot {
  const station = snapshot.stationsData.find((item) => item.id === input.stationId);
  if (!station) {
    return snapshot;
  }

  const alert = createAlert({
    station,
    users: snapshot.users,
    riskLevel: input.riskLevel,
    message: input.message,
    source: 'manual',
  });

  return {
    ...snapshot,
    alerts: [alert, ...snapshot.alerts].slice(0, 30),
  };
}

export function updateStationStatus(snapshot: AppSnapshot, stationId: string, status: StationStatus): AppSnapshot {
  const stationsData = snapshot.stationsData.map((station) => {
    if (station.id !== stationId) {
      return station;
    }

    const batteryAdjustment = status === 'offline' ? 12 : status === 'maintenance' ? 28 : 0;
    const reading: SensorReading = {
      ...station.latestReading,
      battery: clamp(station.latestReading.battery - batteryAdjustment, 10, 100),
      timestamp: new Date().toISOString(),
      rateOfRise: status === 'active' ? station.latestReading.rateOfRise : 0,
    };

    return {
      ...station,
      status,
      latestReading: reading,
      prediction: buildPrediction({ ...station, status }, reading),
      lastUpdated: reading.timestamp,
    };
  });

  return { ...snapshot, stationsData };
}

export function updateStationThresholds(
  snapshot: AppSnapshot,
  input: { stationId: string; warningLevel: number; criticalLevel: number },
): AppSnapshot {
  const stationsData = snapshot.stationsData.map((station) => {
    if (station.id !== input.stationId) {
      return station;
    }

    const updatedStation = {
      ...station,
      warningLevel: round(input.warningLevel),
      criticalLevel: round(input.criticalLevel),
    };

    return {
      ...updatedStation,
      prediction: buildPrediction(updatedStation, updatedStation.latestReading),
    };
  });

  return { ...snapshot, stationsData };
}
