const API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-20250514'

export async function callClaude({ system, messages, maxTokens = 1000 }) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('VITE_ANTHROPIC_API_KEY is not set')

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, system, messages }),
  })

  const data = await res.json()
  if (data.error) throw new Error(data.error.message)
  return data.content.filter(b => b.type === 'text').map(b => b.text).join('')
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => resolve({ base64: e.target.result.split(',')[1], type: file.type, name: file.name, dataUrl: e.target.result })
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
