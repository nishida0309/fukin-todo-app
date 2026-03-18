'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-lg space-y-4 px-4 py-6">
      <Card>
        <CardHeader>
          <CardTitle>設定</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            フェーズ2でエネルギー設定・勤務時間設定を追加予定
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
