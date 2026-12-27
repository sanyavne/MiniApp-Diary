import { useLayoutEffect, useSyncExternalStore } from 'react'

type Handler = () => void

interface WebApp {
  initData: string
  themeParams: { bg_color?: string }
  colorScheme: 'light' | 'dark'
  setHeaderColor(color: string): void
  setBackgroundColor(color: string): void
  setBottomBarColor(color: string): void
  DeviceStorage?: {
    getItem(key: string, callback: (error: unknown, value?: string) => void): void
    setItem(key: string, value: string, callback: (error: unknown, stored?: boolean) => void): void
  }
  HapticFeedback: { impactOccurred(style: 'light'): void }
  openTelegramLink(url: string): void
  openLink(url: string): void
  ready(): void
  isFullscreen?: boolean
  requestFullscreen?(): void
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

export const deviceStorage = app?.isVersionAtLeast('9.0') ? app.DeviceStorage : undefined

const darkMode = window.matchMedia('(prefers-color-scheme: dark)')

function subscribeTheme(update: Handler) {
  if (app) {
    app.onEvent('themeChanged', update)
    return () => app.offEvent('themeChanged', update)
  }
  darkMode.addEventListener('change', update)
  return () => darkMode.removeEventListener('change', update)
}

export function useAppTheme() {
  return useSyncExternalStore(subscribeTheme, () =>
    app?.colorScheme ?? (darkMode.matches ? 'dark' : 'light'))
}

export function useTelegram(onBack: Handler | null, screenTheme: string) {
  useLayoutEffect(() => {
    if (!app) return
    const root = document.documentElement
    if (!app.isVersionAtLeast('6.1')) return
    const color = getComputedStyle(root).getPropertyValue('--background').trim()
    app.setBackgroundColor(color)
    app.setHeaderColor(app.isVersionAtLeast('6.9') ? color : 'bg_color')
    if (app.isVersionAtLeast('7.10')) app.setBottomBarColor(color)
  }, [screenTheme])

  useLayoutEffect(() => {
    if (!app) return
    app.ready()
    // У Telegram нет отдельного признака телефона. Исключаем планшеты и ПК.
    const phone = /iPhone|Android.*Mobile/i.test(navigator.userAgent)
    if (phone && app.isVersionAtLeast('8.0') && !app.isFullscreen) {
      app.requestFullscreen?.()
    }
  }, [])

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
