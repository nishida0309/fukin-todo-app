'use client'

import { useState, useCallback, useRef } from 'react'

interface UseVoiceInputReturn {
  readonly isListening: boolean
  readonly transcript: string
  readonly isSupported: boolean
  readonly start: () => void
  readonly stop: () => void
  readonly reset: () => void
}

export function useVoiceInput(): UseVoiceInputReturn {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const isSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)

  const start = useCallback(() => {
    if (!isSupported) return

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()

    recognition.lang = 'ja-JP'
    recognition.continuous = false
    recognition.interimResults = true

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          setTranscript((prev) => prev + result[0].transcript)
        } else {
          interimTranscript += result[0].transcript
        }
      }
      if (interimTranscript) {
        setTranscript((prev) => {
          const base = prev.replace(/\[.*\]$/, '')
          return base + `[${interimTranscript}]`
        })
      }
    }

    recognition.onend = () => {
      setIsListening(false)
      // 仮テキスト部分をクリーンアップ
      setTranscript((prev) => prev.replace(/\[.*\]$/, ''))
    }

    recognition.onerror = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition
    recognition.start()
    setIsListening(true)
  }, [isSupported])

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }, [])

  const reset = useCallback(() => {
    setTranscript('')
  }, [])

  return { isListening, transcript, isSupported, start, stop, reset }
}
