import { Station, SensorReading } from '@/types/flood';

interface SensorGaugeProps {
  reading: SensorReading;
  station: Station;
}

export default function SensorGauge({ reading, station }: SensorGaugeProps) {
  const maxLevel = station.criticalLevel * 1.3;
  const pct = Math.min((reading.waterLevel / maxLevel) * 100, 100);
  const warningPct = (station.warningLevel / maxLevel) * 100;
  const criticalPct = (station.criticalLevel / maxLevel) * 100;

  let fillColor = 'hsl(var(--risk-green))';
  if (reading.waterLevel >= station.criticalLevel) fillColor = 'hsl(var(--risk-red))';
  else if (reading.waterLevel >= station.warningLevel) fillColor = 'hsl(var(--risk-orange))';
  else if (reading.waterLevel >= station.warningLevel * 0.8) fillColor = 'hsl(var(--risk-yellow))';

  return (
    <div className="flex items-end gap-3 h-48">
      {/* Gauge */}
      <div className="relative w-16 h-full rounded-lg overflow-hidden bg-muted border border-border">
        {/* Water fill */}
        <div
          className="absolute bottom-0 left-0 right-0 transition-all duration-1000 ease-out rounded-t-sm"
          style={{ height: `${pct}%`, backgroundColor: fillColor, opacity: 0.85 }}
        />
        {/* Warning line */}
        <div
          className="absolute left-0 right-0 border-t-2 border-dashed"
          style={{ bottom: `${warningPct}%`, borderColor: 'hsl(var(--risk-yellow))' }}
        />
        {/* Critical line */}
        <div
          className="absolute left-0 right-0 border-t-2"
          style={{ bottom: `${criticalPct}%`, borderColor: 'hsl(var(--risk-red))' }}
        />
        {/* Level text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-foreground drop-shadow-sm">
            {reading.waterLevel.toFixed(1)}m
          </span>
        </div>
      </div>
      {/* Labels */}
      <div className="flex flex-col justify-between h-full text-xs text-muted-foreground">
        <span>{maxLevel.toFixed(1)}m</span>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-risk-red" />
          <span>{station.criticalLevel}m</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-risk-yellow" />
          <span>{station.warningLevel}m</span>
        </div>
        <span>0m</span>
      </div>
    </div>
  );
}
