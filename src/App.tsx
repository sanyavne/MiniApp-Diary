import data from '../content/stats.json'
import { ReaderControls } from './ReaderControls'
import { ReadingPage } from './ReadingPage'
import { useCallback, useState } from 'react'
import { useReaderSettings } from './readerSettings'
import { tap, useAppTheme, useTelegram } from './telegram'
import { Icon } from './Icon'
import portrait from './assets/avatar.png'

const stats: { value: number; label: string; note?: string }[] = data

const sections = [
  { title: 'Кто я', icon: 'person', description: 'Об авторе' },
  { title: 'История канала', icon: 'history', description: 'С чего всё началось' },
  { title: 'Бег', icon: 'run', description: 'Дистанции и тренировки' },
  { title: 'Книги', icon: 'book', description: 'Заметки на полях' },
  { title: 'Архив', icon: 'archive', description: 'Записи по датам' },
  { title: 'Случайный текст', icon: 'shuffle', description: 'Открыть наугад' },
] as const

const subtitle = 'О жизни после сорока'

function Header({ animate }: { animate: boolean }) {
  return (
    <>
      <header className="panel">
        <img src={portrait} width="96" height="96" alt="Портрет автора" />
        <div>
          <h1>40+</h1>
          <p className="subtitle">
            {animate ? [...subtitle].map((letter, i) => (
              <span key={i} style={{ animationDelay: `${180 + i * 55}ms` }}>{letter}</span>
            )) : subtitle}
          </p>
        </div>
      </header>
      <div className="stats" role="group" aria-label="Статистика">
        {stats.map(({ label, value, note }) => (
          <div className="panel" key={label}>
            <small>{label}</small>
            <strong>{value}</strong>
            {note && <span>{note}</span>}
          </div>
        ))}
      </div>
    </>
  )
}

export function App({ about }: { about: string }) {
  const [index, setIndex] = useState<number | null>(null)
  const [firstVisit, setFirstVisit] = useState(true)
  const section = index === null ? null : sections[index]
  const navigate = useCallback((next: number | null) => {
    tap()
    setFirstVisit(false)
    setIndex(next)
  }, [])
  const goBack = useCallback(() => navigate(null), [navigate])
  const reading = section?.icon === 'person'
  const scheme = useAppTheme()
  const { settings, change } = useReaderSettings()
  const theme = settings.theme ?? scheme
  const readerTheme = theme === 'paper' ? `paper-${scheme}` : theme
  useTelegram(section ? goBack : null, scheme, reading ? readerTheme : undefined)

  return (
    <main key={index ?? 'home'} data-reader={reading ? readerTheme : undefined}>
      {section ? (
        <>
          <div className="section-tools">
            <button className="back" onClick={goBack}>← К разделам</button>
            {reading && <ReaderControls settings={settings} theme={theme} change={change} />}
          </div>
          {reading ? (
            <ReadingPage title={section.title} text={about} settings={settings} />
          ) : (
            <article className="panel">
              <Icon name={section.icon} />
              <small>/ дневник</small>
              <h1>{section.title}</h1>
              <p>Раздел пока пуст.</p>
            </article>
          )}
        </>
      ) : (
        <>
          <Header animate={firstVisit} />
          <nav aria-label="Разделы">
            <small className="label">разделы</small>
            {sections.map(({ title, icon, description }, i) => (
              <button className="panel row" key={title} onClick={() => navigate(i)}>
                <span className="icon"><Icon name={icon} /></span>
                <span className="title">{title}<span className="description">{description}</span></span>
                <small>0{i + 1}</small>
                <Icon name="arrow" />
              </button>
            ))}
          </nav>
        </>
      )}
    </main>
  )
}
