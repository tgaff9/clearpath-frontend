'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'
import {
  FileText, Plus, CheckCircle2, XCircle, Clock, Loader2,
  Eye, Send, AlertCircle, Sparkles,
} from 'lucide-react'

interface AppealRecord {
  id: string
  caseNumber: string
  patientName: string
  payer: string
  drug: string
  level: number
  status: 'draft' | 'pending_review' | 'submitted' | 'approved' | 'denied'
  aiGenerated: boolean
  createdAt: string
}

const MOCK_APPEALS: AppealRecord[] = [
  { id: '1', caseNumber: 'CP-2024-0887', patientName: 'Maria Gonzalez', payer: 'Aetna', drug: 'Entyvio', level: 1, status: 'submitted', aiGenerated: true, createdAt: '2024-05-01T10:00:00Z' },
  { id: '2', caseNumber: 'CP-2024-0880', patientName: 'Jennifer Walsh', payer: 'Cigna', drug: 'Rinvoq', level: 1, status: 'pending_review', aiGenerated: true, createdAt: '2024-04-30T14:00:00Z' },
  { id: '3', caseNumber: 'CP-2024-0871', patientName: 'Thomas Reed', payer: 'UHC', drug: 'Humira', level: 2, status: 'approved', aiGenerated: false, createdAt: '2024-04-25T09:00:00Z' },
  { id: '4', caseNumber: 'CP-2024-0865', patientName: 'Nancy Kim', payer: 'BCBS', drug: 'Stelara', level: 1, status: 'denied', aiGenerated: true, createdAt: '2024-04-20T11:00:00Z' },
  { id: '5', caseNumber: 'CP-2024-0901', patientName: 'Alex Rivera', payer: 'Aetna', drug: 'Skyrizi', level: 1, status: 'draft', aiGenerated: true, createdAt: '2024-05-02T08:00:00Z' },
]

const statusConfig = {
  draft:          { label: 'Draft',          icon: Clock,         cls: 'bg-gray-100 text-gray-700' },
  pending_review: { label: 'Pending Review', icon: AlertCircle,   cls: 'bg-yellow-100 text-yellow-700' },
  submitted:      { label: 'Submitted',      icon: Send,          cls: 'bg-blue-100 text-blue-700' },
  approved:       { label: 'Approved',       icon: CheckCircle2,  cls: 'bg-green-100 text-green-700' },
  denied:         { label: 'Denied',         icon: XCircle,       cls: 'bg-red-100 text-red-700' },
}

export default function AppealsPage() {
  const [generating, setGenerating] = useState(false)
  const [filter, setFilter] = useState<string>('all')

  const filters = ['all', 'draft', 'pending_review', 'submitted', 'approved', 'denied']
  const filterLabels: Record<string, string> = {
    all: 'All', draft: 'Draft', pending_review: 'Pending Review',
    submitted: 'Submitted', approved: 'Approved', denied: 'Denied',
  }

  const filtered = MOCK_APPEALS.filter((a) => filter === 'all' || a.status === filter)

  const stats = {
    total: MOCK_APPEALS.length,
    approved: MOCK_APPEALS.filter((a) => a.status === 'approved').length,
    pending: MOCK_APPEALS.filter((a) => ['draft', 'pending_review', 'submitted'].includes(a.status)).length,
    successRate: Math.round((MOCK_APPEALS.filter((a) => a.status === 'approved').length / MOCK_APPEALS.filter((a) => ['approved', 'denied'].includes(a.status)).length) * 100),
  }

  async function handleGenerate() {
    setGenerating(true)
    await new Promise((r) => setTimeout(r, 2000))
    setGenerating(false)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Appeals</h1>
          <p className="mt-1 text-sm text-gray-500">AI-generated appeal letters with human review gate</p>
        </div>
        <Link href="/appeals/new" className="btn-primary">
          <Plus size={16} /> New Appeal Letter
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 bg-brand-50 rounded-lg"><FileText size={16} className="text-brand-600" /></div>
          <div><p className="text-xl font-bold">{stats.total}</p><p className="text-xs text-gray-500">Total appeals</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 bg-green-50 rounded-lg"><CheckCircle2 size={16} className="text-green-600" /></div>
          <div><p className="text-xl font-bold">{stats.approved}</p><p className="text-xs text-gray-500">Approved</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 bg-yellow-50 rounded-lg"><Clock size={16} className="text-yellow-600" /></div>
          <div><p className="text-xl font-bold">{stats.pending}</p><p className="text-xs text-gray-500">In progress</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 bg-purple-50 rounded-lg"><Sparkles size={16} className="text-purple-600" /></div>
          <div><p className="text-xl font-bold">{stats.successRate}%</p><p className="text-xs text-gray-500">Win rate</p></div>
        </div>
      </div>

      {/* AI Generate CTA */}
      <div className="card p-5 mb-6 bg-gradient-to-r from-brand-50 to-purple-50 border-brand-100">
        <div className="flex items-center justify-between">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-brand-100 rounded-lg shrink-0">
              <Sparkles size={18} className="text-brand-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">AI Appeal Letter Generator</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                GPT-4o generates a medically-precise, payer-specific appeal letter from case data.
                All letters require human review before submission. PHI is automatically de-identified during AI processing.
              </p>
            </div>
          </div>
          <button onClick={handleGenerate} disabled={generating} className="btn-primary shrink-0 ml-4">
            {generating
              ? <><Loader2 size={15} className="animate-spin" /> Generating...</>
              : <><Sparkles size={15} /> Generate with AI</>}
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 mb-4">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === f ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {filterLabels[f]}
          </button>
        ))}
      </div>

      {/* Appeals table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Case</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Patient</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Payer / Drug</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Level</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Source</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((appeal) => {
                const sc = statusConfig[appeal.status]
                const Icon = sc.icon
                return (
                  <tr key={appeal.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{appeal.caseNumber}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{appeal.patientName}</td>
                    <td className="px-4 py-3">
                      <p className="text-gray-900">{appeal.payer}</p>
                      <p className="text-xs text-gray-400">{appeal.drug}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="badge bg-gray-100 text-gray-700">Level {appeal.level}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${sc.cls} inline-flex items-center gap-1`}>
                        <Icon size={10} />{sc.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {appeal.aiGenerated
                        ? <span className="badge bg-purple-100 text-purple-700 inline-flex items-center gap-1"><Sparkles size={10} />AI</span>
                        : <span className="badge bg-gray-100 text-gray-600">Manual</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/appeals/${appeal.id}`} className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
                          <Eye size={14} />
                        </Link>
                        {['draft', 'pending_review'].includes(appeal.status) && (
                          <button className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                            <Send size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center text-sm text-gray-400">No appeals found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
