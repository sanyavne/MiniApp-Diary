import { useEffect, useRef, useState } from 'react'
import { deviceStorage } from './telegram'

export const fonts = ['Tenor Sans', 'Inter', 'Literata'] as const
export const sizes = [15, 16, 17, 19, 21]
export const themes = { dark: 'Тёмная', light: 'Светлая', paper: 'Бумага' }
export type Theme = keyof typeof themes
export type Preferences = { size: number; font: typeof fonts[number]; theme?: Theme }

const key = 'diary_reader_v1'
const defaults: Preferences = { size: 17, font: 'Tenor Sans', theme: 'dark' }

function parse(value?: string | null): Preferences {
  try {
    if (!value) return defaults
    const saved = JSON.parse(value)
    return {
      size: sizes.includes(saved.size) ? saved.size : defaults.size,
      font: fonts.find(font => font === saved.font) ?? defaults.font,
      theme: Object.hasOwn(themes, saved.theme) ? saved.theme : undefined,
    }
  } catch {
    return defaults
  }
}

function readLocal() {
  try { return parse(localStorage.getItem(key)) }
  catch { return defaults }
}

export function useReaderSettings() {
  const [settings, setSettings] = useState(() => deviceStorage ? defaults : readLocal())
  const edited = useRef(false)

  useEffect(() => {
    if (!deviceStorage) return
    let active = true
    deviceStorage.getItem(key, (error, value) => {
      // Поздний ответ Telegram не должен отменять свежий выбор читателя.
      if (active && !edited.current) setSettings(error ? readLocal() : parse(value))
    })
    return () => { active = false }
  }, [])

  function change(patch: Partial<Preferences>) {
    const next = { ...settings, ...patch }
    edited.current = true
    setSettings(next)
    const value = JSON.stringify(next)
    function saveLocal() {
      try { localStorage.setItem(key, value) }
      catch { /* Если запись запрещена, выбор действует до закрытия страницы. */ }
    }
    if (!deviceStorage) return saveLocal()
    deviceStorage.setItem(key, value, (error, stored) => {
      if (error || !stored) saveLocal()
    })
  }

  return { settings, change }
}
