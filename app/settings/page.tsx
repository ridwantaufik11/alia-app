'use client'

import { useState } from 'react'
import { Save, Upload, Globe, Clock, Shield } from 'lucide-react'
import { useStore } from '@/lib/store'

const TIMEZONES = [
  'America/New_York (UTC-05:00)',
  'America/Chicago (UTC-06:00)',
  'America/Denver (UTC-07:00)',
  'America/Los_Angeles (UTC-08:00)',
  'Europe/London (UTC+00:00)',
  'Europe/Paris (UTC+01:00)',
  'Asia/Dubai (UTC+04:00)',
  'Asia/Kolkata (UTC+05:30)',
  'Asia/Jakarta (UTC+07:00)',
  'Asia/Singapore (UTC+08:00)',
  'Asia/Tokyo (UTC+09:00)',
  'Australia/Sydney (UTC+11:00)',
]

const TABS = ['General', 'Tracking', 'API', 'Notifications']

export default function SettingsPage() {
  const { settings, updateSettings } = useStore()
  const [activeTab, setActiveTab] = useState('General')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage your store configuration</p>
        </div>
        <button onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-colors ${
            saved ? 'bg-emerald-100 text-emerald-700' : 'bg-violet-600 text-white hover:bg-violet-700'
          }`}>
          <Save className="w-4 h-4" />
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 mb-8 w-fit">
        {TABS.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
            }`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'General' && (
        <div className="space-y-6">
          {/* Store section */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <Globe className="w-4 h-4 text-slate-500" />
              <h3 className="font-semibold text-slate-900">Store</h3>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Store name <span className="text-slate-400">(30 chars max)</span></label>
                  <input
                    value={settings.storeName}
                    onChange={(e) => updateSettings({ storeName: e.target.value.slice(0, 30) })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500"
                    maxLength={30}
                  />
                  <p className="text-xs text-slate-400 mt-1">{settings.storeName.length}/30</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Legal name</label>
                  <input
                    value={settings.legalName}
                    onChange={(e) => updateSettings({ legalName: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Terms of service URL</label>
                  <input
                    value={settings.tosUrl}
                    onChange={(e) => updateSettings({ tosUrl: e.target.value })}
                    placeholder="https://mystore.com/terms"
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Privacy policy URL</label>
                  <input
                    value={settings.privacyUrl}
                    onChange={(e) => updateSettings({ privacyUrl: e.target.value })}
                    placeholder="https://mystore.com/privacy"
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Logo section */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <span className="text-slate-500">🖼</span>
              <h3 className="font-semibold text-slate-900">Logo</h3>
              <span className="text-xs text-slate-400 ml-1">Shown in your popups</span>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-3xl">
                {settings.logoUrl ? <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-contain rounded-2xl" /> : '🏪'}
              </div>
              <div className="flex flex-col gap-2">
                <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                  <Upload className="w-3.5 h-3.5" /> Upload logo
                </button>
                <p className="text-xs text-slate-400">PNG, JPG, SVG up to 2MB</p>
                <p className="text-xs text-slate-400">Background removal available in Phase 2</p>
              </div>
            </div>
          </section>

          {/* Timezone */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <Clock className="w-4 h-4 text-slate-500" />
              <h3 className="font-semibold text-slate-900">Dashboard Timezone</h3>
            </div>
            <select
              value={settings.timezone}
              onChange={(e) => updateSettings({ timezone: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-violet-500 bg-white"
            >
              {TIMEZONES.map((tz) => <option key={tz} value={tz.split(' ')[0]}>{tz}</option>)}
            </select>
          </section>
        </div>
      )}

      {activeTab === 'Tracking' && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <TrendingUpIcon />
              <h3 className="font-semibold text-slate-900">Conversion tracking</h3>
            </div>
            <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-sm text-emerald-700 font-medium">Tracking pixel is active</p>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <h3 className="font-semibold text-slate-900 mb-2">Execute code on signup</h3>
            <p className="text-xs text-slate-400 mb-3">Run custom JavaScript when a user signs up</p>
            <div className="bg-slate-900 rounded-xl p-4 font-mono text-xs text-slate-300">
              <span className="text-slate-500">{'// Available: name, email, phone, properties'}</span>
              <br />
              <span className="text-violet-400">integration</span>
              <span className="text-white">.subscribe(</span>
              <span className="text-emerald-400">email</span>
              <span className="text-white">, </span>
              <span className="text-emerald-400">phone</span>
              <span className="text-white">);</span>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Third-party integrations</h3>
            <div className="grid grid-cols-2 gap-2">
              {['Klaviyo', 'Attentive', 'Omnisend', 'PostScript', 'SMSBump', 'Privy', 'Yotpo', 'Meta Pixel', 'OneText'].map((int) => (
                <label key={int} className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                  <input type="checkbox" defaultChecked={['Klaviyo', 'Attentive', 'Omnisend'].includes(int)}
                    className="w-4 h-4 accent-violet-600" />
                  <span className="text-sm text-slate-700">{int}</span>
                </label>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'API' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Shield className="w-4 h-4 text-slate-500" />
            <h3 className="font-semibold text-slate-900">API Keys</h3>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-4">
            <p className="text-xs font-medium text-slate-600 mb-1">Public API Key</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-sm font-mono text-slate-700">pk_live_••••••••••••••••••••••</code>
              <button className="text-xs text-violet-600 hover:underline font-medium">Reveal</button>
            </div>
          </div>
          <button className="text-sm text-violet-600 font-medium hover:underline">Generate new API key</button>
        </div>
      )}

      {activeTab === 'Notifications' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-semibold text-slate-900 mb-5">Email notifications</h3>
          <div className="space-y-3">
            {[
              { label: 'Daily performance summary', desc: 'Get a daily digest of your campaign metrics' },
              { label: 'A/B test results', desc: 'Notify when a test completes and a winner is found' },
              { label: 'New opt-in milestone', desc: 'Alert when opt-ins reach a milestone (100, 500, 1000...)' },
              { label: 'Reward code running low', desc: 'Alert when single-use codes are almost exhausted' },
            ].map((item) => (
              <label key={item.label} className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                <input type="checkbox" defaultChecked className="w-4 h-4 accent-violet-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-800">{item.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function TrendingUpIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-500">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  )
}
