'use client'

import type { PopupType, AppTheme } from '@/lib/types'

interface PopupPreviewProps {
  type: PopupType
  theme: AppTheme
  scale?: number
}

export function PopupPreview({ type, theme, scale = 1 }: PopupPreviewProps) {
  const { colors, borderRadius } = theme

  return (
    <div
      className="relative mx-auto"
      style={{
        width: 220 * scale,
        height: 420 * scale,
        transform: `scale(${scale})`,
        transformOrigin: 'top center',
      }}
    >
      {/* Phone frame */}
      <div
        className="absolute inset-0 rounded-[2rem] border-4 border-slate-700 bg-slate-800 shadow-2xl overflow-hidden"
        style={{ fontSize: scale * 14 }}
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-4 bg-slate-800 rounded-b-xl z-10" />

        {/* Screen */}
        <div className="absolute inset-1 rounded-[1.6rem] overflow-hidden" style={{ background: colors.background }}>
          {/* Status bar */}
          <div className="h-8 flex items-center justify-between px-4 pt-1">
            <span className="text-[9px] font-medium" style={{ color: colors.text, opacity: 0.6 }}>9:41</span>
            <div className="flex gap-1">
              <div className="w-3 h-1.5 rounded-sm opacity-60" style={{ background: colors.text }} />
              <div className="w-1 h-1.5 rounded-sm opacity-60" style={{ background: colors.text }} />
            </div>
          </div>

          {/* Popup content */}
          <div className="absolute bottom-0 left-0 right-0 rounded-t-3xl shadow-2xl overflow-hidden"
            style={{
              background: colors.background,
              borderTop: `2px solid ${colors.accent}20`,
              borderRadius: `${borderRadius}px ${borderRadius}px 0 0`,
            }}
          >
            {type === 'spin-to-win' && <SpinToWinContent colors={colors} borderRadius={borderRadius} />}
            {type === 'mini-quiz' && <MiniQuizContent colors={colors} borderRadius={borderRadius} />}
            {type === 'mystery-box' && <MysteryBoxContent colors={colors} borderRadius={borderRadius} />}
            {type === 'scratch-off' && <ScratchOffContent colors={colors} borderRadius={borderRadius} />}
            {type === 'plinko' && <PlinkoContent colors={colors} borderRadius={borderRadius} />}
            {type === 'micro-commitment' && <MicroCommitmentContent colors={colors} borderRadius={borderRadius} />}
            {type === 'none' && <EmailOnlyContent colors={colors} borderRadius={borderRadius} />}
          </div>
        </div>
      </div>
    </div>
  )
}

function SpinToWinContent({ colors, borderRadius }: { colors: AppTheme['colors']; borderRadius: number }) {
  const segments = ['15%', '5%', '20%', '10%', '25%', '0%', '30%', '10%']
  const segmentColors = [colors.accent, colors.background, colors.accent, colors.background, colors.accent, colors.background, colors.accent, colors.background]
  return (
    <div className="p-4 flex flex-col items-center gap-3">
      <p className="text-[11px] font-bold text-center" style={{ color: colors.text }}>SPIN TO WIN!</p>
      <p className="text-[9px] text-center opacity-70" style={{ color: colors.text }}>Enter your email to spin the wheel</p>
      <div className="relative" style={{ width: 100, height: 100 }}>
        <div
          className="w-full h-full rounded-full border-4"
          style={{
            background: `conic-gradient(${colors.accent} 0% 12.5%, ${colors.accentForeground}20 12.5% 25%, ${colors.accent} 25% 37.5%, ${colors.accentForeground}20 37.5% 50%, ${colors.accent} 50% 62.5%, ${colors.accentForeground}20 62.5% 75%, ${colors.accent} 75% 87.5%, ${colors.accentForeground}20 87.5% 100%)`,
            borderColor: colors.text,
          }}
        />
        <div
          className="absolute inset-0 flex items-center justify-center rounded-full"
          style={{ background: 'transparent' }}
        >
          <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[8px] font-bold"
            style={{ background: colors.background, borderColor: colors.text, color: colors.text }}>
            TAP
          </div>
        </div>
      </div>
      <input
        className="w-full text-[9px] px-2 py-1.5 rounded border outline-none"
        style={{ borderColor: `${colors.text}30`, color: colors.text, background: `${colors.text}08` }}
        placeholder="your@email.com"
        readOnly
      />
      <button
        className="w-full text-[9px] font-medium py-1.5 rounded"
        style={{ background: colors.accent, color: colors.accentForeground, borderRadius: borderRadius / 2 }}
      >
        SPIN NOW
      </button>
    </div>
  )
}

function MiniQuizContent({ colors, borderRadius }: { colors: AppTheme['colors']; borderRadius: number }) {
  return (
    <div className="p-4 flex flex-col gap-2.5">
      <p className="text-[10px] font-bold text-center" style={{ color: colors.text }}>Who are you shopping for?</p>
      {['Myself', 'Someone else', 'Just browsing'].map((opt) => (
        <button
          key={opt}
          className="w-full text-[9px] py-2 rounded border font-medium"
          style={{
            borderColor: colors.accent,
            color: opt === 'Myself' ? colors.accentForeground : colors.accent,
            background: opt === 'Myself' ? colors.accent : 'transparent',
            borderRadius: borderRadius / 2,
          }}
        >
          {opt}
        </button>
      ))}
      <p className="text-[8px] text-center opacity-50 mt-1" style={{ color: colors.text }}>No thanks</p>
    </div>
  )
}

function MysteryBoxContent({ colors, borderRadius }: { colors: AppTheme['colors']; borderRadius: number }) {
  return (
    <div className="p-4 flex flex-col items-center gap-3">
      <p className="text-[10px] font-bold text-center" style={{ color: colors.text }}>Pick a mystery box!</p>
      <p className="text-[8px] text-center opacity-60" style={{ color: colors.text }}>One hides a special discount</p>
      <div className="flex gap-2 justify-center">
        {['🎁', '🎁', '🎁'].map((emoji, i) => (
          <div
            key={i}
            className="w-14 h-14 flex items-center justify-center text-2xl rounded-xl border-2 cursor-pointer"
            style={{ borderColor: colors.accent, background: `${colors.accent}15` }}
          >
            {emoji}
          </div>
        ))}
      </div>
      <p className="text-[8px] opacity-50" style={{ color: colors.text }}>Sign up to reveal your prize</p>
      <input
        className="w-full text-[9px] px-2 py-1.5 rounded border outline-none"
        style={{ borderColor: `${colors.text}30`, color: colors.text, background: `${colors.text}08` }}
        placeholder="your@email.com"
        readOnly
      />
      <button className="w-full text-[9px] font-medium py-1.5 rounded"
        style={{ background: colors.accent, color: colors.accentForeground, borderRadius: borderRadius / 2 }}>
        REVEAL MY PRIZE
      </button>
    </div>
  )
}

function ScratchOffContent({ colors, borderRadius }: { colors: AppTheme['colors']; borderRadius: number }) {
  return (
    <div className="p-4 flex flex-col items-center gap-3">
      <p className="text-[10px] font-bold text-center" style={{ color: colors.text }}>Scratch to reveal your discount!</p>
      <div
        className="w-32 h-20 rounded-xl flex items-center justify-center relative overflow-hidden"
        style={{ background: colors.accent }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-full h-full grid grid-cols-4 grid-rows-3 gap-0.5 p-1">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="rounded-sm opacity-80" style={{ background: colors.accentForeground === '#FFFFFF' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)' }} />
            ))}
          </div>
        </div>
        <p className="text-lg font-black z-10" style={{ color: colors.accentForeground }}>20% OFF</p>
      </div>
      <input className="w-full text-[9px] px-2 py-1.5 rounded border outline-none"
        style={{ borderColor: `${colors.text}30`, color: colors.text, background: `${colors.text}08` }}
        placeholder="your@email.com" readOnly />
      <button className="w-full text-[9px] font-medium py-1.5 rounded"
        style={{ background: colors.accent, color: colors.accentForeground, borderRadius: borderRadius / 2 }}>
        SCRATCH & REVEAL
      </button>
    </div>
  )
}

function PlinkoContent({ colors, borderRadius }: { colors: AppTheme['colors']; borderRadius: number }) {
  return (
    <div className="p-4 flex flex-col items-center gap-2.5">
      <p className="text-[10px] font-bold text-center" style={{ color: colors.text }}>Drop the ball to win!</p>
      <div className="w-full h-24 rounded-xl relative overflow-hidden" style={{ background: `${colors.accent}15`, border: `1px solid ${colors.accent}30` }}>
        {/* Plinko pegs */}
        {[
          [20, 30], [40, 30], [60, 30], [80, 30],
          [30, 55], [50, 55], [70, 55],
          [20, 80], [40, 80], [60, 80], [80, 80],
        ].map(([x, y], i) => (
          <div key={i} className="absolute w-2 h-2 rounded-full"
            style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%,-50%)', background: colors.accent }} />
        ))}
        {/* Ball */}
        <div className="absolute w-3 h-3 rounded-full" style={{ left: '50%', top: '5%', transform: 'translateX(-50%)', background: colors.text }} />
        {/* Buckets */}
        <div className="absolute bottom-0 left-0 right-0 flex">
          {['5%', '10%', '20%', '10%', '5%'].map((v, i) => (
            <div key={i} className="flex-1 text-[7px] text-center py-0.5 border-t"
              style={{ borderColor: colors.accent, color: i === 2 ? colors.accentForeground : colors.text, background: i === 2 ? colors.accent : 'transparent' }}>
              {v}
            </div>
          ))}
        </div>
      </div>
      <input className="w-full text-[9px] px-2 py-1.5 rounded border outline-none"
        style={{ borderColor: `${colors.text}30`, color: colors.text, background: `${colors.text}08` }}
        placeholder="your@email.com" readOnly />
      <button className="w-full text-[9px] font-medium py-1.5 rounded"
        style={{ background: colors.accent, color: colors.accentForeground, borderRadius: borderRadius / 2 }}>
        DROP THE BALL
      </button>
    </div>
  )
}

function MicroCommitmentContent({ colors, borderRadius }: { colors: AppTheme['colors']; borderRadius: number }) {
  return (
    <div className="p-4 flex flex-col gap-3">
      <p className="text-[10px] font-bold text-center" style={{ color: colors.text }}>Get 15% off your first order?</p>
      <p className="text-[8px] text-center opacity-60" style={{ color: colors.text }}>Join thousands of happy customers</p>
      <button className="w-full text-[9px] font-medium py-2 rounded"
        style={{ background: colors.accent, color: colors.accentForeground, borderRadius: borderRadius / 2 }}>
        YES! I WANT 15% OFF
      </button>
      <button className="w-full text-[9px] py-2 rounded border"
        style={{ borderColor: `${colors.text}30`, color: colors.text, borderRadius: borderRadius / 2 }}>
        No thanks, I'll pay full price
      </button>
    </div>
  )
}

function EmailOnlyContent({ colors, borderRadius }: { colors: AppTheme['colors']; borderRadius: number }) {
  return (
    <div className="p-4 flex flex-col gap-2.5">
      <p className="text-[11px] font-bold text-center" style={{ color: colors.text }}>Get 15% off your order!</p>
      <p className="text-[8px] text-center opacity-60" style={{ color: colors.text }}>Sign up and save on your first purchase</p>
      <input className="w-full text-[9px] px-2 py-1.5 rounded border outline-none"
        style={{ borderColor: `${colors.text}30`, color: colors.text, background: `${colors.text}08` }}
        placeholder="your@email.com" readOnly />
      <button className="w-full text-[9px] font-medium py-1.5 rounded"
        style={{ background: colors.accent, color: colors.accentForeground, borderRadius: borderRadius / 2 }}>
        GET MY DISCOUNT
      </button>
      <p className="text-[7px] text-center opacity-40" style={{ color: colors.text }}>No spam, unsubscribe anytime</p>
    </div>
  )
}
