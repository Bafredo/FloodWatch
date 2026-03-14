import { useMemo, useState } from 'react';
import { useAppStore } from '@/stores/appStore';
import AlertCard from '@/components/AlertCard';
import { t } from '@/utils/translations';
import { Bell } from 'lucide-react';
import { RiskLevel } from '@/types/flood';

export default function Alerts() {
  const { alerts, language } = useAppStore();
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all');

  const filteredAlerts = useMemo(() => {
    return riskFilter === 'all'
      ? alerts
      : alerts.filter(alert => alert.riskLevel === riskFilter);
  }, [alerts, riskFilter]);

  return (
    <div className="container max-w-3xl py-8 px-4 space-y-4">
      <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
        <Bell className="w-6 h-6 text-primary" />
        {t('nav.alerts', language)}
      </h1>
      <p className="text-sm text-muted-foreground">Recent flood alerts and warnings sent to registered users.</p>
      <div className="flex flex-wrap gap-2">
        {(['all', 'yellow', 'orange', 'red'] as const).map(level => (
          <button
            key={level}
            type="button"
            onClick={() => setRiskFilter(level)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              riskFilter === level
                ? 'bg-primary text-primary-foreground'
                : 'bg-card text-muted-foreground border border-border hover:text-foreground'
            }`}
          >
            {level === 'all' ? 'All alerts' : level.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {filteredAlerts.map(alert => (
          <AlertCard key={alert.id} alert={alert} />
        ))}
        {!filteredAlerts.length && (
          <div className="rounded-lg border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
            No alerts match the selected filter.
          </div>
        )}
      </div>
    </div>
  );
}
