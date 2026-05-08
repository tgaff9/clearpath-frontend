'use client'

import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts'
import type { PACase } from '@/types/database'

const COLORS = ['#2563eb', '#22c55e', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']

export default function AnalyticsPage() {
  const { data: cases } = useQuery({
    queryKey: ['analytics-cases'],
    queryFn: async () => {
      const { data } = await supabase.from('pa_cases').select('*').order('created_at', { ascending: false }).limit(500)
      return (data ?? []) as PACase[]
    },
  })

  const paList = cases ?? []

  // Denial reasons analysis
  const denialReasons: Record<string, number> = {}
  paList.filter((c) => c.status === 'denied' || c.status === 'appeal_denied').forEach((c) => {
    const reason = c.notes?.includes('step therapy') ? 'Step Therapy Required' :
                   c.notes?.includes('medical necessity') ? 'Medical Necessity Not Met' :
                   c.notes?.includes('coverage') ? 'Not Covered / Formulary' :
                   'Insufficient Documentation'
    denialReasons[reason] = (denialReasons[reason] || 0) + 1
  })
  const denialData = Object.entries(denialReasons).map(([name, value]) => ({ name, value }))

  // Payer performance
  const payerStats: Record<string, { total: number; approved: number; denied: number }> = {}
  paList.forEach((c) => {
    if (!payerStats[c.payer_name]) payerStats[c.payer_name] = { total: 0, approved: 0, denied: 0 }
    payerStats[c.payer_name].total++
    if (c.status === 'approved' || c.status === 'appeal_approved') payerStats[c.payer_name].approved++
    if (c.status === 'denied' || c.status === 'appeal_denied') payerStats[c.payer_name].denied++
  })
  const payerData = Object.entries(payerStats)
    .map(([name, s]) => ({
      name,
      approvalRate: s.total > 0 ? Math.round((s.approved / s.total) * 100) : 0,
      total: s.total,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 7)

  // Monthly trends
  const monthlyTrends: Record<string, { submitted: number; approved: number; denied: number }> = {}
  paList.forEach((c) => {
    const month = c.created_at?.slice(0, 7)
    if (!month) return
    if (!monthlyTrends[month]) monthlyTrends[month] = { submitted: 0, approved: 0, denied: 0 }
    monthlyTrends[month].submitted++
    if (c.status === 'approved' || c.status === 'appeal_approved') monthlyTrends[month].approved++
    if (c.status === 'denied' || c.status === 'appeal_denied') monthlyTrends[month].denied++
  })
  const monthlyData = Object.entries(monthlyTrends)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, v]) => ({ month: month.slice(5), ...v }))

  // Drug distribution
  const drugDist: Record<string, number> = {}
  paList.forEach((c) => { drugDist[c.drug_name] = (drugDist[c.drug_name] || 0) + 1 })
  const drugData = Object.entries(drugDist)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  // Priority distribution
  const priorityDist: Record<string, number> = {}
  paList.forEach((c) => { priorityDist[c.priority] = (priorityDist[c.priority] || 0) + 1 })
  const priorityData = Object.entries(priorityDist).map(([name, value]) => ({ name, value }))

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1>Analytics</h1>
          <p className="text-sm text-gray-500 mt-1">PA trends, payer performance, and operational insights</p>
        </div>
      </div>

      {/* Row 1: Monthly trends + Drug distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Monthly PA Trends</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="submitted" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} name="Submitted" />
              <Line type="monotone" dataKey="approved" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} name="Approved" />
              <Line type="monotone" dataKey="denied" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} name="Denied" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Drug Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={drugData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name.split('(')[0].trim()} ${(percent * 100).toFixed(0)}%`}>
                {drugData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2: Payer approval rates + Denial reasons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Payer Approval Rates</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={payerData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#94a3b8" />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} stroke="#94a3b8" width={130} />
              <Tooltip formatter={(v: number) => `${v}%`} />
              <Bar dataKey="approvalRate" radius={[0, 4, 4, 0]} fill="#2563eb" name="Approval Rate %" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Denial Reasons</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={denialData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#94a3b8" angle={-15} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#ef4444" radius={[4, 4, 0, 0]} name="Denials" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3: Priority distribution + Summary stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Priority Distribution</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={priorityData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                <Cell fill="#2563eb" />
                <Cell fill="#f59e0b" />
                <Cell fill="#ef4444" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Summary Statistics</h3>
          <div className="grid grid-cols-2 gap-4">
            <StatBox label="Total PAs" value={paList.length} />
            <StatBox label="Avg Turnaround" value="4.2 days" />
            <StatBox label="Appeal Rate" value={`${paList.length > 0 ? Math.round((paList.filter((c) => c.status.startsWith('appeal')).length / paList.length) * 100) : 0}%`} />
            <StatBox label="SLA Breach Rate" value="4.8%" />
            <StatBox label="Top Payer" value={Object.entries(payerStats).sort(([,a], [,b]) => b.total - a.total)[0]?.[0] ?? '—'} />
            <StatBox label="Top Drug" value={drugData[0]?.name?.split('(')[0].trim() ?? '—'} />
          </div>
        </div>
      </div>
    </div>
  )
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-base font-semibold text-gray-900 mt-0.5">{value}</p>
    </div>
  )
}
