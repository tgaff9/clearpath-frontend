'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'

const PAYERS = ['UnitedHealthcare', 'Blue Cross Blue Shield', 'Aetna', 'Cigna', 'CVS Caremark', 'Humana', 'Molina Healthcare', 'Centene']
const DRUGS = [
  'Humira (adalimumab)',
  'Stelara (ustekinumab)',
  'Entyvio (vedolizumab)',
  'Skyrizi (risankizumab)',
  'Rinvoq (upadacitinib)',
  'Tremfya (guselkumab)',
  'Remicade (infliximab)',
  'Simponi (golimumab)',
  'Cimzia (certolizumab)',
  'Tysabri (natalizumab)',
]

export default function NewCasePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    patientName: '',
    patientDob: '',
    memberId: '',
    payer: '',
    drug: '',
    diagnosisCodes: '',
    physician: '',
    priority: 'routine',
    notes: '',
  })

  function update(field: string, val: string) {
    setForm((f) => ({ ...f, [field]: val }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    // TODO: POST to API
    await new Promise((r) => setTimeout(r, 1200))
    router.push('/case-queue')
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/case-queue" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ArrowLeft size={14} /> Back to Case Queue
        </Link>
        <h1>New PA Request</h1>
        <p className="mt-1 text-sm text-gray-500">Complete all required fields to initiate a prior authorization.</p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl">
        {/* Patient info */}
        <div className="card p-6 mb-5">
          <h3 className="mb-4">Patient Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Patient Full Name *</label>
              <input required value={form.patientName} onChange={(e) => update('patientName', e.target.value)} className="input" placeholder="Jane Smith" />
            </div>
            <div>
              <label className="label">Date of Birth *</label>
              <input required type="date" value={form.patientDob} onChange={(e) => update('patientDob', e.target.value)} className="input" />
            </div>
            <div>
              <label className="label">Member ID *</label>
              <input required value={form.memberId} onChange={(e) => update('memberId', e.target.value)} className="input" placeholder="ABC1234567" />
            </div>
          </div>
        </div>

        {/* Insurance & Drug */}
        <div className="card p-6 mb-5">
          <h3 className="mb-4">Insurance & Medication</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Payer / Insurance *</label>
              <select required value={form.payer} onChange={(e) => update('payer', e.target.value)} className="input">
                <option value="">Select payer...</option>
                {PAYERS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Drug / Biologic *</label>
              <select required value={form.drug} onChange={(e) => update('drug', e.target.value)} className="input">
                <option value="">Select medication...</option>
                {DRUGS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">ICD-10 Diagnosis Codes *</label>
              <input required value={form.diagnosisCodes} onChange={(e) => update('diagnosisCodes', e.target.value)} className="input" placeholder="K50.10, K50.80 (comma separated)" />
            </div>
          </div>
        </div>

        {/* Clinical */}
        <div className="card p-6 mb-5">
          <h3 className="mb-4">Clinical Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Prescribing Physician *</label>
              <input required value={form.physician} onChange={(e) => update('physician', e.target.value)} className="input" placeholder="Dr. Jane Smith" />
            </div>
            <div>
              <label className="label">Priority</label>
              <select value={form.priority} onChange={(e) => update('priority', e.target.value)} className="input">
                <option value="routine">Routine</option>
                <option value="urgent">Urgent</option>
                <option value="stat">STAT</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Clinical Notes</label>
              <textarea value={form.notes} onChange={(e) => update('notes', e.target.value)} rows={4} className="input resize-none" placeholder="Patient history, prior treatment failures, clinical justification..." />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? <><Loader2 size={15} className="animate-spin" /> Creating case...</> : <><Save size={15} /> Create PA Case</>}
          </button>
          <Link href="/case-queue" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
