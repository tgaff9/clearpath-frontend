'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FilePlus,
  ClipboardList,
  Users,
  BarChart3,
  FlaskConical,
  ShieldCheck,
  LogOut,
  Activity,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

const navItems = [
  { label: 'Dashboard',     href: '/dashboard',           icon: LayoutDashboard },
  { label: 'PA Submission', href: '/pa-submission',       icon: FilePlus },
  { label: 'PA Tracker',    href: '/pa-tracker',          icon: ClipboardList },
  { label: 'CRM',           href: '/crm',                 icon: Users },
  { label: 'Analytics',     href: '/analytics',           icon: BarChart3 },
  { label: 'Pharma Data',   href: '/pharma-data-products', icon: FlaskConical },
  { label: 'Admin',         href: '/admin',               icon: ShieldCheck },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="flex flex-col w-60 min-h-screen bg-white border-r border-gray-200 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-gray-100">
        <div className="flex items-center justify-center w-8 h-8 bg-brand-600 rounded-lg">
          <Activity className="w-4 h-4 text-white" strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900 leading-none">ClearPath</p>
          <p className="text-[10px] text-gray-400 mt-0.5">PA Automation</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto scrollbar-thin">
        <p className="px-3 mb-2 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
          Main Menu
        </p>
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all group',
                active
                  ? 'bg-brand-50 text-brand-700 border border-brand-100'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <item.icon
                className={cn(
                  'w-[17px] h-[17px] shrink-0 transition-colors',
                  active ? 'text-brand-600' : 'text-gray-400 group-hover:text-gray-500'
                )}
              />
              <span className="flex-1 text-[13px]">{item.label}</span>
              {active && <ChevronRight className="w-3 h-3 text-brand-400" />}
            </Link>
          )
        })}
      </nav>

      {/* User / Sign Out */}
      <div className="px-3 py-4 border-t border-gray-100">
        <div className="flex items-center gap-2.5 px-3 py-2 mb-2 rounded-lg bg-gray-50">
          <div className="flex items-center justify-center w-7 h-7 bg-brand-100 text-brand-700 rounded-full text-[11px] font-semibold shrink-0">
            GI
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-900 truncate">GI Practice</p>
            <p className="text-[10px] text-gray-400 truncate">PA Coordinator</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-xs font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors group"
        >
          <LogOut className="w-3.5 h-3.5 text-gray-400 group-hover:text-red-500" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
