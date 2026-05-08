import { cn } from '@/lib/utils'
import type { CaseStatus } from '@/types/database'

const statusConfig: Record<CaseStatus, { label: string; className: string }> = {
  pending:        { label: 'Pending',         className: 'bg-gray-100 text-gray-700' },
  submitted:      { label: 'Submitted',       className: 'bg-blue-100 text-blue-700' },
  under_review:   { label: 'Under Review',    className: 'bg-yellow-100 text-yellow-700' },
  approved:       { label: 'Approved',        className: 'bg-green-100 text-green-700' },
  denied:         { label: 'Denied',          className: 'bg-red-100 text-red-700' },
  appealed:       { label: 'Appealed',        className: 'bg-purple-100 text-purple-700' },
  appeal_approved:{ label: 'Appeal Approved', className: 'bg-green-100 text-green-800' },
  appeal_denied:  { label: 'Appeal Denied',   className: 'bg-red-100 text-red-800' },
  withdrawn:      { label: 'Withdrawn',       className: 'bg-gray-100 text-gray-500' },
}

interface StatusBadgeProps {
  status: CaseStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] ?? { label: status, className: 'bg-gray-100 text-gray-700' }
  return (
    <span className={cn('badge', config.className, className)}>
      {config.label}
    </span>
  )
}
