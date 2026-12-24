import { useLayoutEffect, useRef } from 'react'
import Markdown from 'markdown-to-jsx/react'
import shelf from '../content/books/shelf.json'
import posts from '../content/books/war-and-peace.json'
import { ArticleLink } from './ReadingPage'
import './books.css'

export interface Book {
  author: string
  title: string
  dates: string
  current?: boolean
}

const shelves: Record<number, Book[]> = { 2026: shelf }
const extraYears = import.meta.glob<Book[]>('../content/books/[0-9][0-9][0-9][0-9].json', { eager: true, import: 'default' })
for (const [path, books] of Object.entries(extraYears)) {
  const match = path.match(/\/(\d{4})\.json$/)
  if (match) shelves[Number(match[1])] = books
}
const monthName = new Intl.DateTimeFormat('ru', { month: 'long', timeZone: 'UTC' })
const plural = new Intl.PluralRules('ru')

// Считаем календарные дни без поправок на часовой пояс устройства.
function calendarDate(value: string, year: number) {
  const [day, month, fullYear = year] = value.split('.').map(Number)
  return Date.UTC(fullYear, month - 1, day)
}

function makeYear(year: number) {
  const entries = shelves[year].map(book => {
    if (book.current || book.dates === 'без даты') return { book, end: Infinity }
    const [first, last] = book.dates.split('–')
    const end = calendarDate(last ?? first, year)
    const days = last ? (end - calendarDate(first, year)) / 86400000 + 1 : undefined
    return { book, end, days }
  })
  const finished = entries.filter(item => !item.book.current).sort((a, b) => a.end - b.end)
  const longest = Math.max(1, ...finished.map(item => item.days ?? 0))
  const groups = new Map<string, typeof entries>()
  const current = entries.filter(item => item.book.current)
  if (current.length) groups.set('Читаю сейчас', current)
  for (const item of finished) {
    const group = Number.isFinite(item.end) ? monthName.format(item.end) : 'Без точных дат'
    if (!groups.has(group)) groups.set(group, [])
    groups.get(group)!.push(item)
  }
  const form = plural.select(finished.length)
  const noun = form === 'one' ? 'книга' : form === 'few' ? 'книги' : 'книг'
  return { year, count: finished.length, noun, longest, groups }
}

export const bookYears = Object.keys(shelves).map(Number).sort((a, b) => b - a).map(makeYear)
export type BookYear = typeof bookYears[number]

// Помним показанные линии до перезагрузки приложения, в том числе при выходе из раздела.
const shownLines = new Set<string>()

export function Books({ data, selected, select }: { data: BookYear; selected: Book | null; select: (book: Book) => void }) {
  const { year, count, noun, longest, groups } = data
  const listPosition = useRef(0)
  const list = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    window.scrollTo(0, selected ? 0 : listPosition.current)
    if (!list.current || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        shownLines.add(target.getAttribute('data-book')!)
        target.classList.remove('waiting')
        observer.unobserve(target)
      }
    }, { threshold: 0.5 })
    list.current.querySelectorAll<HTMLElement>('.book-duration').forEach(line => {
      if (shownLines.has(line.dataset.book!)) return
      line.classList.add('waiting')
      observer.observe(line)
    })
    return () => observer.disconnect()
  }, [selected])

  function open(book: Book) {
    listPosition.current = window.scrollY
    select(book)
  }

  if (selected) return <BookCard book={selected} year={year} />
  return (
    <section className="books" ref={list}>
      <h1><strong>{count}</strong> {noun} за {year} год</h1>
      {[...groups].map(([group, entries]) => (
        <section className="book-month" key={group} data-current={entries[0].book.current}>
          <h2>{group}</h2>
          {entries.map(({ book, days }) => (
            <button type="button" className="book-entry" key={book.title} onClick={() => open(book)}>
              <span className="book-author">{book.author}</span>
              <span className="book-title">{book.title}</span>
              {days !== undefined && (
                <span className="book-duration" data-book={[year, book.author, book.title].join('/')}>
                  <span style={{ width: (100 * days / longest) + '%' }} />
                  {days} дн.
                </span>
              )}
            </button>
          ))}
        </section>
      ))}
    </section>
  )
}

function BookCard({ book, year }: { book: Book; year: number }) {
  const novel = book.title === 'Война и мир'
  return (
    <article className="book-card">
      <small>{book.author} · {year}</small>
      <h1>{book.title}</h1>
      {novel && <p>Лев Толстой писал роман в 1863–1869 годах. Это эпопея о русском обществе времён войн с Наполеоном, в центре судьбы Пьера Безухова, Болконских и Ростовых</p>}
      <div className="book-dates">{book.dates}{book.current && <span> · читаю сейчас</span>}</div>
      {novel ? <WarAndPeace /> : <p>Скоро</p>}
    </article>
  )
}

function WarAndPeace() {
  return (
    <>
      <blockquote>«Эта книга меня заземлила»</blockquote>
      <h2>Как я читал</h2>
      {posts.reading.map(post => (
        <details key={post.date} className="panel">
          <summary>{post.date}</summary>
          <Markdown options={{ forceBlock: true, disableParsingRawHTML: true, overrides: { a: ArticleLink } }}>
            {post.text}
          </Markdown>
        </details>
      ))}
      <h2>Ещё о романе</h2>
      <div className="more-posts">
        {posts.more.map(post => (
          <ArticleLink key={post.url} href={post.url} title="Открыть в Telegram">
            <small>{post.date}</small><span>{post.start}</span>↗
          </ArticleLink>
        ))}
      </div>
    </>
  )
}
