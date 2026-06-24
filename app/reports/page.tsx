'use client'

import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, FunnelChart, Funnel, LabelList,
} from 'recharts'
import { TrendingUp, Users, Mail, ShoppingBag, DollarSign, ArrowUpRight } from 'lucide-react'
import { mockReportData } from '@/lib/mock-data'
import { useStore } from '@/lib/store'
import { formatPercent } from '@/lib/utils'

const PERIOD_OPTIONS = ['Last 7 days', 'Last 30 days', 'Last 90 days', 'All time']

const funnelData = [
  { name: 'Visitors', value: 3400, fill: '#7C3AED' },
  { name: 'Popup shown', value: 2890, fill: '#8B5CF6' },
  { name: 'Interacted', value: 1820, fill: '#A78BFA' },
  { name: 'Opted in', value: 612, fill: '#C4B5FD' },
  { name: 'Purchased', value: 178, fill: '#DDD6FE' },
]

const abPerformanceData = [
  { name: 'Summer Sale', optInRate: 16.9, conversionRate: 27.9, revenue: 4350 },
  { name: 'Cart Recovery', optInRate: 13.8, conversionRate: 24.6, revenue: 3050 },
  { name: 'Spin & Win', optInRate: 22.9, conversionRate: 30.4, revenue: 3400 },
  { name: 'Welcome Disc.', optInRate: 20.9, conversionRate: 27.8, revenue: 2750 },
]

function MetricCard({ icon: Icon, label, value, change, color }: {
  icon: React.ElementType; label: string; value: string; change: string; color: string
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
          <ArrowUpRight className="w-3 h-3" />{change}
        </span>
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-sm text-slate-500 mt-0.5">{label}</p>
    </div>
  )
}

export default function ReportsPage() {
  const { abTests } = useStore()

  const totalVisitors = mockReportData.reduce((s, d) => s + d.visitors, 0)
  const totalOptins = mockReportData.reduce((s, d) => s + d.optins, 0)
  const totalPurchases = mockReportData.reduce((s, d) => s + d.purchases, 0)
  const totalRevenue = mockReportData.reduce((s, d) => s + d.revenue, 0)

  const optInRate = (totalOptins / totalVisitors) * 100
  const conversionRate = (totalPurchases / totalOptins) * 100
  const roas = totalRevenue / (totalRevenue * 0.15) // Estimated ad spend
  const roi = ((totalRevenue - totalRevenue * 0.15) / (totalRevenue * 0.15)) * 100

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
          <p className="text-sm text-slate-500 mt-0.5">Campaign performance overview</p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1">
          {PERIOD_OPTIONS.map((p, i) => (
            <button key={p}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                i === 1 ? 'bg-violet-600 text-white' : 'text-slate-500 hover:text-slate-700'
              }`}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <MetricCard icon={Users} label="Total visitors" value={totalVisitors.toLocaleString()} change="+18%" color="bg-violet-100 text-violet-600" />
        <MetricCard icon={Mail} label="Opt-ins" value={totalOptins.toLocaleString()} change="+24%" color="bg-blue-100 text-blue-600" />
        <MetricCard icon={ShoppingBag} label="Purchases" value={totalPurchases.toLocaleString()} change="+12%" color="bg-emerald-100 text-emerald-600" />
        <MetricCard icon={DollarSign} label="Revenue" value={`$${totalRevenue.toLocaleString()}`} change="+31%" color="bg-amber-100 text-amber-600" />
      </div>

      {/* ROI / ROAS row */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 col-span-2">
          <p className="text-sm font-medium text-slate-500 mb-1">Opt-in Rate</p>
          <p className="text-3xl font-bold text-slate-900">{formatPercent(optInRate)}</p>
          <p className="text-xs text-slate-400 mt-1">of visitors who saw the popup opted in</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-sm font-medium text-slate-500 mb-1">ROAS</p>
          <p className="text-3xl font-bold text-slate-900">{roas.toFixed(1)}x</p>
          <p className="text-xs text-slate-400 mt-1">return on ad spend</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-sm font-medium text-slate-500 mb-1">ROI</p>
          <p className="text-3xl font-bold text-emerald-600">{roi.toFixed(0)}%</p>
          <p className="text-xs text-slate-400 mt-1">return on investment</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Opt-in over time */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-semibold text-slate-900 mb-1">Opt-ins over time</h3>
          <p className="text-xs text-slate-400 mb-4">Daily opt-in and purchase counts</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={mockReportData}>
              <defs>
                <linearGradient id="optinGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="purchaseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Area type="monotone" dataKey="optins" stroke="#7C3AED" strokeWidth={2} fill="url(#optinGrad)" name="Opt-ins" />
              <Area type="monotone" dataKey="purchases" stroke="#10B981" strokeWidth={2} fill="url(#purchaseGrad)" name="Purchases" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* A/B test performance */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-semibold text-slate-900 mb-1">Popup performance</h3>
          <p className="text-xs text-slate-400 mb-4">Opt-in rate by popup variant</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={abPerformanceData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                formatter={(v) => [`${v}%`, 'Opt-in rate']} />
              <Bar dataKey="optInRate" fill="#7C3AED" radius={[0, 4, 4, 0]} name="Opt-in rate" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Conversion funnel */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
        <h3 className="font-semibold text-slate-900 mb-1">Conversion funnel</h3>
        <p className="text-xs text-slate-400 mb-6">From visitor to purchase</p>
        <div className="flex items-end justify-center gap-2 h-40">
          {funnelData.map((step, idx) => {
            const maxVal = funnelData[0].value
            const height = (step.value / maxVal) * 100
            const nextStep = funnelData[idx + 1]
            const dropRate = nextStep ? ((step.value - nextStep.value) / step.value) * 100 : 0
            return (
              <div key={step.name} className="flex flex-col items-center gap-1">
                <div className="flex flex-col items-center gap-1 justify-end" style={{ height: 128 }}>
                  {idx > 0 && (
                    <span className="text-xs text-red-400 font-medium mb-1">
                      -{formatPercent(funnelData[idx - 1].value > 0 ? ((funnelData[idx - 1].value - step.value) / funnelData[idx - 1].value) * 100 : 0)}
                    </span>
                  )}
                  <div
                    className="w-24 rounded-t-lg flex items-center justify-center transition-all"
                    style={{ height: `${height}%`, background: step.fill, minHeight: 24 }}
                  >
                    <span className="text-xs font-bold text-white">{step.value.toLocaleString()}</span>
                  </div>
                </div>
                <span className="text-xs text-slate-500 text-center w-24">{step.name}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Revenue chart */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="font-semibold text-slate-900 mb-1">Revenue over time</h3>
        <p className="text-xs text-slate-400 mb-4">Daily revenue attributed to popup campaigns</p>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={mockReportData}>
            <defs>
              <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false}
              tickFormatter={(v) => `$${v}`} />
            <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
              formatter={(v) => [`$${Number(v).toLocaleString()}`, 'Revenue']} />
            <Area type="monotone" dataKey="revenue" stroke="#F59E0B" strokeWidth={2} fill="url(#revenueGrad)" name="Revenue" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
