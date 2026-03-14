import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Activity, Radio, RefreshCw, RotateCcw, Save, Send, Shield, Users, Wifi, WifiOff, Wrench } from 'lucide-react';
import RiskBadge from '@/components/RiskBadge';
import { useAppStore } from '@/stores/appStore';
import { RiskLevel, StationStatus } from '@/types/flood';
import { t } from '@/utils/translations';

export default function Admin() {
  const {
    stationsData,
    users,
    alerts,
    language,
    refreshData,
    sendManualAlert,
    updateStationStatus,
    updateStationThresholds,
    resetDemo,
  } = useAppStore();
  const [activeTab, setActiveTab] = useState<'stations' | 'users' | 'alert'>('stations');
  const [alertStation, setAlertStation] = useState(stationsData[0]?.id || '');
  const [alertLevel, setAlertLevel] = useState<RiskLevel>('yellow');
  const [alertMessage, setAlertMessage] = useState('');
  const [configStationId, setConfigStationId] = useState(stationsData[0]?.id || '');
  const [warningLevel, setWarningLevel] = useState('');
  const [criticalLevel, setCriticalLevel] = useState('');

  const selectedStation = useMemo(
    () => stationsData.find((station) => station.id === configStationId) || stationsData[0],
    [configStationId, stationsData],
  );

  useEffect(() => {
    if (!selectedStation) {
      return;
    }

    setWarningLevel(selectedStation.warningLevel.toFixed(1));
    setCriticalLevel(selectedStation.criticalLevel.toFixed(1));
    setAlertStation((current) => current || selectedStation.id);
  }, [selectedStation]);

  const handleSendAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertStation || !alertMessage.trim()) {
      toast.error('Please fill all fields');
      return;
    }

    sendManualAlert({ stationId: alertStation, riskLevel: alertLevel, message: alertMessage.trim() });
    toast.success(`Alert sent to users near ${stationsData.find((s) => s.id === alertStation)?.name || 'station'}`);
    setAlertMessage('');
  };

  const handleThresholdSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStation) {
      return;
    }

    const nextWarning = Number(warningLevel);
    const nextCritical = Number(criticalLevel);
    if (Number.isNaN(nextWarning) || Number.isNaN(nextCritical) || nextWarning <= 0 || nextCritical <= nextWarning) {
      toast.error('Critical level must be greater than warning level');
      return;
    }

    updateStationThresholds({
      stationId: selectedStation.id,
      warningLevel: nextWarning,
      criticalLevel: nextCritical,
    });
    toast.success(`Updated thresholds for ${selectedStation.name}`);
  };

  const tabs = [
    { id: 'stations' as const, label: t('admin.stations', language), icon: Radio },
    { id: 'users' as const, label: t('admin.users', language), icon: Users },
    { id: 'alert' as const, label: t('admin.sendAlert', language), icon: Send },
  ];

  const verifiedUsers = users.filter((user) => user.verified).length;
  const averageSubscriptions = (
    users.reduce((sum, user) => sum + user.subscribedStations.length, 0) / Math.max(users.length, 1)
  ).toFixed(1);

  return (
    <div className="container max-w-5xl py-6 px-4 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Shield className="w-6 h-6 text-primary" />
          {t('admin.title', language)}
        </h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshData}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            <RefreshCw className="w-4 h-4" />
            Run refresh cycle
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemo();
              toast.success('Demo data reset in this browser');
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            <RotateCcw className="w-4 h-4" />
            Reset demo
          </button>
        </div>
      </div>

      <div className="flex gap-1 border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'stations' && (
        <div className="grid gap-6 lg:grid-cols-[1.35fr,0.9fr]">
          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Station</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">River</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Risk</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Water Level</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Battery</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stationsData.map((station) => (
                    <tr
                      key={station.id}
                      className={`cursor-pointer transition-colors ${
                        configStationId === station.id ? 'bg-primary/5' : 'hover:bg-muted/50'
                      }`}
                      onClick={() => setConfigStationId(station.id)}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">{station.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{station.river}</td>
                      <td className="px-4 py-3">{statusIcon(station.status)}</td>
                      <td className="px-4 py-3"><RiskBadge risk={station.prediction.riskLevel} size="sm" /></td>
                      <td className="px-4 py-3 text-foreground">{station.latestReading.waterLevel.toFixed(1)}m</td>
                      <td className="px-4 py-3 text-foreground">{station.latestReading.battery.toFixed(0)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {selectedStation && (
            <form onSubmit={handleThresholdSave} className="bg-card rounded-lg border border-border p-5 space-y-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Station config</p>
                <h2 className="text-lg font-semibold text-foreground">{selectedStation.name}</h2>
                <p className="text-sm text-muted-foreground">{selectedStation.region}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">Status</label>
                <select
                  value={selectedStation.status}
                  onChange={(e) => updateStationStatus(selectedStation.id, e.target.value as StationStatus)}
                  className="w-full px-3 py-2 rounded-lg border border-input bg-card text-foreground text-sm focus:ring-2 focus:ring-ring outline-none"
                >
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="offline">Offline</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Warning level</label>
                  <input
                    type="number"
                    step="0.1"
                    value={warningLevel}
                    onChange={(e) => setWarningLevel(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-input bg-card text-foreground text-sm focus:ring-2 focus:ring-ring outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Critical level</label>
                  <input
                    type="number"
                    step="0.1"
                    value={criticalLevel}
                    onChange={(e) => setCriticalLevel(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-input bg-card text-foreground text-sm focus:ring-2 focus:ring-ring outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-md bg-muted p-3">
                  <span className="text-muted-foreground">Current level</span>
                  <p className="font-semibold text-foreground">{selectedStation.latestReading.waterLevel.toFixed(1)}m</p>
                </div>
                <div className="rounded-md bg-muted p-3">
                  <span className="text-muted-foreground">AI 6h risk</span>
                  <p className="font-semibold text-foreground">{selectedStation.prediction.prob6h}%</p>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                <Save className="w-4 h-4" />
                Save thresholds
              </button>
            </form>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <HealthItem label="Verified users" value={String(verifiedUsers)} ok />
            <HealthItem label="Pending verification" value={String(users.length - verifiedUsers)} ok={users.length - verifiedUsers === 0} />
            <HealthItem label="Avg. subscriptions" value={averageSubscriptions} ok />
          </div>

          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Phone</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Location</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Language</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Verified</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Stations</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 font-mono text-foreground">{user.phone}</td>
                      <td className="px-4 py-3 text-muted-foreground">{user.locationLabel}</td>
                      <td className="px-4 py-3 text-foreground">{user.language.toUpperCase()}</td>
                      <td className="px-4 py-3">{user.verified ? <span className="text-risk-green">✓</span> : <span className="text-destructive">✗</span>}</td>
                      <td className="px-4 py-3 text-muted-foreground">{user.subscribedStations.length}</td>
                      <td className="px-4 py-3 text-muted-foreground">{new Date(user.registeredAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'alert' && (
        <form onSubmit={handleSendAlert} className="bg-card rounded-lg border border-border p-6 max-w-lg space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Station</label>
            <select
              value={alertStation}
              onChange={(e) => setAlertStation(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-input bg-card text-foreground text-sm focus:ring-2 focus:ring-ring outline-none"
            >
              {stationsData.map((station) => <option key={station.id} value={station.id}>{station.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Risk Level</label>
            <select
              value={alertLevel}
              onChange={(e) => setAlertLevel(e.target.value as RiskLevel)}
              className="w-full px-3 py-2 rounded-lg border border-input bg-card text-foreground text-sm focus:ring-2 focus:ring-ring outline-none"
            >
              <option value="yellow">Watch</option>
              <option value="orange">Warning</option>
              <option value="red">Critical</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Message</label>
            <textarea
              value={alertMessage}
              onChange={(e) => setAlertMessage(e.target.value)}
              rows={4}
              placeholder="Enter alert message..."
              className="w-full px-3 py-2 rounded-lg border border-input bg-card text-foreground text-sm focus:ring-2 focus:ring-ring outline-none resize-none"
            />
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 bg-destructive text-destructive-foreground rounded-lg px-6 py-2.5 font-medium hover:opacity-90 transition"
          >
            <Send className="w-4 h-4" /> Send Alert
          </button>
        </form>
      )}

      <div className="bg-card rounded-lg border border-border p-5">
        <h3 className="text-sm font-semibold text-card-foreground mb-3 flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" /> System Health
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <HealthItem label="Active Sensors" value={`${stationsData.filter((station) => station.status === 'active').length}/${stationsData.length}`} ok />
          <HealthItem label="Local alerts" value={String(alerts.length)} ok />
          <HealthItem label="SMS Credits" value="2,340" ok />
          <HealthItem label="AI Model" value="Mock v2.1" ok />
        </div>
      </div>
    </div>
  );
}

function statusIcon(status: StationStatus) {
  if (status === 'active') return <Wifi className="w-4 h-4 text-risk-green" />;
  if (status === 'offline') return <WifiOff className="w-4 h-4 text-destructive" />;
  return <Wrench className="w-4 h-4 text-risk-yellow" />;
}

function HealthItem({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <div className="bg-muted rounded-md p-3">
      <span className="text-muted-foreground text-xs">{label}</span>
      <p className={`font-semibold ${ok ? 'text-risk-green' : 'text-destructive'}`}>{value}</p>
    </div>
  );
}
