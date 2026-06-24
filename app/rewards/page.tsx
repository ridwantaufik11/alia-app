'use client'

import { useState } from 'react'
import { Plus, Trash2, Tag } from 'lucide-react'
import { useStore } from '@/lib/store'
import { formatDate } from '@/lib/utils'

export default function RewardsPage() {
  const { rewards, addReward, deleteReward } = useStore()
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState<'percentage' | 'fixed'>('percentage')
  const [newValue, setNewValue] = useState(15)

  const handleCreate = () => {
    if (!newName.trim()) return
    addReward({ name: newName.trim(), type: newType, value: newValue })
    setNewName('')
    setNewValue(15)
    setShowCreate(false)
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rewards</h1>
          <p className="text-sm text-slate-500 mt-0.5">Discount codes and incentives for your popups</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> Create Reward
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Value</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Created</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Last Edited</th>
              <th className="px-5 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rewards.map((reward) => (
              <tr key={reward.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center">
                      <Tag className="w-3.5 h-3.5 text-amber-600" />
                    </div>
                    <span className="font-semibold text-slate-900">{reward.name}</span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className="text-sm text-slate-600 capitalize">{reward.type === 'percentage' ? 'Percentage off' : 'Fixed amount'}</span>
                </td>
                <td className="px-5 py-4">
                  <span className="font-semibold text-slate-900">
                    {reward.type === 'percentage' ? `${reward.value}%` : `$${reward.value}`}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className="text-sm text-slate-500">{formatDate(reward.createdAt)}</span>
                </td>
                <td className="px-5 py-4">
                  <span className="text-sm text-slate-500">{formatDate(reward.updatedAt)}</span>
                </td>
                <td className="px-5 py-4 text-right">
                  <button onClick={() => deleteReward(reward.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {rewards.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                  No rewards yet. Create one to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Create Reward</h2>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">Coupon code</label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value.toUpperCase())}
                  placeholder="e.g. SUMMER20"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 font-mono text-slate-900 outline-none focus:ring-2 focus:ring-violet-500 uppercase"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">Discount type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setNewType('percentage')}
                    className={`p-3 rounded-xl border-2 text-sm font-medium transition-colors ${
                      newType === 'percentage' ? 'border-violet-600 bg-violet-50 text-violet-700' : 'border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    Percentage off
                  </button>
                  <button
                    onClick={() => setNewType('fixed')}
                    className={`p-3 rounded-xl border-2 text-sm font-medium transition-colors ${
                      newType === 'fixed' ? 'border-violet-600 bg-violet-50 text-violet-700' : 'border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    Fixed amount
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">
                  {newType === 'percentage' ? 'Discount percentage' : 'Discount amount ($)'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number" min={1} max={newType === 'percentage' ? 100 : 9999}
                    value={newValue}
                    onChange={(e) => setNewValue(Number(e.target.value))}
                    className="flex-1 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-violet-500"
                  />
                  <span className="text-slate-500 font-medium">{newType === 'percentage' ? '%' : '$'}</span>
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
                Create Reward
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
