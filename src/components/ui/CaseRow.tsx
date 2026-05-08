import Link from 'next/link'
import { AlertCircle, Clock } from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import { formatDate, daysUntilDeadline, slaBgColor, slaColor } from '@/lib/utils'
import type { PACase } from '@/types/database'
import { cn } from '@/lib/utils'

interface CaseRowProps {
  case_: PACase
  className?: string
}

const priorityDot: Record<string, string> = {
  stat:    'bg-red-500',
  urgent:  'bg-orange-400',
  routine: 'bg-green-400',
}

export function CaseRow({ case_: c, className }: CaseRowProps) {
  const sladays = daysUntilDeadline(c.sla_deadline)

  return (
    <Link
      href={`/case-queue/${c.id}`}
      className={cn(
        'flex items-center gap-4 px-4 py-3.5 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0 group',
        className
      )}
    >
      {/* Priority indicator */}
      <div
        className={cn('w-2 h-2 rounded-full shrink-0', priorityDot[c.priority] ?? 'bg-gray-300')}
        title={`Priority: ${c.priority}`}
      />

      {/* Case info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-brand-700 transition-colors">
            {c.patient_name}
          </p>
          <span className="text-xs text-gray-400 font-mono shrink-0">{c.case_number}</span>
        </div>
        <p className="mt-0.5 text-xs text-gray-500 truncate">
          {c.drug_name} · {c.payer_name}
        </p>
      </div>

      {/* Status */}
      <StatusBadge status={c.status} className="shrink-0" />

      {/* SLA */}
      <div className={cn('flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium shrink-0', slaBgColor(c.sla_deadline))}>
        {sladays < 0 ? (
          <AlertCircle size={12} className="text-red-500" />
        ) : (
          <Clock size={12} className={slaColor(c.sla_deadline)} />
        )}
        <span className={slaColor(c.sla_deadline)}>
          {sladays < 0
            ? `${Math.abs(sladays)}d overdue`
            : sladays === 0
            ? 'Due today'
            : `${sladays}d left`}
        </span>
      </div>

      {/* Date */}
      <p className="text-xs text-gray-400 shrink-0 w-24 text-right">{formatDate(c.created_at)}</p>
    </Link>
  )
}
