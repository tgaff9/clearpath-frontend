'use client'

import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { BarChart3, CheckCircle2, Clock, FilePlus, TrendingUp, XCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { cn, formatDate } from '@/lib/utils'
import Link from 'next/link'
import type { PACase } from '@/types/database'

export default function DashboardPage() {
  const { data: cases, isLoading } = useQuery({
    queryKey: ['dashboard-cases'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pa_cases')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200)
      if (error) throw error
      return data as PACase[]
    },
  })

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-xl" />
          ))}
        </div>
        <div className="h-80 bg-gray-100 rounded-xl" />
      </div>
    )
  }

  const paList = cases ?? []
  const total = paList.length
  const approved = paList.filter((c) => c.status === 'approved' || c.status === 'appeal_approved').length
  const denied = paList.filter((c) => c.status === 'denied' || c.status === 'appeal_denied').length
  const pending = paList.filter((c) => !['approved','appeal_approved','denied','appeal_denied','withdrawn'].includes(c.status)).length
  const approvalRate = total > 0 ? Math.round((approved / total) * 100) : 0

  // PA volume by day (last 30 days)
  const volumeByDay: Record<string, number> = {}
  const last30 = new Date()
  last30.setDate(last30.getDate() - 30)
  paList.forEach((c) => {
    const d = c.created_at?.slice(0, 10)
    if (d && new Date(d) >= last30) {
      volumeByDay[d] = (volumeByDay[d] || 0) + 1
    }
  })
  const volumeData = Object.entries(volumeByDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date: date.slice(5), count }))

  // Status breakdown
  const statusCount: Record<string, number> = {}
  paList.forEach((c) => { statusCount[c.status] = (statusCount[c.status] || 0) + 1 })
  const statusData = [
    { name: 'Approved', value: statusCount.approved ?? 0, color: '#22c55e' },
    { name: 'Denied',   value: statusCount.denied ?? 0,   color: '#ef4444' },
    { name: 'Pending',  value: statusCount.pending ?? 0,  color: '#f59e0b' },
    { name: 'Submitted',value: statusCount.submitted ?? 0,color: '#3b82f6' },
    { name: 'Review',   value: statusCount.under_review ?? 0, color: '#8b5cf6' },
  ]

  // Revenue estimate ($50/PA)
  const revenue = total * 50

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Practice overview and performance metrics</p>
        </div>
        <Link href="/pa-submission" className="btn-primary">
          <FilePlus className="w-4 h-4" />
          New PA
        </Link>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI label="Total PAs" value={total} icon={BarChart3} color="text-brand-600" bg="bg-brand-50" />
        <KPI label="Approval Rate" value={`${approvalRate}%`} icon={TrendingUp} color="text-green-600" bg="bg-green-50" />
        <KPI label="Approved" value={approved} icon={CheckCircle2} color="text-emerald-600" bg="bg-emerald-50" />
        <KPI label="Denied" value={denied} icon={XCircle} color="text-red-600" bg="bg-red-50" />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KPI label="Pending" value={pending} icon={Clock} color="text-amber-600" bg="bg-amber-50" compact />
        <KPI label="Revenue (est)" value={`$${revenue.toLocaleString()}`} icon={TrendingUp} color="text-indigo-600" bg="bg-indigo-50" compact />
        <KPI label="Avg Turnaround" value="4.2d" icon={Clock} color="text-teal-600" bg="bg-teal-50" compact />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PA Volume Trend */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">PA Volume (Last 30 Days)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={volumeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#94a3b8" interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={statusData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 11 }} stroke="#94a3b8" />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} stroke="#94a3b8" width={70} />
              <Tooltip />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {statusData.map((entry, i) => (
                  <rect key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Cases */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Recent PA Cases</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left">
                <th className="pb-2 font-medium text-gray-500">Case #</th>
                <th className="pb-2 font-medium text-gray-500">Patient</th>
                <th className="pb-2 font-medium text-gray-500">Drug</th>
                <th className="pb-2 font-medium text-gray-500">Payer</th>
                <th className="pb-2 font-medium text-gray-500">Status</th>
                <th className="pb-2 font-medium text-gray-500">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {paList.slice(0, 10).map((c) => (
                <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-2.5 font-medium text-gray-900">{c.case_number}</td>
                  <td className="py-2.5 text-gray-600">{c.patient_name}</td>
                  <td className="py-2.5 text-gray-600">{c.drug_name}</td>
                  <td className="py-2.5 text-gray-600">{c.payer_name}</td>
                  <td className="py-2.5">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="py-2.5 text-gray-500">{formatDate(c.submitted_at)}</td>
                </tr>
              ))}
              {paList.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    No PA cases found. Create your first submission.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function KPI({ label, value, icon: Icon, color, bg, compact }: {
  label: string
  value: string | number
  icon: React.ElementType
  color: string
  bg: string
  compact?: boolean
}) {
  return (
    <div className={cn('card', compact ? 'p-4' : 'p-5')}>
      <div className="flex items-center justify-between">
        <div>
          <p className={cn('text-gray-500', compact ? 'text-xs' : 'text-sm')}>{label}</p>
          <p className={cn('font-semibold text-gray-900', compact ? 'text-lg mt-0.5' : 'text-2xl mt-1')}>{value}</p>
        </div>
        <div className={cn('flex items-center justify-center rounded-lg', bg, compact ? 'w-9 h-9' : 'w-10 h-10')}>
          <Icon className={cn(color, compact ? 'w-4 h-4' : 'w-5 h-5')} />
        </div>
      </div>
    </div>
  )
}

const statusConfig: Record<string, { label: string; className: string }> = {
  pending:         { label: 'Pending',          className: 'bg-gray-100 text-gray-700' },
  submitted:       { label: 'Submitted',        className: 'bg-blue-100 text-blue-700' },
  under_review:    { label: 'Under Review',     className: 'bg-yellow-100 text-yellow-700' },
  approved:        { label: 'Approved',         className: 'bg-green-100 text-green-700' },
  denied:          { label: 'Denied',           className: 'bg-red-100 text-red-700' },
  appealed:        { label: 'Appealed',         className: 'bg-purple-100 text-purple-700' },
  appeal_approved: { label: 'Appeal Approved',  className: 'bg-green-100 text-green-800' },
  appeal_denied:   { label: 'Appeal Denied',    className: 'bg-red-100 text-red-800' },
  withdrawn:       { label: 'Withdrawn',        className: 'bg-gray-100 text-gray-500' },
}

function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status] ?? { label: status, className: 'bg-gray-100 text-gray-700' }
  return (
    <span className={cn('badge', config.className)}>
      {config.label}
    </span>
  )
}
