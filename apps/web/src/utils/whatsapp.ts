/**
 * Ссылки WhatsApp: готовый текст сообщения и метка источника.
 *
 * Зачем: Google Ads засчитывает нажатие на кнопку WhatsApp, а не отправленное сообщение.
 * Если чат открывается пустым, часть людей закрывает его, ничего не написав.
 * С готовым текстом человеку остаётся нажать «Отправить».
 *
 * Метка в начале сообщения нужна менеджерам: по ней видно, что клиент пришёл с сайта
 * и из рекламы Google. Так можно посчитать, сколько настоящих заявок дала реклама.
 */
import { LANDINGS } from '~/data/landings'
import { getAttributionFields } from '~/utils/attribution'

/** Текст по умолчанию, если у ссылки своего текста нет и страница не посадочная. */
export const DEFAULT_WHATSAPP_TEXT = 'Здравствуйте! Нужна продукция с логотипом для компании. Что именно: , количество: '

export const TAG_SITE = '(с сайта)'
export const TAG_GOOGLE_ADS = '(с сайта, Google)'

const WA_RE = /^https?:\/\/(?:wa\.me|api\.whatsapp\.com)\//

/** Пришёл ли посетитель из Google Ads (по сохранённой атрибуции). */
export function isFromGoogleAds(fields: Record<string, string> = getAttributionFields()): boolean {
  if (fields.gclid || fields.gbraid || fields.wbraid)
    return true

  const source = (fields.utm_source ?? '').toLowerCase()
  const medium = (fields.utm_medium ?? '').toLowerCase()
  return source === 'google' && ['cpc', 'ppc', 'paid'].includes(medium)
}

/** Готовый текст для страницы: у посадочных — свой, у остальных — общий. */
export function defaultTextForPath(path: string): string {
  const clean = path.replace(/\/+$/, '') || '/'
  const landing = Object.values(LANDINGS).find(l => l.path === clean)
  return landing?.whatsappText ?? DEFAULT_WHATSAPP_TEXT
}

/**
 * Дополняет ссылку WhatsApp: если текста нет — подставляет готовый, в конец ставит метку.
 * Чужие ссылки и уже помеченные тексты не трогает.
 */
export function enhanceWhatsAppHref(href: string, path: string, fromAds: boolean): string {
  if (!WA_RE.test(href))
    return href

  let url: URL
  try {
    url = new URL(href)
  }
  catch {
    return href
  }

  const tag = fromAds ? TAG_GOOGLE_ADS : TAG_SITE
  let text = url.searchParams.get('text') ?? ''

  if (!text.trim())
    text = defaultTextForPath(path)

  // метка — в начале: курсор в WhatsApp встаёт в конец текста, сразу после «количество: »
  if (!text.includes(TAG_SITE.slice(0, -1)))
    text = `${tag} ${text}`

  url.searchParams.set('text', text)
  return url.toString()
}

/**
 * Перехватывает клики по ссылкам WhatsApp на всём сайте и дополняет их перед переходом.
 * Работает для всех кнопок сразу, без правок в каждом компоненте.
 */
export function initWhatsAppLinks() {
  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!link || !WA_RE.test(link.href))
      return

    link.href = enhanceWhatsAppHref(link.href, window.location.pathname, isFromGoogleAds())
  }, { capture: true })
}
