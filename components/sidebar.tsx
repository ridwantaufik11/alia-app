'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Megaphone,
  Palette,
  Target,
  Layers,
  Gift,
  FlaskConical,
  BarChart3,
  Plug,
  Settings,
  Zap,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const campaignSubNav = [
  { href: '/', label: 'Campaigns', icon: Megaphone },
  { href: '/theme', label: 'Theme', icon: Palette },
  { href: '/targeting-rules', label: 'Targeting Rules', icon: Target },
  { href: '/popups', label: 'Popups', icon: Layers },
  { href: '/rewards', label: 'Rewards', icon: Gift },
]

const mainNav = [
  { href: '/ab-tests', label: 'A/B Tests', icon: FlaskConical },
  { href: '/reports', label: 'Reports', icon: BarChart3 },
  { href: '/integrations', label: 'Integrations', icon: Plug },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  const isCampaignSection = campaignSubNav.some((item) => item.href === pathname)

  return (
    <aside className="w-56 shrink-0 bg-slate-900 flex flex-col h-full border-r border-slate-800">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-semibold text-lg tracking-tight">Alia</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {/* Campaigns section label */}
        <div className="px-2 mb-1">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Campaigns</span>
        </div>

        {campaignSubNav.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors',
                isActive
                  ? 'bg-violet-600 text-white font-medium'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          )
        })}

        <div className="pt-4 pb-1 px-2">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">App</span>
        </div>

        {mainNav.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors',
                isActive
                  ? 'bg-violet-600 text-white font-medium'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom user section */}
      <div className="p-3 border-t border-slate-800">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-md hover:bg-slate-800 cursor-pointer transition-colors">
          <div className="w-7 h-7 rounded-full bg-violet-500 flex items-center justify-center text-white text-xs font-medium shrink-0">
            M
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-300 truncate">My Store</p>
            <p className="text-xs text-slate-500 truncate">Free plan</p>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
        </div>
      </div>
    </aside>
  )
}
