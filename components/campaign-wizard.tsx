'use client'

import { useState } from 'react'
import { X, ChevronRight, ChevronLeft, Check, Plus, GripVertical } from 'lucide-react'
import type { PopupType, FloatingButtonPosition, Trigger, AppTheme, Reward, WizardState } from '@/lib/types'
import { defaultTheme } from '@/lib/mock-data'
import { useStore } from '@/lib/store'
import { generateId } from '@/lib/utils'
import { PopupPreview } from './popup-preview'
import { RealisticPopupPreview } from './realistic-popup-preview'


const POPUP_TYPES: { type: PopupType; label: string; desc: string; badge?: string; badgeVariant?: 'top' | 'new' | 'warn' }[] = [
  { type: 'mini-quiz', label: 'Mini quiz', desc: 'Collect and send zero-party data to integrations', badge: 'Highest signup rate', badgeVariant: 'top' },
  { type: 'spin-to-win', label: 'Spin to win', desc: '' },
  { type: 'mystery-box', label: 'Mystery box', desc: 'Pick a mystery box to reveal a hidden discount', badge: 'New', badgeVariant: 'new' },
  { type: 'scratch-off', label: 'Scratch off', desc: 'Interactive scratch-off that reveals a reward underneath', badge: 'New', badgeVariant: 'new' },
  { type: 'plinko', label: 'Plinko', desc: '', badge: 'New', badgeVariant: 'new' },
  { type: 'micro-commitment', label: 'Micro commitment', desc: 'Ask users whether or not they\'re interested in your offer' },
  { type: 'none', label: 'None', desc: 'Jump straight into signup', badge: 'Not recommended', badgeVariant: 'warn' },
]

const FONTS = ['Inter', 'DM Sans', 'Roboto', 'Poppins', 'Playfair Display', 'Montserrat']

// Step labels shown in the stepper (Template removed — type is chosen inside First step)
const ALL_STEPS = ['Theme', 'Logo', 'Floating button', 'First step', 'Collection', 'Reward', 'Opt-in', 'Triggers & Targeting']

// For `none` type there is no game/first-step, so skip index 3 ("First step")
const NONE_STEPS = ALL_STEPS.filter((_, i) => i !== 3)

function getSteps(type: PopupType) {
  return type === 'none' ? NONE_STEPS : ALL_STEPS
}

// Maps visible step index → case number used in StepContent switch
// Cases: 0=Theme 1=Logo 2=Floating 3=First-step 4=Collection 5=Reward 6=Opt-in 7=Triggers
function getStepCase(type: PopupType, visibleIdx: number): number {
  if (type !== 'none') return visibleIdx
  // `none` skips case 3 (First step): indices 0-2 map as-is, 3+ shift up by 1
  return visibleIdx < 3 ? visibleIdx : visibleIdx + 1
}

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
    optInType: 'single',
    triggers: [{ type: 'time-delay', value: 5 }],
    targeting: 'all',
    quizQuestion: 'Who are you shopping for today?',
    quizAnswers: ['Myself', 'Someone else'],
    spinSlices: ['5% off', 'Free shipping', '$10 off'],
    plinkoOtherBuckets: ['5% off', 'Free shipping', '$10 off', '10% off'],
  })

  const [nameInput, setNameInput] = useState('')
  const [nameSubmitted, setNameSubmitted] = useState(false)
  const [newRewardName, setNewRewardName] = useState('')
  const [showNewReward, setShowNewReward] = useState(false)

  const { step } = state

  const steps = getSteps(state.popupType)
  const currentCase = getStepCase(state.popupType, step)

  const update = (patch: Partial<WizardState>) =>
    setState((prev) => {
      const next = { ...prev, ...patch }
      // If type changed and current step is now out of range, clamp it
      if (patch.popupType !== undefined) {
        const newSteps = getSteps(patch.popupType)
        if (prev.step >= newSteps.length) {
          next.step = newSteps.length - 1
        }
      }
      return next
    })

  const canProceed = () => {
    if (currentCase === 5 && !state.rewardId) return false  // Reward step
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
      variantPopupIds: [],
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
        <div className="flex items-center gap-0 absolute left-1/2 -translate-x-1/2">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium transition-colors ${
                    i < step ? 'bg-violet-600 text-white' : i === step ? 'bg-violet-600 text-white ring-2 ring-violet-200' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {i < step ? <Check className="w-3 h-3" /> : i + 1}
                </div>
                <span className={`text-[9px] mt-0.5 whitespace-nowrap font-medium transition-colors ${
                  i <= step ? 'text-violet-600' : 'text-slate-400'
                }`}>{s}</span>
              </div>
              {i < steps.length - 1 && (
                <div className={`w-6 h-0.5 rounded mb-3 ${i < step ? 'bg-violet-600' : 'bg-slate-200'}`} />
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
            <StepContent step={currentCase} state={state} update={update} rewards={rewards}
            newRewardName={newRewardName} setNewRewardName={setNewRewardName}
            showNewReward={showNewReward} setShowNewReward={setShowNewReward}
            addReward={useStore.getState().addReward} />
        </div>

        {/* Right: preview */}
        <div className="w-96 bg-slate-50 border-l border-slate-200 flex items-center justify-center p-6 shrink-0 overflow-y-auto">
          <div className="text-center w-full flex flex-col items-center gap-3">
            {currentCase === 2 ? (
              <>
                <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Preview</p>
                <FloatingButtonPreview position={state.floatingButton} theme={state.theme} />
              </>
            ) : currentCase === 3 ? (
              <RealisticPopupPreview
                type={state.popupType}
                theme={state.theme}
                rewardName={rewards.find(r => r.id === state.rewardId)?.name ?? 'GET15'}
                quizQuestion={state.quizQuestion}
                quizAnswers={state.quizAnswers}
                spinSlices={state.spinSlices}
                plinkoOtherBuckets={state.plinkoOtherBuckets}
              />
            ) : (
              <>
                <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Preview</p>
                <PopupPreview type={state.popupType} theme={state.theme} scale={0.85} />
              </>
            )}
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
        <span className="text-sm text-slate-400">{step + 1} of {steps.length}</span>
        {step < steps.length - 1 ? (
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
    case 3: // First step — type selection + config
      return (
        <FirstStepPanel state={state} update={update} rewards={rewards}
          newRewardName={newRewardName} setNewRewardName={setNewRewardName}
          showNewReward={showNewReward} setShowNewReward={setShowNewReward}
          addReward={addReward}
        />
      )

    case 0: // Theme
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

    case 1: // Logo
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

    case 2: // Floating button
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

    case 4: { // Collection
      const collectionHint =
        state.popupType === 'micro-commitment'
          ? 'Phone is the default for Micro Commitment — it pairs well with SMS follow-ups.'
          : state.popupType === 'none'
          ? 'Direct signup works best with email — visitors go straight to the capture step.'
          : null

      return (
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-1">Email & phone collection</h3>
          <p className="text-slate-500 mb-6">Choose which fields to collect.</p>

          {collectionHint && (
            <div className="mb-4 px-4 py-3 bg-violet-50 border border-violet-200 rounded-xl text-xs text-violet-700">
              {collectionHint}
            </div>
          )}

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
    }

    case 5: // Reward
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

    case 6: // Opt-in type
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

    case 7: // Triggers & Targeting
      const activeTrigger = state.triggers[0] ?? null
      const selectTrigger = (type: 'time-delay' | 'scroll-depth', defaultValue: number) =>
        update({ triggers: [{ type, value: activeTrigger?.type === type ? activeTrigger.value : defaultValue }] })
      const updateTriggerValue = (value: number) =>
        update({ triggers: activeTrigger ? [{ ...activeTrigger, value }] : [] })

      return (
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-1">Triggers & Targeting</h3>
          <p className="text-slate-500 mb-6">Configure when and who sees your popup.</p>

          <div className="space-y-6">
            {/* Triggers */}
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Trigger</h4>
              <div className="space-y-3">
                {([
                  { type: 'time-delay' as const, label: 'Time on page', desc: 'Show popup after X seconds', defaultValue: 5 },
                  { type: 'scroll-depth' as const, label: 'Scroll depth', desc: 'Show popup when user scrolls X%', defaultValue: 30 },
                ]).map(({ type, label, desc, defaultValue }) => {
                  const isSelected = activeTrigger?.type === type
                  return (
                    <div
                      key={type}
                      onClick={() => selectTrigger(type, defaultValue)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        isSelected ? 'border-violet-600 bg-violet-50' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-slate-800">{label}</p>
                          <p className="text-xs text-slate-500">{desc}</p>
                        </div>
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-violet-600' : 'border-slate-300'
                        }`}>
                          {isSelected && <div className="w-2 h-2 rounded-full bg-violet-600" />}
                        </div>
                      </div>
                      {isSelected && (
                        <div className="flex items-center gap-3 mt-3" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="range"
                            min={type === 'time-delay' ? 1 : 10}
                            max={type === 'time-delay' ? 60 : 90}
                            step={type === 'time-delay' ? 1 : 5}
                            value={activeTrigger.value}
                            onChange={(e) => updateTriggerValue(Number(e.target.value))}
                            className="flex-1 accent-violet-600"
                          />
                          <span className="text-sm font-mono text-slate-600 w-12 text-right">
                            {activeTrigger.value}{type === 'time-delay' ? 's' : '%'}
                          </span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Targeting */}
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-1">Targeting</h4>
              <p className="text-xs text-slate-400 mb-3">Choose which visitors will see this popup.</p>
              <div className="space-y-3">
                {([
                  { value: 'all' as const, label: 'All visitors', desc: 'Show to everyone regardless of visit history' },
                  { value: 'visited' as const, label: 'Users who visited', desc: 'Show to returning visitors who have been to your site before' },
                  { value: 'not-visited' as const, label: 'Users who have not visited', desc: 'Show to first-time visitors only' },
                ]).map(({ value, label, desc }) => {
                  const isSelected = state.targeting === value
                  return (
                    <div
                      key={value}
                      onClick={() => update({ targeting: value })}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        isSelected ? 'border-violet-600 bg-violet-50' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-slate-800">{label}</p>
                          <p className="text-xs text-slate-500">{desc}</p>
                        </div>
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-violet-600' : 'border-slate-300'
                        }`}>
                          {isSelected && <div className="w-2 h-2 rounded-full bg-violet-600" />}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )

    default:
      return null
  }
}

// ─── First Step Panel ──────────────────────────────────────────────────────────

function FirstStepPanel({
  state, update, rewards, newRewardName, setNewRewardName, showNewReward, setShowNewReward, addReward,
}: {
  state: WizardState
  update: (patch: Partial<WizardState>) => void
  rewards: Reward[]
  newRewardName: string
  setNewRewardName: (v: string) => void
  showNewReward: boolean
  setShowNewReward: (v: boolean) => void
  addReward: (reward: Omit<Reward, 'id' | 'createdAt' | 'updatedAt'>) => Reward
}) {
  const selectedReward = rewards.find(r => r.id === state.rewardId)

  const selectType = (type: PopupType) => {
    // Auto-set collection defaults based on type
    const collectPhone = type === 'micro-commitment'
    const collectEmail = !collectPhone
    update({ popupType: type, collectEmail, collectPhone })
  }

  return (
    <div>
      <h3 className="text-2xl font-bold text-slate-900 mb-1">Select a first step</h3>
      <div className="space-y-2 mt-6">
        {POPUP_TYPES.map(({ type, label, desc, badge, badgeVariant }) => {
          const isSelected = state.popupType === type
          return (
            <div
              key={type}
              className={`rounded-xl border-2 transition-all cursor-pointer ${
                isSelected ? 'border-slate-800 bg-white' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
              onClick={() => selectType(type)}
            >
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-slate-900 text-sm">{label}</span>
                      {badge && (
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                          badgeVariant === 'top' ? 'bg-slate-800 text-white' :
                          badgeVariant === 'warn' ? 'bg-slate-100 text-slate-500' :
                          'bg-blue-50 text-blue-600'
                        }`}>{badge}</span>
                      )}
                    </div>
                    {desc && !isSelected && (
                      <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
                    )}
                  </div>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full border-2 border-slate-800 flex items-center justify-center shrink-0 ml-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                  </div>
                )}
              </div>

              {/* Expanded config */}
              {isSelected && (
                <div className="px-4 pb-4 border-t border-slate-100 mt-1 pt-3 space-y-4">
                  {type === 'mini-quiz' && (
                    <MiniQuizConfig state={state} update={update} />
                  )}
                  {(type === 'spin-to-win' || type === 'plinko') && (
                    <SpinPlinkoConfig
                      type={type}
                      state={state}
                      update={update}
                      rewards={rewards}
                      newRewardName={newRewardName}
                      setNewRewardName={setNewRewardName}
                      showNewReward={showNewReward}
                      setShowNewReward={setShowNewReward}
                      addReward={addReward}
                    />
                  )}
                  {(type === 'mystery-box' || type === 'scratch-off' || type === 'micro-commitment' || type === 'none') && (
                    <p className="text-xs text-slate-400">{desc}</p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function MiniQuizConfig({ state, update }: { state: WizardState; update: (p: Partial<WizardState>) => void }) {
  const setQuestion = (q: string) => update({ quizQuestion: q })
  const setAnswer = (i: number, val: string) => {
    const next = [...state.quizAnswers]
    next[i] = val
    update({ quizAnswers: next })
  }
  const removeAnswer = (i: number) => {
    const next = state.quizAnswers.filter((_, idx) => idx !== i)
    update({ quizAnswers: next })
  }
  const addAnswer = () => update({ quizAnswers: [...state.quizAnswers, ''] })

  return (
    <div className="space-y-3">
      <div>
        <label className="text-xs font-semibold text-slate-700 block mb-1">Question</label>
        <input
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-400"
          value={state.quizQuestion}
          onChange={(e) => setQuestion(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        {state.quizAnswers.map((ans, i) => (
          <div key={i} className="flex items-center gap-2">
            <GripVertical className="w-4 h-4 text-slate-300 shrink-0 cursor-grab" />
            <span className="text-xs text-slate-400 w-10 shrink-0">Label</span>
            <input
              className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-slate-400"
              value={ans}
              onChange={(e) => setAnswer(i, e.target.value)}
            />
            <button onClick={() => removeAnswer(i)} className="text-slate-300 hover:text-slate-600 shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={addAnswer}
        className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 transition-colors"
      >
        <Plus className="w-4 h-4" /> Add answer
      </button>
    </div>
  )
}

function SpinPlinkoConfig({
  type, state, update, rewards, newRewardName, setNewRewardName, showNewReward, setShowNewReward, addReward,
}: {
  type: 'spin-to-win' | 'plinko'
  state: WizardState
  update: (p: Partial<WizardState>) => void
  rewards: Reward[]
  newRewardName: string
  setNewRewardName: (v: string) => void
  showNewReward: boolean
  setShowNewReward: (v: boolean) => void
  addReward: (reward: Omit<Reward, 'id' | 'createdAt' | 'updatedAt'>) => Reward
}) {
  const isSpin = type === 'spin-to-win'
  const slices = isSpin ? state.spinSlices : state.plinkoOtherBuckets
  const setSlices = (v: string[]) => isSpin ? update({ spinSlices: v }) : update({ plinkoOtherBuckets: v })

  const winningLabel = isSpin ? 'Winning slice' : 'Winning bucket'
  const otherLabel = isSpin ? 'Other slices' : 'Other buckets'
  const winningDesc = isSpin
    ? 'Every visitor will receive this reward. The wheel will always land on a slice with the text for this reward.'
    : 'Every visitor will receive this reward. The ball will always land in a bucket with the text for this reward.'

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-slate-800 mb-0.5">{winningLabel}</p>
        <p className="text-xs text-slate-400 mb-2">{winningDesc}</p>
        <div className="flex items-center gap-2">
          <select
            value={state.rewardId}
            onChange={(e) => update({ rewardId: e.target.value })}
            className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-400 bg-white"
          >
            {rewards.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <span className="text-xs text-slate-400">or</span>
          {showNewReward ? (
            <div className="flex gap-2">
              <input
                value={newRewardName}
                onChange={(e) => setNewRewardName(e.target.value)}
                placeholder="SAVE20"
                className="border border-violet-300 rounded-lg px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-violet-400 w-24"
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
                className="text-xs font-medium text-violet-700 hover:underline whitespace-nowrap"
              >
                Save
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowNewReward(true)}
              className="flex items-center gap-1 text-xs font-medium px-3 py-2 rounded-lg border border-slate-800 bg-slate-800 text-white hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3 h-3" /> Create a reward
            </button>
          )}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-slate-800 mb-0.5">{otherLabel}</p>
        <p className="text-xs text-slate-400 mb-2">We recommend choosing potential offers that are less valuable than the reward you're offering.</p>
        <div className="space-y-2">
          {slices.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs text-slate-400 w-5 shrink-0">{i + 1}.</span>
              <input
                className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-slate-400"
                value={s}
                onChange={(e) => {
                  const next = [...slices]
                  next[i] = e.target.value
                  setSlices(next)
                }}
              />
              <button
                onClick={() => setSlices(slices.filter((_, idx) => idx !== i))}
                className="text-slate-300 hover:text-slate-600 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button
            onClick={() => setSlices([...slices, ''])}
            className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
          >
            <Plus className="w-4 h-4" /> Add {isSpin ? 'slice' : 'bucket'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────

function FloatingButtonPreview({ position, theme }: { position: FloatingButtonPosition; theme: AppTheme }) {
  const { colors } = theme

  const isWall = position === 'left-wall' || position === 'right-wall'
  const isBottom = position === 'bottom-left' || position === 'bottom-right'
  const isRight = position === 'bottom-right' || position === 'right-wall'
  const isLeft = position === 'bottom-left' || position === 'left-wall'

  return (
    <div className="relative w-full rounded-xl border border-slate-200 bg-white overflow-hidden" style={{ height: 200 }}>
      {/* Simulated page content */}
      <div className="absolute inset-0 p-3 space-y-2 opacity-30 pointer-events-none select-none">
        <div className="h-2 bg-slate-300 rounded w-3/4" />
        <div className="h-2 bg-slate-300 rounded w-full" />
        <div className="h-2 bg-slate-300 rounded w-5/6" />
        <div className="h-8 bg-slate-200 rounded mt-3" />
        <div className="h-2 bg-slate-300 rounded w-2/3 mt-2" />
        <div className="h-2 bg-slate-300 rounded w-full" />
      </div>

      {position !== 'none' && (
        <>
          {/* Bottom left / Bottom right */}
          {isBottom && (
            <div
              className="absolute bottom-3 flex items-center gap-1 px-3 py-1.5 rounded-full shadow-md text-[10px] font-semibold cursor-pointer select-none"
              style={{
                background: colors.accent,
                color: colors.accentForeground,
                left: isLeft ? 10 : undefined,
                right: isRight ? 10 : undefined,
              }}
            >
              <span>Get 10% off</span>
              <span className="opacity-60 text-[8px]">✕</span>
            </div>
          )}

          {/* Left wall / Right wall */}
          {isWall && (
            <div
              className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 py-2 px-1.5 shadow-md cursor-pointer select-none"
              style={{
                background: colors.accent,
                color: colors.accentForeground,
                left: isLeft ? 0 : undefined,
                right: isRight ? 0 : undefined,
                borderRadius: isLeft ? '0 6px 6px 0' : '6px 0 0 6px',
                writingMode: 'vertical-rl',
                textOrientation: 'mixed',
              }}
            >
              <span className="text-[8px] opacity-60 font-bold" style={{ transform: isLeft ? 'rotate(180deg)' : 'none' }}>✕</span>
              <span className="text-[9px] font-semibold" style={{ transform: isLeft ? 'rotate(180deg)' : 'none' }}>Get 10% off</span>
            </div>
          )}
        </>
      )}

      {position === 'none' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-[11px] text-slate-400">No button shown</p>
        </div>
      )}
    </div>
  )
}
