export type CaseStatus =
  | 'pending'
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'denied'
  | 'appealed'
  | 'appeal_approved'
  | 'appeal_denied'
  | 'withdrawn'

export type Priority = 'routine' | 'urgent' | 'stat'

export type DealStage =
  | 'lead'
  | 'qualified'
  | 'demo'
  | 'proposal'
  | 'negotiation'
  | 'closed_won'
  | 'closed_lost'

export type ActivityType =
  | 'call'
  | 'email'
  | 'meeting'
  | 'demo'
  | 'note'
  | 'task'

export interface Tenant {
  id: string
  name: string
  npi: string
  tax_id: string
  address: string
  phone: string
  created_at: string
}

export interface User {
  id: string
  tenant_id: string
  email: string
  full_name: string
  role: 'admin' | 'coordinator' | 'physician' | 'biller'
  created_at: string
}

export interface PACase {
  id: string
  tenant_id: string
  case_number: string
  patient_name: string
  patient_dob: string
  patient_member_id: string
  payer_id: string
  payer_name: string
  drug_name: string
  drug_code: string
  diagnosis_codes: string[]
  prescribing_physician: string
  status: CaseStatus
  priority: Priority
  submitted_at: string | null
  decision_date: string | null
  sla_deadline: string
  notes: string
  created_at: string
  updated_at: string
}

export interface PayerCriteria {
  id: string
  payer_id: string
  payer_name: string
  drug_name: string
  drug_code: string
  criteria_version: string
  step_therapy_required: boolean
  step_therapy_drugs: string[]
  lab_requirements: string[]
  clinical_requirements: string[]
  approval_rate: number
  avg_turnaround_days: number
  common_denial_reasons: string[]
  decision_tree: Record<string, unknown>
  updated_at: string
}

export interface Appeal {
  id: string
  case_id: string
  tenant_id: string
  appeal_level: number
  submitted_at: string | null
  decision_date: string | null
  status: 'draft' | 'pending_review' | 'submitted' | 'approved' | 'denied'
  letter_content: string
  ai_generated: boolean
  reviewed_by: string | null
  created_at: string
}

export interface SLA {
  id: string
  case_id: string
  payer_id: string
  pa_type: 'standard' | 'urgent' | 'concurrent'
  required_days: number
  deadline: string
  breached: boolean
  created_at: string
}

// CRM types
export interface PracticeContact {
  id: string
  practice_id: string
  practice_name: string
  full_name: string
  title: string
  email: string
  phone: string | null
  is_primary: boolean
  notes: string | null
  created_at: string
  updated_at: string
}

export interface ActivityLog {
  id: string
  practice_id: string | null
  contact_id: string | null
  deal_id: string | null
  activity_type: ActivityType
  subject: string
  body: string | null
  performed_by: string
  performed_at: string
  created_at: string
}

export interface PipelineDeal {
  id: string
  practice_id: string
  practice_name: string
  contact_id: string | null
  deal_name: string
  stage: DealStage
  estimated_value: number
  probability: number
  expected_close_date: string | null
  owner: string
  notes: string | null
  created_at: string
  updated_at: string
}

export interface PharmaDataProduct {
  id: string
  name: string
  description: string
  drug_name: string
  report_type: 'adherence' | 'rwe' | 'coverage' | 'utilization'
  period_start: string
  period_end: string
  total_practices: number
  total_patients: number
  total_pas: number
  data: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface BillingRecord {
  id: string
  practice_id: string
  practice_name: string
  billing_period: string
  pas_processed: number
  rate_per_pa: number
  total_amount: number
  status: 'pending' | 'paid' | 'overdue'
  paid_at: string | null
  created_at: string
}

// Supabase generated types
export interface Database {
  public: {
    Tables: {
      tenants: { Row: Tenant; Insert: Omit<Tenant, 'id' | 'created_at'>; Update: Partial<Tenant> }
      users: { Row: User; Insert: Omit<User, 'id' | 'created_at'>; Update: Partial<User> }
      pa_cases: { Row: PACase; Insert: Omit<PACase, 'id' | 'created_at' | 'updated_at'>; Update: Partial<PACase> }
      payer_criteria: { Row: PayerCriteria; Insert: Omit<PayerCriteria, 'id'>; Update: Partial<PayerCriteria> }
      appeals: { Row: Appeal; Insert: Omit<Appeal, 'id' | 'created_at'>; Update: Partial<Appeal> }
      slas: { Row: SLA; Insert: Omit<SLA, 'id' | 'created_at'>; Update: Partial<SLA> }
      practice_contacts: { Row: PracticeContact; Insert: Omit<PracticeContact, 'id' | 'created_at' | 'updated_at'>; Update: Partial<PracticeContact> }
      activity_log: { Row: ActivityLog; Insert: Omit<ActivityLog, 'id' | 'created_at'>; Update: Partial<ActivityLog> }
      pipeline_deals: { Row: PipelineDeal; Insert: Omit<PipelineDeal, 'id' | 'created_at' | 'updated_at'>; Update: Partial<PipelineDeal> }
      pharma_data_products: { Row: PharmaDataProduct; Insert: Omit<PharmaDataProduct, 'id' | 'created_at' | 'updated_at'>; Update: Partial<PharmaDataProduct> }
      billing: { Row: BillingRecord; Insert: Omit<BillingRecord, 'id' | 'created_at'>; Update: Partial<BillingRecord> }
    }
    Views: {}
    Functions: {}
    Enums: {}
    CompositeTypes: {}
  }
}
