'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useEnergy } from '@/hooks/use-energy'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'

export default function SettingsPage() {
  const { energyLevel, setEnergyLevel } = useEnergy()
  const [workStartTime, setWorkStartTime] = useState('09:00')
  const [workEndTime, setWorkEndTime] = useState('18:00')
  const [saving, setSaving] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('profiles')
        .select('work_start_time, work_end_time')
        .eq('id', user.id)
        .single()

      if (data) {
        if (data.work_start_time) setWorkStartTime(data.work_start_time.slice(0, 5))
        if (data.work_end_time) setWorkEndTime(data.work_end_time.slice(0, 5))
      }
      setLoaded(true)
    }
    load()
  }, [])

  async function handleSave() {
    setSaving(true)
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    await supabase
      .from('profiles')
      .update({
        work_start_time: workStartTime,
        work_end_time: workEndTime,
      })
      .eq('id', user.id)

    setSaving(false)
  }

  if (!loaded) {
    return (
      <div className="mx-auto max-w-lg space-y-4 px-4 py-6">
        <div className="h-64 animate-pulse rounded-lg bg-muted" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg space-y-4 px-4 py-6">
      <Card>
        <CardHeader>
          <CardTitle>エネルギー設定</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>現在のエネルギーレベル: {energyLevel}/5</Label>
            <Slider
              value={[energyLevel]}
              onValueChange={(v) => setEnergyLevel(Array.isArray(v) ? v[0] : v)}
              min={1}
              max={5}
              step={1}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1: 疲れてる</span>
              <span>5: 絶好調</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>勤務時間</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workStart">開始時刻</Label>
              <Input
                id="workStart"
                type="time"
                value={workStartTime}
                onChange={(e) => setWorkStartTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="workEnd">終了時刻</Label>
              <Input
                id="workEnd"
                type="time"
                value={workEndTime}
                onChange={(e) => setWorkEndTime(e.target.value)}
              />
            </div>
          </div>
          <Button onClick={handleSave} disabled={saving} className="w-full">
            {saving ? '保存中...' : '保存'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
