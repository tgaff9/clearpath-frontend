'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { Search, TrendingUp, Clock, CheckCircle2, XCircle, ChevronDown, ChevronRight, AlertTriangle, Database } from 'lucide-react'
import type { PayerCriteria } from '@/types/database'

const MOCK_PAYERS: PayerCriteria[] = [
  {
    id: '1', payer_id: 'uhc', payer_name: 'UnitedHealthcare',
    drug_name: 'Stelara (ustekinumab)', drug_code: 'J3357',
    criteria_version: 'v2024.Q1', step_therapy_required: true,
    step_therapy_drugs: ['Methotrexate (≥3mo)', 'Azathioprine (≥3mo)', 'One TNF inhibitor (≥3mo)'],
    lab_requirements: ['CRP or ESR within 6 months', 'Colonoscopy within 12 months', 'TB screen (QuantiFERON)', 'Hepatitis B panel'],
    clinical_requirements: ['Moderate-to-severe Crohn\'s disease (CDAI ≥220)', 'Documented biologic candidacy', 'Physician attestation of medical necessity'],
    approval_rate: 72,
    avg_turnaround_days: 4.1,
    common_denial_reasons: ['Incomplete step therapy documentation', 'Missing TB screening', 'Insufficient disease severity documentation'],
    decision_tree: {},
    updated_at: '2024-04-15T00:00:00Z',
  },
  {
    id: '2', payer_id: 'bcbs', payer_name: 'Blue Cross Blue Shield',
    drug_name: 'Humira (adalimumab)', drug_code: 'J0135',
    criteria_version: 'v2024.Q2', step_therapy_required: true,
    step_therapy_drugs: ['Mesalamine (≥3mo for UC)', '6-MP or AZA (≥3mo)'],
    lab_requirements: ['CBC within 3 months', 'LFTs within 3 months', 'TB screen', 'Colonoscopy within 18 months'],
    clinical_requirements: ['Moderate-to-severe UC (Mayo ≥6) or CD (CDAI ≥220)', 'Failure of conventional therapy', 'GI specialist attestation'],
    approval_rate: 81,
    avg_turnaround_days: 3.2,
    common_denial_reasons: ['Step therapy not met', 'Incomplete lab work', 'Non-formulary alternative available'],
    decision_tree: {},
    updated_at: '2024-04-10T00:00:00Z',
  },
  {
    id: '3', payer_id: 'aetna', payer_name: 'Aetna',
    drug_name: 'Entyvio (vedolizumab)', drug_code: 'J3380',
    criteria_version: 'v2024.Q1', step_therapy_required: true,
    step_therapy_drugs: ['Corticosteroids (acute)', 'Aminosalicylate (≥3mo)', 'Immunomodulator (≥3mo)', 'TNF inhibitor (≥6mo)'],
    lab_requirements: ['CRP within 6 months', 'Fecal calprotectin', 'TB screen', 'MRI or CT enterography (CD)'],
    clinical_requirements: ['Inadequate response to TNF inhibitor', 'Moderate-to-severe IBD', 'Documented intolerance to prior biologics'],
    approval_rate: 58,
    avg_turnaround_days: 6.8,
    common_denial_reasons: ['Prior TNF inhibitor required', 'Inadequate step therapy documentation', 'Missing fecal calprotectin'],
    decision_tree: {},
    updated_at: '2024-03-28T00:00:00Z',
  },
  {
    id: '4', payer_id: 'cigna', payer_name: 'Cigna',
    drug_name: 'Skyrizi (risankizumab)', drug_code: 'J3490',
    criteria_version: 'v2024.Q1', step_therapy_required: true,
    step_therapy_drugs: ['Immunomodulator (≥3mo)', 'TNF inhibitor (≥6mo)', 'Vedolizumab (≥6mo) if applicable'],
    lab_requirements: ['TB screen (within 12mo)', 'Hepatitis B/C panel', 'CBC, CMP within 6mo'],
    clinical_requirements: ['Moderate-to-severe CD', 'Failed ≥2 prior biologics', 'Endoscopic confirmation of active disease'],
    approval_rate: 63,
    avg_turnaround_days: 5.4,
    common_denial_reasons: ['Insufficient prior biologic failure documentation', 'Missing endoscopy report', 'Step therapy gap'],
    decision_tree: {},
    updated_at: '2024-04-01T00:00:00Z',
  },
  {
    id: '5', payer_id: 'cvs', payer_name: 'CVS Caremark',
    drug_name: 'Rinvoq (upadacitinib)', drug_code: 'J3490',
    criteria_version: 'v2024.Q2', step_therapy_required: true,
    step_therapy_drugs: ['Corticosteroid trial', 'Mesalamine (≥4mo for UC)', 'TNF inhibitor (≥6mo)'],
    lab_requirements: ['CBC, LFTs', 'Lipid panel', 'TB screen', 'Hepatitis B panel', 'Pregnancy test (if applicable)'],
    clinical_requirements: ['Moderate-to-severe UC', 'Failed or intolerant to TNF inhibitor', 'No active serious infection', 'No history of DVT/PE (relative)'],
    approval_rate: 67,
    avg_turnaround_days: 4.9,
    common_denial_reasons: ['Missing lipid panel', 'Incomplete TNF failure docs', 'Black box warning contraindications not addressed'],
    decision_tree: {},
    updated_at: '2024-04-20T00:00:00Z',
  },
]

function ApprovalBadge({ rate }: { rate: number }) {
  const color = rate >= 75 ? 'text-green-700 bg-green-100' : rate >= 60 ? 'text-yellow-700 bg-yellow-100' : 'text-red-700 bg-red-100'
  return <span className={`badge ${color}`}>{rate}% approval</span>
}

function PayerCard({ criteria }: { criteria: PayerCriteria }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="card">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 p-5 text-left hover:bg-gray-50 transition-colors rounded-xl"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h3 className="text-sm font-semibold text-gray-900">{criteria.payer_name}</h3>
            <ApprovalBadge rate={criteria.approval_rate} />
            <span className="text-xs text-gray-400 font-mono">{criteria.criteria_version}</span>
          </div>
          <p className="text-sm text-gray-600">{criteria.drug_name} · {criteria.drug_code}</p>
        </div>
        <div className="flex items-center gap-5 shrink-0">
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{criteria.avg_turnaround_days}d</p>
            <p className="text-xs text-gray-400">Avg turnaround</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{criteria.step_therapy_drugs.length}</p>
            <p className="text-xs text-gray-400">Step therapy</p>
          </div>
          {expanded ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronRight size={16} className="text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 border-t border-gray-100 pt-4 grid grid-cols-2 gap-5">
          {/* Step Therapy */}
          <div>
            <p className="section-title">Step Therapy Required</p>
            <ol className="space-y-1.5">
              {criteria.step_therapy_drugs.map((drug, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="flex items-center justify-center w-5 h-5 bg-brand-100 text-brand-700 rounded-full text-xs font-bold shrink-0 mt-0.5">{i + 1}</span>
                  <span className="text-gray-700">{drug}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Lab Requirements */}
          <div>
            <p className="section-title">Lab Requirements</p>
            <ul className="space-y-1.5">
              {criteria.lab_requirements.map((lab, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 size={14} className="text-green-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700">{lab}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Clinical Requirements */}
          <div>
            <p className="section-title">Clinical Requirements</p>
            <ul className="space-y-1.5">
              {criteria.clinical_requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 size={14} className="text-blue-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700">{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Denial Patterns */}
          <div>
            <p className="section-title">Common Denial Reasons</p>
            <ul className="space-y-1.5">
              {criteria.common_denial_reasons.map((reason, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <XCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
                  <span className="text-gray-700">{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

export default function PayerIntelligencePage() {
  const [search, setSearch] = useState('')
  const [payerFilter, setPayerFilter] = useState('all')

  const payers = ['all', 'uhc', 'bcbs', 'aetna', 'cigna', 'cvs']
  const payerLabels: Record<string, string> = { all: 'All Payers', uhc: 'UHC', bcbs: 'BCBS', aetna: 'Aetna', cigna: 'Cigna', cvs: 'CVS' }

  const filtered = MOCK_PAYERS.filter((p) => {
    const q = search.toLowerCase()
    const matchSearch = !q || p.payer_name.toLowerCase().includes(q) || p.drug_name.toLowerCase().includes(q)
    const matchPayer = payerFilter === 'all' || p.payer_id === payerFilter
    return matchSearch && matchPayer
  })

  const avgApproval = Math.round(MOCK_PAYERS.reduce((a, p) => a + p.approval_rate, 0) / MOCK_PAYERS.length)
  const avgTurnaround = (MOCK_PAYERS.reduce((a, p) => a + p.avg_turnaround_days, 0) / MOCK_PAYERS.length).toFixed(1)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Payer Intelligence</h1>
          <p className="mt-1 text-sm text-gray-500">
            Step-therapy requirements, lab criteria, and approval patterns for IBD biologics
          </p>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 bg-brand-50 rounded-lg"><Database size={16} className="text-brand-600" /></div>
          <div><p className="text-xl font-bold text-gray-900">{MOCK_PAYERS.length}</p><p className="text-xs text-gray-500">Payer profiles</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 bg-green-50 rounded-lg"><TrendingUp size={16} className="text-green-600" /></div>
          <div><p className="text-xl font-bold text-gray-900">{avgApproval}%</p><p className="text-xs text-gray-500">Avg approval rate</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg"><Clock size={16} className="text-blue-600" /></div>
          <div><p className="text-xl font-bold text-gray-900">{avgTurnaround}d</p><p className="text-xs text-gray-500">Avg turnaround</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 bg-yellow-50 rounded-lg"><AlertTriangle size={16} className="text-yellow-600" /></div>
          <div><p className="text-xl font-bold text-gray-900">3</p><p className="text-xs text-gray-500">Criteria updated this week</p></div>
        </div>
      </div>

      {/* Search & filter */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search payer or drug..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9 py-2 text-sm"
          />
        </div>
        <div className="flex gap-1.5">
          {payers.map((p) => (
            <button
              key={p}
              onClick={() => setPayerFilter(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${payerFilter === p ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {payerLabels[p]}
            </button>
          ))}
        </div>
      </div>

      {/* Payer cards */}
      <div className="space-y-3">
        {filtered.map((p) => <PayerCard key={p.id} criteria={p} />)}
        {filtered.length === 0 && (
          <div className="card p-16 text-center">
            <Database size={32} className="text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">No payer criteria found.</p>
          </div>
        )}
      </div>
    </div>
  )
}
