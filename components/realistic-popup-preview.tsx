'use client'

import { useState, useEffect, useRef } from 'react'
import type { PopupType, AppTheme } from '@/lib/types'

interface RealisticPopupPreviewProps {
  type: PopupType
  theme: AppTheme
  rewardName?: string
  quizQuestion?: string
  quizAnswers?: string[]
  spinSlices?: string[]
  plinkoOtherBuckets?: string[]
}

export function RealisticPopupPreview({
  type,
  theme,
  rewardName = 'GET15',
  quizQuestion = 'Who are you shopping for today?',
  quizAnswers = ['Myself', 'Someone else'],
  spinSlices = ['5% off', 'Free shipping', '$10 off'],
  plinkoOtherBuckets = ['5% off', 'Free shipping', '$10 off', '10% off'],
}: RealisticPopupPreviewProps) {
  const { colors, borderRadius } = theme
  const br = Math.min(borderRadius, 24)

  return (
    <div
      className="relative shadow-2xl overflow-hidden"
      style={{
        width: 300,
        background: colors.background,
        borderRadius: br,
        border: `1px solid ${colors.text}10`,
      }}
    >
      {/* Close button */}
      <button
        className="absolute top-3 right-3 z-10 w-6 h-6 flex items-center justify-center rounded-full text-xs opacity-40 hover:opacity-70 transition-opacity"
        style={{ color: colors.text, background: `${colors.text}10` }}
      >
        ✕
      </button>

      {/* Logo */}
      <div className="flex justify-center pt-6 pb-2 px-6">
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-sm flex items-center justify-center text-xs font-bold" style={{ background: '#96BF48', color: '#fff' }}>
            S
          </div>
          <span className="text-sm font-semibold" style={{ color: colors.text }}>shopify</span>
        </div>
      </div>

      {/* Gamification content */}
      <div className="px-5 pb-2">
        {type === 'mini-quiz' && (
          <MiniQuizPreview colors={colors} br={br} rewardName={rewardName} question={quizQuestion} answers={quizAnswers} />
        )}
        {type === 'spin-to-win' && (
          <SpinToWinPreview colors={colors} br={br} slices={[rewardName, ...spinSlices]} />
        )}
        {type === 'mystery-box' && (
          <MysteryBoxPreview colors={colors} br={br} />
        )}
        {type === 'scratch-off' && (
          <ScratchOffPreview colors={colors} br={br} rewardName={rewardName} />
        )}
        {type === 'plinko' && (
          <PlinkoPreview colors={colors} br={br} rewardName={rewardName} buckets={[rewardName, ...plinkoOtherBuckets]} />
        )}
        {type === 'micro-commitment' && (
          <MicroCommitmentPreview colors={colors} br={br} rewardName={rewardName} />
        )}
        {type === 'none' && (
          <NonePreview colors={colors} br={br} rewardName={rewardName} />
        )}
      </div>

      {/* Product image strip at bottom */}
      <div
        className="w-full overflow-hidden"
        style={{ height: 90, background: `linear-gradient(135deg, #D4A847 0%, #C49430 40%, #8B6914 100%)` }}
      >
        <div className="w-full h-full flex items-end justify-center gap-4 px-4 pb-2 opacity-80">
          <div className="w-16 h-20 rounded-t-lg" style={{ background: 'rgba(255,255,255,0.2)', marginBottom: -8 }} />
          <div className="w-20 h-24 rounded-t-lg" style={{ background: 'rgba(255,255,255,0.15)', marginBottom: -8 }} />
          <div className="w-14 h-16 rounded-t-lg" style={{ background: 'rgba(255,255,255,0.2)', marginBottom: -8 }} />
        </div>
      </div>
    </div>
  )
}

function MiniQuizPreview({
  colors, br, rewardName, question, answers,
}: { colors: AppTheme['colors']; br: number; rewardName: string; question: string; answers: string[] }) {
  const [selected, setSelected] = useState<number | null>(null)
  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <div className="text-center">
        <p className="text-xl font-black leading-tight" style={{ color: colors.text }}>You've Got</p>
        <span className="text-2xl font-black px-1" style={{ background: colors.accent, color: colors.accentForeground, borderRadius: 4 }}>
          {rewardName}
        </span>
      </div>
      <p className="text-sm text-center" style={{ color: colors.text }}>{question}</p>
      <div className="w-full flex flex-col gap-2">
        {(answers.length > 0 ? answers : ['Option 1']).map((ans, i) => (
          <button
            key={i}
            onClick={() => setSelected(i)}
            className="w-full py-2.5 text-sm font-medium transition-all"
            style={{
              background: selected === i ? colors.accent : `${colors.accent}22`,
              color: selected === i ? colors.accentForeground : colors.accent,
              borderRadius: br * 0.8,
              border: 'none',
            }}
          >
            {ans}
          </button>
        ))}
      </div>
      <button className="text-xs underline opacity-50" style={{ color: colors.text }}>No thanks</button>
    </div>
  )
}

function SpinToWinPreview({
  colors, br, slices,
}: { colors: AppTheme['colors']; br: number; slices: string[] }) {
  const [spinning, setSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const count = slices.length || 1
  const segAngle = 360 / count

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const size = 180
    const cx = size / 2, cy = size / 2, r = size / 2 - 4
    ctx.clearRect(0, 0, size, size)
    slices.forEach((label, i) => {
      const start = ((i * segAngle - 90) * Math.PI) / 180
      const end = (((i + 1) * segAngle - 90) * Math.PI) / 180
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, start, end)
      ctx.closePath()
      ctx.fillStyle = i % 2 === 0 ? colors.accent : `${colors.accent}44`
      ctx.fill()
      ctx.strokeStyle = colors.background
      ctx.lineWidth = 2
      ctx.stroke()
      // label
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(((i + 0.5) * segAngle - 90) * Math.PI / 180)
      ctx.fillStyle = i % 2 === 0 ? colors.accentForeground : colors.text
      ctx.font = `bold ${Math.max(7, 11 - count)}px sans-serif`
      ctx.textAlign = 'right'
      ctx.fillText(label.length > 8 ? label.slice(0, 8) : label, r - 6, 4)
      ctx.restore()
    })
    // center circle
    ctx.beginPath()
    ctx.arc(cx, cy, 22, 0, Math.PI * 2)
    ctx.fillStyle = colors.background
    ctx.fill()
    ctx.strokeStyle = colors.text
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = colors.text
    ctx.font = 'bold 8px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('TAP TO', cx, cy - 2)
    ctx.fillText('SPIN', cx, cy + 8)
  }, [slices, colors, segAngle, count])

  const handleSpin = () => {
    if (spinning) return
    setSpinning(true)
    const extra = 1440 + Math.floor(Math.random() * 360)
    setRotation(r => r + extra)
    setTimeout(() => setSpinning(false), 3000)
  }

  return (
    <div className="flex flex-col items-center gap-3 py-1">
      <p className="text-2xl font-black" style={{ color: colors.text }}>Spin to win</p>
      {/* pointer */}
      <div className="relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10" style={{ width: 0, height: 0, borderLeft: '8px solid transparent', borderRight: '8px solid transparent', borderTop: `16px solid ${colors.text}` }} />
        <canvas
          ref={canvasRef}
          width={180}
          height={180}
          onClick={handleSpin}
          className="cursor-pointer"
          style={{
            borderRadius: '50%',
            transition: spinning ? 'transform 3s cubic-bezier(0.17,0.67,0.12,0.99)' : 'none',
            transform: `rotate(${rotation}deg)`,
          }}
        />
      </div>
    </div>
  )
}

function MysteryBoxPreview({ colors, br }: { colors: AppTheme['colors']; br: number }) {
  const [flipped, setFlipped] = useState<number | null>(null)
  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <p className="text-xl font-black text-center leading-tight" style={{ color: colors.text }}>
        Pick one to<br />reveal your<br />discount
      </p>
      <div className="flex gap-3 justify-center py-2">
        {[0, 1, 2].map((i) => (
          <button
            key={i}
            onClick={() => setFlipped(i)}
            className="w-20 h-20 flex items-center justify-center text-3xl font-black transition-all"
            style={{
              background: flipped === i ? colors.accent : `${colors.accent}CC`,
              borderRadius: br * 0.7,
              color: colors.accentForeground,
              transform: flipped === i ? 'scale(1.1)' : 'scale(1)',
              boxShadow: flipped === i ? `0 4px 16px ${colors.accent}66` : 'none',
            }}
          >
            {flipped === i ? '🎉' : '?'}
          </button>
        ))}
      </div>
    </div>
  )
}

function ScratchOffPreview({ colors, br, rewardName }: { colors: AppTheme['colors']; br: number; rewardName: string }) {
  const [scratched, setScratched] = useState(false)
  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <p className="text-2xl font-black" style={{ color: colors.text }}>Try your luck</p>
      <p className="text-xs text-center opacity-60" style={{ color: colors.text }}>Scratch below to see what you win</p>
      <button
        onClick={() => setScratched(true)}
        className="relative w-full rounded-xl overflow-hidden"
        style={{ height: 100 }}
      >
        {/* revealed layer */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ background: `${colors.accent}22` }}
        >
          <p className="text-xs opacity-40 font-medium" style={{ color: colors.text }}>You've got</p>
          <p className="text-2xl font-black" style={{ color: colors.accent }}>{rewardName}</p>
        </div>
        {/* scratch layer */}
        <div
          className="absolute inset-0 flex items-center justify-center transition-opacity duration-500"
          style={{
            background: `linear-gradient(135deg, #C8A84B 0%, #E5C96A 50%, #A07830 100%)`,
            opacity: scratched ? 0 : 1,
          }}
        >
          <p className="text-sm font-bold tracking-widest opacity-60" style={{ color: '#5C3D0A' }}>SCRATCH HERE</p>
        </div>
      </button>
    </div>
  )
}

function PlinkoPreview({ colors, br, rewardName, buckets }: { colors: AppTheme['colors']; br: number; rewardName: string; buckets: string[] }) {
  const [dropping, setDroppingState] = useState(false)
  const [ballPos, setBallPos] = useState({ x: 50, y: 5 })
  const [landed, setLanded] = useState(false)

  const drop = () => {
    if (dropping) return
    setDroppingState(true)
    setLanded(false)
    setBallPos({ x: 50, y: 5 })
    const targetX = 10 + Math.floor(Math.random() * 80)
    let t = 0
    const interval = setInterval(() => {
      t += 0.05
      const jitter = (Math.random() - 0.5) * 8
      setBallPos({
        x: Math.max(5, Math.min(95, 50 + (targetX - 50) * t + jitter)),
        y: Math.min(80, 5 + t * 150),
      })
      if (t >= 0.6) {
        clearInterval(interval)
        setBallPos({ x: targetX, y: 82 })
        setDroppingState(false)
        setLanded(true)
      }
    }, 40)
  }

  const pegs = [
    [25,20],[50,20],[75,20],
    [12,35],[37,35],[62,35],[87,35],
    [25,50],[50,50],[75,50],
    [12,65],[37,65],[62,65],[87,65],
  ]

  return (
    <div className="flex flex-col items-center gap-2 py-1">
      <p className="text-2xl font-black" style={{ color: colors.text }}>Tap to drop</p>
      <button
        onClick={drop}
        className="px-6 py-2 text-sm font-semibold rounded-full"
        style={{ background: colors.accent, color: colors.accentForeground, borderRadius: br }}
      >
        Try your luck
      </button>
      {/* board */}
      <div className="relative w-full rounded-xl overflow-hidden" style={{ height: 140, background: `${colors.text}08` }}>
        {/* pegs */}
        {pegs.map(([x, y], i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{ width: 6, height: 6, left: `${x}%`, top: `${y}%`, background: colors.text, transform: 'translate(-50%,-50%)' }}
          />
        ))}
        {/* ball */}
        <div
          className="absolute rounded-full transition-all"
          style={{
            width: 12, height: 12,
            left: `${ballPos.x}%`, top: `${ballPos.y}%`,
            background: colors.text,
            transform: 'translate(-50%,-50%)',
            transition: dropping ? 'top 0.04s linear, left 0.04s linear' : 'none',
            boxShadow: landed ? `0 0 8px ${colors.accent}` : 'none',
          }}
        />
        {/* buckets */}
        <div className="absolute bottom-0 left-0 right-0 flex">
          {buckets.slice(0, 5).map((b, i) => {
            const isWinner = b === rewardName
            return (
              <div
                key={i}
                className="flex-1 text-center py-1 text-[8px] font-semibold border-t border-l first:border-l-0 truncate px-0.5"
                style={{
                  borderColor: `${colors.accent}40`,
                  background: isWinner ? colors.accent : 'transparent',
                  color: isWinner ? colors.accentForeground : colors.text,
                }}
              >
                {b}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function MicroCommitmentPreview({ colors, br, rewardName }: { colors: AppTheme['colors']; br: number; rewardName: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div className="text-center">
        <p className="text-2xl font-black leading-tight" style={{ color: colors.text }}>You've Got</p>
        <p className="text-3xl font-black" style={{ color: colors.text }}>{rewardName}</p>
      </div>
      <button
        className="w-full py-3 text-sm font-semibold"
        style={{ background: colors.accent, color: colors.accentForeground, borderRadius: br * 0.8 }}
      >
        Claim {rewardName}
      </button>
      <button className="text-xs underline opacity-50" style={{ color: colors.text }}>No thanks</button>
    </div>
  )
}

function NonePreview({ colors, br, rewardName }: { colors: AppTheme['colors']; br: number; rewardName: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <div className="text-center">
        <p className="text-2xl font-black leading-tight" style={{ color: colors.text }}>You've Got</p>
        <span className="text-2xl font-black px-1" style={{ background: colors.accent, color: colors.accentForeground, borderRadius: 4 }}>
          {rewardName}
        </span>
      </div>
      <input
        readOnly
        placeholder="Your email address"
        className="w-full px-3 py-2.5 text-sm outline-none"
        style={{
          borderRadius: br * 0.6,
          border: `1px solid ${colors.text}30`,
          color: colors.text,
          background: `${colors.text}05`,
        }}
      />
      <button
        className="w-full py-3 text-sm font-semibold"
        style={{ background: colors.accent, color: colors.accentForeground, borderRadius: br * 0.8 }}
      >
        Claim {rewardName}
      </button>
    </div>
  )
}
