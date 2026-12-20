import { useEffect, useRef, useState } from 'react'
import { sizes, themes, type Preferences, type Theme } from './readerSettings'

type Props = {
  settings: Preferences
  theme: Theme
  change: (patch: Partial<Preferences>) => void
}

export function ReaderControls({ settings, theme, change }: Props) {
  const [open, setOpen] = useState(false)
  const controls = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const index = sizes.indexOf(settings.size)

  useEffect(() => {
    if (!open) return
    function outside(event: Event) {
      if (!controls.current?.contains(event.target as Node)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div className="reader-controls" ref={controls}>
      <button className="reader-toggle" ref={toggle} aria-label="Настройки чтения"
        aria-expanded={open} onClick={() => setOpen(!open)}>Аа</button>
      {open && (
        <div className="reader-panel" role="group" aria-label="Настройки чтения">
          <div className="reader-options" role="group" aria-label="Размер текста">
            <button disabled={index === 0} aria-label="Уменьшить текст"
              onClick={() => change({ size: sizes[index - 1] })}>A−</button>
            <output>{settings.size} px</output>
            <button disabled={index === sizes.length - 1} aria-label="Увеличить текст"
              onClick={() => change({ size: sizes[index + 1] })}>A+</button>
          </div>
          <div className="reader-options" role="group" aria-label="Тема">
            {(Object.keys(themes) as Theme[]).map(id => (
              <button key={id} aria-pressed={theme === id}
                onClick={() => change({ theme: id })}>{themes[id]}</button>
            ))}
          </div>
          <div className="reader-options" role="group" aria-label="Шрифт">
            {(['Inter', 'Literata'] as const).map(font => (
              <button key={font} aria-pressed={settings.font === font}
                style={{ fontFamily: font }} onClick={() => change({ font })}>{font}</button>
            ))}
          </div>
          <button className="reader-auto" aria-pressed={!settings.theme}
            onClick={() => change({ theme: undefined })}>
            {!settings.theme && '✓ '}Как в приложении
          </button>
        </div>
      )}
    </div>
  )
}
