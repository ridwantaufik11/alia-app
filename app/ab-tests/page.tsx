'use client'

import { useState } from 'react'
import { Plus, Zap, Trophy, TrendingUp, Clock, Pause, Play, ChevronDown, ChevronUp, Flag, CheckCircle2 } from 'lucide-react'
import { useStore } from '@/lib/store'
import { cn, formatDate, formatPercent } from '@/lib/utils'
import type { Campaign, Popup, ABTest, ABTestVariant } from '@/lib/types'

export default function ABTestsPage() {
  const { abTests, campaigns, popups, updateABTest } = useStore()
  const [expandedId, setExpandedId] = useState<string | null>(abTests[0]?.id || null)
  const [showCreate, setShowCreate] = useState(false)
  const [forceFinishTest, setForceFinishTest] = useState<ABTest | null>(null)

  const getCampaign = (id: string) => campaigns.find((c) => c.id === id)
  const getPopup = (id: string) => popups.find((p) => p.id === id)

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">A/B Tests</h1>
          <p className="text-sm text-slate-500 mt-0.5">Test popup variants to find what converts best</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> Create A/B Test
        </button>
      </div>

      {/* Tests list */}
      <div className="space-y-4">
        {abTests.map((test) => {
          const campaign = getCampaign(test.campaignId)
          const isExpanded = expandedId === test.id
          const totalVisitors = test.variants.reduce((s, v) => s + v.visitors, 0)
          const totalOptins = test.variants.reduce((s, v) => s + v.optins, 0)
          const totalRevenue = test.variants.reduce((s, v) => s + v.revenue, 0)
          const bestVariant = [...test.variants].sort((a, b) => b.optins / b.visitors - a.optins / a.visitors)[0]

          return (
            <div key={test.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              {/* Header */}
              <div className="p-5 flex items-start gap-4">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', {
                  'bg-emerald-100': test.status === 'running',
                  'bg-slate-100': test.status === 'paused',
                  'bg-violet-100': test.status === 'completed',
                })}>
                  {test.status === 'running' && <TrendingUp className="w-5 h-5 text-emerald-600" />}
                  {test.status === 'paused' && <Pause className="w-5 h-5 text-slate-500" />}
                  {test.status === 'completed' && <Trophy className="w-5 h-5 text-violet-600" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-slate-900">{test.name}</h3>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', {
                      'bg-emerald-100 text-emerald-700': test.status === 'running',
                      'bg-slate-100 text-slate-500': test.status === 'paused',
                      'bg-violet-100 text-violet-700': test.status === 'completed',
                    })}>
                      {test.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Campaign: {campaign?.name || 'Unknown'} · Started {formatDate(test.startDate)} · {test.durationDays} day{test.durationDays !== 1 ? 's' : ''}
                  </p>

                  {/* Summary stats */}
                  <div className="flex items-center gap-6 mt-3">
                    <div>
                      <p className="text-lg font-bold text-slate-900">{totalVisitors.toLocaleString()}</p>
                      <p className="text-xs text-slate-400">Total visitors</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-slate-900">{totalOptins.toLocaleString()}</p>
                      <p className="text-xs text-slate-400">Total opt-ins</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-emerald-600">
                        {totalVisitors > 0 ? formatPercent((totalOptins / totalVisitors) * 100) : '—'}
                      </p>
                      <p className="text-xs text-slate-400">Avg. opt-in rate</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-slate-900">${totalRevenue.toLocaleString()}</p>
                      <p className="text-xs text-slate-400">Total revenue</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {test.status === 'running' && (
                    <>
                      <button onClick={() => setForceFinishTest(test)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-violet-200 text-xs font-medium text-violet-600 hover:bg-violet-50 transition-colors">
                        <Flag className="w-3.5 h-3.5" /> Force Finish
                      </button>
                      <button onClick={() => updateABTest(test.id, { status: 'paused' })}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50">
                        <Pause className="w-3.5 h-3.5" /> Pause
                      </button>
                    </>
                  )}
                  {test.status === 'paused' && (
                    <button onClick={() => updateABTest(test.id, { status: 'running' })}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-violet-600 hover:bg-violet-50">
                      <Play className="w-3.5 h-3.5" /> Resume
                    </button>
                  )}
                  <button onClick={() => setExpandedId(isExpanded ? null : test.id)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Variants detail */}
              {isExpanded && (
                <div className="border-t border-slate-100 p-5 bg-slate-50">
                  <div className="mb-4 flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-slate-700">Variants</h4>
                  </div>

                  <div className="space-y-3">
                    {test.variants.map((variant, idx) => {
                      const optInRate = variant.visitors > 0 ? (variant.optins / variant.visitors) * 100 : 0
                      const isWinner = test.winnerVariantId === variant.popupId || (!test.winnerVariantId && variant === bestVariant && test.status === 'running')
                      return (
                        <div key={variant.popupId}
                          className={cn('bg-white rounded-xl p-4 border-2 transition-colors', {
                            'border-violet-400': isWinner && test.status === 'completed',
                            'border-emerald-300': isWinner && test.status === 'running',
                            'border-slate-200': !isWinner,
                          })}
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600 shrink-0">
                              {String.fromCharCode(65 + idx)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-medium text-slate-900 text-sm truncate">{variant.popupName}</p>
                                {(test.winnerVariantId === variant.popupId) && (
                                  <span className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1 shrink-0">
                                    <Trophy className="w-3 h-3" /> Winner
                                  </span>
                                )}
                              </div>
                              {/* Traffic bar */}
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-violet-500 transition-all"
                                    style={{ width: `${variant.percentage}%` }}
                                  />
                                </div>
                                <span className="text-xs text-slate-500 w-10 text-right">{variant.percentage}%</span>
                              </div>
                            </div>
                            <div className="grid grid-cols-4 gap-4 shrink-0">
                              <div className="text-center">
                                <p className="text-sm font-semibold text-slate-900">{variant.visitors.toLocaleString()}</p>
                                <p className="text-xs text-slate-400">Visitors</p>
                              </div>
                              <div className="text-center">
                                <p className="text-sm font-semibold text-slate-900">{variant.optins.toLocaleString()}</p>
                                <p className="text-xs text-slate-400">Opt-ins</p>
                              </div>
                              <div className="text-center">
                                <p className={cn('text-sm font-semibold', isWinner ? 'text-emerald-600' : 'text-slate-900')}>
                                  {formatPercent(optInRate)}
                                </p>
                                <p className="text-xs text-slate-400">Opt-in rate</p>
                              </div>
                              <div className="text-center">
                                <p className="text-sm font-semibold text-slate-900">${variant.revenue.toLocaleString()}</p>
                                <p className="text-xs text-slate-400">Revenue</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Auto-route info */}
                  {test.status === 'running' && (
                    <div className="mt-4 bg-slate-100 border border-slate-200 rounded-xl p-4">
                      <p className="text-xs text-slate-600">
                        After the test duration finishes, system will automatically route 100% of traffic to the best-performing variant and disable all other variants.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}

        {abTests.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-400 mb-3">No A/B tests yet</p>
            <button onClick={() => setShowCreate(true)} className="text-violet-600 font-medium hover:underline">
              Create your first test →
            </button>
          </div>
        )}
      </div>

      {/* Create modal placeholder */}
      {showCreate && (
        <CreateABTestModal
          campaigns={campaigns}
          popups={popups}
          onClose={() => setShowCreate(false)}
          onSave={(test) => {
            useStore.getState().addABTest(test)
            setShowCreate(false)
          }}
        />
      )}

      {forceFinishTest && (
        <ForceFinishModal
          test={forceFinishTest}
          onClose={() => setForceFinishTest(null)}
          onConfirm={(winnerId) => {
            updateABTest(forceFinishTest.id, {
              status: 'completed',
              winnerVariantId: winnerId ?? undefined,
            })
            setForceFinishTest(null)
          }}
        />
      )}
    </div>
  )
}

function ForceFinishModal({
  test,
  onClose,
  onConfirm,
}: {
  test: ABTest
  onClose: () => void
  onConfirm: (winnerId: string | null) => void
}) {
  const bestVariant = [...test.variants].sort((a, b) => {
    const rateA = a.visitors > 0 ? a.optins / a.visitors : 0
    const rateB = b.visitors > 0 ? b.optins / b.visitors : 0
    return rateB - rateA
  })[0]

  const [choice, setChoice] = useState<'keep' | 'best' | null>(null)

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center shrink-0">
              <Flag className="w-4.5 h-4.5 text-violet-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Force finish test</h2>
          </div>
          <p className="text-sm text-slate-500 mt-2">
            End <span className="font-medium text-slate-700">{test.name}</span> early. Choose how to proceed after the test stops.
          </p>
        </div>

        <div className="px-6 pb-6 space-y-3">
          {/* Option 1 — keep current */}
          <button
            onClick={() => setChoice('keep')}
            className={cn(
              'w-full text-left p-4 rounded-xl border-2 transition-colors',
              choice === 'keep' ? 'border-violet-500 bg-violet-50' : 'border-slate-200 hover:border-slate-300'
            )}
          >
            <div className="flex items-start gap-3">
              <div className={cn('w-5 h-5 rounded-full border-2 mt-0.5 shrink-0 flex items-center justify-center transition-colors',
                choice === 'keep' ? 'border-violet-500 bg-violet-500' : 'border-slate-300'
              )}>
                {choice === 'keep' && <CheckCircle2 className="w-4 h-4 text-white" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Keep current active popup</p>
                <p className="text-xs text-slate-500 mt-0.5">Stop the test without declaring a winner. Traffic continues as-is with the existing split.</p>
              </div>
            </div>
          </button>

          {/* Option 2 — best performing */}
          <button
            onClick={() => setChoice('best')}
            className={cn(
              'w-full text-left p-4 rounded-xl border-2 transition-colors',
              choice === 'best' ? 'border-violet-500 bg-violet-50' : 'border-slate-200 hover:border-slate-300'
            )}
          >
            <div className="flex items-start gap-3">
              <div className={cn('w-5 h-5 rounded-full border-2 mt-0.5 shrink-0 flex items-center justify-center transition-colors',
                choice === 'best' ? 'border-violet-500 bg-violet-500' : 'border-slate-300'
              )}>
                {choice === 'best' && <CheckCircle2 className="w-4 h-4 text-white" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">Choose best performing popup</p>
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1 shrink-0">
                    <Trophy className="w-3 h-3" /> Recommended
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Route 100% of traffic to{' '}
                  <span className="font-medium text-slate-700">{bestVariant.popupName}</span>
                  {bestVariant.visitors > 0
                    ? ` (${formatPercent((bestVariant.optins / bestVariant.visitors) * 100)} opt-in rate)`
                    : ' (no data yet)'}
                  .
                </p>
              </div>
            </div>
          </button>

          <div className="flex gap-3 pt-2">
            <button onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 font-medium hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button
              onClick={() => {
                if (choice === 'keep') onConfirm(null)
                else if (choice === 'best') onConfirm(bestVariant.popupId)
              }}
              disabled={choice === null}
              className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Finish Test
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CreateABTestModal({
  campaigns, popups, onClose, onSave,
}: {
  campaigns: Campaign[]
  popups: Popup[]
  onClose: () => void
  onSave: (test: Omit<ABTest, 'id'>) => void
}) {
  const [name, setName] = useState('')
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id || '')
  const [aiEnabled, setAiEnabled] = useState(false)
  const [duration, setDuration] = useState(14)
  const [variants, setVariants] = useState([
    { popupId: popups[0]?.id || '', percentage: 50 },
    { popupId: popups[1]?.id || '', percentage: 50 },
  ])

  const totalPct = variants.reduce((s, v) => s + v.percentage, 0)

  const updateVariantPct = (idx: number, val: number) => {
    const next = [...variants]
    next[idx] = { ...next[idx], percentage: val }
    setVariants(next)
  }

  const addVariant = () => {
    if (variants.length >= 3) return
    const remaining = 100 - totalPct
    setVariants([...variants, { popupId: popups[2]?.id || '', percentage: remaining > 0 ? remaining : 0 }])
  }

  const removeVariant = (idx: number) => {
    setVariants(variants.filter((_, i) => i !== idx))
  }

  const handleSave = () => {
    if (!name.trim() || totalPct !== 100) return
    onSave({
      name,
      campaignId,
      variants: variants.map((v, i) => ({
        popupId: v.popupId,
        popupName: popups.find((p) => p.id === v.popupId)?.name || `Variant ${i + 1}`,
        percentage: v.percentage,
        visitors: 0, optins: 0, conversions: 0, revenue: 0,
      })),
      aiEnabled,
      durationDays: duration,
      status: 'running',
      startDate: new Date().toISOString(),
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-slate-900 mb-6">Create A/B Test</h2>

        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-2">Test name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Summer vs Winter popup"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-violet-500" />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 block mb-2">Campaign</label>
            <select value={campaignId} onChange={(e) => setCampaignId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-violet-500 bg-white">
              {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-700">Variants</label>
              <span className={cn('text-xs font-medium', totalPct === 100 ? 'text-emerald-600' : 'text-red-500')}>
                {totalPct}% / 100%
              </span>
            </div>
            <div className="space-y-2">
              {variants.map((v, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="w-7 h-7 rounded-full bg-violet-100 text-violet-700 text-xs font-bold flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <select value={v.popupId} onChange={(e) => {
                    const next = [...variants]; next[idx] = { ...v, popupId: e.target.value }; setVariants(next)
                  }}
                    className="flex-1 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-violet-500 bg-white">
                    {popups.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  <div className="flex items-center gap-1.5">
                    <input type="number" min={1} max={99} value={v.percentage}
                      onChange={(e) => updateVariantPct(idx, Number(e.target.value))}
                      className="w-14 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-center outline-none focus:ring-2 focus:ring-violet-500" />
                    <span className="text-xs text-slate-500">%</span>
                  </div>
                  {variants.length > 2 && (
                    <button onClick={() => removeVariant(idx)} className="text-slate-400 hover:text-red-500 transition-colors text-lg leading-none">×</button>
                  )}
                </div>
              ))}
              {variants.length < 3 && (
                <button onClick={addVariant} className="w-full p-2.5 rounded-xl border border-dashed border-slate-300 text-xs text-slate-500 hover:border-violet-400 hover:text-violet-600 transition-colors">
                  + Add variant (max 3)
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 block mb-2">Test duration</label>
            <div className="flex items-center gap-3">
              <input type="range" min={7} max={60} step={7} value={duration} onChange={(e) => setDuration(Number(e.target.value))}
                className="flex-1 accent-violet-600" />
              <span className="text-sm text-slate-600 w-20 text-right">{duration} days</span>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl border border-slate-200">
            <div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <p className="text-sm font-medium text-slate-800">AI Smart Allocation</p>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">After the test period, AI automatically routes all traffic to the winning variant.</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50">Cancel</button>
          <button onClick={handleSave} disabled={!name.trim() || totalPct !== 100}
            className="flex-1 px-4 py-3 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed">
            Start Test
          </button>
        </div>
      </div>
    </div>
  )
}
