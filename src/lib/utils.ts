export const uid = (prefix = 'id') => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

export const levelFromXp = (xp: number, step: number) => Math.floor(Math.max(0, xp) / Math.max(1, step)) + 1

export const pct = (value: number, total: number) => (total <= 0 ? 0 : Math.min(100, Math.round((value / total) * 100)))

export const formatDate = (value: string) => {
  try {
    return new Date(value).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return value
  }
}

export const timeAgo = (value: string) => {
  const diff = Date.now() - new Date(value).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'hozir'
  if (mins < 60) return `${mins} daqiqa oldin`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} soat oldin`
  return `${Math.floor(hours / 24)} kun oldin`
}

export const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase()
