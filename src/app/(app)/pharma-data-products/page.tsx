'use client'

import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { FileText, Download, Eye, BarChart3, TrendingUp, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PharmaDataProduct } from '@/types/database'

const reportIcons: Record<string, React.ElementType> = {
  adherence: TrendingUp,
  rwe: BarChart3,
  coverage: ShieldCheck,
  utilization: FileText,
}

export default function PharmaDataProductsPage() {
  const { data: products } = useQuery({
    queryKey: ['pharma-products'],
    queryFn: async () => {
      const { data } = await supabase.from('pharma_data_products').select('*').order('created_at', { ascending: false })
      return (data ?? []) as PharmaDataProduct[]
    },
  })

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1>Pharma Data Products</h1>
          <p className="text-sm text-gray-500 mt-1">De-identified aggregate data, adherence reports, and RWE summaries for pharma partners</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(products ?? []).map((p) => {
          const Icon = reportIcons[p.report_type] ?? FileText
          return (
            <div key={p.id} className="card p-5 hover:shadow-card-hover transition-shadow cursor-pointer group">
              <div className="flex items-start justify-between">
                <div className={cn('flex items-center justify-center w-10 h-10 rounded-lg',
                  p.report_type === 'adherence' ? 'bg-purple-50 text-purple-600' :
                  p.report_type === 'rwe' ? 'bg-blue-50 text-blue-600' :
                  p.report_type === 'coverage' ? 'bg-green-50 text-green-600' :
                  'bg-orange-50 text-orange-600'
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1.5 rounded-md hover:bg-gray-100"><Eye className="w-4 h-4 text-gray-400" /></button>
                  <button className="p-1.5 rounded-md hover:bg-gray-100"><Download className="w-4 h-4 text-gray-400" /></button>
                </div>
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mt-3">{p.name}</h3>
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">{p.description}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="badge bg-brand-50 text-brand-700">{p.drug_name}</span>
                <span className={cn('badge',
                  p.report_type === 'adherence' ? 'bg-purple-50 text-purple-700' :
                  p.report_type === 'rwe' ? 'bg-blue-50 text-blue-700' :
                  p.report_type === 'coverage' ? 'bg-green-50 text-green-700' :
                  'bg-orange-50 text-orange-700'
                )}>{p.report_type.toUpperCase()}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-gray-100">
                <div>
                  <p className="text-[10px] text-gray-400">Practices</p>
                  <p className="text-xs font-semibold text-gray-700">{p.total_practices}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400">Patients</p>
                  <p className="text-xs font-semibold text-gray-700">{p.total_patients}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400">PAs</p>
                  <p className="text-xs font-semibold text-gray-700">{p.total_pas}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {(!products || products.length === 0) && (
        <div className="card p-12 text-center">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-gray-700 mb-1">No Data Products Yet</h3>
          <p className="text-sm text-gray-400">Pharma data products will appear here once generated from PA data.</p>
        </div>
      )}
    </div>
  )
}
