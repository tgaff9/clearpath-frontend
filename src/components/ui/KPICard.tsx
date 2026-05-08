import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

interface KPICardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: LucideIcon
  trend?: { value: number; label: string }
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  className?: string
}

const variantStyles = {
  default: { icon: 'bg-gray-100 text-gray-600', accent: 'text-gray-900' },
  success: { icon: 'bg-green-100 text-green-600', accent: 'text-green-700' },
  warning: { icon: 'bg-yellow-100 text-yellow-600', accent: 'text-yellow-700' },
  danger:  { icon: 'bg-red-100 text-red-600',    accent: 'text-red-700' },
  info:    { icon: 'bg-brand-100 text-brand-600', accent: 'text-brand-700' },
}

export function KPICard({
  title, value, subtitle, icon: Icon, trend, variant = 'default', className,
}: KPICardProps) {
  const styles = variantStyles[variant]

  return (
    <div className={cn('card p-5 hover:shadow-card-hover transition-shadow', className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-500 truncate">{title}</p>
          <p className={cn('mt-1 text-2xl font-bold', styles.accent)}>{value}</p>
          {subtitle && <p className="mt-0.5 text-xs text-gray-400">{subtitle}</p>}
        </div>
        <div className={cn('flex items-center justify-center w-10 h-10 rounded-xl shrink-0 ml-3', styles.icon)}>
          <Icon size={20} strokeWidth={2} />
        </div>
      </div>
      {trend && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <span
            className={cn(
              'text-xs font-medium',
              trend.value >= 0 ? 'text-green-600' : 'text-red-500'
            )}
          >
            {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%
          </span>
          <span className="ml-1 text-xs text-gray-400">{trend.label}</span>
        </div>
      )}
    </div>
  )
}
