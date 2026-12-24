import stats from '../content/stats.json'
import { ReaderControls } from './ReaderControls'
import { ReadingPage } from './ReadingPage'
import durov from '../content/history/images/durov.jpg'
import author from '../content/history/images/my-avatar.jpg'
import { useCallback, useEffect, useState } from 'react'
import { useReaderSettings } from './readerSettings'
import { tap, useAppTheme, useTelegram } from './telegram'
import { Icon } from './Icon'
import { Books, type Book } from './Books'
import portrait from './assets/avatar.png'

const sections = [
  { title: 'Кто я', icon: 'person', description: 'Об авторе' },
  { title: 'История канала', icon: 'history', description: 'С чего всё началось' },
  { title: 'Бег', icon: 'run', description: 'Дистанции и тренировки' },
  { title: 'Книги', icon: 'book', description: 'Заметки на полях' },
  { title: 'Архив', icon: 'archive', description: 'Записи по датам' },
  { title: 'Случайный текст', icon: 'shuffle', description: 'Открыть наугад' },
] as const

const subtitle = 'О жизни после сорока'

function Statistics({ animate }: { animate: boolean }) {
  const [progress, setProgress] = useState(() =>
    animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1)

  useEffect(() => {
    if (!animate) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches) {
      setProgress(1)
      return
    }
    const start = performance.now()
    function tick(now: number) {
      const elapsed = reduced.matches ? 1 : Math.min(1, Math.max(0, now - start) / 1000)
      setProgress(1 - (1 - elapsed) ** 3)
      if (elapsed < 1) frame = requestAnimationFrame(tick)
    }
    let frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [animate])

  return (
    <div className="stats" role="group" aria-label="Статистика">
      {stats.map(({ label, value }) => (
        <div className="panel" key={label}>
          <strong>{Math.floor(value * progress)}</strong>
          <small>{label}</small>
        </div>
      ))}
    </div>
  )
}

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
      <Statistics animate={animate} />
    </>
  )
}

export function App({ about, history }: { about: string; history: string }) {
  const [index, setIndex] = useState<number | null>(null)
  const [firstVisit, setFirstVisit] = useState(true)
  const section = index === null ? null : sections[index]
  const navigate = useCallback((next: number | null) => {
    tap()
    setFirstVisit(false)
    setIndex(next)
  }, [])
  const [book, setBook] = useState<Book | null>(null)
  const goBack = useCallback(() => {
    if (book) setBook(null)
    else navigate(null)
  }, [book, navigate])
  const article = section?.icon === 'person' ? about
    : section?.icon === 'history' ? history : undefined
  const reading = article !== undefined
  const scheme = useAppTheme()
  const { settings, change } = useReaderSettings()
  const theme = settings.theme ?? scheme
  const readerTheme = theme === 'paper' ? `paper-${scheme}` : theme
  useTelegram(section ? goBack : null, scheme, reading ? readerTheme : undefined)

  return (
    <main key={index ?? 'home'} className={section ? undefined : 'home'}
      data-reader={reading ? readerTheme : undefined}>
      {section ? (
        <>
          <div className="section-tools">
            <button className="back" onClick={goBack}>← {book ? 'К списку книг' : 'К разделам'}</button>
            {reading && <ReaderControls settings={settings} theme={theme} change={change} />}
          </div>
          {section.icon === 'book' ? (
            <Books selected={book} select={setBook} />
          ) : reading ? (
            <ReadingPage title={section.title} text={article} settings={settings}
              illustration={section.icon === 'history' ? {
                captionStart: 'Идею для аватарки',
                images: [
                  { src: durov, alt: 'Аватар Павла Дурова' },
                  { src: author, alt: 'Аватар автора' },
                ],
              } : undefined}
            />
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
