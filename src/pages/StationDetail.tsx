import { useParams, Link } from 'react-router-dom';
import { useAppStore } from '@/stores/appStore';
import SensorGauge from '@/components/SensorGauge';
import RiskBadge from '@/components/RiskBadge';
import { t } from '@/utils/translations';
import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { ArrowLeft, BellRing, Brain, CloudRain, Droplets, Gauge, BatteryMedium, TrendingUp, LucideIcon, MapPin, Users } from 'lucide-react';
import AlertCard from '@/components/AlertCard';

export default function StationDetail() {
  const { id } = useParams<{ id: string }>();
  const { stationsData, alerts, users, language, getStationHistory } = useAppStore();
  const station = stationsData.find(s => s.id === id);

  const historical = useMemo(() => {
    if (!station) return [];
    return getStationHistory(station.id, 72).map(r => ({
      ...r,
      time: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date(r.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    }));
  }, [getStationHistory, station]);

  if (!station) {
    return (
      <div className="container py-12 text-center">
        <p className="text-muted-foreground">Station not found.</p>
        <Link to="/" className="text-primary underline mt-2 inline-block">← Back to Dashboard</Link>
      </div>
    );
  }

  const { latestReading: reading, prediction } = station;
  const stationAlerts = alerts.filter(alert => alert.stationId === station.id).slice(0, 3);
  const subscribers = users.filter(user => user.subscribedStations.includes(station.id) && user.verified).length;

  return (
    <div className="container max-w-6xl py-6 px-4 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2">
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-foreground">{station.name}</h1>
          <p className="text-muted-foreground flex items-center gap-1.5 mt-1">
            <MapPin className="w-4 h-4" />
            {station.river} • {station.region}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <RiskBadge risk={prediction.riskLevel} size="lg" pulse={prediction.riskLevel === 'red'} />
          <span className={`text-xs px-2 py-1 rounded-full ${station.status === 'active' ? 'bg-risk-green/20 text-risk-green' : station.status === 'offline' ? 'bg-destructive/20 text-destructive' : 'bg-risk-yellow/20 text-risk-yellow'}`}>
            {station.status}
          </span>
        </div>
      </div>

      {/* Live data cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard icon={Droplets} label={t('station.waterLevel', language)} value={`${reading.waterLevel.toFixed(1)}m`} color="text-water" />
        <MetricCard icon={CloudRain} label={t('station.rainfall', language)} value={`${reading.rainfall.toFixed(0)}mm`} color="text-rainfall" />
        <MetricCard icon={Gauge} label={t('station.soilMoisture', language)} value={`${reading.soilMoisture.toFixed(0)}%`} color="text-soil" />
        <MetricCard icon={TrendingUp} label={t('station.rateOfRise', language)} value={`${reading.rateOfRise.toFixed(2)}m/h`} color={reading.rateOfRise > 0.5 ? 'text-risk-orange' : 'text-foreground'} />
        <MetricCard icon={BatteryMedium} label={t('station.battery', language)} value={`${reading.battery.toFixed(0)}%`} color={reading.battery < 50 ? 'text-risk-yellow' : 'text-risk-green'} />
      </div>

      {/* Gauge + Predictions */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-card rounded-lg border border-border p-6 flex flex-col items-center">
          <h3 className="text-sm font-semibold text-card-foreground mb-4">{t('station.waterLevel', language)}</h3>
          <SensorGauge reading={reading} station={station} />
        </div>

        <div className="lg:col-span-2 bg-card rounded-lg border border-border p-6">
          <h3 className="text-sm font-semibold text-card-foreground mb-4 flex items-center gap-2">
            <Brain className="w-4 h-4 text-primary" />
            AI Flood Predictions
          </h3>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <PredictionBox label={t('pred.6h', language)} prob={prediction.prob6h} />
            <PredictionBox label={t('pred.12h', language)} prob={prediction.prob12h} />
            <PredictionBox label={t('pred.24h', language)} prob={prediction.prob24h} />
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-muted rounded-md p-3">
              <span className="text-muted-foreground">Peak Level (est.):</span>
              <p className="font-bold text-foreground">{prediction.peakLevel.toFixed(1)}m</p>
            </div>
            <div className="bg-muted rounded-md p-3">
              <span className="text-muted-foreground">Confidence:</span>
              <p className="font-bold text-foreground">{prediction.confidence.toFixed(0)}%</p>
            </div>
            <div className="bg-muted rounded-md p-3">
              <span className="text-muted-foreground">Subscribers:</span>
              <p className="font-bold text-foreground">{subscribers}</p>
            </div>
            <div className="bg-muted rounded-md p-3">
              <span className="text-muted-foreground">Updated:</span>
              <p className="font-bold text-foreground">{new Date(station.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="text-sm font-semibold text-card-foreground mb-4">{t('station.waterLevel', language)} (72h)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={historical}>
              <defs>
                <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(200,85%,48%)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(200,85%,48%)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,88%)" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} interval={11} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Area type="monotone" dataKey="waterLevel" stroke="hsl(200,85%,48%)" fill="url(#waterGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="text-sm font-semibold text-card-foreground mb-4">{t('station.rainfall', language)} (72h)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={historical}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,88%)" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} interval={11} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Line type="monotone" dataKey="rainfall" stroke="hsl(215,75%,55%)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.4fr,0.8fr] gap-6">
        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="text-sm font-semibold text-card-foreground mb-4 flex items-center gap-2">
            <BellRing className="w-4 h-4 text-primary" />
            Recent station alerts
          </h3>
          <div className="space-y-3">
            {stationAlerts.length ? stationAlerts.map(alert => (
              <AlertCard key={alert.id} alert={alert} />
            )) : (
              <p className="text-sm text-muted-foreground">No alerts have been issued for this station yet.</p>
            )}
          </div>
        </div>

        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="text-sm font-semibold text-card-foreground mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            Station briefing
          </h3>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Warning threshold</dt>
              <dd className="font-semibold text-foreground">{station.warningLevel.toFixed(1)}m</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Critical threshold</dt>
              <dd className="font-semibold text-foreground">{station.criticalLevel.toFixed(1)}m</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Coverage area</dt>
              <dd className="font-semibold text-foreground">{station.region}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Current advisory</dt>
              <dd className="text-foreground">
                {prediction.riskLevel === 'red'
                  ? 'Evacuation readiness and riverbank monitoring should stay active.'
                  : prediction.riskLevel === 'orange'
                    ? 'Community response teams should prepare shelter and drainage checks.'
                    : prediction.riskLevel === 'yellow'
                      ? 'Field teams should monitor upstream rainfall and keep residents informed.'
                      : 'Conditions are stable and regular monitoring is sufficient.'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, color }: { icon: LucideIcon; label: string; value: string; color: string }) {
  return (
    <div className="bg-card rounded-lg border border-border p-4">
      <div className="flex items-center gap-2 mb-1">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className={`text-xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

function PredictionBox({ label, prob }: { label: string; prob: number }) {
  let bgClass = 'bg-risk-green/10';
  let textClass = 'text-risk-green';
  if (prob >= 75) { bgClass = 'bg-risk-red/10'; textClass = 'text-risk-red'; }
  else if (prob >= 50) { bgClass = 'bg-risk-orange/10'; textClass = 'text-risk-orange'; }
  else if (prob >= 30) { bgClass = 'bg-risk-yellow/10'; textClass = 'text-risk-yellow'; }

  return (
    <div className={`rounded-lg p-4 text-center ${bgClass}`}>
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className={`text-2xl font-bold ${textClass}`}>{prob}%</p>
    </div>
  );
}
