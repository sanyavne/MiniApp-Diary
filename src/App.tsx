import stats from '../content/stats.json'
import { ReaderControls } from './ReaderControls'
import { ArticleLink, ReadingPage } from './ReadingPage'
import durov from '../content/history/images/durov.jpg'
import author from '../content/history/images/my-avatar.jpg'
import { useCallback, useEffect, useState } from 'react'
import { useReaderSettings } from './readerSettings'
import { tap, useAppTheme, useTelegram } from './telegram'
import { Icon } from './Icon'
import { Books, type Book } from './Books'
import portrait from './assets/avatar.png'

const sections = [
  { title: 'Читаю', description: 'Книги и заметки' },
  { title: 'Бегу', description: 'Дистанции и тренировки' },
  { title: 'Думаю', description: 'Тексты и эссе' },
] as const

type Page = typeof sections[number]['title'] | 'Кто я' | 'История канала'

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
        <div key={label}>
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
  const [page, setPage] = useState<Page | null>(null)
  const [firstVisit, setFirstVisit] = useState(true)
  const [book, setBook] = useState<Book | null>(null)
  const navigate = (next: Page) => {
    tap()
    setFirstVisit(false)
    setPage(next)
  }
  const goBack = useCallback(() => {
    tap()
    if (book) setBook(null)
    else setPage(null)
  }, [book])
  const reading = page === 'Кто я' || page === 'История канала'
  const scheme = useAppTheme()
  const { settings, change } = useReaderSettings()
  const theme = settings.theme ?? scheme
  const readerTheme = theme === 'paper' ? `paper-${scheme}` : theme
  useTelegram(page ? goBack : null, scheme, reading ? readerTheme : undefined)

  return (
    <main key={page ?? 'home'} className={!page ? 'home' : undefined}
      data-reader={reading ? readerTheme : undefined}>
      {page ? (
        <>
          <div className="section-tools">
            <button className="back" onClick={goBack}>← {book ? 'К списку книг' : 'К разделам'}</button>
            {reading && <ReaderControls settings={settings} theme={theme} change={change} />}
          </div>
          {reading ? (
            <ReadingPage title={page} text={page === 'Кто я' ? about : history} settings={settings}
              illustration={page === 'История канала' ? {
                captionStart: 'Идею для аватарки',
                images: [
                  { src: durov, alt: 'Аватар Павла Дурова' },
                  { src: author, alt: 'Аватар автора' },
                ],
              } : undefined}
            />
          ) : page === 'Читаю' ? (
            <Books selected={book} select={next => { tap(); setBook(next) }} />
          ) : (
            <section className="placeholder">
              <h1>{page}</h1>
              <p>Скоро</p>
              {page === 'Думаю' && (
                <ArticleLink href="https://t.me/dikorovno">Весь архив в Telegram <span>↗</span></ArticleLink>
              )}
            </section>
          )}
        </>
      ) : (
        <>
          <Header animate={firstVisit} />
          <div className="about-links">
            {(['Кто я', 'История канала'] as const).map(title => (
              <button className="panel row" key={title} onClick={() => navigate(title)}>
                <span className="title">{title}</span>
                <Icon name="arrow" />
              </button>
            ))}
          </div>
          <nav aria-label="Разделы">
            <small className="label">разделы</small>
            {sections.map(section => (
              <button className="panel row" key={section.title} onClick={() => navigate(section.title)}>
                <span className="title">{section.title}<span className="description">{section.description}</span></span>
                <Icon name="arrow" />
              </button>
            ))}
          </nav>
        </>
      )}
    </main>
  )
}
