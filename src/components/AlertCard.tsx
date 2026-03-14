import { Alert } from '@/types/flood';
import RiskBadge from './RiskBadge';
import { AlertTriangle, Clock, MapPin, Users } from 'lucide-react';

interface AlertCardProps {
  alert: Alert;
}

export default function AlertCard({ alert }: AlertCardProps) {
  const timeAgo = getTimeAgo(new Date(alert.sentAt));

  return (
    <div className="rounded-lg border border-border bg-card p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-risk-orange" />
          <span className="font-semibold text-card-foreground">{alert.stationName}</span>
        </div>
        <RiskBadge risk={alert.riskLevel} size="sm" pulse={alert.riskLevel === 'red'} />
      </div>
      <p className="text-sm text-card-foreground mb-3">{alert.message}</p>
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{alert.affectedArea}</span>
        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{alert.recipientCount.toLocaleString()} notified</span>
        <span className="uppercase tracking-wide">{alert.source}</span>
        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo}</span>
      </div>
    </div>
  );
}

function getTimeAgo(date: Date): string {
  const mins = Math.floor((Date.now() - date.getTime()) / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
