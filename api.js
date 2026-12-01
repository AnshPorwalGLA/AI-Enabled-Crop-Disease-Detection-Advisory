const API = 'http://127.0.0.1:8000'
export async function getHealth() {
  const r = await fetch(`${API}/api/health`)
  if (!r.ok) throw new Error('Backend is not responding')
  return r.json()
}
export async function getWeather() {
  const r = await fetch(`${API}/api/weather`)
  if (!r.ok) throw new Error('Weather unavailable')
  return r.json()
}
export async function getHistory() {
  const r = await fetch(`${API}/api/history`)
  if (!r.ok) throw new Error('Could not load history')
  return r.json()
}
export async function predict(file, language) {
  const body = new FormData()
  body.append('file', file)
  const r = await fetch(`${API}/api/predict?language=${language}`, { method: 'POST', body })
  const data = await r.json()
  if (!r.ok) throw new Error(data.detail || 'Prediction failed')
  return data
}
