import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, differenceInDays } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null): string {
  if (!date) return '—'
  return format(new Date(date), 'MMM d, yyyy')
}

export function formatDateTime(date: string | Date | null): string {
  if (!date) return '—'
  return format(new Date(date), 'MMM d, yyyy h:mm a')
}

export function formatRelative(date: string | Date | null): string {
  if (!date) return '—'
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function daysUntilDeadline(deadline: string): number {
  return differenceInDays(new Date(deadline), new Date())
}

export function slaColor(deadline: string): string {
  const days = daysUntilDeadline(deadline)
  if (days < 0) return 'text-red-600'
  if (days <= 1) return 'text-orange-500'
  if (days <= 3) return 'text-yellow-600'
  return 'text-green-600'
}

export function slaBgColor(deadline: string): string {
  const days = daysUntilDeadline(deadline)
  if (days < 0) return 'bg-red-50 border-red-200'
  if (days <= 1) return 'bg-orange-50 border-orange-200'
  if (days <= 3) return 'bg-yellow-50 border-yellow-200'
  return 'bg-green-50 border-green-200'
}
