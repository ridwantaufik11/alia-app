'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Campaign, Popup, Reward, TargetingRule, ABTest, AppTheme } from './types'
import {
  mockCampaigns,
  mockPopups,
  mockRewards,
  mockTargetingRules,
  mockABTests,
  defaultTheme,
} from './mock-data'
import { generateId } from './utils'

interface AppStore {
  campaigns: Campaign[]
  popups: Popup[]
  rewards: Reward[]
  targetingRules: TargetingRule[]
  abTests: ABTest[]
  theme: AppTheme
  settings: {
    storeName: string
    legalName: string
    tosUrl: string
    privacyUrl: string
    timezone: string
    logoUrl: string
  }

  // Campaign actions
  addCampaign: (campaign: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'>) => Campaign
  updateCampaign: (id: string, updates: Partial<Campaign>) => void
  toggleCampaign: (id: string) => void
  deleteCampaign: (id: string) => void

  // Popup actions
  addPopup: (popup: Omit<Popup, 'id' | 'createdAt' | 'updatedAt'>) => Popup
  updatePopup: (id: string, updates: Partial<Popup>) => void
  deletePopup: (id: string) => void

  // Reward actions
  addReward: (reward: Omit<Reward, 'id' | 'createdAt' | 'updatedAt'>) => Reward
  deleteReward: (id: string) => void

  // Targeting rule actions
  addTargetingRule: (rule: Omit<TargetingRule, 'id' | 'createdAt' | 'usedInCampaigns'>) => TargetingRule
  deleteTargetingRule: (id: string) => void

  // Variant actions
  clonePopupAsVariant: (campaignId: string) => Popup | null
  addBlankVariantToCampaign: (campaignId: string) => Popup
  removeVariantFromCampaign: (campaignId: string, popupId: string) => void
  promoteVariantToActive: (campaignId: string, popupId: string) => void

  // A/B test actions
  addABTest: (test: Omit<ABTest, 'id'>) => ABTest
  updateABTest: (id: string, updates: Partial<ABTest>) => void

  // Theme actions
  updateTheme: (theme: Partial<AppTheme>) => void

  // Settings actions
  updateSettings: (settings: Partial<AppStore['settings']>) => void
}

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      campaigns: mockCampaigns,
      popups: mockPopups,
      rewards: mockRewards,
      targetingRules: mockTargetingRules,
      abTests: mockABTests,
      theme: defaultTheme,
      settings: {
        storeName: 'My Store',
        legalName: 'My Store Inc.',
        tosUrl: 'https://mystore.com/terms',
        privacyUrl: 'https://mystore.com/privacy',
        timezone: 'America/New_York',
        logoUrl: '',
      },

      addCampaign: (campaign) => {
        const now = new Date().toISOString()
        const newCampaign: Campaign = {
          ...campaign,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        }
        set((state) => ({ campaigns: [newCampaign, ...state.campaigns] }))
        return newCampaign
      },

      updateCampaign: (id, updates) => {
        set((state) => ({
          campaigns: state.campaigns.map((c) =>
            c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
          ),
        }))
      },

      toggleCampaign: (id) => {
        const campaign = get().campaigns.find((c) => c.id === id)
        if (!campaign) return
        set((state) => ({
          campaigns: state.campaigns.map((c) =>
            c.id === id
              ? { ...c, enabled: !c.enabled, status: !c.enabled ? 'live' : 'draft', updatedAt: new Date().toISOString() }
              : c
          ),
        }))
      },

      deleteCampaign: (id) => {
        set((state) => ({ campaigns: state.campaigns.filter((c) => c.id !== id) }))
      },

      addPopup: (popup) => {
        const now = new Date().toISOString()
        const newPopup: Popup = { ...popup, id: generateId(), createdAt: now, updatedAt: now }
        set((state) => ({ popups: [newPopup, ...state.popups] }))
        return newPopup
      },

      updatePopup: (id, updates) => {
        set((state) => ({
          popups: state.popups.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
          ),
        }))
      },

      deletePopup: (id) => {
        set((state) => ({ popups: state.popups.filter((p) => p.id !== id) }))
      },

      addReward: (reward) => {
        const now = new Date().toISOString()
        const newReward: Reward = { ...reward, id: generateId(), createdAt: now, updatedAt: now }
        set((state) => ({ rewards: [newReward, ...state.rewards] }))
        return newReward
      },

      deleteReward: (id) => {
        set((state) => ({ rewards: state.rewards.filter((r) => r.id !== id) }))
      },

      addTargetingRule: (rule) => {
        const now = new Date().toISOString()
        const newRule: TargetingRule = { ...rule, id: generateId(), createdAt: now, usedInCampaigns: 0 }
        set((state) => ({ targetingRules: [newRule, ...state.targetingRules] }))
        return newRule
      },

      deleteTargetingRule: (id) => {
        set((state) => ({ targetingRules: state.targetingRules.filter((r) => r.id !== id) }))
      },

      clonePopupAsVariant: (campaignId) => {
        const campaign = get().campaigns.find((c) => c.id === campaignId)
        if (!campaign?.popupId) return null
        const source = get().popups.find((p) => p.id === campaign.popupId)
        if (!source) return null
        const variantNumber = campaign.variantPopupIds.length + 1
        const now = new Date().toISOString()
        const clone: Popup = {
          ...source,
          id: generateId(),
          name: `${source.name} - Variant ${variantNumber}`,
          status: 'draft',
          createdAt: now,
          updatedAt: now,
        }
        set((state) => ({
          popups: [clone, ...state.popups],
          campaigns: state.campaigns.map((c) =>
            c.id === campaignId
              ? { ...c, variantPopupIds: [...c.variantPopupIds, clone.id], updatedAt: now }
              : c
          ),
        }))
        return clone
      },

      addBlankVariantToCampaign: (campaignId) => {
        const campaign = get().campaigns.find((c) => c.id === campaignId)
        const source = campaign?.popupId ? get().popups.find((p) => p.id === campaign.popupId) : null
        const variantNumber = campaign ? campaign.variantPopupIds.length + 1 : 1
        const baseName = source?.name ?? 'Popup'
        const now = new Date().toISOString()
        const blank: Popup = {
          id: generateId(),
          name: `${baseName} - Variant ${variantNumber}`,
          type: 'blank',
          status: 'draft',
          triggers: [],
          floatingButton: 'none',
          collectEmail: false,
          collectPhone: false,
          optInType: 'single',
          createdAt: now,
          updatedAt: now,
        }
        set((state) => ({
          popups: [blank, ...state.popups],
          campaigns: state.campaigns.map((c) =>
            c.id === campaignId
              ? { ...c, variantPopupIds: [...c.variantPopupIds, blank.id], updatedAt: now }
              : c
          ),
        }))
        return blank
      },

      removeVariantFromCampaign: (campaignId, popupId) => {
        const now = new Date().toISOString()
        set((state) => ({
          campaigns: state.campaigns.map((c) =>
            c.id === campaignId
              ? { ...c, variantPopupIds: c.variantPopupIds.filter((id) => id !== popupId), updatedAt: now }
              : c
          ),
          popups: state.popups.filter((p) => p.id !== popupId),
        }))
      },

      promoteVariantToActive: (campaignId, popupId) => {
        const now = new Date().toISOString()
        set((state) => {
          const campaign = state.campaigns.find((c) => c.id === campaignId)
          if (!campaign) return state
          const oldActiveId = campaign.popupId
          return {
            campaigns: state.campaigns.map((c) =>
              c.id === campaignId
                ? {
                    ...c,
                    popupId,
                    variantPopupIds: [
                      ...c.variantPopupIds.filter((id) => id !== popupId),
                      ...(oldActiveId ? [oldActiveId] : []),
                    ],
                    updatedAt: now,
                  }
                : c
            ),
          }
        })
      },

      addABTest: (test) => {
        const newTest: ABTest = { ...test, id: generateId() }
        set((state) => ({ abTests: [newTest, ...state.abTests] }))
        return newTest
      },

      updateABTest: (id, updates) => {
        set((state) => ({
          abTests: state.abTests.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }))
      },

      updateTheme: (theme) => {
        set((state) => ({
          theme: {
            ...state.theme,
            ...theme,
            colors: { ...state.theme.colors, ...(theme.colors || {}) },
            fonts: { ...state.theme.fonts, ...(theme.fonts || {}) },
          },
        }))
      },

      updateSettings: (settings) => {
        set((state) => ({ settings: { ...state.settings, ...settings } }))
      },
    }),
    {
      name: 'alia-store',
      version: 1,
      migrate: (state: unknown, version: number) => {
        const s = state as Record<string, unknown>
        if (version === 0 && Array.isArray(s.campaigns)) {
          s.campaigns = (s.campaigns as Array<Record<string, unknown>>).map((c) => ({
            variantPopupIds: [],
            ...c,
          }))
        }
        return s
      },
    }
  )
)
