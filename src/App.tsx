import stats from '../content/stats.json'
import { ReaderControls } from './ReaderControls'
import { ArticleLink, ReadingPage } from './ReadingPage'
import durov from '../content/history/images/durov.jpg'
import author from '../content/history/images/my-avatar.jpg'
import { useCallback, useEffect, useState } from 'react'
import { useReaderSettings } from './readerSettings'
import { tap, useAppTheme, useTelegram } from './telegram'
import { Icon } from './Icon'
import { Books, bookYears, type Book, type BookYear } from './Books'
import portrait from './assets/avatar.png'

const sections = [
  { title: 'Читаю', id: 'book', description: 'Книги и заметки', upcoming: ['Почему я читаю', 'Мой топ-10'] },
  { title: 'Бегу', id: 'run', description: 'Дистанции и тренировки', upcoming: ['Почему я бегаю', 'Километры по годам', 'Главные пробежки'] },
  { title: 'Думаю', id: 'thought', description: 'Тексты и эссе', upcoming: ['Избранное и эссе', 'Открыть наугад'] },
] as const

type Page = typeof sections[number] | 'Кто я' | 'История канала' | 'Прочитано' | BookYear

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
  const [path, setPath] = useState<Page[]>([])
  const [firstVisit, setFirstVisit] = useState(true)
  const [book, setBook] = useState<Book | null>(null)
  const page = path.at(-1)
  const parent = path.at(-2)
  const navigate = (next: Page) => {
    tap()
    setFirstVisit(false)
    setPath(previous => [...previous, next])
  }
  const goBack = useCallback(() => {
    tap()
    if (book) setBook(null)
    else setPath(previous => previous.slice(0, -1))
  }, [book])
  const backLabel = book ? 'К списку книг' : parent === 'Прочитано' ? 'К годам'
    : parent && typeof parent === 'object' && 'title' in parent ? parent.title : 'К разделам'
  const reading = page === 'Кто я' || page === 'История канала'
  const scheme = useAppTheme()
  const { settings, change } = useReaderSettings()
  const theme = settings.theme ?? scheme
  const readerTheme = theme === 'paper' ? `paper-${scheme}` : theme
  useTelegram(page ? goBack : null, scheme, reading ? readerTheme : undefined)

  return (
    <main key={path.length} className={!page ? 'home' : undefined}
      data-reader={reading ? readerTheme : undefined}>
      {page ? (
        <>
          <div className="section-tools">
            <button className="back" onClick={goBack}>← {backLabel}</button>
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
          ) : page === 'Прочитано' ? (
            <section className="submenu">
              <h1>Прочитано</h1>
              {bookYears.map(data => (
                <button key={data.year} onClick={() => navigate(data)}>
                  {data.year} год <Icon name="arrow" />
                </button>
              ))}
            </section>
          ) : 'year' in page ? (
            <Books data={page} selected={book} select={next => { tap(); setBook(next) }} />
          ) : (
            <section className="submenu">
              <h1>{page.title}</h1>
              {page.upcoming.map(title => (
                <div key={title}>{title}<small>Скоро</small></div>
              ))}
              {page.id === 'book' && (
                <button onClick={() => navigate(bookYears.length === 1 ? bookYears[0] : 'Прочитано')}>
                  Прочитано <Icon name="arrow" />
                </button>
              )}
              {page.id === 'thought' && (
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
              <button className="panel row" key={section.title} onClick={() => navigate(section)}>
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
