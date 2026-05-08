'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Users, Building2, CreditCard, Settings2, Shield, UserPlus, DollarSign, AlertCircle } from 'lucide-react'
import { cn, formatDate } from '@/lib/utils'
import type { Tenant, User as AppUser, BillingRecord } from '@/types/database'

type AdminTab = 'practices' | 'users' | 'billing' | 'settings'

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>('practices')

  const { data: practices } = useQuery({
    queryKey: ['admin-practices'],
    queryFn: async () => {
      const { data } = await supabase.from('tenants').select('*').order('created_at', { ascending: false })
      return (data ?? []) as Tenant[]
    },
  })

  const { data: users } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false })
      return (data ?? []) as AppUser[]
    },
  })

  const { data: billing } = useQuery({
    queryKey: ['admin-billing'],
    queryFn: async () => {
      const { data } = await supabase.from('billing').select('*').order('billing_period', { ascending: false })
      return (data ?? []) as BillingRecord[]
    },
  })

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1>Admin</h1>
          <p className="text-sm text-gray-500 mt-1">User management, practice onboarding, billing &amp; platform settings</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        {[
          { key: 'practices', label: 'Practices',   icon: Building2 },
          { key: 'users',     label: 'Users',       icon: Users },
          { key: 'billing',   label: 'Billing',     icon: CreditCard },
          { key: 'settings',  label: 'Settings',    icon: Settings2 },
        ].map((t) => (
          <button key={t.key}
            onClick={() => setTab(t.key as AdminTab)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors',
              tab === t.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            )}>
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'practices' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-700">Practice Tenants</h3>
            <button className="btn-primary text-xs">
              <Building2 className="w-3.5 h-3.5" />
              Onboard Practice
            </button>
          </div>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100 text-left">
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">Name</th>
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">NPI</th>
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">Phone</th>
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">Address</th>
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {(practices ?? []).map((p) => (
                    <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="py-3 px-4 font-medium text-gray-900">{p.name}</td>
                      <td className="py-3 px-4 text-gray-600 font-mono text-xs">{p.npi}</td>
                      <td className="py-3 px-4 text-gray-600">{p.phone}</td>
                      <td className="py-3 px-4 text-gray-500 text-xs">{p.address?.slice(0, 40)}{(p.address?.length ?? 0) > 40 ? '...' : ''}</td>
                      <td className="py-3 px-4 text-gray-500">{formatDate(p.created_at)}</td>
                    </tr>
                  ))}
                  {(!practices || practices.length === 0) && (
                    <tr><td colSpan={5} className="py-12 text-center text-gray-400">No practices yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-700">Users</h3>
            <button className="btn-primary text-xs">
              <UserPlus className="w-3.5 h-3.5" />
              Add User
            </button>
          </div>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100 text-left">
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">Name</th>
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">Email</th>
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">Role</th>
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {(users ?? []).map((u) => (
                    <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="py-3 px-4 font-medium text-gray-900">{u.full_name}</td>
                      <td className="py-3 px-4 text-gray-600">{u.email}</td>
                      <td className="py-3 px-4">
                        <span className={cn('badge',
                          u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                          u.role === 'coordinator' ? 'bg-blue-100 text-blue-700' :
                          u.role === 'physician' ? 'bg-green-100 text-green-700' :
                          'bg-yellow-100 text-yellow-700'
                        )}>{u.role}</span>
                      </td>
                      <td className="py-3 px-4 text-gray-500">{formatDate(u.created_at)}</td>
                    </tr>
                  ))}
                  {(!users || users.length === 0) && (
                    <tr><td colSpan={4} className="py-12 text-center text-gray-400">No users yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'billing' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="card p-4">
              <p className="text-xs text-gray-500">Total Revenue</p>
              <p className="text-xl font-semibold text-gray-900 mt-1">
                ${((billing ?? []).reduce((sum, b) => sum + b.total_amount, 0)).toLocaleString()}
              </p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Outstanding</p>
              <p className="text-xl font-semibold text-orange-600 mt-1">
                ${((billing ?? []).filter((b) => b.status !== 'paid').reduce((sum, b) => sum + b.total_amount, 0)).toLocaleString()}
              </p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">PAs Processed</p>
              <p className="text-xl font-semibold text-gray-900 mt-1">
                {((billing ?? []).reduce((sum, b) => sum + b.pas_processed, 0)).toLocaleString()}
              </p>
            </div>
          </div>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100 text-left">
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">Practice</th>
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">Period</th>
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">PAs</th>
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">Amount</th>
                    <th className="py-3 px-4 font-medium text-gray-500 text-xs">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(billing ?? []).map((b) => (
                    <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="py-3 px-4 font-medium text-gray-900">{b.practice_name}</td>
                      <td className="py-3 px-4 text-gray-600">{b.billing_period}</td>
                      <td className="py-3 px-4 text-gray-600">{b.pas_processed}</td>
                      <td className="py-3 px-4 text-gray-700 font-medium">${b.total_amount.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={cn('badge',
                          b.status === 'paid' ? 'bg-green-100 text-green-700' :
                          b.status === 'overdue' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        )}>{b.status}</span>
                      </td>
                    </tr>
                  ))}
                  {(!billing || billing.length === 0) && (
                    <tr><td colSpan={5} className="py-12 text-center text-gray-400">No billing records yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="card p-6 max-w-2xl">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Platform Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="label">Platform Name</label>
              <input className="input" defaultValue="ClearPath PA Automation" />
            </div>
            <div>
              <label className="label">Default PA Rate (per submission)</label>
              <input className="input w-32" type="number" defaultValue="50" />
            </div>
            <div>
              <label className="label">SLA Days (Routine)</label>
              <input className="input w-24" type="number" defaultValue="15" />
            </div>
            <div>
              <label className="label">SLA Days (Urgent)</label>
              <input className="input w-24" type="number" defaultValue="5" />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button className="btn-primary">Save Settings</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
