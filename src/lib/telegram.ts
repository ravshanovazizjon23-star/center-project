// MARS SPACE bildirishnomalarini Telegram kanaliga yuborish.
// Token va chat ID ni .env orqali ham o‘zgartirish mumkin.
const BOT_TOKEN = (import.meta.env.VITE_TELEGRAM_BOT_TOKEN ?? '').trim() || '9221340635:AAE7x3kvAWaqdxdy5GFylcRxt7w2WwDQoog'
const CHAT_ID = (import.meta.env.VITE_TELEGRAM_CHAT_ID ?? '').trim() || '-1005917192182'

export const telegramConfigured = Boolean(BOT_TOKEN && CHAT_ID)

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')

/** Sarlavha, matn va izohlarni Telegram kanaliga yuboradi (UI ni kutmaydi). */
export function sendTelegramNotification(title: string, body: string): void {
  if (!telegramConfigured) return
  const text = `🛰️ <b>${escapeHtml(title || 'MARS SPACE')}</b>${body ? `\n${escapeHtml(body)}` : ''}`
  const payload = new URLSearchParams({
    chat_id: CHAT_ID,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: 'true',
  })
  fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    body: payload,
    keepalive: true,
  }).catch(() => undefined)
}
