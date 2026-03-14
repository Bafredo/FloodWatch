import { RiskLevel, SensorReading, Station } from '@/types/flood';

export function calculateRiskLevel(reading: SensorReading, station: Station): RiskLevel {
  const { waterLevel, rateOfRise, rainfall, soilMoisture } = reading;
  const { warningLevel, criticalLevel } = station;

  let score = 0;

  // Water level contribution (40%)
  if (waterLevel >= criticalLevel) score += 40;
  else if (waterLevel >= warningLevel) score += 25 + ((waterLevel - warningLevel) / (criticalLevel - warningLevel)) * 15;
  else score += (waterLevel / warningLevel) * 25;

  // Rate of rise (25%)
  if (rateOfRise > 0.8) score += 25;
  else if (rateOfRise > 0.4) score += 15;
  else if (rateOfRise > 0) score += rateOfRise * 20;

  // Rainfall (20%)
  if (rainfall > 60) score += 20;
  else if (rainfall > 30) score += 12;
  else score += (rainfall / 30) * 10;

  // Soil moisture (15%)
  if (soilMoisture > 85) score += 15;
  else if (soilMoisture > 60) score += 8;
  else score += (soilMoisture / 60) * 5;

  if (score >= 75) return 'red';
  if (score >= 50) return 'orange';
  if (score >= 30) return 'yellow';
  return 'green';
}

export function getRiskLabel(risk: RiskLevel): string {
  const labels: Record<RiskLevel, string> = {
    green: 'Normal',
    yellow: 'Watch',
    orange: 'Warning',
    red: 'Critical',
  };
  return labels[risk];
}

export function getRiskColor(risk: RiskLevel): string {
  const colors: Record<RiskLevel, string> = {
    green: 'hsl(142, 71%, 45%)',
    yellow: 'hsl(48, 96%, 53%)',
    orange: 'hsl(25, 95%, 53%)',
    red: 'hsl(0, 84%, 50%)',
  };
  return colors[risk];
}
