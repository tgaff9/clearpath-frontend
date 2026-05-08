'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'
import {
  ClipboardList, Search, Filter, Plus, Clock,
  CheckCircle2, XCircle, AlertTriangle, RefreshCw,
} from 'lucide-react'
import { CaseRow } from '@/components/ui/CaseRow'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type { PACase, CaseStatus } from '@/types/database'

const ALL_CASES: PACase[] = [
  {
    id: '1', tenant_id: 't1', case_number: 'CP-2024-0891',
    patient_name: 'Sarah Mitchell', patient_dob: '1982-03-15',
    patient_member_id: 'UHC8821934', payer_id: 'uhc', payer_name: 'UnitedHealthcare',
    drug_name: 'Stelara (ustekinumab)', drug_code: 'J3357', diagnosis_codes: ['K50.10'],
    prescribing_physician: 'Dr. James Park', status: 'under_review', priority: 'urgent',
    submitted_at: '2024-05-01T09:00:00Z', decision_date: null,
    sla_deadline: new Date(Date.now() + 86400000).toISOString(),
    notes: 'Awaiting peer-to-peer review', created_at: '2024-05-01T08:30:00Z', updated_at: '2024-05-01T09:00:00Z',
  },
  {
    id: '2', tenant_id: 't1', case_number: 'CP-2024-0892',
    patient_name: 'Robert Chen', patient_dob: '1975-07-22',
    patient_member_id: 'BCBS4421109', payer_id: 'bcbs', payer_name: 'Blue Cross Blue Shield',
    drug_name: 'Humira (adalimumab)', drug_code: 'J0135', diagnosis_codes: ['K51.90'],
    prescribing_physician: 'Dr. Lisa Torres', status: 'pending', priority: 'routine',
    submitted_at: null, decision_date: null,
    sla_deadline: new Date(Date.now() + 3 * 86400000).toISOString(),
    notes: '', created_at: '2024-05-01T10:15:00Z', updated_at: '2024-05-01T10:15:00Z',
  },
  {
    id: '3', tenant_id: 't1', case_number: 'CP-2024-0887',
    patient_name: 'Maria Gonzalez', patient_dob: '1990-11-08',
    patient_member_id: 'AET9934521', payer_id: 'aetna', payer_name: 'Aetna',
    drug_name: 'Entyvio (vedolizumab)', drug_code: 'J3380', diagnosis_codes: ['K50.80'],
    prescribing_physician: 'Dr. James Park', status: 'denied', priority: 'stat',
    submitted_at: '2024-04-28T14:00:00Z', decision_date: '2024-04-30T11:00:00Z',
    sla_deadline: new Date(Date.now() - 86400000).toISOString(),
    notes: 'Step therapy not completed', created_at: '2024-04-28T13:00:00Z', updated_at: '2024-04-30T11:00:00Z',
  },
  {
    id: '4', tenant_id: 't1', case_number: 'CP-2024-0885',
    patient_name: 'David Thompson', patient_dob: '1968-05-30',
    patient_member_id: 'CVS7712340', payer_id: 'cvs', payer_name: 'CVS Caremark',
    drug_name: 'Skyrizi (risankizumab)', drug_code: 'J3490', diagnosis_codes: ['K50.10'],
    prescribing_physician: 'Dr. Lisa Torres', status: 'approved', priority: 'routine',
    submitted_at: '2024-04-26T09:00:00Z', decision_date: '2024-04-29T16:00:00Z',
    sla_deadline: new Date(Date.now() + 7 * 86400000).toISOString(),
    notes: '', created_at: '2024-04-26T08:00:00Z', updated_at: '2024-04-29T16:00:00Z',
  },
  {
    id: '5', tenant_id: 't1', case_number: 'CP-2024-0880',
    patient_name: 'Jennifer Walsh', patient_dob: '1955-12-01',
    patient_member_id: 'CIG5512988', payer_id: 'cigna', payer_name: 'Cigna',
    drug_name: 'Rinvoq (upadacitinib)', drug_code: 'J3490', diagnosis_codes: ['K50.10'],
    prescribing_physician: 'Dr. James Park', status: 'appealed', priority: 'urgent',
    submitted_at: '2024-04-20T09:00:00Z', decision_date: '2024-04-25T11:00:00Z',
    sla_deadline: new Date(Date.now() + 2 * 86400000).toISOString(),
    notes: 'First-level appeal submitted', created_at: '2024-04-20T08:00:00Z', updated_at: '2024-04-25T12:00:00Z',
  },
  {
    id: '6', tenant_id: 't1', case_number: 'CP-2024-0875',
    patient_name: 'Marcus Johnson', patient_dob: '1988-08-19',
    patient_member_id: 'UHC9934877', payer_id: 'uhc', payer_name: 'UnitedHealthcare',
    drug_name: 'Tremfya (guselkumab)', drug_code: 'J3490', diagnosis_codes: ['K50.10'],
    prescribing_physician: 'Dr. Lisa Torres', status: 'submitted', priority: 'routine',
    submitted_at: '2024-04-29T14:00:00Z', decision_date: null,
    sla_deadline: new Date(Date.now() + 5 * 86400000).toISOString(),
    notes: '', created_at: '2024-04-29T13:00:00Z', updated_at: '2024-04-29T14:00:00Z',
  },
]

const STATUS_FILTERS: { label: string; value: CaseStatus | 'all' }[] = [
  { label: 'All Cases', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Submitted', value: 'submitted' },
  { label: 'Under Review', value: 'under_review' },
  { label: 'Approved', value: 'approved' },
  { label: 'Denied', value: 'denied' },
  { label: 'Appealed', value: 'appealed' },
]

export default function CaseQueuePage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'all'>('all')

  const filtered = ALL_CASES.filter((c) => {
    const matchSearch =
      !search ||
      c.patient_name.toLowerCase().includes(search.toLowerCase()) ||
      c.case_number.toLowerCase().includes(search.toLowerCase()) ||
      c.drug_name.toLowerCase().includes(search.toLowerCase()) ||
      c.payer_name.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || c.status === statusFilter
    return matchSearch && matchStatus
  })

  const counts = {
    pending: ALL_CASES.filter((c) => c.status === 'pending').length,
    under_review: ALL_CASES.filter((c) => c.status === 'under_review').length,
    approved: ALL_CASES.filter((c) => c.status === 'approved').length,
    denied: ALL_CASES.filter((c) => c.status === 'denied').length,
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Case Queue</h1>
          <p className="mt-1 text-sm text-gray-500">
            {ALL_CASES.length} total cases · {counts.pending} pending action
          </p>
        </div>
        <Link href="/case-queue/new" className="btn-primary">
          <Plus size={16} /> New PA Request
        </Link>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Pending', count: counts.pending, icon: Clock, color: 'text-blue-600 bg-blue-50' },
          { label: 'Under Review', count: counts.under_review, icon: RefreshCw, color: 'text-yellow-600 bg-yellow-50' },
          { label: 'Approved', count: counts.approved, icon: CheckCircle2, color: 'text-green-600 bg-green-50' },
          { label: 'Denied', count: counts.denied, icon: XCircle, color: 'text-red-600 bg-red-50' },
        ].map(({ label, count, icon: Icon, color }) => (
          <div key={label} className="card p-3 flex items-center gap-3">
            <div className={`p-2 rounded-lg ${color}`}>
              <Icon size={16} />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">{count}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="card mb-4">
        <div className="flex items-center gap-3 p-3 border-b border-gray-100">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by patient, case #, drug, or payer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-9 py-2 text-sm"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Filter size={14} className="text-gray-400" />
            <span className="text-xs text-gray-500 font-medium">Filter:</span>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {STATUS_FILTERS.map(({ label, value }) => (
              <button
                key={value}
                onClick={() => setStatusFilter(value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === value
                    ? 'bg-brand-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Case list */}
        <div>
          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <ClipboardList size={32} className="text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No cases match your filters.</p>
            </div>
          ) : (
            filtered.map((c) => <CaseRow key={c.id} case_={c} />)
          )}
        </div>

        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">
            Showing {filtered.length} of {ALL_CASES.length} cases
          </div>
        )}
      </div>
    </div>
  )
}
