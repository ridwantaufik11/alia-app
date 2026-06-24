'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Plus, MoreHorizontal, ToggleLeft, ToggleRight, Eye,
  Palette, Target, Layers, Gift,
  FlaskConical, BarChart3, ChevronDown, ChevronUp, Trash2, Copy,
} from 'lucide-react'
import { useStore } from '@/lib/store'
import { CampaignWizard } from '@/components/campaign-wizard'
import { cn, formatDate } from '@/lib/utils'
import type { PopupType } from '@/lib/types'

const POPUP_TYPE_LABELS: Record<PopupType, string> = {
  'mini-quiz': 'Mini Quiz',
  'spin-to-win': 'Spin to Win',
  'mystery-box': 'Mystery Box',
  'scratch-off': 'Scratch Off',
  'plinko': 'Plinko',
  'micro-commitment': 'Micro Commitment',
  'none': 'Direct Signup',
}

const POPUP_TYPE_EMOJI: Record<PopupType, string> = {
  'mini-quiz': '🎯',
  'spin-to-win': '🎡',
  'mystery-box': '🎁',
  'scratch-off': '🎰',
  'plinko': '📌',
  'micro-commitment': '💬',
  'none': '📧',
}

const NAV_CARDS = [
  { href: '/theme', icon: Palette, label: 'Theme', desc: 'Edit your brand theme', color: 'bg-violet-100 text-violet-600' },
  { href: '/targeting-rules', icon: Target, label: 'Targeting Rules', desc: 'Define reusable targeting', color: 'bg-blue-100 text-blue-600' },
  { href: '/popups', icon: Layers, label: 'Popups', desc: 'View all your popups', color: 'bg-emerald-100 text-emerald-600' },
  { href: '/rewards', icon: Gift, label: 'Rewards', desc: 'Manage discount rewards', color: 'bg-amber-100 text-amber-600' },
  { href: '/ab-tests', icon: FlaskConical, label: 'A/B Tests', desc: 'Test popup variants', color: 'bg-pink-100 text-pink-600' },
]

export default function CampaignsPage() {
  const { campaigns, popups, rewards, targetingRules, toggleCampaign, deleteCampaign } = useStore()
  const [showWizard, setShowWizard] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)

  const getPopup = (id?: string) => popups.find((p) => p.id === id)
  const getReward = (id?: string) => rewards.find((r) => r.id === id)
  const getRule = (id: string) => targetingRules.find((r) => r.id === id)

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Campaigns</h1>
          <p className="text-sm text-slate-500 mt-0.5">{campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setShowWizard(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> Create Campaign
        </button>
      </div>

      {/* Nav cards */}
      <div className="grid grid-cols-5 gap-3 mb-8">
        {NAV_CARDS.map(({ href, icon: Icon, label, desc, color }) => (
          <Link key={href} href={href}
            className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-violet-300 hover:shadow-sm transition-all group">
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-3', color)}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="font-semibold text-slate-900 text-sm">{label}</p>
            <p className="text-xs text-slate-400 mt-0.5 leading-tight">{desc}</p>
          </Link>
        ))}
      </div>

      {/* Campaign list */}
      <div className="space-y-3">
        {campaigns.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-400 text-lg mb-3">No campaigns yet</p>
            <button onClick={() => setShowWizard(true)}
              className="text-violet-600 font-medium hover:underline">
              Create your first campaign →
            </button>
          </div>
        ) : (
          campaigns.map((campaign) => {
            const popup = getPopup(campaign.popupId)
            const reward = getReward(popup?.rewardId)
            const rule = getRule(campaign.targetingRuleId)
            const isExpanded = expandedId === campaign.id

            return (
              <div key={campaign.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 transition-colors">
                {/* Campaign header */}
                <div className="flex items-center gap-4 px-5 py-4">
                  {/* Toggle */}
                  <button onClick={() => toggleCampaign(campaign.id)} className="shrink-0">
                    {campaign.enabled
                      ? <ToggleRight className="w-8 h-8 text-violet-600" />
                      : <ToggleLeft className="w-8 h-8 text-slate-300" />}
                  </button>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900 truncate">{campaign.name}</h3>
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', {
                        'bg-emerald-100 text-emerald-700': campaign.status === 'live',
                        'bg-slate-100 text-slate-500': campaign.status === 'draft',
                        'bg-amber-100 text-amber-700': campaign.status === 'never-published',
                      })}>
                        {campaign.status === 'live' ? 'Live' : campaign.status === 'draft' ? 'Draft' : 'Never published'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Targeting: {rule?.name || 'No rule'} · Updated {formatDate(campaign.updatedAt)}
                    </p>
                  </div>

                  {/* Right actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Link href="/ab-tests" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50">
                      <FlaskConical className="w-3.5 h-3.5" /> A/B Test
                    </Link>
                    <Link href="/reports" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50">
                      <BarChart3 className="w-3.5 h-3.5" /> Analytics
                    </Link>

                    {/* More menu */}
                    <div className="relative">
                      <button
                        onClick={() => setOpenMenuId(openMenuId === campaign.id ? null : campaign.id)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                      {openMenuId === campaign.id && (
                        <div className="absolute right-0 top-8 bg-white border border-slate-200 rounded-xl shadow-lg z-10 py-1 w-40">
                          <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                            <Copy className="w-3.5 h-3.5" /> Duplicate
                          </button>
                          <button
                            onClick={() => { deleteCampaign(campaign.id); setOpenMenuId(null) }}
                            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </div>

                    <button onClick={() => setExpandedId(isExpanded ? null : campaign.id)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded popup info */}
                {isExpanded && (
                  <div className="border-t border-slate-100 px-5 py-4 bg-slate-50">
                    {popup ? (
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-2xl shrink-0">
                          {POPUP_TYPE_EMOJI[popup.type]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-900 text-sm">{popup.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {POPUP_TYPE_LABELS[popup.type]} · Updated {formatDate(popup.updatedAt)}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            {reward && (
                              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                                🎟 {reward.name}
                              </span>
                            )}
                            <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', {
                              'bg-emerald-100 text-emerald-700': popup.status === 'published',
                              'bg-slate-100 text-slate-500': popup.status === 'draft',
                              'bg-red-100 text-red-600': popup.status === 'archived',
                            })}>
                              {popup.status}
                            </span>
                            {popup.collectEmail && <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-medium">Email</span>}
                            {popup.collectPhone && <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-medium">SMS</span>}
                          </div>
                        </div>
                        <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-white transition-colors">
                          <Eye className="w-3.5 h-3.5" /> Preview
                        </button>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-sm text-slate-400 mb-2">No popup created yet</p>
                        <button onClick={() => setShowWizard(true)}
                          className="text-xs text-violet-600 font-medium hover:underline">
                          Click to start building →
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {showWizard && (
        <CampaignWizard
          onClose={() => setShowWizard(false)}
          onComplete={() => setShowWizard(false)}
        />
      )}

      {openMenuId && (
        <div className="fixed inset-0 z-[5]" onClick={() => setOpenMenuId(null)} />
      )}
    </div>
  )
}
