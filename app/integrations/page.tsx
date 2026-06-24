'use client'

import { Plug, ExternalLink } from 'lucide-react'

const INTEGRATIONS = [
  { name: 'Klaviyo', desc: 'Email & SMS marketing platform', category: 'Email', status: 'connected', logo: '📧' },
  { name: 'Attentive', desc: 'SMS marketing platform', category: 'SMS', status: 'connected', logo: '📱' },
  { name: 'Omnisend', desc: 'Email marketing & automation', category: 'Email', status: 'available', logo: '📨' },
  { name: 'PostScript', desc: 'SMS marketing for ecommerce', category: 'SMS', status: 'available', logo: '💬' },
  { name: 'SMSBump', desc: 'SMS marketing by Yotpo', category: 'SMS', status: 'available', logo: '📲' },
  { name: 'Privy', desc: 'Email & SMS growth platform', category: 'Email', status: 'available', logo: '✉️' },
  { name: 'Yotpo', desc: 'Reviews, loyalty, and SMS', category: 'Reviews', status: 'available', logo: '⭐' },
  { name: 'Meta Pixel', desc: 'Facebook & Instagram tracking', category: 'Analytics', status: 'available', logo: '📊' },
  { name: 'OneText', desc: 'SMS commerce platform', category: 'SMS', status: 'available', logo: '🔔' },
]

export default function IntegrationsPage() {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Integrations</h1>
        <p className="text-sm text-slate-500 mt-0.5">Connect your marketing tools</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {INTEGRATIONS.map((int) => (
          <div key={int.name} className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-slate-300 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-xl">
                {int.logo}
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                int.status === 'connected' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
              }`}>
                {int.status === 'connected' ? 'Connected' : 'Available'}
              </span>
            </div>
            <p className="font-semibold text-slate-900 text-sm">{int.name}</p>
            <p className="text-xs text-slate-400 mt-0.5 mb-3">{int.desc}</p>
            <button className={`w-full py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
              int.status === 'connected'
                ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                : 'bg-violet-600 text-white hover:bg-violet-700'
            }`}>
              {int.status === 'connected' ? 'Manage' : (
                <><Plug className="w-3 h-3" /> Connect</>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
