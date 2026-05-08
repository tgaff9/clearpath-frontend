'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Send, Loader2, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

const drugs = [
  { name: 'Infliximab (Remicade)',  code: 'J1745' },
  { name: 'Adalimumab (Humira)',    code: 'J0135' },
  { name: 'Ustekinumab (Stelara)',  code: 'J3357' },
  { name: 'Vedolizumab (Entyvio)',  code: 'J3380' },
  { name: 'Risankizumab (Skyrizi)', code: 'J2327' },
  { name: 'Guselkumab (Tremfya)',   code: 'J1628' },
]

const payers = [
  'UnitedHealthcare', 'Anthem BCBS', 'Aetna', 'Cigna', 'Humana',
  'Centene', 'Molina', 'Kaiser Permanente', 'Health Net', 'Medicaid',
]

const diagnoses = [
  'K50.90 — Crohn\'s Disease', 'K51.90 — Ulcerative Colitis',
  'K50.00 — Crohn\'s, Small Intestine', 'K51.00 — UC, Pancolitis',
]

export default function PASubmissionPage() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    patient_name: '',
    patient_dob: '',
    patient_member_id: '',
    drug_name: '',
    drug_code: '',
    payer_name: '',
    diagnosis_codes: [] as string[],
    prescribing_physician: '',
    priority: 'routine' as string,
    notes: '',
  })

  function update(field: string, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setSubmitted(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    const caseNum = `CP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
    const deadline = new Date()
    deadline.setDate(deadline.getDate() + (form.priority === 'stat' ? 1 : form.priority === 'urgent' ? 5 : 15))

    const { error } = await (supabase.from('pa_cases') as any).insert({
      case_number: caseNum,
      patient_name: form.patient_name,
      patient_dob: form.patient_dob,
      patient_member_id: form.patient_member_id,
      drug_name: form.drug_name,
      drug_code: form.drug_code,
      payer_name: form.payer_name,
      diagnosis_codes: form.diagnosis_codes,
      prescribing_physician: form.prescribing_physician,
      priority: form.priority,
      status: 'pending',
      sla_deadline: deadline.toISOString(),
      notes: form.notes,
    })

    setSubmitting(false)
    if (error) {
      alert('Error: ' + error.message)
    } else {
      setSubmitted(true)
      setTimeout(() => router.push('/pa-tracker'), 1500)
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">PA Submitted Successfully</h2>
        <p className="text-gray-500">Redirecting to PA Tracker...</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl">
      <div className="page-header">
        <div>
          <Link href="/dashboard" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Link>
          <h1>New Prior Authorization</h1>
          <p className="text-sm text-gray-500 mt-1">Submit a new prior authorization request for an IBD biologic</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Patient Info */}
        <div className="card p-6">
          <h3 className="section-title">Patient Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Patient Name *</label>
              <input className="input" required placeholder="Full legal name"
                value={form.patient_name} onChange={(e) => update('patient_name', e.target.value)} />
            </div>
            <div>
              <label className="label">Date of Birth *</label>
              <input className="input" type="date" required
                value={form.patient_dob} onChange={(e) => update('patient_dob', e.target.value)} />
            </div>
            <div>
              <label className="label">Member ID *</label>
              <input className="input" required placeholder="Insurance member ID"
                value={form.patient_member_id} onChange={(e) => update('patient_member_id', e.target.value)} />
            </div>
            <div>
              <label className="label">Prescribing Physician *</label>
              <input className="input" required placeholder="Dr. Name"
                value={form.prescribing_physician} onChange={(e) => update('prescribing_physician', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Drug & Payer */}
        <div className="card p-6">
          <h3 className="section-title">Drug &amp; Payer</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Drug *</label>
              <select className="input" required
                value={form.drug_name}
                onChange={(e) => {
                  const drug = drugs.find((d) => d.name === e.target.value)
                  update('drug_name', e.target.value)
                  update('drug_code', drug?.code ?? '')
                }}>
                <option value="">Select drug...</option>
                {drugs.map((d) => (
                  <option key={d.code} value={d.name}>{d.name} ({d.code})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Payer *</label>
              <select className="input" required
                value={form.payer_name}
                onChange={(e) => update('payer_name', e.target.value)}>
                <option value="">Select payer...</option>
                {payers.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Clinical Criteria */}
        <div className="card p-6">
          <h3 className="section-title">Clinical Criteria</h3>
          <div className="space-y-3">
            <div>
              <label className="label">Diagnosis Codes *</label>
              <div className="space-y-2">
                {diagnoses.map((diag) => (
                  <label key={diag} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded border-gray-300"
                      checked={form.diagnosis_codes.includes(diag)}
                      onChange={(e) => {
                        const codes = e.target.checked
                          ? [...form.diagnosis_codes, diag]
                          : form.diagnosis_codes.filter((d) => d !== diag)
                        update('diagnosis_codes', codes)
                      }} />
                    <span className="text-sm text-gray-700">{diag}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input w-48"
                value={form.priority}
                onChange={(e) => update('priority', e.target.value)}>
                <option value="routine">Routine (15 days)</option>
                <option value="urgent">Urgent (5 days)</option>
                <option value="stat">STAT (24 hours)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="card p-6">
          <h3 className="section-title">Clinical Notes</h3>
          <textarea className="input min-h-[120px]" placeholder="Relevant clinical history, prior treatments, lab results..."
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)} />
        </div>

        {/* Submit */}
        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {submitting ? 'Submitting...' : 'Submit Prior Authorization'}
          </button>
          <Link href="/dashboard" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
