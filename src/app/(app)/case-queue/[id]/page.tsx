'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  ArrowLeft, Clock, User, Pill, Building2, FileText,
  Send, AlertTriangle, CheckCircle2, MessageSquare, Plus,
} from 'lucide-react'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatDate, formatDateTime, daysUntilDeadline, slaColor, slaBgColor } from '@/lib/utils'
import type { PACase } from '@/types/database'

const MOCK_CASE: PACase = {
  id: '1', tenant_id: 't1', case_number: 'CP-2024-0891',
  patient_name: 'Sarah Mitchell', patient_dob: '1982-03-15',
  patient_member_id: 'UHC8821934', payer_id: 'uhc', payer_name: 'UnitedHealthcare',
  drug_name: 'Stelara (ustekinumab)', drug_code: 'J3357', diagnosis_codes: ['K50.10', 'Z87.39'],
  prescribing_physician: 'Dr. James Park', status: 'under_review', priority: 'urgent',
  submitted_at: '2024-05-01T09:00:00Z', decision_date: null,
  sla_deadline: new Date(Date.now() + 86400000).toISOString(),
  notes: 'Awaiting peer-to-peer review. Patient has failed mesalamine and azathioprine. Biologic-naive for ustekinumab.',
  created_at: '2024-05-01T08:30:00Z', updated_at: '2024-05-01T09:00:00Z',
}

const MOCK_NOTES = [
  { id: '1', author: 'Jane Smith', role: 'PA Coordinator', content: 'Submitted to UHC portal. Reference #: UHC-PA-20240501-8821934', time: '2024-05-01T09:05:00Z' },
  { id: '2', author: 'Dr. James Park', role: 'Physician', content: 'Patient has moderate-to-severe Crohn\'s. Failed 5-ASA and immunomodulator. Requesting ustekinumab as first biologic.', time: '2024-05-01T08:45:00Z' },
]

export default function CaseDetailPage() {
  const params = useParams()
  const [note, setNote] = useState('')
  const [notes, setNotes] = useState(MOCK_NOTES)

  const c = MOCK_CASE // In production: fetch by params.id
  const sladays = daysUntilDeadline(c.sla_deadline)

  function addNote() {
    if (!note.trim()) return
    setNotes([
      { id: Date.now().toString(), author: 'You', role: 'PA Coordinator', content: note, time: new Date().toISOString() },
      ...notes,
    ])
    setNote('')
  }

  return (
    <div>
      {/* Back + Header */}
      <div className="mb-6">
        <Link href="/case-queue" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ArrowLeft size={14} /> Back to Case Queue
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1>{c.patient_name}</h1>
              <StatusBadge status={c.status} />
              <span className={`px-2 py-0.5 text-xs font-semibold rounded-full uppercase ${
                c.priority === 'stat' ? 'bg-red-100 text-red-700' :
                c.priority === 'urgent' ? 'bg-orange-100 text-orange-700' :
                'bg-gray-100 text-gray-600'
              }`}>{c.priority}</span>
            </div>
            <p className="text-sm text-gray-500 font-mono">{c.case_number}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/appeals/new?case=${c.id}`} className="btn-secondary text-sm">
              <FileText size={14} /> Generate Appeal
            </Link>
            <button className="btn-primary text-sm">
              <Send size={14} /> Submit to Payer
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main content */}
        <div className="col-span-2 space-y-5">
          {/* Patient & Drug Info */}
          <div className="card p-5">
            <h3 className="mb-4">Case Details</h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Patient Name</p>
                <p className="text-sm font-medium flex items-center gap-1.5"><User size={13} className="text-gray-400" />{c.patient_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Date of Birth</p>
                <p className="text-sm font-medium">{formatDate(c.patient_dob)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Member ID</p>
                <p className="text-sm font-mono font-medium">{c.patient_member_id}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Payer</p>
                <p className="text-sm font-medium flex items-center gap-1.5"><Building2 size={13} className="text-gray-400" />{c.payer_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Drug Name</p>
                <p className="text-sm font-medium flex items-center gap-1.5"><Pill size={13} className="text-gray-400" />{c.drug_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Drug Code (HCPCS)</p>
                <p className="text-sm font-mono font-medium">{c.drug_code}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Diagnosis Codes</p>
                <div className="flex gap-1.5 flex-wrap">
                  {c.diagnosis_codes.map((d) => (
                    <span key={d} className="px-2 py-0.5 bg-gray-100 rounded text-xs font-mono font-medium">{d}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Prescribing Physician</p>
                <p className="text-sm font-medium">{c.prescribing_physician}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Submitted</p>
                <p className="text-sm font-medium">{formatDateTime(c.submitted_at)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Decision Date</p>
                <p className="text-sm font-medium">{formatDateTime(c.decision_date)}</p>
              </div>
            </div>
          </div>

          {/* Clinical Notes */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3>Case Notes</h3>
            </div>

            {/* Add note */}
            <div className="mb-4">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a case note, update, or clinical detail..."
                rows={3}
                className="input resize-none text-sm"
              />
              <div className="flex justify-end mt-2">
                <button onClick={addNote} className="btn-primary text-xs py-1.5 px-3">
                  <Plus size={13} /> Add Note
                </button>
              </div>
            </div>

            {/* Notes list */}
            <div className="space-y-3">
              {notes.map((n) => (
                <div key={n.id} className="flex gap-3">
                  <div className="flex items-center justify-center w-7 h-7 bg-brand-100 text-brand-700 rounded-full text-xs font-bold shrink-0">
                    {n.author[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-baseline gap-2">
                      <p className="text-xs font-semibold text-gray-900">{n.author}</p>
                      <span className="text-xs text-gray-400">{n.role}</span>
                      <span className="text-xs text-gray-400 ml-auto">{formatDateTime(n.time)}</span>
                    </div>
                    <p className="mt-1 text-sm text-gray-700 leading-relaxed">{n.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* SLA */}
          <div className={`card p-4 border ${slaBgColor(c.sla_deadline)}`}>
            <div className="flex items-center gap-2 mb-2">
              <Clock size={14} className={slaColor(c.sla_deadline)} />
              <h3 className="text-sm">SLA Deadline</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {sladays < 0 ? `${Math.abs(sladays)}d overdue` : sladays === 0 ? 'Due today' : `${sladays} days`}
            </p>
            <p className="text-xs text-gray-500 mt-1">Deadline: {formatDate(c.sla_deadline)}</p>
            {sladays <= 1 && (
              <div className="flex items-center gap-1.5 mt-2">
                <AlertTriangle size={12} className="text-red-500" />
                <p className="text-xs text-red-600 font-medium">Action required immediately</p>
              </div>
            )}
          </div>

          {/* Status actions */}
          <div className="card p-4">
            <h3 className="text-sm mb-3">Update Status</h3>
            <div className="space-y-2">
              {(['submitted', 'approved', 'denied', 'appealed'] as const).map((s) => (
                <button
                  key={s}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium border border-gray-200 hover:bg-gray-50 transition-colors flex items-center justify-between"
                >
                  <StatusBadge status={s} />
                  <span className="text-gray-400">→</span>
                </button>
              ))}
            </div>
          </div>

          {/* Payer intelligence quick link */}
          <div className="card p-4 bg-brand-50 border-brand-100">
            <h3 className="text-sm text-brand-800 mb-2">Payer Intelligence</h3>
            <p className="text-xs text-brand-600 mb-3">
              UHC typically approves Stelara in 3–5 days when step therapy is documented.
            </p>
            <Link href={`/payer-intelligence?payer=uhc&drug=ustekinumab`} className="btn-primary text-xs py-1.5 w-full justify-center">
              View Full Criteria
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
