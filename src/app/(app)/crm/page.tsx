'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Building2, Phone, Mail, UserPlus, DollarSign, GripVertical, Plus, Search } from 'lucide-react'
import { cn, formatDate, formatRelative } from '@/lib/utils'
import type { PracticeContact, ActivityLog, PipelineDeal } from '@/types/database'

type Tab = 'practices' | 'contacts' | 'pipeline' | 'activity'

const dealStages: Record<string, { label: string; color: string }> = {
  lead:        { label: 'Lead',        color: 'bg-gray-100 text-gray-700' },
  qualified:   { label: 'Qualified',   color: 'bg-blue-100 text-blue-700' },
  demo:        { label: 'Demo',        color: 'bg-purple-100 text-purple-700' },
  proposal:    { label: 'Proposal',    color: 'bg-yellow-100 text-yellow-700' },
  negotiation: { label: 'Negotiation', color: 'bg-orange-100 text-orange-700' },
  closed_won:  { label: 'Closed Won',  color: 'bg-green-100 text-green-700' },
  closed_lost: { label: 'Closed Lost', color: 'bg-red-100 text-red-700' },
}

export default function CRMPage() {
  const [tab, setTab] = useState<Tab>('practices')

  const { data: contacts } = useQuery({
    queryKey: ['crm-contacts'],
    queryFn: async () => {
      const { data } = await supabase.from('practice_contacts').select('*').order('created_at', { ascending: false })
      return (data ?? []) as PracticeContact[]
    },
  })

  const { data: activities } = useQuery({
    queryKey: ['crm-activities'],
    queryFn: async () => {
      const { data } = await supabase.from('activity_log').select('*').order('performed_at', { ascending: false }).limit(100)
      return (data ?? []) as ActivityLog[]
    },
  })

  const { data: deals } = useQuery({
    queryKey: ['crm-deals'],
    queryFn: async () => {
      const { data } = await supabase.from('pipeline_deals').select('*').order('updated_at', { ascending: false })
      return (data ?? []) as PipelineDeal[]
    },
  })

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h1>CRM</h1>
          <p className="text-sm text-gray-500 mt-1">Practice database, contacts, pipeline &amp; activity</p>
        </div>
        <button className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Practice
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        {[
          { key: 'practices', label: 'Practices' },
          { key: 'contacts',  label: 'Contacts' },
          { key: 'pipeline',  label: 'Pipeline' },
          { key: 'activity',  label: 'Activity' },
        ].map((t) => (
          <button key={t.key}
            onClick={() => setTab(t.key as Tab)}
            className={cn(
              'px-4 py-2 text-sm font-medium rounded-md transition-colors',
              tab === t.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            )}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'practices' && (
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">GI Practices</h3>
          <p className="text-sm text-gray-400">Practice records will be loaded from the database. Connect practices for full CRM functionality.</p>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Indy Gastro Hepatology',  city: 'Indianapolis, IN', status: 'Active' },
              { name: 'TX Digestive Associates',  city: 'Houston, TX',     status: 'Demo Scheduled' },
              { name: 'Southeast GI Group',       city: 'Atlanta, GA',     status: 'Qualified' },
              { name: 'Pacific Northwest GI',     city: 'Seattle, WA',     status: 'Lead' },
            ].map((p) => (
              <div key={p.name} className="border border-gray-200 rounded-lg p-4 hover:border-brand-200 hover:shadow-sm transition-all cursor-pointer">
                <div className="flex items-start justify-between">
                  <Building2 className="w-5 h-5 text-brand-600" />
                  <span className="badge bg-blue-100 text-blue-700 text-[10px]">{p.status}</span>
                </div>
                <p className="font-medium text-gray-900 mt-3 text-sm">{p.name}</p>
                <p className="text-xs text-gray-500 mt-1">{p.city}</p>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-100">
                  <button className="text-xs text-gray-500 hover:text-brand-600 flex items-center gap-1"><Phone className="w-3 h-3" /> Call</button>
                  <button className="text-xs text-gray-500 hover:text-brand-600 flex items-center gap-1"><Mail className="w-3 h-3" /> Email</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'contacts' && (
        <div className="card overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input className="input pl-9" placeholder="Search contacts..." />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left bg-gray-50/50">
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">Name</th>
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">Title</th>
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">Practice</th>
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">Email</th>
                  <th className="py-3 px-4 font-medium text-gray-500 text-xs">Phone</th>
                </tr>
              </thead>
              <tbody>
                {(contacts ?? []).slice(0, 15).map((c) => (
                  <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-medium text-gray-900">{c.full_name}</td>
                    <td className="py-3 px-4 text-gray-600">{c.title}</td>
                    <td className="py-3 px-4 text-gray-600">{c.practice_name}</td>
                    <td className="py-3 px-4 text-gray-600">{c.email}</td>
                    <td className="py-3 px-4 text-gray-500">{c.phone ?? '—'}</td>
                  </tr>
                ))}
                {(!contacts || contacts.length === 0) && (
                  <tr><td colSpan={5} className="py-12 text-center text-gray-400">No contacts yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'pipeline' && (
        <div className="space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <PipelineStat label="Total Pipeline" value={`$${((deals ?? []).reduce((sum, d) => sum + d.estimated_value, 0)).toLocaleString()}`} />
            <PipelineStat label="Deals" value={(deals ?? []).length.toString()} />
            <PipelineStat label="Avg Deal" value={`$${((deals ?? []).length > 0 ? Math.round((deals ?? []).reduce((sum, d) => sum + d.estimated_value, 0) / (deals ?? []).length) : 0).toLocaleString()}`} />
            <PipelineStat label="Won" value={`${(deals ?? []).filter((d) => d.stage === 'closed_won').length}`} />
          </div>
          {/* Kanban */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {(['lead', 'qualified', 'demo+proposal', 'closed'] as const).map((col) => {
              const stageMap: Record<string, string[]> = {
                lead: ['lead'],
                qualified: ['qualified'],
                'demo+proposal': ['demo', 'proposal', 'negotiation'],
                closed: ['closed_won', 'closed_lost'],
              }
              const colDeals = (deals ?? []).filter((d) => stageMap[col].includes(d.stage))
              const colLabel = col === 'demo+proposal' ? 'Active' : col === 'closed' ? 'Closed' : col.charAt(0).toUpperCase() + col.slice(1)
              return (
                <div key={col} className="bg-gray-50 rounded-xl p-3 min-h-[200px]">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-gray-500 uppercase">{colLabel}</span>
                    <span className="badge bg-gray-200 text-gray-600 text-[10px]">{colDeals.length}</span>
                  </div>
                  <div className="space-y-2">
                    {colDeals.map((d) => (
                      <div key={d.id} className="card p-3 cursor-pointer hover:shadow-card-hover transition-shadow">
                        <p className="text-sm font-medium text-gray-900 truncate">{d.deal_name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{d.practice_name}</p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="badge text-[10px]">{dealStages[d.stage]?.label ?? d.stage}</span>
                          <span className="text-xs font-semibold text-gray-700">${d.estimated_value.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'activity' && (
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {(activities ?? []).slice(0, 20).map((a) => (
              <div key={a.id} className="flex gap-3 pb-3 border-b border-gray-50 last:border-0">
                <div className={cn('w-2 h-2 rounded-full mt-1.5 shrink-0',
                  a.activity_type === 'call' ? 'bg-blue-500' :
                  a.activity_type === 'email' ? 'bg-green-500' :
                  a.activity_type === 'meeting' ? 'bg-purple-500' :
                  a.activity_type === 'demo' ? 'bg-orange-500' :
                  a.activity_type === 'note' ? 'bg-gray-400' : 'bg-yellow-500'
                )} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 font-medium">{a.subject}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{a.body && a.body.slice(0, 120)}{(a.body?.length ?? 0) > 120 ? '...' : ''}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {a.activity_type} by {a.performed_by} &middot; {formatRelative(a.performed_at)}
                  </p>
                </div>
              </div>
            ))}
            {(!activities || activities.length === 0) && (
              <p className="text-sm text-gray-400 py-8 text-center">No activity recorded yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function PipelineStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-lg font-semibold text-gray-900 mt-0.5">{value}</p>
    </div>
  )
}
