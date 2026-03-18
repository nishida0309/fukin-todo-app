'use client'

import { useCallback } from 'react'
import confetti from 'canvas-confetti'

export function useCompletionEffect() {
  const trigger = useCallback(() => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'],
    })

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([100, 50, 100])
    }
  }, [])

  return { trigger }
}
