export type PopupType =
  | 'mini-quiz'
  | 'spin-to-win'
  | 'mystery-box'
  | 'scratch-off'
  | 'plinko'
  | 'micro-commitment'
  | 'none'
  | 'blank'

export type FloatingButtonPosition = 'bottom-left' | 'bottom-right' | 'left-wall' | 'right-wall' | 'none'

export type TriggerType = 'time-delay' | 'scroll-depth'

export interface Trigger {
  type: TriggerType
  value: number // seconds or percentage
}

export interface AppTheme {
  colors: {
    text: string
    background: string
    accent: string
    accentForeground: string
  }
  fonts: {
    display: string
    body: string
  }
  borderRadius: number
}

export interface Reward {
  id: string
  name: string
  type: 'percentage' | 'fixed'
  value: number
  createdAt: string
  updatedAt: string
}

export interface TargetingRule {
  id: string
  name: string
  condition: 'visited' | 'not-visited'
  usedInCampaigns: number
  createdAt: string
}

export interface Popup {
  id: string
  name: string
  type: PopupType
  status: 'draft' | 'published' | 'archived'
  rewardId?: string
  triggers: Trigger[]
  floatingButton: FloatingButtonPosition
  collectEmail: boolean
  collectPhone: boolean
  optInType: 'single' | 'double'
  updatedAt: string
  createdAt: string
}

export interface Campaign {
  id: string
  name: string
  enabled: boolean
  targetingRuleId: string
  popupId?: string
  variantPopupIds: string[]
  status: 'live' | 'draft' | 'never-published'
  createdAt: string
  updatedAt: string
}

export interface ABTestVariant {
  popupId: string
  popupName: string
  percentage: number
  visitors: number
  optins: number
  conversions: number
  revenue: number
}

export interface ABTest {
  id: string
  name: string
  campaignId: string
  variants: ABTestVariant[]
  aiEnabled: boolean
  durationDays: number
  status: 'running' | 'completed' | 'paused'
  startDate: string
  winnerVariantId?: string
}

export interface ReportMetrics {
  date: string
  visitors: number
  optins: number
  purchases: number
  revenue: number
}

export interface WizardState {
  step: number
  campaignName: string
  popupType: PopupType
  theme: AppTheme
  floatingButton: FloatingButtonPosition
  collectEmail: boolean
  collectPhone: boolean
  legalName: string
  tosUrl: string
  privacyUrl: string
  rewardId: string
  optInType: 'single'
  triggers: Trigger[]
  targeting: 'all' | 'visited' | 'not-visited'
  // first-step type-specific config
  quizQuestion: string
  quizAnswers: string[]
  spinSlices: string[]
  plinkoOtherBuckets: string[]
}
