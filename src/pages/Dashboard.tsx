import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/stores/appStore';
import { getRiskColor } from '@/utils/riskCalculator';
import RiskBadge from '@/components/RiskBadge';
import AlertCard from '@/components/AlertCard';
import { t } from '@/utils/translations';
import { Activity, BellRing, CloudRain, Database, Droplets, LucideIcon, RefreshCw, Waves } from 'lucide-react';

function AutoRefresh() {
  const refreshData = useAppStore(s => s.refreshData);
  useEffect(() => {
    const interval = setInterval(refreshData, 30000);
    return () => clearInterval(interval);
  }, [refreshData]);
  return null;
}

export default function Dashboard() {
  const { stationsData, alerts, users, language, refreshData, lastRefreshAt } = useAppStore();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const active = stationsData.filter(s => s.status === 'active').length;
    const critical = stationsData.filter(s => s.prediction.riskLevel === 'red').length;
    const warning = stationsData.filter(s => s.prediction.riskLevel === 'orange').length;
    const totalSubscribers = users.filter(u => u.verified).length;
    return { active, critical, warning, totalSubscribers };
  }, [stationsData, users]);

  const center: [number, number] = [-0.5, 36.5];

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* Stats bar */}
      <div className="border-b border-border bg-card px-4 py-3">
        <div className="container flex flex-wrap items-center gap-4 justify-between">
          <div className="flex flex-wrap gap-4">
            <StatChip icon={Activity} label="Active" value={stats.active} />
            <StatChip icon={Waves} label="Critical" value={stats.critical} className="text-risk-red" />
            <StatChip icon={CloudRain} label="Warning" value={stats.warning} className="text-risk-orange" />
            <StatChip icon={BellRing} label="Subscribers" value={stats.totalSubscribers} />
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground">
              <Database className="w-3.5 h-3.5" />
              Saved in this browser
            </div>
            <button onClick={refreshData} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer center={center} zoom={6} className="h-full w-full min-h-[400px]" scrollWheelZoom>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <AutoRefresh />
            {stationsData.map(station => (
              <CircleMarker
                key={station.id}
                center={[station.lat, station.lng]}
                radius={station.prediction.riskLevel === 'red' ? 14 : 10}
                pathOptions={{
                  color: getRiskColor(station.prediction.riskLevel),
                  fillColor: getRiskColor(station.prediction.riskLevel),
                  fillOpacity: 0.7,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="min-w-[200px]">
                    <div className="flex items-center justify-between mb-2">
                      <strong className="text-sm">{station.name}</strong>
                      <RiskBadge risk={station.prediction.riskLevel} size="sm" />
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{station.river} • {station.region}</p>
                    <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                      <div><span className="text-muted-foreground">Water:</span> <strong>{station.latestReading.waterLevel.toFixed(1)}m</strong></div>
                      <div><span className="text-muted-foreground">Rain:</span> <strong>{station.latestReading.rainfall.toFixed(0)}mm</strong></div>
                      <div><span className="text-muted-foreground">Rise:</span> <strong>{station.latestReading.rateOfRise.toFixed(2)}m/h</strong></div>
                      <div><span className="text-muted-foreground">Soil:</span> <strong>{station.latestReading.soilMoisture.toFixed(0)}%</strong></div>
                    </div>
                    <button
                      onClick={() => navigate(`/station/${station.id}`)}
                      className="w-full text-xs bg-primary text-primary-foreground rounded px-2 py-1 hover:opacity-90 transition"
                    >
                      View Details →
                    </button>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>

          {/* Risk legend */}
          <div className="absolute bottom-4 left-4 z-[1000] glass-panel rounded-lg p-3 space-y-1.5">
            <p className="text-xs font-semibold text-foreground mb-1">Risk Level</p>
            {(['green', 'yellow', 'orange', 'red'] as const).map(r => (
              <div key={r} className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getRiskColor(r) }} />
                <span className="text-foreground">{t(`risk.${r}`, language)}</span>
              </div>
            ))}
            <p className="pt-2 text-[11px] text-muted-foreground">
              Last refresh: {new Date(lastRefreshAt).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Alerts sidebar */}
        <div className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-border bg-card overflow-y-auto p-4 space-y-3">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <Droplets className="w-4 h-4 text-primary" />
            {t('nav.alerts', language)}
          </h2>
          <p className="text-xs text-muted-foreground">
            Automatic and manual warnings update as the mock telemetry refreshes.
          </p>
          {alerts.map(alert => (
            <AlertCard key={alert.id} alert={alert} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StatChip({ icon: Icon, label, value, className = '' }: { icon: LucideIcon; label: string; value: number; className?: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className={`w-4 h-4 ${className || 'text-primary'}`} />
      <span className="text-sm text-muted-foreground">{label}:</span>
      <span className={`text-sm font-bold ${className || 'text-foreground'}`}>{value}</span>
    </div>
  );
}
