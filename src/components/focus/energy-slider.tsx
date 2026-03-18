'use client'

import { useEnergy } from '@/hooks/use-energy'
import { Slider } from '@/components/ui/slider'

const energyEmojis = ['', '😴', '😐', '🙂', '😊', '🔥'] as const

export function EnergySlider() {
  const { energyLevel, setEnergyLevel } = useEnergy()

  return (
    <div className="space-y-2 rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">
          今のエネルギー {energyEmojis[energyLevel]}
        </span>
        <span className="text-sm text-muted-foreground">{energyLevel}/5</span>
      </div>
      <Slider
        value={[energyLevel]}
        onValueChange={(v) => setEnergyLevel(Array.isArray(v) ? v[0] : v)}
        min={1}
        max={5}
        step={1}
      />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>疲れてる</span>
        <span>絶好調</span>
      </div>
    </div>
  )
}
