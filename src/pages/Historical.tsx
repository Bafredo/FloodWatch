import { useState, useMemo } from 'react';
import { useAppStore } from '@/stores/appStore';
import { t } from '@/utils/translations';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';
import { Calendar, Download, LucideIcon, TrendingUp, Waves } from 'lucide-react';

export default function Historical() {
  const { stationsData, language, getStationHistory } = useAppStore();
  const [selectedStation, setSelectedStation] = useState(stationsData[0]?.id || '');
  const [hours, setHours] = useState(72);

  const station = stationsData.find(s => s.id === selectedStation);

  const data = useMemo(() => {
    if (!station) return [];
    return getStationHistory(station.id, hours).map(r => ({
      ...r,
      time: new Date(r.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    }));
  }, [getStationHistory, station, hours]);

  const summary = useMemo(() => {
    if (!data.length) {
      return { peakLevel: 0, totalRainfall: 0, avgSoil: 0, maxRise: 0 };
    }

    return {
      peakLevel: Math.max(...data.map(item => item.waterLevel)),
      totalRainfall: data.reduce((sum, item) => sum + item.rainfall, 0),
      avgSoil: data.reduce((sum, item) => sum + item.soilMoisture, 0) / data.length,
      maxRise: Math.max(...data.map(item => item.rateOfRise)),
    };
  }, [data]);

  const handleExport = () => {
    if (!data.length) return;
    const csv = ['Time,Water Level,Rainfall,Soil Moisture']
      .concat(data.map(d => `${d.time},${d.waterLevel},${d.rainfall},${d.soilMoisture}`))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${station?.name || 'data'}_${hours}h.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container max-w-6xl py-6 px-4 space-y-6">
      <h1 className="text-2xl font-bold text-foreground">{t('nav.historical', language)}</h1>

      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard label="Peak level" value={`${summary.peakLevel.toFixed(1)}m`} icon={Waves} />
        <SummaryCard label="Total rainfall" value={`${summary.totalRainfall.toFixed(0)}mm`} icon={Calendar} />
        <SummaryCard label="Avg. soil moisture" value={`${summary.avgSoil.toFixed(0)}%`} icon={TrendingUp} />
        <SummaryCard label="Fastest rise" value={`${summary.maxRise.toFixed(2)}m/h`} icon={TrendingUp} />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 items-end">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Station</label>
          <select
            value={selectedStation}
            onChange={e => setSelectedStation(e.target.value)}
            className="px-3 py-2 rounded-lg border border-input bg-card text-foreground text-sm focus:ring-2 focus:ring-ring outline-none"
          >
            {stationsData.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.river})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block flex items-center gap-1">
            <Calendar className="w-3 h-3" /> Time Range
          </label>
          <select
            value={hours}
            onChange={e => setHours(Number(e.target.value))}
            className="px-3 py-2 rounded-lg border border-input bg-card text-foreground text-sm focus:ring-2 focus:ring-ring outline-none"
          >
            <option value={24}>24 Hours</option>
            <option value={48}>48 Hours</option>
            <option value={72}>72 Hours</option>
            <option value={168}>7 Days</option>
          </select>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border bg-card text-foreground text-sm hover:bg-muted transition"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <ChartCard title={`${t('station.waterLevel', language)} (m)`}>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="wlGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(200,85%,48%)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(200,85%,48%)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,88%)" />
              <XAxis dataKey="time" tick={{ fontSize: 9 }} interval={Math.floor(data.length / 6)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Area type="monotone" dataKey="waterLevel" stroke="hsl(200,85%,48%)" fill="url(#wlGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title={`${t('station.rainfall', language)} (mm)`}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,88%)" />
              <XAxis dataKey="time" tick={{ fontSize: 9 }} interval={Math.floor(data.length / 6)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="rainfall" fill="hsl(215,75%,55%)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title={`${t('station.soilMoisture', language)} (%)`}>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,88%)" />
              <XAxis dataKey="time" tick={{ fontSize: 9 }} interval={Math.floor(data.length / 6)} />
              <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="soilMoisture" stroke="hsl(35,80%,50%)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Rate of Rise (m/h)">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,88%)" />
              <XAxis dataKey="time" tick={{ fontSize: 9 }} interval={Math.floor(data.length / 6)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Line type="monotone" dataKey="rateOfRise" stroke="hsl(25,95%,53%)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card rounded-lg border border-border p-5">
      <h3 className="text-sm font-semibold text-card-foreground mb-4">{title}</h3>
      {children}
    </div>
  );
}

function SummaryCard({ label, value, icon: Icon }: { label: string; value: string; icon: LucideIcon }) {
  return (
    <div className="bg-card rounded-lg border border-border p-4">
      <div className="flex items-center gap-2 text-muted-foreground text-xs mb-2">
        <Icon className="w-4 h-4" />
        <span>{label}</span>
      </div>
      <p className="text-xl font-semibold text-foreground">{value}</p>
    </div>
  );
}
