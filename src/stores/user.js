import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const STORAGE_KEY = 'vue_market_user'

export const REGION_KEYS = [
  'toshkent',
  'andijon',
  'buxoro',
  'fargona',
  'jizzax',
  'xorazm',
  'namangan',
  'navoiy',
  'qashqadaryo',
  'qoraqalpogiston',
  'samarqand',
  'sirdaryo',
  'surxondaryo',
  'toshkentViloyati',
]

const defaultProfile = {
  name: 'kh1kmatof',
  username: '@kh1kmatof',
  phone: '+998 77 712 07 19',
  email: 'kh1kmatof.official@gmail.com',
  region: 'toshkent',
}

export const useUserStore = defineStore('user', () => {
  const loadProfile = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (!saved) return { ...defaultProfile }
      const parsed = JSON.parse(saved)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { ...defaultProfile }
      }
      return {
        ...defaultProfile,
        ...parsed,
        region: REGION_KEYS.includes(parsed.region) ? parsed.region : defaultProfile.region,
      }
    } catch {
      return { ...defaultProfile }
    }
  }

  const profile = ref(loadProfile())

  watch(
    profile,
    (val) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    },
    { deep: true }
  )

  const setRegion = (regionKey) => {
    if (REGION_KEYS.includes(regionKey)) {
      profile.value.region = regionKey
    }
  }

  const updateProfile = (patch) => {
    profile.value = {
      ...profile.value,
      ...patch,
    }
  }

  const resetProfile = () => {
    profile.value = { ...defaultProfile }
  }

  return {
    profile,
    regions: REGION_KEYS,
    setRegion,
    updateProfile,
    resetProfile,
  }
})