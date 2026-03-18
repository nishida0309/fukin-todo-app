'use client'

import { useState, useEffect } from 'react'
import { useCreateTask } from '@/hooks/use-tasks'
import { useVoiceInput } from '@/hooks/use-voice-input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { ParsedTask } from '@/lib/ai/task-parser'
import type { ApiResponse } from '@/types/api'

type InputState = 'input' | 'loading' | 'preview' | 'error'

export function NaturalInput() {
  const [text, setText] = useState('')
  const [state, setState] = useState<InputState>('input')
  const [parsed, setParsed] = useState<ParsedTask | null>(null)
  const [error, setError] = useState<string | null>(null)

  const createTask = useCreateTask()
  const voice = useVoiceInput()

  // 音声認識結果をテキストエリアに反映
  useEffect(() => {
    if (voice.transcript) {
      setText(voice.transcript)
    }
  }, [voice.transcript])

  async function handleParse() {
    if (!text.trim()) return

    setState('loading')
    setError(null)

    try {
      const res = await fetch('/api/ai/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() }),
      })

      const json: ApiResponse<ParsedTask> = await res.json()

      if (!json.success) {
        setError(json.error ?? 'AI解析に失敗しました')
        setState('error')
        return
      }

      setParsed(json.data ?? null)
      setState('preview')
    } catch {
      setError('通信エラーが発生しました')
      setState('error')
    }
  }

  async function handleConfirm() {
    if (!parsed) return

    await createTask.mutateAsync({
      title: parsed.title,
      description: parsed.description,
      priority: parsed.priority ?? 3,
      energyRequired: parsed.energyRequired ?? 3,
      estimatedMinutes: parsed.estimatedMinutes,
      dueDate: parsed.dueDate,
    })

    setText('')
    setParsed(null)
    setState('input')
  }

  function handleReset() {
    setParsed(null)
    setState('input')
    setError(null)
  }

  // フォールバック: 手動入力モード
  function handleManualAdd() {
    if (!text.trim()) return
    createTask.mutate({
      title: text.trim(),
      priority: 3,
      energyRequired: 3,
    })
    setText('')
    setState('input')
    setError(null)
  }

  if (state === 'preview' && parsed) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">AI解析結果</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <span className="text-sm font-medium">タイトル: </span>
            <span>{parsed.title}</span>
          </div>
          {parsed.description && (
            <div>
              <span className="text-sm font-medium">説明: </span>
              <span className="text-muted-foreground">
                {parsed.description}
              </span>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {parsed.dueDate && (
              <Badge variant="outline">
                締切:{' '}
                {new Date(parsed.dueDate).toLocaleString('ja-JP', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Badge>
            )}
            {parsed.estimatedMinutes && (
              <Badge variant="secondary">{parsed.estimatedMinutes}分</Badge>
            )}
            {parsed.location && (
              <Badge variant="outline">{parsed.location}</Badge>
            )}
            {parsed.priority && (
              <Badge variant="outline">優先度 {parsed.priority}</Badge>
            )}
            {parsed.energyRequired && (
              <Badge variant="secondary">
                エネルギー {parsed.energyRequired}
              </Badge>
            )}
          </div>
          <div className="flex gap-2 pt-2">
            <Button
              className="flex-1"
              onClick={handleConfirm}
              disabled={createTask.isPending}
            >
              {createTask.isPending ? '追加中...' : 'この内容で追加'}
            </Button>
            <Button variant="outline" onClick={handleReset}>
              やり直し
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="例: 今日19時から1時間、スーパーで買い出し"
          rows={2}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleParse()
            }
          }}
        />
        {voice.isSupported && (
          <Button
            type="button"
            variant={voice.isListening ? 'destructive' : 'ghost'}
            size="sm"
            className="absolute right-2 top-2"
            onClick={() => {
              if (voice.isListening) {
                voice.stop()
              } else {
                voice.reset()
                voice.start()
              }
            }}
          >
            {voice.isListening ? '⏹ 停止' : '🎤 音声'}
          </Button>
        )}
      </div>
      {voice.isListening && (
        <p className="text-xs text-muted-foreground animate-pulse">
          音声を認識中...
        </p>
      )}
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
      <div className="flex gap-2">
        <Button
          className="flex-1"
          onClick={handleParse}
          disabled={state === 'loading' || !text.trim()}
        >
          {state === 'loading' ? 'AI解析中...' : 'AIで解析'}
        </Button>
        <Button
          variant="outline"
          onClick={handleManualAdd}
          disabled={!text.trim() || createTask.isPending}
        >
          そのまま追加
        </Button>
      </div>
    </div>
  )
}
