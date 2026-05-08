/**
 * ClearPath API client
 * All requests are proxied through Next.js rewrites to the Express backend.
 * Never call the backend URL directly from the browser — use /api/* paths.
 */

// ── Types ────────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  error?: string
  meta?: {
    total?: number
    page?: number
    limit?: number
    pages?: number
  }
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  user: {
    id: string
    email: string
    full_name: string
    role: string
    tenant_id: string
  }
  token: string
  refreshToken: string
}

export interface PACase {
  id: string
  case_number: string
  patient_first_name: string
  patient_last_name: string
  patient_dob: string
  patient_insurance_id: string
  payer_name: string
  drug_name: string
  status: string
  priority: string
  diagnosis_codes: string[]
  icd10_primary: string
  created_at: string
  updated_at: string
  sla_deadline?: string
  assigned_to_name?: string
}

export interface CreateCaseRequest {
  patient_first_name: string
  patient_last_name: string
  patient_dob: string
  patient_insurance_id: string
  payer_id: string
  payer_name: string
  drug_id: string
  drug_name: string
  diagnosis_codes: string[]
  icd10_primary: string
  prescribing_physician_id: string
  priority?: 'urgent' | 'high' | 'normal' | 'low'
  notes?: string
}

export interface Appeal {
  id: string
  case_id: string
  appeal_number: string
  appeal_type: string
  status: string
  denial_reason: string
  appeal_letter?: string
  ai_generated: boolean
  deadline?: string
  created_at: string
}

export interface DashboardStats {
  total_cases: number
  pending_cases: number
  approved_cases: number
  denied_cases: number
  appealed_cases: number
  approval_rate: number
  average_turnaround_days: number
  sla_compliance_rate: number
  cases_by_payer: Record<string, number>
  cases_by_drug: Record<string, number>
}

// ── HTTP helpers ──────────────────────────────────────────────────────────────

function getAuthHeaders(): HeadersInit {
  if (typeof window === 'undefined') return {}
  const token = localStorage.getItem('clearpath_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...(options.headers || {}),
    },
  })

  const body = await res.json()

  if (!res.ok) {
    throw new Error(body?.error || body?.message || `HTTP ${res.status}`)
  }

  return body as ApiResponse<T>
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export const auth = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const res = await request<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    if (typeof window !== 'undefined' && res.data.token) {
      localStorage.setItem('clearpath_token', res.data.token)
      localStorage.setItem('clearpath_refresh_token', res.data.refreshToken)
    }
    return res.data
  },

  async logout(): Promise<void> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('clearpath_token')
      localStorage.removeItem('clearpath_refresh_token')
    }
  },

  async me(): Promise<LoginResponse['user']> {
    const res = await request<LoginResponse['user']>('/api/auth/me')
    return res.data
  },
}

// ── Cases ─────────────────────────────────────────────────────────────────────

export const cases = {
  async list(params?: {
    status?: string
    priority?: string
    payer_id?: string
    drug_id?: string
    page?: number
    limit?: number
  }): Promise<ApiResponse<PACase[]>> {
    const qs = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : ''
    return request<PACase[]>(`/api/cases${qs}`)
  },

  async get(id: string): Promise<PACase> {
    const res = await request<PACase>(`/api/cases/${id}`)
    return res.data
  },

  async create(data: CreateCaseRequest): Promise<PACase> {
    const res = await request<PACase>('/api/cases', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return res.data
  },

  async update(id: string, data: Partial<CreateCaseRequest>): Promise<PACase> {
    const res = await request<PACase>(`/api/cases/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
    return res.data
  },

  async transition(id: string, status: string, notes?: string): Promise<PACase> {
    const res = await request<PACase>(`/api/cases/${id}/transition`, {
      method: 'POST',
      body: JSON.stringify({ status, notes }),
    })
    return res.data
  },
}

// ── Appeals ───────────────────────────────────────────────────────────────────

export const appeals = {
  async list(params?: { status?: string; case_id?: string; page?: number }): Promise<ApiResponse<Appeal[]>> {
    const qs = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : ''
    return request<Appeal[]>(`/api/appeals${qs}`)
  },

  async get(id: string): Promise<Appeal> {
    const res = await request<Appeal>(`/api/appeals/${id}`)
    return res.data
  },

  async create(data: {
    case_id: string
    appeal_type: string
    denial_reason: string
    appeal_letter?: string
    deadline?: string
  }): Promise<Appeal> {
    const res = await request<Appeal>('/api/appeals', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return res.data
  },

  async updateLetter(id: string, letter: string): Promise<Appeal> {
    const res = await request<Appeal>(`/api/appeals/${id}/letter`, {
      method: 'PATCH',
      body: JSON.stringify({ appeal_letter: letter }),
    })
    return res.data
  },

  async generateAILetter(
    id: string,
    data: {
      biologic: string
      payer: string
      denial_reason: string
      clinical_context: Record<string, unknown>
      denial_date_year?: string
    }
  ): Promise<Appeal> {
    const res = await request<Appeal>(`/api/appeals/${id}/generate`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return res.data
  },

  async review(id: string, action: 'approve' | 'reject', reviewer_notes?: string): Promise<Appeal> {
    const res = await request<Appeal>(`/api/appeals/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ action, reviewer_notes }),
    })
    return res.data
  },

  async submit(id: string): Promise<Appeal> {
    const res = await request<Appeal>(`/api/appeals/${id}/submit`, {
      method: 'POST',
    })
    return res.data
  },

  async recordOutcome(
    id: string,
    outcome: 'overturn' | 'sustained' | 'partial_overturn',
    outcome_notes?: string
  ): Promise<Appeal> {
    const res = await request<Appeal>(`/api/appeals/${id}/outcome`, {
      method: 'POST',
      body: JSON.stringify({ outcome, outcome_notes }),
    })
    return res.data
  },
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export const dashboard = {
  async getStats(): Promise<DashboardStats> {
    const res = await request<DashboardStats>('/api/dashboard/stats')
    return res.data
  },
}

// ── Payer Intelligence ────────────────────────────────────────────────────────

export const payerIntelligence = {
  async getCriteria(params?: { payer_id?: string; drug_id?: string }) {
    const qs = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : ''
    return request(`/api/payer-criteria${qs}`)
  },

  async getDenialPatterns(params?: { payer_id?: string; denial_reason?: string }) {
    const qs = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : ''
    return request(`/api/denial-patterns${qs}`)
  },

  async getDecisionTrees(params?: { payer_id?: string; drug_id?: string }) {
    const qs = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : ''
    return request(`/api/decision-trees${qs}`)
  },
}
