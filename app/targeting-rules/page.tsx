'use client'

import { useState } from 'react'
import { Plus, Trash2, Users, UserX, Megaphone } from 'lucide-react'
import { useStore } from '@/lib/store'
import { formatDate } from '@/lib/utils'

export default function TargetingRulesPage() {
  const { targetingRules, addTargetingRule, deleteTargetingRule } = useStore()
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newCondition, setNewCondition] = useState<'visited' | 'not-visited'>('not-visited')

  const handleCreate = () => {
    if (!newName.trim()) return
    addTargetingRule({ name: newName.trim(), condition: newCondition })
    setNewName('')
    setShowCreate(false)
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Targeting Rules</h1>
          <p className="text-sm text-slate-500 mt-0.5">Define who sees your popups</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> Create Rule
        </button>
      </div>

      {/* Info banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 flex gap-3">
        <div className="text-blue-500 shrink-0 mt-0.5">ℹ️</div>
        <div>
          <p className="text-sm font-medium text-blue-800">Phase 1 — Simplified targeting</p>
          <p className="text-sm text-blue-600 mt-0.5">In Phase 1, targeting is based on whether visitors have or have not visited your site before. Advanced geo, device, and behavioral targeting is coming in Phase 2.</p>
        </div>
      </div>

      {/* Rules list */}
      <div className="space-y-3">
        {targetingRules.map((rule) => (
          <div key={rule.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              rule.condition === 'not-visited' ? 'bg-violet-100' : 'bg-amber-100'
            }`}>
              {rule.condition === 'not-visited'
                ? <UserX className="w-5 h-5 text-violet-600" />
                : <Users className="w-5 h-5 text-amber-600" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-slate-900">{rule.name}</h3>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Visitors who have{rule.condition === 'not-visited' ? ' not' : ''} visited this site before
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    rule.condition === 'not-visited' ? 'bg-violet-100 text-violet-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {rule.condition === 'not-visited' ? 'New visitors' : 'Returning visitors'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Megaphone className="w-3.5 h-3.5" />
                  Used in {rule.usedInCampaigns} campaign{rule.usedInCampaigns !== 1 ? 's' : ''}
                </div>
                <span className="text-xs text-slate-400">Created {formatDate(rule.createdAt)}</span>
              </div>
            </div>
            <button
              onClick={() => deleteTargetingRule(rule.id)}
              className="p-2 rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-500 transition-colors shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Create Targeting Rule</h2>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">Rule name</label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Mobile New Visitors"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-violet-500"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">Condition</label>
                <div className="space-y-2">
                  <label className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${
                    newCondition === 'not-visited' ? 'border-violet-600 bg-violet-50' : 'border-slate-200 hover:border-slate-300'
                  }`}>
                    <input type="radio" value="not-visited" checked={newCondition === 'not-visited'}
                      onChange={() => setNewCondition('not-visited')} className="accent-violet-600" />
                    <div>
                      <p className="font-medium text-slate-800">Has not visited</p>
                      <p className="text-xs text-slate-500">Target new visitors who have never been to your site</p>
                    </div>
                  </label>
                  <label className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${
                    newCondition === 'visited' ? 'border-violet-600 bg-violet-50' : 'border-slate-200 hover:border-slate-300'
                  }`}>
                    <input type="radio" value="visited" checked={newCondition === 'visited'}
                      onChange={() => setNewCondition('visited')} className="accent-violet-600" />
                    <div>
                      <p className="font-medium text-slate-800">Has visited</p>
                      <p className="text-xs text-slate-500">Target returning visitors who have been to your site before</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowCreate(false)}
                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50">
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!newName.trim()}
                className="flex-1 px-4 py-3 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed">
                Create Rule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
