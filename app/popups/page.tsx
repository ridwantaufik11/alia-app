'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Eye, Trash2, Archive, MoreHorizontal } from 'lucide-react'
import { useStore } from '@/lib/store'
import { PopupPreview } from '@/components/popup-preview'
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
  'blank': 'Unbuilt',
}

export default function PopupsPage() {
  const { popups, rewards, deletePopup, theme } = useStore()
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [hideArchived, setHideArchived] = useState(false)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)

  const getReward = (id?: string) => rewards.find((r) => r.id === id)

  const filtered = popups.filter((p) => {
    if (hideArchived && p.status === 'archived') return false
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Popups</h1>
          <p className="text-sm text-slate-500 mt-0.5">All your popup designs</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search popups..."
            className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-violet-500 bg-white"
          />
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={hideArchived} onChange={(e) => setHideArchived(e.target.checked)}
            className="w-4 h-4 accent-violet-600 rounded" />
          <span className="text-sm text-slate-600">Hide archived</span>
        </label>
        <span className="text-sm text-slate-400 ml-auto">{filtered.length} popup{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-4">
        {filtered.map((popup) => {
          const reward = getReward(popup.rewardId)
          return (
            <div
              key={popup.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 hover:shadow-sm transition-all cursor-pointer"
              onClick={() => router.push(`/popups/${popup.id}`)}
            >
              {/* Preview */}
              <div className="bg-slate-50 h-48 flex items-center justify-center relative overflow-hidden">
                <div style={{ transform: 'scale(0.48)', transformOrigin: 'center' }}>
                  <PopupPreview type={popup.type} theme={theme} />
                </div>
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                  <button className="bg-white text-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                </div>
                {/* Status badge */}
                <div className="absolute top-2 right-2">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', {
                    'bg-emerald-100 text-emerald-700': popup.status === 'published',
                    'bg-slate-100 text-slate-500': popup.status === 'draft',
                    'bg-red-100 text-red-600': popup.status === 'archived',
                  })}>
                    {popup.status}
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 text-sm truncate">{popup.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{POPUP_TYPE_LABELS[popup.type]}</p>
                  </div>
                  <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => setOpenMenuId(openMenuId === popup.id ? null : popup.id)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    {openMenuId === popup.id && (
                      <div className="absolute right-0 top-8 bg-white border border-slate-200 rounded-xl shadow-lg z-10 py-1 w-36"
                        onClick={() => setOpenMenuId(null)}>
                        <button className="flex items-center gap-2 w-full px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">
                          <Archive className="w-3.5 h-3.5" /> Archive
                        </button>
                        <button onClick={() => deletePopup(popup.id)}
                          className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50">
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  {reward && (
                    <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                      🎟 {reward.name}
                    </span>
                  )}
                  {popup.collectEmail && <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">Email</span>}
                  {popup.collectPhone && <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">SMS</span>}
                </div>
                <p className="text-xs text-slate-400 mt-2">Updated {formatDate(popup.updatedAt)}</p>
              </div>
            </div>
          )
        })}
      </div>

      {openMenuId && <div className="fixed inset-0 z-[5]" onClick={() => setOpenMenuId(null)} />}
    </div>
  )
}
