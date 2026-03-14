import { RiskLevel } from '@/types/flood';
import { getRiskLabel } from '@/utils/riskCalculator';
import { cn } from '@/lib/utils';

interface RiskBadgeProps {
  risk: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
}

const sizeClasses = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-3 py-1',
  lg: 'text-base px-4 py-1.5 font-semibold',
};

const riskBgClasses: Record<RiskLevel, string> = {
  green: 'bg-risk-green text-primary-foreground',
  yellow: 'bg-risk-yellow text-foreground',
  orange: 'bg-risk-orange text-primary-foreground',
  red: 'bg-risk-red text-primary-foreground',
};

export default function RiskBadge({ risk, size = 'md', pulse = false }: RiskBadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-full font-medium tracking-wide uppercase',
      sizeClasses[size],
      riskBgClasses[risk],
      pulse && risk === 'red' && 'pulse-alert'
    )}>
      {getRiskLabel(risk)}
    </span>
  );
}
