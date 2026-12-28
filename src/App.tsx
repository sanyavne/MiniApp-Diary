import stats from '../content/stats.json'
import { ReaderControls } from './ReaderControls'
import { ArticleLink, ReadingPage } from './ReadingPage'
import durov from '../content/history/images/durov.jpg'
import author from '../content/history/images/my-avatar.jpg'
import { useCallback, useEffect, useState } from 'react'
import { useReaderSettings } from './readerSettings'
import { tap, useAppTheme, useTelegram } from './telegram'
import { Books, type Book } from './Books'
import { Running } from './Running'
import portrait from './assets/portrait.webp'
import lightPortrait from './assets/portrait-light.webp'

const [running, books, thinking] = stats
const sections = [
  { title: 'Читаю', stat: books },
  { title: 'Бегу', stat: running },
  { title: 'Думаю', stat: thinking },
] as const

type Page = typeof sections[number]['title'] | 'Кто я' | 'История канала' | 'Зачем я бегаю'

function Statistics({ animate, navigate }: { animate: boolean; navigate: (page: Page) => void }) {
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
    <nav className="stats" aria-label="Разделы">
      {sections.map(({ title, stat }) => (
        <button key={title} onClick={() => navigate(title)}>
          <strong>{Math.floor(stat.value * progress)}{stat.suffix && <small>{stat.suffix}</small>}</strong>
          <span>{title}
            <svg aria-hidden="true" viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M1 8h17m-7-7 7 7-7 7" />
            </svg>
          </span>
        </button>
      ))}
    </nav>
  )
}

function Header({ image }: { image: string }) {
  return (
    <header className="cover">
      <div className="portrait">
        <img src={image} width="1080" height="1080" alt="Портрет автора" />
      </div>
      <h1>Меня держат простые житейские вещи</h1>
    </header>
  )
}

export function App({ about, history, whyRun }: { about: string; history: string; whyRun: string }) {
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
    else setPage(current => current === 'Зачем я бегаю' ? 'Бегу' : null)
  }, [book])
  const articles = { 'Кто я': about, 'История канала': history, 'Зачем я бегаю': whyRun }
  const reading = page === 'Кто я' || page === 'История канала' || page === 'Зачем я бегаю'
  const backLabel = book ? 'К списку книг' : page === 'Зачем я бегаю' ? 'К разделу «Бегу»' : 'На главную'
  const scheme = useAppTheme()
  const { settings, change } = useReaderSettings()
  const theme = settings.theme ?? scheme
  const readerTheme = theme === 'paper' ? `paper-${scheme}` : theme
  useTelegram(page ? goBack : null, reading ? `reader-${readerTheme}` : scheme)

  return (
    <main key={page ?? 'home'} className={!page ? 'home' : undefined} data-scheme={scheme}
      data-reader={reading ? readerTheme : undefined}>
      {page ? (
        <>
          <div className="section-tools">
            <button className="back" onClick={goBack}>← {backLabel}</button>
            {reading && <ReaderControls settings={settings} theme={theme} change={change} />}
          </div>
          {reading ? (
            <ReadingPage title={page} text={articles[page]} settings={settings}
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
          ) : page === 'Бегу' ? (
            <Running distance={`${running.value}${running.suffix ?? ''}`} onRead={() => navigate('Зачем я бегаю')} />
          ) : (
            <section className="placeholder">
              <h1>{page}</h1>
              <p>Тексты и эссе</p>
              <ArticleLink href="https://t.me/dikorovno">Весь архив в Telegram <span>↗</span></ArticleLink>
            </section>
          )}
        </>
      ) : (
        <>
          <Header image={scheme === 'light' ? lightPortrait : portrait} />
          <div className="about-links">
            {(['Кто я', 'История канала'] as const).map(title => (
              <button key={title} onClick={() => navigate(title)}>{title}</button>
            ))}
          </div>
          <Statistics animate={firstVisit} navigate={navigate} />
        </>
      )}
    </main>
  )
}
