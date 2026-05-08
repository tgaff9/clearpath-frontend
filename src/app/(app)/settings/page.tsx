export const dynamic = 'force-dynamic'

import { Settings, Bell, Shield, Users, Building2, Key } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Settings' }

export default function SettingsPage() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your practice configuration and preferences</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Sidebar nav */}
        <div className="space-y-1">
          {[
            { icon: Building2, label: 'Practice Info' },
            { icon: Users, label: 'Team Members' },
            { icon: Bell, label: 'Notifications' },
            { icon: Shield, label: 'Security & HIPAA' },
            { icon: Key, label: 'API & Integrations' },
          ].map(({ icon: Icon, label }) => (
            <button
              key={label}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors text-left first:bg-brand-50 first:text-brand-700"
            >
              <Icon size={16} className="shrink-0" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="col-span-2 space-y-5">
          {/* Practice info */}
          <div className="card p-6">
            <h3 className="mb-4">Practice Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Practice Name</label>
                <input defaultValue="Advanced GI Associates" className="input" />
              </div>
              <div>
                <label className="label">NPI Number</label>
                <input defaultValue="1234567890" className="input font-mono" />
              </div>
              <div>
                <label className="label">Tax ID</label>
                <input defaultValue="XX-XXXXXXX" className="input font-mono" />
              </div>
              <div className="col-span-2">
                <label className="label">Address</label>
                <input defaultValue="123 Medical Center Dr, Suite 400" className="input" />
              </div>
              <div>
                <label className="label">Phone</label>
                <input defaultValue="(555) 234-5678" className="input" />
              </div>
              <div>
                <label className="label">Fax</label>
                <input defaultValue="(555) 234-5679" className="input" />
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <button className="btn-primary">Save Changes</button>
            </div>
          </div>

          {/* SLA configuration */}
          <div className="card p-6">
            <h3 className="mb-4">SLA Configuration</h3>
            <p className="text-sm text-gray-500 mb-4">Set default SLA deadlines for PA submissions by urgency level.</p>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Routine PA', days: 5, color: 'text-green-600' },
                { label: 'Urgent PA', days: 2, color: 'text-orange-500' },
                { label: 'STAT PA', days: 1, color: 'text-red-600' },
              ].map(({ label, days, color }) => (
                <div key={label} className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs font-medium text-gray-500 mb-2">{label}</p>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      defaultValue={days}
                      min={1}
                      max={30}
                      className={`input w-16 text-center font-bold ${color}`}
                    />
                    <span className="text-xs text-gray-500">days</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end mt-4">
              <button className="btn-primary">Save SLA Settings</button>
            </div>
          </div>

          {/* HIPAA */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Shield size={16} className="text-brand-600" />
              <h3>HIPAA & Security</h3>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Audit logging', desc: 'Log all PHI access and actions', enabled: true },
                { label: 'Session timeout', desc: 'Auto-logout after 30 minutes of inactivity', enabled: true },
                { label: 'Two-factor authentication', desc: 'Require 2FA for all users', enabled: false },
                { label: 'AI PHI de-identification', desc: 'Remove PHI before sending data to AI models', enabled: true },
              ].map(({ label, desc, enabled }) => (
                <div key={label} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{label}</p>
                    <p className="text-xs text-gray-500">{desc}</p>
                  </div>
                  <div
                    className={`relative w-10 h-6 rounded-full transition-colors ${enabled ? 'bg-brand-600' : 'bg-gray-200'} cursor-pointer`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${enabled ? 'translate-x-5' : 'translate-x-1'}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
