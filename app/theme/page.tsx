'use client'

import { useState } from 'react'
import { Save, RotateCcw, Monitor, Smartphone } from 'lucide-react'
import { useStore } from '@/lib/store'
import { PopupPreview } from '@/components/popup-preview'
import { defaultTheme } from '@/lib/mock-data'

const FONTS = ['Inter', 'DM Sans', 'Roboto', 'Poppins', 'Playfair Display', 'Montserrat', 'Nunito', 'Lato']

const TEXT_STYLES = [
  { name: 'Heading 1', size: 32, weight: '700' },
  { name: 'Heading 2', size: 24, weight: '700' },
  { name: 'Heading (default)', size: 20, weight: '600' },
  { name: 'Body 1', size: 16, weight: '500' },
  { name: 'Body 2', size: 14, weight: '500' },
  { name: 'Body (default)', size: 12, weight: '400' },
]

export default function ThemePage() {
  const { theme, updateTheme } = useStore()
  const [saved, setSaved] = useState(false)
  const [device, setDevice] = useState<'mobile' | 'desktop'>('mobile')

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleReset = () => {
    updateTheme(defaultTheme)
  }

  return (
    <div className="flex h-full">
      {/* Left panel */}
      <div className="w-80 shrink-0 bg-white border-r border-slate-200 overflow-y-auto">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h2 className="font-bold text-slate-900">Theme</h2>
            <p className="text-xs text-slate-400">Brand customization</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handleReset}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors" title="Reset to defaults">
              <RotateCcw className="w-4 h-4" />
            </button>
            <button onClick={handleSave}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                saved ? 'bg-emerald-100 text-emerald-700' : 'bg-violet-600 text-white hover:bg-violet-700'
              }`}>
              <Save className="w-3.5 h-3.5" />
              {saved ? 'Saved!' : 'Save'}
            </button>
          </div>
        </div>

        <div className="p-5 space-y-6">
          {/* Colors */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Colors</h3>
            <div className="space-y-2">
              {([
                ['text', 'Text'],
                ['background', 'Background'],
                ['accent', 'Accent'],
                ['accentForeground', 'Accent Text'],
              ] as [keyof typeof theme.colors, string][]).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <input
                        type="color"
                        value={theme.colors[key]}
                        onChange={(e) => updateTheme({ colors: { ...theme.colors, [key]: e.target.value } })}
                        className="w-8 h-8 rounded-lg cursor-pointer opacity-0 absolute inset-0"
                      />
                      <div
                        className="w-8 h-8 rounded-lg border border-slate-200 shadow-sm"
                        style={{ background: theme.colors[key] }}
                      />
                    </div>
                    <span className="text-sm font-medium text-slate-700">{label}</span>
                  </div>
                  <span className="text-xs font-mono text-slate-400">{theme.colors[key]}</span>
                </div>
              ))}
            </div>
            <button className="mt-2 text-xs text-violet-600 font-medium hover:underline">
              + Add custom color
            </button>
          </section>

          {/* Fonts */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Fonts</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-500 block mb-1.5">Display font</label>
                <select
                  value={theme.fonts.display}
                  onChange={(e) => updateTheme({ fonts: { ...theme.fonts, display: e.target.value } })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-violet-500 bg-white"
                >
                  {FONTS.map((f) => <option key={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 block mb-1.5">Body font</label>
                <select
                  value={theme.fonts.body}
                  onChange={(e) => updateTheme({ fonts: { ...theme.fonts, body: e.target.value } })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-violet-500 bg-white"
                >
                  {FONTS.map((f) => <option key={f}>{f}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* Border radius */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Border Radius</h3>
            <div className="flex items-center gap-4">
              <input
                type="range" min={0} max={32} step={2}
                value={theme.borderRadius}
                onChange={(e) => updateTheme({ borderRadius: Number(e.target.value) })}
                className="flex-1 accent-violet-600"
              />
              <span className="text-sm font-mono text-slate-600 w-12 text-right">{theme.borderRadius}px</span>
            </div>
            <div className="flex gap-2 mt-2">
              {[0, 8, 16, 24, 32].map((v) => (
                <button key={v} onClick={() => updateTheme({ borderRadius: v })}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                    theme.borderRadius === v ? 'border-violet-600 bg-violet-50 text-violet-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}>
                  {v}px
                </button>
              ))}
            </div>
          </section>

          {/* Text styles */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Text Styles</h3>
            <div className="space-y-1.5">
              {TEXT_STYLES.map((style) => (
                <div key={style.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                  <span className="text-xs text-slate-600 w-32">{style.name}</span>
                  <span className="text-xs text-slate-400 font-mono">{style.size}px / {style.weight}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-2">Full text style editing coming in Phase 2</p>
          </section>
        </div>
      </div>

      {/* Right preview */}
      <div className="flex-1 bg-slate-50 flex flex-col">
        {/* Preview header */}
        <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700">Live Preview</span>
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
            <button
              onClick={() => setDevice('mobile')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                device === 'mobile' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile
            </button>
            <button
              onClick={() => setDevice('desktop')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                device === 'desktop' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" /> Desktop
            </button>
          </div>
        </div>

        {/* Preview area */}
        <div className="flex-1 flex items-center justify-center p-8 gap-8">
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-4 uppercase tracking-wider font-medium">Mini Quiz</p>
            <PopupPreview type="mini-quiz" theme={theme} scale={0.9} />
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-4 uppercase tracking-wider font-medium">Spin to Win</p>
            <PopupPreview type="spin-to-win" theme={theme} scale={0.9} />
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-4 uppercase tracking-wider font-medium">Micro Commitment</p>
            <PopupPreview type="micro-commitment" theme={theme} scale={0.9} />
          </div>
        </div>
      </div>
    </div>
  )
}
