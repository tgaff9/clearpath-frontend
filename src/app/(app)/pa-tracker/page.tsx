'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Search, Filter, ChevronDown, RefreshCw, FilePlus } from 'lucide-react'
import { cn, formatDate, formatRelative, daysUntilDeadline } from '@/lib/utils'
import Link from 'next/link'
import type { PACase } from '@/types/database'

const statusOptions = ['all', 'pending', 'submitted', 'under_review', 'approved', 'denied', 'appealed']
const payerOptions = ['all', 'UnitedHealthcare', 'Anthem BCBS', 'Aetna', 'Cigna', 'Humana', 'Centene', 'Molina']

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

export default function PATrackerPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [payerFilter, setPayerFilter] = useState('all')

  const { data: cases, isLoading, refetch } = useQuery({
    queryKey: ['pa-cases'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pa_cases')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500)
      if (error) throw error
      return data as PACase[]
    },
    refetchInterval: 30000,
  })

  const filtered = (cases ?? []).filter((c) => {
    if (statusFilter !== 'all' && c.status !== statusFilter) return false
    if (payerFilter !== 'all' && c.payer_name !== payerFilter) return false
    if (search) {
      const q = search.toLowerCase()
      return (
        c.case_number.toLowerCase().includes(q) ||
        c.patient_name.toLowerCase().includes(q) ||
        c.payer_name.toLowerCase().includes(q) ||
        c.drug_name.toLowerCase().includes(q)
      )
    }
    return true
  })

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h1>PA Tracker</h1>
          <p className="text-sm text-gray-500 mt-1">{filtered.length} prior authorization{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => refetch()} className="btn-secondary">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <Link href="/pa-submission" className="btn-primary">
            <FilePlus className="w-4 h-4" />
            New PA
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input pl-9" placeholder="Search by case #, patient, payer, drug..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input w-auto"
          value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          {statusOptions.filter((s) => s !== 'all').map((s) => (
            <option key={s} value={s}>{statusConfig[s]?.label ?? s}</option>
          ))}
        </select>
        <select className="input w-auto"
          value={payerFilter} onChange={(e) => setPayerFilter(e.target.value)}>
          {payerOptions.map((p) => <option key={p} value={p}>{p === 'all' ? 'All Payers' : p}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left bg-gray-50/50">
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">Case #</th>
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">Patient</th>
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">Drug</th>
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">Payer</th>
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">Status</th>
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">Priority</th>
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">SLA</th>
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const daysLeft = daysUntilDeadline(c.sla_deadline)
                  return (
                    <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="py-3 px-4 font-medium text-gray-900">{c.case_number}</td>
                      <td className="py-3 px-4 text-gray-700">{c.patient_name}</td>
                      <td className="py-3 px-4 text-gray-600">{c.drug_name}</td>
                      <td className="py-3 px-4 text-gray-600">{c.payer_name}</td>
                      <td className="py-3 px-4">
                        <span className={cn('badge', statusConfig[c.status]?.className ?? 'bg-gray-100 text-gray-700')}>
                          {statusConfig[c.status]?.label ?? c.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={cn('badge', 
                          c.priority === 'stat' ? 'bg-red-100 text-red-700' : 
                          c.priority === 'urgent' ? 'bg-orange-100 text-orange-700' : 
                          'bg-blue-100 text-blue-700')}>
                          {c.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={cn(
                          'text-xs font-medium',
                          daysLeft < 0 ? 'text-red-600' :
                          daysLeft <= 1 ? 'text-orange-500' :
                          daysLeft <= 3 ? 'text-yellow-600' :
                          'text-green-600'
                        )}>
                          {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-500">{formatRelative(c.submitted_at)}</td>
                    </tr>
                  )
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-gray-400">
                      No PA cases match your filters. <Link href="/pa-submission" className="text-brand-600 hover:underline">Submit a new PA</Link>.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
