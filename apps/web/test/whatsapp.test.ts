import { describe, expect, it } from 'vitest'
import { DEFAULT_WHATSAPP_TEXT, enhanceWhatsAppHref, isFromGoogleAds, TAG_GOOGLE_ADS, TAG_SITE } from '../src/utils/whatsapp'

const text = (href: string) => new URL(href).searchParams.get('text')

describe('whatsapp links', () => {
  it('пустая ссылка получает готовый текст посадочной и метку рекламы', () => {
    const href = enhanceWhatsAppHref('https://wa.me/77088880378', '/merch', true)
    expect(text(href)).toBe(`${TAG_GOOGLE_ADS} Здравствуйте! Хотим корпоративный мерч. Что нужно: , количество: `)
  })

  it('на обычной странице — общий текст и метка сайта', () => {
    const href = enhanceWhatsAppHref('https://wa.me/77088880378', '/contacts', false)
    expect(text(href)).toBe(`${TAG_SITE} ${DEFAULT_WHATSAPP_TEXT}`)
  })

  it('свой текст ссылки сохраняется, метка добавляется один раз', () => {
    const once = enhanceWhatsAppHref('https://wa.me/77088880378?text=Привет', '/', false)
    const twice = enhanceWhatsAppHref(once, '/', true)
    expect(text(twice)).toBe(`${TAG_SITE} Привет`)
  })

  it('не трогает чужие ссылки', () => {
    expect(enhanceWhatsAppHref('https://example.com', '/', true)).toBe('https://example.com')
  })

  it('распознаёт рекламу Google', () => {
    expect(isFromGoogleAds({ gclid: 'x' })).toBe(true)
    expect(isFromGoogleAds({ gbraid: 'x' })).toBe(true)
    expect(isFromGoogleAds({ utm_source: 'google', utm_medium: 'cpc' })).toBe(true)
    expect(isFromGoogleAds({ utm_source: 'google', utm_medium: 'organic' })).toBe(false)
    expect(isFromGoogleAds({ referrer: 'https://www.google.com/' })).toBe(false)
  })
})
