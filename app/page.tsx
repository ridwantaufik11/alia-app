'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Plus, MoreHorizontal, ToggleLeft, ToggleRight, ExternalLink,
  FlaskConical, BarChart3, ChevronDown, ChevronUp, Trash2, Copy,
  Zap, X, AlertCircle, Info, ListOrdered, PenLine, Check,
  Settings2, OctagonX,
} from 'lucide-react'
import { useStore } from '@/lib/store'
import { CampaignWizard } from '@/components/campaign-wizard'
import { cn, formatDate } from '@/lib/utils'
import type { Campaign, Popup, Reward, ABTest, PopupType } from '@/lib/types'

const POPUP_TYPE_LABELS: Record<PopupType, string> = {
  'mini-quiz': 'Mini Quiz',
  'spin-to-win': 'Spin to Win',
  'mystery-box': 'Mystery Box',
  'scratch-off': 'Scratch Off',
  'plinko': 'Plinko',
  'micro-commitment': 'Micro Commitment',
  'none': 'Direct Signup',
  'blank': 'Unbuilt',
}

const POPUP_TYPE_EMOJI: Record<PopupType, string> = {
  'mini-quiz': '🎯',
  'spin-to-win': '🎡',
  'mystery-box': '🎁',
  'scratch-off': '🎰',
  'plinko': '📌',
  'micro-commitment': '💬',
  'none': '📧',
  'blank': '',
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export default function CampaignsPage() {
  const {
    campaigns, popups, rewards, targetingRules, abTests,
    toggleCampaign, deleteCampaign, updateCampaign,
    clonePopupAsVariant, addBlankVariantToCampaign, removeVariantFromCampaign,
    addABTest, updateABTest,
  } = useStore()

  const [showWizard, setShowWizard] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [variantsExpandedIds, setVariantsExpandedIds] = useState<Set<string>>(new Set(['c1']))
  const [addVariantMenuId, setAddVariantMenuId] = useState<string | null>(null)
  const [variantMenuId, setVariantMenuId] = useState<string | null>(null)
  const [abTestCampaignId, setAbTestCampaignId] = useState<string | null>(null)
  const [forceFinishTestId, setForceFinishTestId] = useState<string | null>(null)

  const getPopup = (id?: string) => popups.find((p) => p.id === id)
  const getReward = (id?: string) => rewards.find((r) => r.id === id)
  const getRule = (id: string) => targetingRules.find((r) => r.id === id)
  const getVariantPopups = (campaign: Campaign) =>
    campaign.variantPopupIds.map((id) => popups.find((p) => p.id === id)).filter(Boolean) as Popup[]
  const getActiveTest = (campaignId: string) =>
    abTests.find((t) => t.campaignId === campaignId && t.status === 'running')

  const toggleVariantsExpanded = (campaignId: string) => {
    setVariantsExpandedIds((prev) => {
      const next = new Set(prev)
      next.has(campaignId) ? next.delete(campaignId) : next.add(campaignId)
      return next
    })
  }

  const handleAddVariant = (campaignId: string, mode: 'clone' | 'blank') => {
    if (mode === 'clone') clonePopupAsVariant(campaignId)
    else addBlankVariantToCampaign(campaignId)
    setAddVariantMenuId(null)
    // Auto-expand variants section after adding
    setVariantsExpandedIds((prev) => new Set(prev).add(campaignId))
  }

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

      {/* Campaign list */}
      <div className="space-y-3">
        {campaigns.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-400 text-lg mb-3">No campaigns yet</p>
            <button onClick={() => setShowWizard(true)} className="text-violet-600 font-medium hover:underline">
              Create your first campaign →
            </button>
          </div>
        ) : (
          campaigns.map((campaign) => {
            const popup = getPopup(campaign.popupId)
            const reward = getReward(popup?.rewardId)
            const rule = getRule(campaign.targetingRuleId)
            const isExpanded = expandedId === campaign.id
            const variantPopups = getVariantPopups(campaign)
            const hasVariants = variantPopups.length > 0
            const isVariantsExpanded = variantsExpandedIds.has(campaign.id)
            const activeTest = getActiveTest(campaign.id)
            const testIsRunning = !!activeTest

            return (
              <div key={campaign.id} className="bg-white border border-slate-200 rounded-2xl hover:border-slate-300 transition-colors">
                {/* Campaign header row */}
                <div
                  className="flex items-center gap-4 px-5 py-4 cursor-pointer select-none"
                  onClick={() => setExpandedId(isExpanded ? null : campaign.id)}
                >
                  <button onClick={(e) => { e.stopPropagation(); toggleCampaign(campaign.id) }} className="shrink-0">
                    {campaign.enabled
                      ? <ToggleRight className="w-8 h-8 text-violet-600" />
                      : <ToggleLeft className="w-8 h-8 text-slate-300" />}
                  </button>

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
                      {testIsRunning && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-violet-100 text-violet-700 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse inline-block" />
                          A/B test running
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Targeting: {rule?.name || 'No rule'} · Updated {formatDate(campaign.updatedAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <Link href="/reports" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50">
                      <BarChart3 className="w-3.5 h-3.5" /> Analytics
                    </Link>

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
                            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="p-1.5 rounded-lg text-slate-400 pointer-events-none">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* Expanded view */}
                {isExpanded && (
                  <div className="border-t border-slate-100">
                    {/* Active popup section */}
                    <div className="px-5 pt-4 pb-4 bg-white">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-700">Active popup</p>
                          <p className="text-xs text-slate-400">
                            {campaign.status === 'live' ? 'This popup is currently live on your store' : 'Publish campaign to make the popup live'}
                          </p>
                        </div>
                        <button className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 transition-colors">
                          <ListOrdered className="w-3.5 h-3.5" /> View past tests
                        </button>
                      </div>

                      {popup ? (
                        <div className="flex items-center gap-4 p-3 border border-slate-200 rounded-xl bg-slate-50/50">
                          <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-2xl shrink-0">
                            {POPUP_TYPE_EMOJI[popup.type]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-900 text-sm">{popup.name}</p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {POPUP_TYPE_LABELS[popup.type]} · Edited at {formatTime(popup.updatedAt)}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                              {reward && (
                                <span className="text-xs bg-slate-800 text-white px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                                  ⚙ {reward.name}
                                </span>
                              )}
                              {popup.collectEmail && <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-medium">Email</span>}
                              {popup.collectPhone && <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-medium">SMS</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {/* "Add variant" only shown when no variants exist and no test running */}
                            {!hasVariants && !testIsRunning && (
                              <div className="relative">
                                <button
                                  onClick={() => setAddVariantMenuId(addVariantMenuId === campaign.id ? null : campaign.id)}
                                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                                >
                                  <Plus className="w-3.5 h-3.5" /> Add variant
                                  <ChevronDown className="w-3 h-3" />
                                </button>
                                {addVariantMenuId === campaign.id && (
                                  <div className="absolute right-0 top-10 bg-white border border-slate-200 rounded-xl shadow-lg z-20 py-1 w-48">
                                    <button
                                      onClick={() => handleAddVariant(campaign.id, 'clone')}
                                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                                    >
                                      <Copy className="w-3.5 h-3.5 text-slate-400" /> Clone active popup
                                    </button>
                                    <button
                                      onClick={() => handleAddVariant(campaign.id, 'blank')}
                                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                                    >
                                      <PenLine className="w-3.5 h-3.5 text-slate-400" /> Create from scratch
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                            <Link
                              href={`/popups/${popup.id}`}
                              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-white transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" /> Edit Popup
                            </Link>
                            <button className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-white transition-colors">
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-6 border border-dashed border-slate-300 rounded-xl">
                          <p className="text-sm text-slate-400 mb-2">No popup created yet</p>
                          <button onClick={() => setShowWizard(true)} className="text-xs text-violet-600 font-medium hover:underline">
                            Click to start building →
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Variants section — only shown when variants exist */}
                    {hasVariants && (
                      <div className="border-t border-slate-100 px-5 py-4 bg-slate-50">
                        {/* Running test banner */}
                        {testIsRunning && activeTest && (
                          <div className="mb-4 flex items-center justify-between gap-4 bg-violet-50 border border-violet-200 rounded-xl px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse shrink-0" />
                              <div>
                                <p className="text-sm font-semibold text-violet-800">"{activeTest.name}" is running</p>
                                <p className="text-xs text-violet-600 mt-0.5">
                                  {activeTest.durationDays} days · started {formatDate(activeTest.startDate)} · winner auto-selected when time ends
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => setForceFinishTestId(activeTest.id)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-violet-300 text-xs font-medium text-violet-700 hover:bg-violet-100 transition-colors shrink-0"
                            >
                              <OctagonX className="w-3.5 h-3.5" /> Force finish
                            </button>
                          </div>
                        )}

                        {/* Variants header */}
                        <div className="flex items-center justify-between mb-3 gap-4">
                          <button
                            onClick={() => toggleVariantsExpanded(campaign.id)}
                            className="flex items-center gap-1.5 text-left"
                          >
                            {isVariantsExpanded
                              ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                              : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                            <p className="text-sm font-semibold text-slate-700">
                              Variants ({variantPopups.length})
                            </p>
                          </button>

                          <div className="flex items-center gap-2 shrink-0">
                            {!testIsRunning && (
                              <>
                                {/* Add variant dropdown */}
                                <div className="relative">
                                  <button
                                    onClick={() => setAddVariantMenuId(addVariantMenuId === campaign.id ? null : campaign.id)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50"
                                  >
                                    <Plus className="w-3.5 h-3.5" /> Add variant
                                    <ChevronDown className="w-3 h-3" />
                                  </button>
                                  {addVariantMenuId === campaign.id && (
                                    <div className="absolute right-0 top-9 bg-white border border-slate-200 rounded-xl shadow-lg z-20 py-1 w-48">
                                      <button
                                        onClick={() => handleAddVariant(campaign.id, 'clone')}
                                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                                      >
                                        <Copy className="w-3.5 h-3.5 text-slate-400" /> Clone active popup
                                      </button>
                                      <button
                                        onClick={() => handleAddVariant(campaign.id, 'blank')}
                                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                                      >
                                        <PenLine className="w-3.5 h-3.5 text-slate-400" /> Create from scratch
                                      </button>
                                    </div>
                                  )}
                                </div>

                                {/* Configure A/B Test — primary action */}
                                <button
                                  onClick={() => setAbTestCampaignId(campaign.id)}
                                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 transition-colors"
                                >
                                  <Settings2 className="w-3.5 h-3.5" /> Configure A/B Test
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Variant cards */}
                        {isVariantsExpanded && (
                          <div className="space-y-2">
                            {variantPopups.map((vPopup) => {
                              const vReward = getReward(vPopup.rewardId)
                              const isBlank = vPopup.type === 'blank'
                              return (
                                <div
                                  key={vPopup.id}
                                  className="flex items-center gap-4 p-3 bg-white rounded-xl border border-slate-200"
                                >
                                  {isBlank ? (
                                    <div className="w-14 h-14 rounded-xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center gap-0.5 shrink-0">
                                      <PenLine className="w-4 h-4 text-slate-400" />
                                      <span className="text-[9px] text-slate-400 font-medium leading-tight text-center">START<br />BUILDING</span>
                                    </div>
                                  ) : (
                                    <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-2xl shrink-0">
                                      {POPUP_TYPE_EMOJI[vPopup.type]}
                                    </div>
                                  )}

                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <p className="font-medium text-slate-900 text-sm">{vPopup.name}</p>
                                      {!isBlank && (
                                        <span className="text-xs text-emerald-600 flex items-center gap-0.5 font-medium">
                                          <Check className="w-3 h-3" /> Ready
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                      {isBlank ? 'Click to start building' : `Edited at ${formatTime(vPopup.updatedAt)}`}
                                    </p>
                                    {vReward && (
                                      <span className="inline-flex items-center mt-1.5 text-xs bg-slate-800 text-white px-2 py-0.5 rounded-full font-medium gap-1">
                                        ⚙ {vReward.name}
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    {!isBlank && (
                                      <Link
                                        href={`/popups/${vPopup.id}`}
                                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                                      >
                                        <ExternalLink className="w-3.5 h-3.5" /> Preview
                                      </Link>
                                    )}
                                    {!testIsRunning && (
                                      <div className="relative">
                                        <button
                                          onClick={() => setVariantMenuId(variantMenuId === vPopup.id ? null : vPopup.id)}
                                          className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors"
                                        >
                                          <MoreHorizontal className="w-4 h-4" />
                                        </button>
                                        {variantMenuId === vPopup.id && (
                                          <div className="absolute right-0 top-9 bg-white border border-slate-200 rounded-xl shadow-lg z-20 py-1 w-44">
                                            <button className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
                                              <Copy className="w-3.5 h-3.5 text-slate-400" /> Duplicate
                                            </button>
                                            <button
                                              onClick={() => { removeVariantFromCampaign(campaign.id, vPopup.id); setVariantMenuId(null) }}
                                              className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" /> Remove variant
                                            </button>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}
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

      {abTestCampaignId && (() => {
        const campaign = campaigns.find((c) => c.id === abTestCampaignId)
        if (!campaign) return null
        const mainPopup = getPopup(campaign.popupId)
        const variantPopups = getVariantPopups(campaign)
        return (
          <StartABTestModal
            campaign={campaign}
            mainPopup={mainPopup}
            variantPopups={variantPopups}
            onClose={() => setAbTestCampaignId(null)}
            onStart={(test) => {
              addABTest(test)
              setAbTestCampaignId(null)
            }}
            onActivate={() => updateCampaign(campaign.id, { enabled: true, status: 'live' })}
          />
        )
      })()}

      {/* Force finish confirmation */}
      {forceFinishTestId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Force finish A/B test?</h3>
            <p className="text-sm text-slate-500 mb-6">
              The test will end immediately. The best-performing variant so far will be automatically selected as the winner and become the active popup.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setForceFinishTestId(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 font-medium hover:bg-slate-50"
              >
                Keep running
              </button>
              <button
                onClick={() => {
                  const test = abTests.find((t) => t.id === forceFinishTestId)
                  if (test) {
                    const winner = [...test.variants].sort((a, b) =>
                      (b.optins / Math.max(b.visitors, 1)) - (a.optins / Math.max(a.visitors, 1))
                    )[0]
                    updateABTest(forceFinishTestId, {
                      status: 'completed',
                      winnerVariantId: winner?.popupId,
                    })
                  }
                  setForceFinishTestId(null)
                }}
                className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700"
              >
                End test & pick winner
              </button>
            </div>
          </div>
        </div>
      )}

      {(openMenuId || addVariantMenuId || variantMenuId) && (
        <div
          className="fixed inset-0 z-[5]"
          onClick={() => { setOpenMenuId(null); setAddVariantMenuId(null); setVariantMenuId(null) }}
        />
      )}
    </div>
  )
}

function StartABTestModal({
  campaign, mainPopup, variantPopups, onClose, onStart, onActivate,
}: {
  campaign: Campaign
  mainPopup?: Popup
  variantPopups: Popup[]
  onClose: () => void
  onStart: (test: Omit<ABTest, 'id'>) => void
  onActivate: () => void
}) {
  const allPopups = [
    ...(mainPopup ? [mainPopup] : []),
    ...variantPopups.filter((p) => p.type !== 'blank'),
  ]

  const equalPct = allPopups.length > 0 ? Math.floor(100 / allPopups.length) : 0
  const remainder = 100 - equalPct * allPopups.length

  const [title, setTitle] = useState('')
  const [controlPopupId, setControlPopupId] = useState(mainPopup?.id || allPopups[0]?.id || '')
  const [equalSplit, setEqualSplit] = useState(true)
  const [weights, setWeights] = useState<Record<string, number>>(
    Object.fromEntries(allPopups.map((p, i) => [p.id, equalPct + (i === 0 ? remainder : 0)]))
  )
  const [duration, setDuration] = useState(14)
  const [aiEnabled, setAiEnabled] = useState(false)
  const [showActivationConfirm, setShowActivationConfirm] = useState(false)

  const totalWeight = Object.values(weights).reduce((s, w) => s + w, 0)

  const applyEqualSplit = () => {
    setWeights(Object.fromEntries(allPopups.map((p, i) => [p.id, equalPct + (i === 0 ? remainder : 0)])))
  }

  const toggleEqualSplit = (on: boolean) => {
    setEqualSplit(on)
    if (on) applyEqualSplit()
  }

  const updateWeight = (popupId: string, val: number) => {
    setWeights((prev) => ({ ...prev, [popupId]: isNaN(val) ? 0 : val }))
  }

  const submitTest = () => {
    onStart({
      name: title,
      campaignId: campaign.id,
      variants: allPopups.map((p) => ({
        popupId: p.id,
        popupName: p.name,
        percentage: weights[p.id] ?? 0,
        visitors: 0,
        optins: 0,
        conversions: 0,
        revenue: 0,
      })),
      aiEnabled,
      durationDays: duration,
      status: 'running',
      startDate: new Date().toISOString(),
    })
  }

  const handleStart = () => {
    if (!title.trim() || totalWeight !== 100 || allPopups.length < 2) return
    if (campaign.status !== 'live') {
      setShowActivationConfirm(true)
      return
    }
    submitTest()
  }

  const canSubmit = title.trim().length > 0 && totalWeight === 100 && allPopups.length >= 2

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-900">Configure A/B test</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-8 py-6 space-y-7">
          <p className="text-sm text-slate-600">
            This will create a new A/B test with <strong>{allPopups.length} popups</strong>.
          </p>

          {allPopups.length < 2 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <p className="text-sm text-amber-700">
                You need at least 2 built popups (active popup + at least one non-blank variant) to start an A/B test.
              </p>
            </div>
          )}

          {/* Title */}
          <div className="grid grid-cols-3 gap-6 items-start">
            <div>
              <p className="text-sm font-semibold text-slate-800">Title</p>
              <p className="text-xs text-slate-500 mt-1">Pick a descriptive title for your A/B test</p>
            </div>
            <div className="col-span-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a title"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-violet-500 placeholder:text-slate-300"
              />
            </div>
          </div>

          {/* Control */}
          <div className="grid grid-cols-3 gap-6 items-start">
            <div>
              <p className="text-sm font-semibold text-slate-800">Control</p>
              <p className="text-xs text-slate-500 mt-1">All variants will be compared to this popup</p>
            </div>
            <div className="col-span-2">
              <select
                value={controlPopupId}
                onChange={(e) => setControlPopupId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-violet-500 bg-white"
              >
                {allPopups.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>

          {/* Traffic weight */}
          <div className="grid grid-cols-3 gap-6 items-start">
            <div>
              <p className="text-sm font-semibold text-slate-800">Traffic weight</p>
              <p className="text-xs text-slate-500 mt-1">How much traffic each popup will receive</p>
            </div>
            <div className="col-span-2">
              <div className="flex items-center justify-between mb-3">
                {totalWeight !== 100 && (
                  <p className="text-xs text-red-500 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    Traffic must add up to 100% (currently {totalWeight}%)
                  </p>
                )}
                <div className="ml-auto flex items-center gap-2.5">
                  <span className="text-sm text-slate-600">Equal traffic split:</span>
                  <button
                    onClick={() => toggleEqualSplit(!equalSplit)}
                    className={cn(
                      'relative w-10 h-6 rounded-full transition-colors duration-200',
                      equalSplit ? 'bg-slate-800' : 'bg-slate-200'
                    )}
                  >
                    <span className={cn(
                      'absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200',
                      equalSplit ? 'translate-x-4' : 'translate-x-0'
                    )} />
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                {allPopups.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 py-2">
                    <span className="flex-1 text-sm text-slate-700 truncate">{p.name}</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={weights[p.id] ?? 0}
                        onChange={(e) => { setEqualSplit(false); updateWeight(p.id, Number(e.target.value)) }}
                        className="w-16 border border-slate-200 rounded-lg px-2 py-1.5 text-sm text-center outline-none focus:ring-2 focus:ring-violet-500"
                      />
                      <span className="text-sm text-slate-500">%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Duration */}
          <div className="grid grid-cols-3 gap-6 items-start">
            <div>
              <p className="text-sm font-semibold text-slate-800">Duration</p>
              <p className="text-xs text-slate-500 mt-1">How long to run the A/B test</p>
            </div>
            <div className="col-span-2">
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min={3}
                  max={60}
                  step={1}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="flex-1 accent-violet-600"
                />
                <div className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-3 py-1.5 min-w-[80px] justify-center">
                  <span className="text-sm font-semibold text-slate-900">{duration}</span>
                  <span className="text-sm text-slate-500">days</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Smart allocation */}
          <div className="flex items-start gap-3 p-4 rounded-xl border border-slate-200">
            <div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <p className="text-sm font-medium text-slate-800">AI Smart Allocation</p>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                AI continuously shifts more traffic to better-performing variants as results come in.
              </p>
            </div>
          </div>

          {/* Winner disclaimer */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
            <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
            <p className="text-sm text-blue-700 leading-relaxed">
              After <strong>{duration} days</strong>, the test ends and the best-performing variant
              automatically becomes the active popup for <strong>{campaign.name}</strong>.
              You can force-finish the test early to pick a winner manually.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-8 py-5 border-t border-slate-100">
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 font-medium hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleStart}
            disabled={!canSubmit}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Start A/B Testing Now
          </button>
        </div>
      </div>

      {/* Campaign activation confirmation */}
      {showActivationConfirm && (
        <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Campaign is not active</h3>
            <p className="text-sm text-slate-500 mb-6">
              Selected campaign is not active yet. Do you want to activate the campaign now?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowActivationConfirm(false)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 font-medium hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onActivate()
                  setShowActivationConfirm(false)
                  submitTest()
                }}
                className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 transition-colors"
              >
                Yes, activate and run A/B testing now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
