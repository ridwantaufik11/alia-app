'use client'

import { useState } from 'react'
import { X, ChevronRight, ChevronLeft, Check, Plus } from 'lucide-react'
import type { PopupType, FloatingButtonPosition, Trigger, AppTheme, Reward } from '@/lib/types'
import { defaultTheme } from '@/lib/mock-data'
import { useStore } from '@/lib/store'
import { generateId } from '@/lib/utils'
import { PopupPreview } from './popup-preview'

interface WizardState {
  step: number
  campaignName: string
  popupType: PopupType
  theme: AppTheme
  floatingButton: FloatingButtonPosition
  collectEmail: boolean
  collectPhone: boolean
  legalName: string
  tosUrl: string
  privacyUrl: string
  rewardId: string
  triggers: Trigger[]
}

const POPUP_TYPES: { type: PopupType; label: string; desc: string; badge?: string }[] = [
  { type: 'mini-quiz', label: 'Mini Quiz', desc: 'Highest signup rate', badge: '⭐ Top Performer' },
  { type: 'spin-to-win', label: 'Spin to Win', desc: 'Gamified email capture' },
  { type: 'mystery-box', label: 'Mystery Box', desc: 'Pick a box to reveal a hidden discount', badge: 'New' },
  { type: 'scratch-off', label: 'Scratch Off', desc: 'Interactive scratch-off card', badge: 'New' },
  { type: 'plinko', label: 'Plinko', desc: 'Drop the ball to win', badge: 'New' },
  { type: 'micro-commitment', label: 'Micro Commitment', desc: 'Yes/No offer commitment' },
  { type: 'none', label: 'None', desc: 'Jump straight into signup', badge: '⚠️ Not recommended' },
]

const FONTS = ['Inter', 'DM Sans', 'Roboto', 'Poppins', 'Playfair Display', 'Montserrat']

const STEPS = [
  'Template', 'Theme', 'Logo', 'Floating Button',
  'First Step', 'Collection', 'Reward', 'Opt-in', 'Triggers',
]

interface Props {
  onClose: () => void
  onComplete: () => void
}

export function CampaignWizard({ onClose, onComplete }: Props) {
  const { rewards, addCampaign, addPopup, settings } = useStore()

  const [state, setState] = useState<WizardState>({
    step: 0,
    campaignName: '',
    popupType: 'mini-quiz',
    theme: { ...defaultTheme },
    floatingButton: 'bottom-left',
    collectEmail: true,
    collectPhone: false,
    legalName: settings.legalName,
    tosUrl: settings.tosUrl,
    privacyUrl: settings.privacyUrl,
    rewardId: rewards[0]?.id || '',
    triggers: [{ type: 'time-delay', value: 5 }],
  })

  const [nameInput, setNameInput] = useState('')
  const [nameSubmitted, setNameSubmitted] = useState(false)
  const [newRewardName, setNewRewardName] = useState('')
  const [showNewReward, setShowNewReward] = useState(false)

  const { step } = state

  const update = (patch: Partial<WizardState>) =>
    setState((prev) => ({ ...prev, ...patch }))

  const canProceed = () => {
    if (step === 6 && !state.rewardId) return false
    return true
  }

  const handleFinish = () => {
    const now = new Date().toISOString()
    const popup = addPopup({
      name: `${state.campaignName} Popup`,
      type: state.popupType,
      status: 'draft',
      rewardId: state.rewardId || undefined,
      triggers: state.triggers,
      floatingButton: state.floatingButton,
      collectEmail: state.collectEmail,
      collectPhone: state.collectPhone,
      optInType: 'single',
    })
    addCampaign({
      name: state.campaignName,
      enabled: false,
      targetingRuleId: 'tr1',
      popupId: popup.id,
      status: 'draft',
    })
    onComplete()
  }

  if (!nameSubmitted) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Create a campaign</h2>
          <p className="text-sm text-slate-500 mb-6">Give your campaign a name to get started</p>
          <input
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="e.g. Summer Sale Campaign"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && nameInput.trim() && (update({ campaignName: nameInput.trim() }), setNameSubmitted(true))}
            autoFocus
          />
          <div className="flex gap-3 mt-6">
            <button onClick={onClose} className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-colors">Cancel</button>
            <button
              disabled={!nameInput.trim()}
              onClick={() => { update({ campaignName: nameInput.trim() }); setNameSubmitted(true) }}
              className="flex-1 px-4 py-3 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Create
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      {/* Header */}
      <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
        <div>
          <h2 className="font-bold text-slate-900 text-lg">{state.campaignName}</h2>
          <p className="text-sm text-slate-500">Build your popup</p>
        </div>
        {/* Step indicator */}
        <div className="flex items-center gap-1.5 absolute left-1/2 -translate-x-1/2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-1.5">
              <div
                className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium transition-colors ${
                  i < step ? 'bg-violet-600 text-white' : i === step ? 'bg-violet-600 text-white ring-2 ring-violet-200' : 'bg-slate-100 text-slate-400'
                }`}
              >
                {i < step ? <Check className="w-3 h-3" /> : i + 1}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-4 h-0.5 rounded ${i < step ? 'bg-violet-600' : 'bg-slate-200'}`} />
              )}
            </div>
          ))}
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-hidden flex">
        {/* Left: controls */}
        <div className="flex-1 overflow-y-auto px-12 py-8 max-w-xl mx-auto w-full">
          <StepContent step={step} state={state} update={update} rewards={rewards}
            newRewardName={newRewardName} setNewRewardName={setNewRewardName}
            showNewReward={showNewReward} setShowNewReward={setShowNewReward}
            addReward={useStore.getState().addReward} />
        </div>

        {/* Right: preview */}
        <div className="w-80 bg-slate-50 border-l border-slate-200 flex items-center justify-center p-8 shrink-0">
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-4 uppercase tracking-wider font-medium">Preview</p>
            <PopupPreview type={state.popupType} theme={state.theme} scale={0.85} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
        <button
          onClick={() => update({ step: step - 1 })}
          disabled={step === 0}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <span className="text-sm text-slate-400">{step + 1} of {STEPS.length}</span>
        {step < STEPS.length - 1 ? (
          <button
            disabled={!canProceed()}
            onClick={() => update({ step: step + 1 })}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleFinish}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
          >
            <Check className="w-4 h-4" /> Finish
          </button>
        )}
      </div>
    </div>
  )
}

function StepContent({
  step, state, update, rewards, newRewardName, setNewRewardName,
  showNewReward, setShowNewReward, addReward,
}: {
  step: number
  state: WizardState
  update: (patch: Partial<WizardState>) => void
  rewards: Reward[]
  newRewardName: string
  setNewRewardName: (v: string) => void
  showNewReward: boolean
  setShowNewReward: (v: boolean) => void
  addReward: (reward: Omit<Reward, 'id' | 'createdAt' | 'updatedAt'>) => Reward
}) {
  switch (step) {
    case 0: // Template / Popup type
      return (
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-1">Choose a template</h3>
          <p className="text-slate-500 mb-6">A template is a starting point. You'll customize everything next.</p>
          <div className="grid grid-cols-2 gap-3">
            {POPUP_TYPES.map(({ type, label, desc, badge }) => (
              <button
                key={type}
                onClick={() => update({ popupType: type })}
                className={`text-left p-4 rounded-xl border-2 transition-all ${
                  state.popupType === type
                    ? 'border-violet-600 bg-violet-50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                {badge && (
                  <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full mb-2 ${
                    badge.includes('Top') ? 'bg-amber-100 text-amber-700' :
                    badge.includes('Not') ? 'bg-red-100 text-red-600' :
                    'bg-emerald-100 text-emerald-700'
                  }`}>{badge}</span>
                )}
                <p className="font-semibold text-slate-900 text-sm">{label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
              </button>
            ))}
          </div>
        </div>
      )

    case 1: // Theme
      return (
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-1">Customize your theme</h3>
          <p className="text-slate-500 mb-6">Set colors and fonts that match your brand.</p>

          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Colors</h4>
              <div className="grid grid-cols-2 gap-3">
                {([
                  ['text', 'Text'],
                  ['background', 'Background'],
                  ['accent', 'Accent'],
                  ['accentForeground', 'Accent Text'],
                ] as [keyof AppTheme['colors'], string][]).map(([key, label]) => (
                  <div key={key} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <input
                      type="color"
                      value={state.theme.colors[key]}
                      onChange={(e) => update({ theme: { ...state.theme, colors: { ...state.theme.colors, [key]: e.target.value } } })}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                    />
                    <div>
                      <p className="text-xs font-medium text-slate-700">{label}</p>
                      <p className="text-xs text-slate-400 font-mono">{state.theme.colors[key]}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Fonts</h4>
              <div className="grid grid-cols-2 gap-3">
                {(['display', 'body'] as const).map((key) => (
                  <div key={key}>
                    <p className="text-xs text-slate-500 mb-1 capitalize">{key} font</p>
                    <select
                      value={state.theme.fonts[key]}
                      onChange={(e) => update({ theme: { ...state.theme, fonts: { ...state.theme.fonts, [key]: e.target.value } } })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-violet-500"
                    >
                      {FONTS.map((f) => <option key={f}>{f}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Border Radius</h4>
              <div className="flex items-center gap-4">
                <input
                  type="range" min={0} max={32} step={2}
                  value={state.theme.borderRadius}
                  onChange={(e) => update({ theme: { ...state.theme, borderRadius: Number(e.target.value) } })}
                  className="flex-1 accent-violet-600"
                />
                <span className="text-sm font-mono text-slate-600 w-12 text-right">{state.theme.borderRadius}px</span>
              </div>
            </div>
          </div>
        </div>
      )

    case 2: // Logo
      return (
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-1">Upload your logo</h3>
          <p className="text-slate-500 mb-6">Your logo will appear at the top of your popup.</p>
          <div className="border-2 border-dashed border-slate-300 rounded-2xl p-12 text-center hover:border-violet-400 transition-colors cursor-pointer">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🏪</span>
            </div>
            <p className="text-sm font-medium text-slate-700 mb-1">Click to upload logo</p>
            <p className="text-xs text-slate-400">PNG, JPG, SVG up to 2MB</p>
          </div>
          <p className="text-xs text-slate-400 text-center mt-3">You can also set this later in Settings</p>
        </div>
      )

    case 3: // Floating button
      return (
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-1">Floating button</h3>
          <p className="text-slate-500 mb-6">A small button that stays visible after the popup is closed.</p>
          <div className="grid grid-cols-2 gap-3">
            {([
              ['bottom-left', 'Bottom Left'],
              ['bottom-right', 'Bottom Right'],
              ['left-wall', 'Left Wall'],
              ['right-wall', 'Right Wall'],
              ['none', 'No floating button'],
            ] as [FloatingButtonPosition, string][]).map(([pos, label]) => (
              <button
                key={pos}
                onClick={() => update({ floatingButton: pos })}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  state.floatingButton === pos
                    ? 'border-violet-600 bg-violet-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className="text-sm font-medium text-slate-800">{label}</p>
                {pos === 'none' && <p className="text-xs text-amber-600 mt-0.5">Not recommended</p>}
              </button>
            ))}
          </div>
        </div>
      )

    case 4: // First step (same as template - just confirm)
      return (
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-1">Confirm first step</h3>
          <p className="text-slate-500 mb-6">This is the first interaction users see when the popup opens.</p>
          <div className="p-5 rounded-2xl border-2 border-violet-600 bg-violet-50">
            <p className="text-sm font-bold text-violet-800 mb-1">
              {POPUP_TYPES.find((t) => t.type === state.popupType)?.label}
            </p>
            <p className="text-sm text-violet-600">
              {POPUP_TYPES.find((t) => t.type === state.popupType)?.desc}
            </p>
          </div>
          <p className="text-sm text-slate-500 mt-4">Want to change? <button onClick={() => update({ step: 0 })} className="text-violet-600 hover:underline font-medium">Go back to templates</button></p>
        </div>
      )

    case 5: // Collection
      return (
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-1">Email & phone collection</h3>
          <p className="text-slate-500 mb-6">Choose which fields to collect. Single opt-in only.</p>

          <div className="space-y-4">
            <label className="flex items-center justify-between p-4 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
              <div>
                <p className="font-medium text-slate-800">Email address</p>
                <p className="text-xs text-slate-500">Most common, highest deliverability</p>
              </div>
              <input type="checkbox" checked={state.collectEmail} onChange={(e) => update({ collectEmail: e.target.checked })} className="w-4 h-4 accent-violet-600" />
            </label>

            <label className="flex items-center justify-between p-4 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
              <div>
                <p className="font-medium text-slate-800">Phone number</p>
                <p className="text-xs text-slate-500">For SMS marketing</p>
              </div>
              <input type="checkbox" checked={state.collectPhone} onChange={(e) => update({ collectPhone: e.target.checked })} className="w-4 h-4 accent-violet-600" />
            </label>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">Legal Name *</label>
                <input value={state.legalName} onChange={(e) => update({ legalName: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">Terms of Service URL</label>
                <input value={state.tosUrl} onChange={(e) => update({ tosUrl: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">Privacy Policy URL</label>
                <input value={state.privacyUrl} onChange={(e) => update({ privacyUrl: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
            </div>
          </div>
        </div>
      )

    case 6: // Reward
      return (
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-1">Configure your reward</h3>
          <p className="text-slate-500 mb-6">Offer a discount to customers who sign up.</p>

          <div className="space-y-3">
            {rewards.map((r) => (
              <button
                key={r.id}
                onClick={() => update({ rewardId: r.id })}
                className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                  state.rewardId === r.id ? 'border-violet-600 bg-violet-50' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-left">
                  <p className="font-semibold text-slate-900">{r.name}</p>
                  <p className="text-xs text-slate-500">{r.value}% off — {r.type}</p>
                </div>
                {state.rewardId === r.id && <Check className="w-5 h-5 text-violet-600" />}
              </button>
            ))}

            {showNewReward ? (
              <div className="p-4 rounded-xl border border-dashed border-violet-400 bg-violet-50">
                <input
                  value={newRewardName}
                  onChange={(e) => setNewRewardName(e.target.value)}
                  placeholder="e.g. SAVE20"
                  className="w-full border border-violet-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-500 mb-2"
                />
                <button
                  onClick={() => {
                    if (newRewardName.trim()) {
                      const r = addReward({ name: newRewardName.trim(), type: 'percentage', value: 15 })
                      update({ rewardId: r.id })
                      setNewRewardName('')
                      setShowNewReward(false)
                    }
                  }}
                  className="text-xs font-medium text-violet-700 hover:underline"
                >
                  Create reward
                </button>
              </div>
            ) : (
              <button onClick={() => setShowNewReward(true)}
                className="w-full flex items-center gap-2 p-4 rounded-xl border-2 border-dashed border-slate-300 text-slate-600 hover:border-violet-400 hover:text-violet-600 transition-all">
                <Plus className="w-4 h-4" /> Create a new reward
              </button>
            )}

            <button
              onClick={() => update({ rewardId: '' })}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                !state.rewardId ? 'border-violet-600 bg-violet-50' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="font-medium text-slate-700">No reward</p>
              <p className="text-xs text-slate-400">Skip reward for now</p>
            </button>
          </div>
        </div>
      )

    case 7: // Opt-in type
      return (
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-1">Opt-in type</h3>
          <p className="text-slate-500 mb-6">How customers confirm their subscription.</p>

          <div className="p-5 rounded-2xl border-2 border-violet-600 bg-violet-50">
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-violet-600 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Single opt-in</p>
                <p className="text-sm text-slate-600 mt-1">Show the discount code immediately after signup.</p>
                <p className="text-xs text-violet-600 mt-2 font-medium">✓ Recommended for most stores</p>
              </div>
            </div>
          </div>

          <div className="mt-3 p-5 rounded-2xl border-2 border-slate-200 opacity-50 cursor-not-allowed">
            <p className="font-medium text-slate-700">Double opt-in</p>
            <p className="text-xs text-slate-500 mt-1">Available in Phase 2</p>
          </div>
        </div>
      )

    case 8: // Triggers
      return (
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-1">Triggers</h3>
          <p className="text-slate-500 mb-6">Configure when the popup appears to visitors.</p>

          <div className="space-y-4">
            {/* Time delay */}
            <div className="p-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-medium text-slate-800">Time on page</p>
                  <p className="text-xs text-slate-500">Show popup after X seconds</p>
                </div>
                <input
                  type="checkbox"
                  checked={state.triggers.some((t) => t.type === 'time-delay')}
                  onChange={(e) => {
                    const triggers = e.target.checked
                      ? [...state.triggers.filter((t) => t.type !== 'time-delay'), { type: 'time-delay' as const, value: 5 }]
                      : state.triggers.filter((t) => t.type !== 'time-delay')
                    update({ triggers })
                  }}
                  className="w-4 h-4 accent-violet-600"
                />
              </div>
              {state.triggers.some((t) => t.type === 'time-delay') && (
                <div className="flex items-center gap-3">
                  <input
                    type="range" min={1} max={60}
                    value={state.triggers.find((t) => t.type === 'time-delay')?.value || 5}
                    onChange={(e) => update({ triggers: state.triggers.map((t) => t.type === 'time-delay' ? { ...t, value: Number(e.target.value) } : t) })}
                    className="flex-1 accent-violet-600"
                  />
                  <span className="text-sm font-mono text-slate-600 w-16 text-right">
                    {state.triggers.find((t) => t.type === 'time-delay')?.value || 5}s
                  </span>
                </div>
              )}
            </div>

            {/* Scroll depth */}
            <div className="p-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-medium text-slate-800">Scroll depth</p>
                  <p className="text-xs text-slate-500">Show popup when user scrolls X%</p>
                </div>
                <input
                  type="checkbox"
                  checked={state.triggers.some((t) => t.type === 'scroll-depth')}
                  onChange={(e) => {
                    const triggers = e.target.checked
                      ? [...state.triggers.filter((t) => t.type !== 'scroll-depth'), { type: 'scroll-depth' as const, value: 30 }]
                      : state.triggers.filter((t) => t.type !== 'scroll-depth')
                    update({ triggers })
                  }}
                  className="w-4 h-4 accent-violet-600"
                />
              </div>
              {state.triggers.some((t) => t.type === 'scroll-depth') && (
                <div className="flex items-center gap-3">
                  <input
                    type="range" min={10} max={90} step={5}
                    value={state.triggers.find((t) => t.type === 'scroll-depth')?.value || 30}
                    onChange={(e) => update({ triggers: state.triggers.map((t) => t.type === 'scroll-depth' ? { ...t, value: Number(e.target.value) } : t) })}
                    className="flex-1 accent-violet-600"
                  />
                  <span className="text-sm font-mono text-slate-600 w-16 text-right">
                    {state.triggers.find((t) => t.type === 'scroll-depth')?.value || 30}%
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )

    default:
      return null
  }
}
