'use client'

import { useRef, useCallback } from 'react'

interface SwipeHandlers {
  readonly onSwipeLeft?: () => void
  readonly onSwipeRight?: () => void
}

const SWIPE_THRESHOLD = 50

export function useSwipe({ onSwipeLeft, onSwipeRight }: SwipeHandlers) {
  const touchStartX = useRef(0)
  const touchStartY = useRef(0)

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
  }, [])

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX.current
      const deltaY = e.changedTouches[0].clientY - touchStartY.current

      // 水平方向のスワイプのみ検出（垂直スクロールを無視）
      if (Math.abs(deltaX) < SWIPE_THRESHOLD) return
      if (Math.abs(deltaY) > Math.abs(deltaX)) return

      if (deltaX < 0) {
        onSwipeLeft?.()
      } else {
        onSwipeRight?.()
      }
    },
    [onSwipeLeft, onSwipeRight],
  )

  return { onTouchStart, onTouchEnd }
}
