import { GoogleGenerativeAI } from '@google/generative-ai'

let client: GoogleGenerativeAI | null = null

export function getGeminiClient(): GoogleGenerativeAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY が設定されていません')
    }
    client = new GoogleGenerativeAI(apiKey)
  }
  return client
}

export function getModel() {
  return getGeminiClient().getGenerativeModel({
    model: 'gemini-1.5-flash',
  })
}
