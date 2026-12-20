import { useLayoutEffect } from 'react'

type Handler = () => void

interface WebApp {
  initData: string
  themeParams: { bg_color?: string }
  colorScheme: 'light' | 'dark'
  setHeaderColor(color: string): void
  setBackgroundColor(color: string): void
  HapticFeedback: { impactOccurred(style: 'light'): void }
  openTelegramLink(url: string): void
  openLink(url: string): void
  ready(): void
  isVersionAtLeast(version: string): boolean
  onEvent(event: 'themeChanged', handler: Handler): void
  offEvent(event: 'themeChanged', handler: Handler): void
  BackButton: {
    show(): void
    hide(): void
    onClick(handler: Handler): void
    offClick(handler: Handler): void
  }
}

declare global {
  interface Window {
    Telegram?: { WebApp?: WebApp }
  }
}

// SDK может создать WebApp и в обычном браузере.
const sdk = window.Telegram?.WebApp
const app = sdk && (sdk.initData || sdk.themeParams.bg_color) ? sdk : undefined

export function openInTelegram(url: URL): boolean {
  if (!app?.isVersionAtLeast('6.1')) return false
  if (url.hostname === 't.me') {
    app.openTelegramLink(url.href)
  } else {
    app.openLink(url.href)
  }
  return true
}

export function tap() {
  if (app?.isVersionAtLeast('6.1')) app.HapticFeedback.impactOccurred('light')
}

export function useTelegram(onBack: Handler | null, reading: boolean) {
  useLayoutEffect(() => {
    if (!app) return
    const updateTheme = () => {
      const root = document.documentElement
      root.dataset.theme = app.colorScheme
      if (!app.isVersionAtLeast('6.1')) return
      const dark = app.colorScheme === 'dark'
      const token = reading
        ? (dark ? '--paper-night' : '--paper-day')
        : (dark ? '--navy' : '--cream')
      const color = getComputedStyle(root).getPropertyValue(token).trim()
      app.setBackgroundColor(color)
      app.setHeaderColor(app.isVersionAtLeast('6.9') ? color : 'bg_color')
    }
    updateTheme()
    app.onEvent('themeChanged', updateTheme)
    return () => app.offEvent('themeChanged', updateTheme)
  }, [reading])

  useLayoutEffect(() => { app?.ready() }, [])

  useLayoutEffect(() => {
    if (!app?.isVersionAtLeast('6.1')) return
    const button = app.BackButton
    if (!onBack) {
      button.hide()
      return
    }
    button.onClick(onBack)
    button.show()
    return () => {
      button.offClick(onBack)
      button.hide()
    }
  }, [onBack])
}
