'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Monitor, Smartphone, Plus, Pencil, Check, X, Clock, Trash2, ChevronDown } from 'lucide-react'
import { useStore } from '@/lib/store'
import { RealisticPopupPreview } from '@/components/realistic-popup-preview'
import type { PopupType, AppTheme, Trigger } from '@/lib/types'
import { cn } from '@/lib/utils'

const POPUP_TYPE_LABELS: Record<PopupType, string> = {
  'mini-quiz': 'Mini Quiz',
  'spin-to-win': 'Spin to Win',
  'mystery-box': 'Mystery Box',
  'scratch-off': 'Scratch Off',
  'plinko': 'Plinko',
  'micro-commitment': 'Micro Commitment',
  'none': 'Email',
  'blank': 'Unbuilt',
}

const FONTS = ['Inter', 'DM Sans', 'Roboto', 'Poppins', 'Playfair Display', 'Montserrat', 'Rubik', 'Urbanist', 'DM Serif Display', 'Tenor Sans', 'Cherry Bomb One', 'Sigmar']

// Derive popup step tabs from type and collection settings
function getPopupStepTabs(type: PopupType, collectPhone: boolean, collectEmail: boolean) {
  const captureLabel = collectPhone && !collectEmail ? 'Phone' : 'Email'
  if (type === 'none') {
    return [captureLabel, 'Reward']
  }
  return [POPUP_TYPE_LABELS[type], captureLabel, 'Reward']
}

type RightTab = 'triggers' | 'integration' | 'embed'

export default function PopupEditorPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { popups, rewards, theme: globalTheme, updatePopup, updateTheme } = useStore()

  const popup = popups.find((p) => p.id === id)

  const [viewMode, setViewMode] = useState<'mobile' | 'desktop'>('mobile')
  const [activeStep, setActiveStep] = useState<number>(0) // 0 = floating button, 1+ = popup steps
  const [rightTab, setRightTab] = useState<RightTab>('triggers')
  const [editingName, setEditingName] = useState(false)
  const [nameInput, setNameInput] = useState(popup?.name ?? '')
  const [localTheme, setLocalTheme] = useState<AppTheme>(globalTheme)
  const [triggers, setTriggers] = useState<Trigger[]>(popup?.triggers ?? [])
  const [smartTrigger, setSmartTrigger] = useState(false)
  const [retriggerEnabled, setRetriggerEnabled] = useState(false)
  const [dedupEnabled, setDedupEnabled] = useState(true)
  const [dedupSeconds, setDedupSeconds] = useState(15)
  const [preloadImages, setPreloadImages] = useState(false)
  const [saved, setSaved] = useState(true)

  if (!popup) {
    return (
      <div className="flex items-center justify-center h-screen text-slate-400">
        Popup not found.
      </div>
    )
  }

  const stepTabs = getPopupStepTabs(popup.type, popup.collectPhone, popup.collectEmail)
  const reward = rewards.find((r) => r.id === popup.rewardId)
  const rewardName = reward?.name ?? 'GET15'

  const markUnsaved = () => setSaved(false)

  const saveTheme = () => {
    updateTheme(localTheme)
    updatePopup(popup.id, { triggers })
    setSaved(true)
  }

  const saveName = () => {
    updatePopup(popup.id, { name: nameInput })
    setEditingName(false)
    setSaved(true)
  }

  const addTrigger = (type: 'time-delay' | 'scroll-depth') => {
    const defaultValue = type === 'time-delay' ? 5 : 30
    setTriggers((prev) => [...prev, { type, value: defaultValue }])
    markUnsaved()
  }

  const updateTriggerValue = (idx: number, value: number) => {
    setTriggers((prev) => prev.map((t, i) => (i === idx ? { ...t, value } : t)))
    markUnsaved()
  }

  const removeTrigger = (idx: number) => {
    setTriggers((prev) => prev.filter((_, i) => i !== idx))
    markUnsaved()
  }

  const updateColor = (key: keyof AppTheme['colors'], value: string) => {
    setLocalTheme((prev) => ({ ...prev, colors: { ...prev.colors, [key]: value } }))
    markUnsaved()
  }

  const updateFont = (key: keyof AppTheme['fonts'], value: string) => {
    setLocalTheme((prev) => ({ ...prev, fonts: { ...prev.fonts, [key]: value } }))
    markUnsaved()
  }

  const updateBorderRadius = (value: number) => {
    setLocalTheme((prev) => ({ ...prev, borderRadius: value }))
    markUnsaved()
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-white z-40">
      {/* ── Header ── */}
      <div className="h-14 border-b border-slate-200 flex items-center px-4 gap-4 shrink-0">
        {/* Back */}
        <button
          onClick={() => router.push('/popups')}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        {/* Popup name */}
        <div className="flex items-center gap-1.5 min-w-0">
          {editingName ? (
            <div className="flex items-center gap-1.5">
              <input
                autoFocus
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveName()}
                className="border border-violet-400 rounded-lg px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-violet-500 w-48"
              />
              <button onClick={saveName} className="p-1 text-violet-600 hover:text-violet-700"><Check className="w-3.5 h-3.5" /></button>
              <button onClick={() => { setNameInput(popup.name); setEditingName(false) }} className="p-1 text-slate-400 hover:text-slate-600"><X className="w-3.5 h-3.5" /></button>
            </div>
          ) : (
            <button onClick={() => setEditingName(true)} className="flex items-center gap-1.5 group">
              <span className="text-sm font-semibold text-slate-900 truncate max-w-[180px]">{popup.name}</span>
              <Pencil className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          )}
        </div>

        {/* Step tabs */}
        <div className="flex items-center gap-1 mx-auto">
          {/* Floating button tab */}
          <button
            onClick={() => setActiveStep(0)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
              activeStep === 0
                ? 'bg-slate-900 text-white'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
            )}
          >
            Floating button
          </button>

          {/* Plus between floating button and first step */}
          <Plus className="w-3 h-3 text-slate-300" />

          {/* Popup step tabs */}
          {stepTabs.map((label, i) => (
            <div key={i} className="flex items-center gap-1">
              <button
                onClick={() => setActiveStep(i + 1)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                  activeStep === i + 1
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                )}
              >
                <span className={cn(
                  'w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold',
                  activeStep === i + 1 ? 'bg-white text-slate-900' : 'bg-slate-200 text-slate-600'
                )}>
                  {i + 1}
                </span>
                {label}
              </button>
              {i < stepTabs.length - 1 && <Plus className="w-3 h-3 text-slate-300" />}
            </div>
          ))}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 ml-auto shrink-0">
          <button className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            Export
          </button>
          <button className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            Import
          </button>
          <button className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            Preview
          </button>
          <button
            onClick={saveTheme}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              saved
                ? 'border border-slate-200 text-slate-400 cursor-default'
                : 'bg-violet-600 text-white hover:bg-violet-700'
            )}
          >
            {saved ? 'Saved' : 'Save'}
          </button>
          <button className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-xs font-medium hover:bg-emerald-600 transition-colors flex items-center gap-1.5">
            <Check className="w-3 h-3" /> Ready
          </button>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 overflow-hidden flex">

        {/* ── Left panel ── */}
        <div className="w-64 border-r border-slate-200 overflow-y-auto shrink-0 py-4 px-4 space-y-6">
          {/* Colors */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Colors</p>
              <button
                onClick={() => { setLocalTheme((p) => ({ ...p, colors: globalTheme.colors })); markUnsaved() }}
                className="text-[10px] text-slate-400 hover:text-slate-600"
              >
                Reset to brand colors
              </button>
            </div>
            <div className="space-y-2">
              {([
                ['text', 'Text'],
                ['background', 'Background'],
                ['accent', 'Accent'],
                ['accentForeground', 'Accent foreground'],
              ] as [keyof AppTheme['colors'], string][]).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-700">{label}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{localTheme.colors[key]}</p>
                  </div>
                  <input
                    type="color"
                    value={localTheme.colors[key]}
                    onChange={(e) => updateColor(key, e.target.value)}
                    className="w-8 h-8 rounded-lg cursor-pointer border border-slate-200 bg-transparent p-0.5"
                  />
                </div>
              ))}
            </div>
            <button className="mt-3 text-[10px] text-violet-600 hover:underline flex items-center gap-1">
              Import colors from your storefront
              <span className="bg-violet-100 text-violet-600 px-1 py-0.5 rounded text-[9px] font-medium">New</span>
            </button>
          </div>

          {/* Fonts */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Fonts</p>
              <button
                onClick={() => { setLocalTheme((p) => ({ ...p, fonts: globalTheme.fonts })); markUnsaved() }}
                className="text-[10px] text-slate-400 hover:text-slate-600"
              >
                Reset to brand fonts
              </button>
            </div>
            <div className="space-y-2">
              {([
                ['display', 'Display font'],
                ['body', 'Body font'],
              ] as [keyof AppTheme['fonts'], string][]).map(([key, label]) => (
                <div key={key}>
                  <p className="text-[10px] text-slate-500 mb-1">{label}</p>
                  <select
                    value={localTheme.fonts[key]}
                    onChange={(e) => updateFont(key, e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 bg-white"
                  >
                    {FONTS.map((f) => <option key={f}>{f}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <button className="mt-3 text-[10px] text-violet-600 hover:underline flex items-center gap-1">
              Import fonts from your storefront
              <span className="bg-violet-100 text-violet-600 px-1 py-0.5 rounded text-[9px] font-medium">New</span>
            </button>
          </div>

          {/* Border radius */}
          <div>
            <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">Border radius</p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={48}
                value={localTheme.borderRadius}
                onChange={(e) => updateBorderRadius(Number(e.target.value))}
                className="w-16 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 text-center"
              />
              <span className="text-xs text-slate-400">px</span>
              <input
                type="range"
                min={0}
                max={48}
                value={localTheme.borderRadius}
                onChange={(e) => updateBorderRadius(Number(e.target.value))}
                className="flex-1 accent-violet-600"
              />
            </div>
          </div>
        </div>

        {/* ── Center: preview canvas ── */}
        <div className="flex-1 bg-slate-50 overflow-y-auto">
          {/* Mobile / Desktop toggle */}
          <div className="flex items-center justify-center gap-2 py-3 border-b border-slate-200 bg-white">
            <button
              onClick={() => setViewMode('mobile')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                viewMode === 'mobile' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'
              )}
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile
            </button>
            <button
              onClick={() => setViewMode('desktop')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                viewMode === 'desktop' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'
              )}
            >
              <Monitor className="w-3.5 h-3.5" /> Desktop
            </button>
          </div>

          {/* Preview frames */}
          <div className="flex items-start justify-center gap-6 p-8 min-h-full">
            {activeStep === 0 ? (
              /* Floating button preview */
              <PhoneFrame>
                <FloatingButtonView popup={popup} theme={localTheme} rewardName={rewardName} />
              </PhoneFrame>
            ) : (
              /* Popup step previews — show all steps side by side */
              <>
                {/* Inactive floating button (always visible as reference) */}
                <PhoneFrame label="Floating button">
                  <FloatingButtonView popup={popup} theme={localTheme} rewardName={rewardName} />
                </PhoneFrame>

                {/* Active popup step */}
                {stepTabs.map((label, i) => (
                  <PhoneFrame key={i} label={`Step ${i + 1}: ${label}`} active={activeStep === i + 1}>
                    <StepPreview
                      stepIndex={i}
                      stepLabel={label}
                      popup={popup}
                      theme={localTheme}
                      rewardName={rewardName}
                    />
                  </PhoneFrame>
                ))}
              </>
            )}
          </div>
        </div>

        {/* ── Right panel ── */}
        <div className="w-72 border-l border-slate-200 overflow-y-auto shrink-0 flex flex-col">
          {/* Tabs */}
          <div className="flex border-b border-slate-200 shrink-0">
            {(['triggers', 'integration', 'embed'] as RightTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setRightTab(tab)}
                className={cn(
                  'flex-1 py-3 text-xs font-medium capitalize transition-colors',
                  rightTab === tab
                    ? 'border-b-2 border-slate-900 text-slate-900'
                    : 'text-slate-400 hover:text-slate-600'
                )}
              >
                {tab === 'integration' ? 'Integration settings' : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {rightTab === 'triggers' && (
            <div className="flex-1 p-4 space-y-4 overflow-y-auto">
              {/* Existing triggers */}
              {triggers.map((t, i) => (
                <div key={i} className="border border-slate-200 rounded-xl p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-800">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {t.type === 'time-delay'
                        ? `After ${t.value} second${t.value !== 1 ? 's' : ''}`
                        : `When scroll depth reaches ${t.value}%`}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => removeTrigger(i)} className="p-1 text-slate-300 hover:text-red-400 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 ml-5">Open first step</p>
                  <div className="mt-2 ml-5">
                    <input
                      type="range"
                      min={t.type === 'time-delay' ? 1 : 5}
                      max={t.type === 'time-delay' ? 60 : 90}
                      step={t.type === 'time-delay' ? 1 : 5}
                      value={t.value}
                      onChange={(e) => updateTriggerValue(i, Number(e.target.value))}
                      className="w-full accent-violet-600"
                    />
                    <p className="text-[10px] text-slate-400 text-right font-mono">
                      {t.value}{t.type === 'time-delay' ? 's' : '%'}
                    </p>
                  </div>
                </div>
              ))}

              {/* Add a trigger */}
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Add a trigger</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => addTrigger('time-delay')}
                    className="flex items-center gap-1.5 p-2.5 rounded-lg border border-slate-200 text-xs text-slate-700 hover:border-violet-400 hover:text-violet-600 transition-colors"
                  >
                    <Clock className="w-3.5 h-3.5" /> Time delay
                  </button>
                  <button className="flex items-center gap-1.5 p-2.5 rounded-lg border border-slate-200 text-xs text-slate-400 cursor-not-allowed">
                    Exit intent
                  </button>
                  <button
                    onClick={() => addTrigger('scroll-depth')}
                    className="flex items-center gap-1.5 p-2.5 rounded-lg border border-slate-200 text-xs text-slate-700 hover:border-violet-400 hover:text-violet-600 transition-colors"
                  >
                    Scroll depth
                  </button>
                  <button className="flex items-center gap-1.5 p-2.5 rounded-lg border border-slate-200 text-xs text-slate-400 cursor-not-allowed">
                    <Plus className="w-3 h-3" /> Build a trigger
                  </button>
                </div>
              </div>

              {/* Smart Trigger */}
              <div className={cn('rounded-xl border-2 p-3 transition-colors', smartTrigger ? 'border-violet-500 bg-violet-50' : 'border-slate-200')}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                    Smart Trigger {smartTrigger ? 'on' : 'off'}
                  </div>
                  <button
                    onClick={() => setSmartTrigger((v) => !v)}
                    className={cn(
                      'relative w-8 h-4 rounded-full transition-colors',
                      smartTrigger ? 'bg-violet-600' : 'bg-slate-200'
                    )}
                  >
                    <span className={cn(
                      'absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform',
                      smartTrigger ? 'translate-x-4' : 'translate-x-0.5'
                    )} />
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Our predictive model learns the best time to trigger the popup based on user behavior.
                </p>
              </div>

              {/* Extra options */}
              <div className="space-y-3 pt-1">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={retriggerEnabled}
                    onChange={(e) => setRetriggerEnabled(e.target.checked)}
                    className="mt-0.5 w-3.5 h-3.5 accent-violet-600 rounded"
                  />
                  <span className="text-xs text-slate-700">If closed, trigger popup again after...</span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dedupEnabled}
                    onChange={(e) => setDedupEnabled(e.target.checked)}
                    className="mt-0.5 w-3.5 h-3.5 accent-violet-600 rounded"
                  />
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-slate-700">Don't trigger if another popup viewed in last...</span>
                    {dedupEnabled && (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={dedupSeconds}
                          onChange={(e) => setDedupSeconds(Number(e.target.value))}
                          className="w-12 border border-slate-200 rounded-lg px-2 py-1 text-xs text-center outline-none focus:ring-1 focus:ring-violet-400"
                          min={1}
                        />
                        <div className="flex items-center gap-0.5 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700 bg-white">
                          seconds <ChevronDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </div>
                    )}
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preloadImages}
                    onChange={(e) => setPreloadImages(e.target.checked)}
                    className="mt-0.5 w-3.5 h-3.5 accent-violet-600 rounded"
                  />
                  <div>
                    <p className="text-xs text-slate-700">Preload images</p>
                    <p className="text-[10px] text-slate-400">Wait for images to load before triggering</p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {rightTab === 'integration' && (
            <div className="flex-1 p-4 flex items-center justify-center text-xs text-slate-400 text-center">
              Integration settings coming soon.
            </div>
          )}

          {rightTab === 'embed' && (
            <div className="flex-1 p-4 flex items-center justify-center text-xs text-slate-400 text-center">
              Embed code coming soon.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Phone frame wrapper ──────────────────────────────────────────────────────

function PhoneFrame({ children, label, active }: { children: React.ReactNode; label?: string; active?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      {label && (
        <p className={cn('text-[10px] font-medium', active ? 'text-slate-700' : 'text-slate-400')}>{label}</p>
      )}
      <div className={cn(
        'rounded-[32px] border-4 overflow-hidden shadow-lg transition-all',
        active ? 'border-slate-800' : 'border-slate-300'
      )} style={{ width: 200, height: 380 }}>
        <div className="w-full h-full overflow-hidden relative bg-slate-100">
          {children}
        </div>
      </div>
    </div>
  )
}

// ── Floating button preview inside phone ─────────────────────────────────────

function FloatingButtonView({ popup, theme, rewardName }: { popup: { floatingButton: string }; theme: AppTheme; rewardName: string }) {
  const { colors } = theme
  const pos = popup.floatingButton

  return (
    <div className="relative w-full h-full bg-white">
      {/* Simulated page */}
      <div className="absolute inset-0 p-3 space-y-1.5 pointer-events-none select-none opacity-20">
        {[...Array(8)].map((_, i) => (
          <div key={i} className={`h-2 bg-slate-400 rounded`} style={{ width: `${60 + (i % 3) * 15}%` }} />
        ))}
      </div>
      {pos === 'bottom-left' && (
        <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[9px] font-semibold shadow"
          style={{ background: colors.accent, color: colors.accentForeground }}>
          {rewardName} <span className="opacity-60">✕</span>
        </div>
      )}
      {pos === 'bottom-right' && (
        <div className="absolute bottom-3 right-3 flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[9px] font-semibold shadow"
          style={{ background: colors.accent, color: colors.accentForeground }}>
          {rewardName} <span className="opacity-60">✕</span>
        </div>
      )}
      {pos === 'left-wall' && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 py-2 px-1 text-[8px] font-semibold shadow flex flex-col items-center gap-0.5"
          style={{ background: colors.accent, color: colors.accentForeground, borderRadius: '0 6px 6px 0', writingMode: 'vertical-rl' }}>
          {rewardName}
        </div>
      )}
      {pos === 'right-wall' && (
        <div className="absolute right-0 top-1/2 -translate-y-1/2 py-2 px-1 text-[8px] font-semibold shadow flex flex-col items-center gap-0.5"
          style={{ background: colors.accent, color: colors.accentForeground, borderRadius: '6px 0 0 6px', writingMode: 'vertical-rl' }}>
          {rewardName}
        </div>
      )}
      {pos === 'none' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-[10px] text-slate-400">No floating button</p>
        </div>
      )}
    </div>
  )
}

// ── Per-step popup preview inside phone ──────────────────────────────────────

function StepPreview({
  stepIndex,
  stepLabel,
  popup,
  theme,
  rewardName,
}: {
  stepIndex: number
  stepLabel: string
  popup: { type: PopupType; collectPhone: boolean; collectEmail: boolean }
  theme: AppTheme
  rewardName: string
}) {
  const { colors } = theme
  const br = Math.min(theme.borderRadius, 20)

  const isGameStep = stepIndex === 0 && popup.type !== 'none'
  const isCaptureStep = (popup.type === 'none' && stepIndex === 0) || (popup.type !== 'none' && stepIndex === 1)
  const isRewardStep = (popup.type === 'none' && stepIndex === 1) || (popup.type !== 'none' && stepIndex === 2)
  const isPhoneCapture = popup.collectPhone && !popup.collectEmail

  return (
    <div className="relative w-full h-full flex items-start justify-center pt-4 overflow-hidden"
      style={{ background: `${colors.background}40` }}>
      {/* Simulated page bg */}
      <div className="absolute inset-0 p-2 space-y-1 pointer-events-none opacity-10">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="h-1.5 bg-slate-400 rounded" style={{ width: `${50 + (i % 4) * 12}%` }} />
        ))}
      </div>

      {/* Popup card */}
      <div className="relative shadow-xl overflow-hidden w-[168px]"
        style={{ background: colors.background, borderRadius: br, border: `1px solid ${colors.text}18` }}>

        {/* Close button */}
        <button className="absolute top-1.5 right-1.5 z-10 w-4 h-4 flex items-center justify-center rounded-full text-[8px] opacity-40"
          style={{ color: colors.text, background: `${colors.text}15` }}>✕</button>

        {/* Logo */}
        <div className="flex justify-center pt-3 pb-1 px-3">
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded-sm flex items-center justify-center text-[7px] font-bold" style={{ background: '#96BF48', color: '#fff' }}>S</div>
            <span className="text-[8px] font-semibold" style={{ color: colors.text }}>shopify</span>
          </div>
        </div>

        <div className="px-3 pb-3">
          {isGameStep && (
            <GameStepPreview type={popup.type} colors={colors} br={br} rewardName={rewardName} />
          )}

          {isCaptureStep && (
            <CaptureStepPreview isPhone={isPhoneCapture} colors={colors} br={br} rewardName={rewardName} />
          )}

          {isRewardStep && (
            <RewardStepPreview colors={colors} br={br} rewardName={rewardName} />
          )}
        </div>
      </div>
    </div>
  )
}

function GameStepPreview({ type, colors, br, rewardName }: { type: PopupType; colors: AppTheme['colors']; br: number; rewardName: string }) {
  const labels: Record<PopupType, string> = {
    'mini-quiz': 'Who are you shopping for?',
    'spin-to-win': 'TAP TO SPIN',
    'mystery-box': 'PICK ONE TO REVEAL YOUR DISCOUNT',
    'scratch-off': 'SCRATCH HERE',
    'plinko': 'Tap to drop',
    'micro-commitment': `You've Got ${rewardName}`,
    'none': '',
    'blank': '',
  }

  return (
    <div className="flex flex-col items-center gap-2 py-1">
      <p className="text-[9px] font-black text-center leading-tight" style={{ color: colors.text }}>
        {`You've Got`}
      </p>
      <span className="text-[11px] font-black px-1" style={{ background: colors.accent, color: colors.accentForeground, borderRadius: 3 }}>
        {rewardName}
      </span>
      <p className="text-[7px] text-center" style={{ color: colors.text }}>{labels[type]}</p>

      {type === 'mini-quiz' && (
        <div className="w-full space-y-1">
          {['Myself', 'Someone else'].map((a, i) => (
            <div key={i} className="w-full py-1 text-center text-[7px] font-medium"
              style={{ background: `${colors.accent}33`, color: colors.accent, borderRadius: br * 0.5 }}>
              {a}
            </div>
          ))}
        </div>
      )}
      {(type === 'spin-to-win') && (
        <div className="w-10 h-10 rounded-full border-2 flex items-center justify-center text-[7px] font-bold"
          style={{ borderColor: colors.accent, color: colors.text }}>
          SPIN
        </div>
      )}
      {type === 'mystery-box' && (
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="w-8 h-8 rounded flex items-center justify-center text-[10px]"
              style={{ background: colors.accent, color: colors.accentForeground }}>?</div>
          ))}
        </div>
      )}
      {type === 'scratch-off' && (
        <div className="w-full h-8 rounded flex items-center justify-center text-[7px] font-bold"
          style={{ background: `linear-gradient(135deg, #d4a847, #c49430)`, color: '#fff', borderRadius: br * 0.5 }}>
          SCRATCH HERE
        </div>
      )}
      {type === 'plinko' && (
        <div className="grid grid-cols-4 gap-0.5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="w-1.5 h-1.5 rounded-full" style={{ background: `${colors.accent}66` }} />
          ))}
        </div>
      )}
      {type === 'micro-commitment' && (
        <div className="flex gap-1.5 w-full">
          {['Yes', 'No'].map((a) => (
            <div key={a} className="flex-1 py-1 text-center text-[7px] font-medium rounded"
              style={{ background: colors.accent, color: colors.accentForeground }}>
              {a}
            </div>
          ))}
        </div>
      )}

      <button className="text-[7px] underline opacity-40 mt-0.5" style={{ color: colors.text }}>No thanks</button>
    </div>
  )
}

function CaptureStepPreview({ isPhone, colors, br, rewardName }: { isPhone: boolean; colors: AppTheme['colors']; br: number; rewardName: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-1">
      <div className="text-center">
        <p className="text-[9px] font-black" style={{ color: colors.text }}>You've Got</p>
        <span className="text-[11px] font-black px-1" style={{ background: colors.accent, color: colors.accentForeground, borderRadius: 3 }}>
          {rewardName}
        </span>
      </div>
      <input
        readOnly
        placeholder={isPhone ? 'Your phone number' : 'Your email address'}
        className="w-full border text-[7px] px-2 py-1.5 outline-none"
        style={{ borderColor: `${colors.text}30`, color: colors.text, borderRadius: br * 0.5, background: 'transparent' }}
      />
      <button className="w-full py-1.5 text-[8px] font-semibold"
        style={{ background: colors.accent, color: colors.accentForeground, borderRadius: br * 0.5 }}>
        Claim {rewardName}
      </button>
    </div>
  )
}

function RewardStepPreview({ colors, br, rewardName }: { colors: AppTheme['colors']; br: number; rewardName: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-1">
      <p className="text-[9px] font-black text-center" style={{ color: colors.text }}>
        For {rewardName}
      </p>
      <p className="text-[7px] text-center" style={{ color: colors.text }}>
        Use this code at checkout:
      </p>
      <div className="w-full py-1.5 px-2 flex items-center justify-between border border-dashed rounded text-[7px] font-mono font-bold"
        style={{ borderColor: colors.accent, color: colors.accent, borderRadius: br * 0.5 }}>
        <span>ALXXXXXXX...</span>
        <span>⧉</span>
      </div>
      <button className="w-full py-1.5 text-[8px] font-semibold"
        style={{ background: colors.accent, color: colors.accentForeground, borderRadius: br * 0.5 }}>
        Shop now
      </button>
    </div>
  )
}
