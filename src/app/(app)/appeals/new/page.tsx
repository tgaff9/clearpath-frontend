'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Sparkles, Loader2, CheckCircle2, AlertTriangle, Eye, Send, RefreshCw } from 'lucide-react'

const SAMPLE_LETTER = `Re: Appeal for Prior Authorization — Stelara (ustekinumab) 90mg/mL SC
Patient: [PATIENT ID REDACTED] | Member ID: [REDACTED] | DOB: [REDACTED]
Plan: UnitedHealthcare | PA Reference: UHC-PA-20240501-XXXXXXX

Dear UnitedHealthcare Medical Director,

I am writing on behalf of [PATIENT ID REDACTED] to formally appeal the denial of prior authorization for ustekinumab (Stelara) for the treatment of moderate-to-severe Crohn's disease (ICD-10: K50.10).

CLINICAL SUMMARY:
This patient presents with endoscopically and histologically confirmed moderate-to-severe Crohn's disease with a Harvey-Bradshaw Index (HBI) of 9 at last evaluation. The patient has experienced significant impairment in quality of life, including frequent hospitalizations and inability to maintain adequate nutrition.

STEP THERAPY DOCUMENTATION:
The patient has documented failure of the following conventional and biologic therapies:
1. Mesalamine (sulfasalazine 3g/day) — Inadequate response after 4 months of therapy (documented 03/2023)
2. Azathioprine 2mg/kg/day — Discontinued due to hepatotoxicity, LFTs 3x ULN (documented 08/2023)
3. Adalimumab (Humira) — Primary non-response after 24-week induction; HBI unchanged (documented 02/2024)

MEDICAL NECESSITY:
Ustekinumab (Stelara) is medically necessary for this patient based on:
• Failure of two distinct mechanisms of action (aminosalicylate + anti-TNF)
• Documented contraindication to continued immunomodulator therapy
• FDA-approved indication: moderate-to-severe Crohn's disease in adults
• Peer-reviewed evidence: UNIFI and CERTIFI trials demonstrating clinical remission rates of 40.6% at week 44

REGULATORY FRAMEWORK:
Per CMS guidelines and applicable state insurance regulations, denial of medically necessary biologic therapy for a patient with documented step-therapy failure is not clinically justified and may constitute a barrier to evidence-based care.

REQUEST:
We respectfully request expedited review and approval of ustekinumab for this patient. Supporting documentation (labs, endoscopy report, prior authorization records) is attached.

Respectfully,
Dr. James Park, MD, FACG
Board-Certified Gastroenterologist
NPI: [REDACTED]`

type Step = 'select' | 'generating' | 'review' | 'submitted'

export default function NewAppealPage() {
  const [step, setStep] = useState<Step>('select')
  const [selectedCase, setSelectedCase] = useState('')
  const [letterContent, setLetterContent] = useState(SAMPLE_LETTER)
  const [humanApproved, setHumanApproved] = useState(false)

  async function handleGenerate() {
    if (!selectedCase) return
    setStep('generating')
    await new Promise((r) => setTimeout(r, 2500))
    setStep('review')
  }

  function handleSubmit() {
    if (!humanApproved) return
    setStep('submitted')
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/appeals" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ArrowLeft size={14} /> Back to Appeals
        </Link>
        <h1>Generate Appeal Letter</h1>
        <p className="mt-1 text-sm text-gray-500">AI-powered appeal letter generation with human review gate</p>
      </div>

      {/* Progress steps */}
      <div className="flex items-center gap-2 mb-8">
        {(['select', 'generating', 'review', 'submitted'] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold border-2 transition-colors ${
              step === s ? 'border-brand-600 bg-brand-600 text-white' :
              ['generating', 'review', 'submitted'].indexOf(step) > ['select', 'generating', 'review', 'submitted'].indexOf(s)
                ? 'border-green-500 bg-green-500 text-white' : 'border-gray-200 text-gray-400'
            }`}>
              {['generating', 'review', 'submitted'].indexOf(step) > i ? <CheckCircle2 size={14} /> : i + 1}
            </div>
            <span className={`text-xs font-medium ${step === s ? 'text-gray-900' : 'text-gray-400'}`}>
              {s === 'select' ? 'Select Case' : s === 'generating' ? 'AI Generation' : s === 'review' ? 'Human Review' : 'Submitted'}
            </span>
            {i < 3 && <div className="w-8 h-px bg-gray-200" />}
          </div>
        ))}
      </div>

      {/* Step 1: Select */}
      {step === 'select' && (
        <div className="card p-6 max-w-lg">
          <h3 className="mb-4">Select PA Case for Appeal</h3>
          <div className="mb-4">
            <label className="label">Denied PA Case</label>
            <select value={selectedCase} onChange={(e) => setSelectedCase(e.target.value)} className="input">
              <option value="">Choose a denied case...</option>
              <option value="CP-2024-0887">CP-2024-0887 — Maria Gonzalez — Entyvio (Aetna)</option>
              <option value="CP-2024-0865">CP-2024-0865 — Nancy Kim — Stelara (BCBS)</option>
            </select>
          </div>

          {/* HIPAA notice */}
          <div className="flex items-start gap-2.5 p-3 bg-blue-50 border border-blue-100 rounded-lg mb-5">
            <AlertTriangle size={14} className="text-blue-500 mt-0.5 shrink-0" />
            <p className="text-xs text-blue-700">
              <strong>HIPAA Notice:</strong> Patient identifying information (name, DOB, member ID) will be automatically de-identified before being sent to the AI model. De-identified data is used solely for letter generation and is not retained.
            </p>
          </div>

          <button onClick={handleGenerate} disabled={!selectedCase} className="btn-primary">
            <Sparkles size={15} /> Generate with GPT-4o
          </button>
        </div>
      )}

      {/* Step 2: Generating */}
      {step === 'generating' && (
        <div className="card p-12 text-center max-w-lg">
          <div className="flex items-center justify-center w-16 h-16 bg-brand-100 rounded-full mx-auto mb-4">
            <Loader2 size={28} className="text-brand-600 animate-spin" />
          </div>
          <h3 className="mb-2">Generating Appeal Letter</h3>
          <p className="text-sm text-gray-500 mb-1">De-identifying PHI...</p>
          <p className="text-sm text-gray-500 mb-1">Analyzing denial reason and payer criteria...</p>
          <p className="text-sm text-gray-500">Drafting medically-precise appeal with GPT-4o...</p>
        </div>
      )}

      {/* Step 3: Human Review */}
      {step === 'review' && (
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2">
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h3>AI-Generated Letter</h3>
                  <span className="badge bg-purple-100 text-purple-700 flex items-center gap-1"><Sparkles size={10} />AI Draft</span>
                </div>
                <button className="btn-secondary text-xs py-1.5 gap-1.5">
                  <RefreshCw size={13} /> Regenerate
                </button>
              </div>
              <textarea
                value={letterContent}
                onChange={(e) => setLetterContent(e.target.value)}
                rows={28}
                className="input font-mono text-xs leading-relaxed resize-none"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="card p-4">
              <h3 className="text-sm mb-3">Review Checklist</h3>
              <div className="space-y-2.5">
                {[
                  'Clinical history is accurate',
                  'Step therapy documentation correct',
                  'ICD-10 codes verified',
                  'Drug name and HCPCS correct',
                  'Physician signature included',
                  'Supporting docs attached',
                ].map((item, i) => (
                  <label key={i} className="flex items-center gap-2.5 cursor-pointer group">
                    <input type="checkbox" className="w-4 h-4 text-brand-600 rounded" />
                    <span className="text-xs text-gray-700">{item}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="card p-4 bg-yellow-50 border-yellow-200">
              <div className="flex items-start gap-2">
                <AlertTriangle size={14} className="text-yellow-600 mt-0.5 shrink-0" />
                <p className="text-xs text-yellow-800">
                  <strong>Human Review Required:</strong> This letter must be reviewed and approved by a licensed clinician or authorized PA coordinator before submission. Confirm accuracy of all clinical content.
                </p>
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer card p-4">
              <input
                type="checkbox"
                checked={humanApproved}
                onChange={(e) => setHumanApproved(e.target.checked)}
                className="w-4 h-4 text-brand-600 rounded mt-0.5"
              />
              <span className="text-xs text-gray-700 font-medium">
                I have reviewed this appeal letter and confirm it is clinically accurate and ready for submission.
              </span>
            </label>

            <button
              onClick={handleSubmit}
              disabled={!humanApproved}
              className="btn-primary w-full"
            >
              <Send size={15} /> Submit Appeal
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Submitted */}
      {step === 'submitted' && (
        <div className="card p-12 text-center max-w-lg mx-auto">
          <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto mb-4">
            <CheckCircle2 size={28} className="text-green-600" />
          </div>
          <h3 className="mb-2">Appeal Submitted</h3>
          <p className="text-sm text-gray-500 mb-6">
            Your appeal letter has been submitted to the payer. We&apos;ll track the response and notify you of any updates.
          </p>
          <div className="flex gap-3 justify-center">
            <Link href="/appeals" className="btn-secondary">View All Appeals</Link>
            <Link href="/dashboard" className="btn-primary">Back to Dashboard</Link>
          </div>
        </div>
      )}
    </div>
  )
}
