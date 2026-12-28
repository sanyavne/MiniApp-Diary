import { useLayoutEffect } from 'react'
import './running.css'

const stages = [
  { km: '5', year: 2026, status: 'done' },
  { km: '10', year: 2027, status: 'current' },
  { km: '21,1', year: 2028, status: 'future' },
  { km: '42,2', year: 2029, status: 'future' },
] as const

type RunningProps = {
  distance: { value: number; suffix?: string }
  onRead: () => void
}

export function Running({ distance, onRead }: RunningProps) {
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <section className="running">
      <h1>Бегу</h1>
      <p className="run-total">
        <span>{distance.value}{distance.suffix && <small>{distance.suffix}</small>}</span>
        километров с марта 2026
      </p>
      <blockquote>Для здоровья я мог бы бегать гораздо меньше. Но мне хочется бегать быстро</blockquote>
      <h2>Мой первый марафон</h2>
      <ol className="run-stages">
        {stages.map(({ km, year, status }) => (
          <li key={year} data-status={status} aria-current={status === 'current' ? 'step' : undefined}>
            <span>{km} км</span>
            <span className="run-marker" aria-hidden="true">
              {status === 'done' && <span className="run-dot" />}
            </span>
            {year}
          </li>
        ))}
      </ol>
      <p className="run-start">Следующий старт: <time dateTime="2027-09-05">5 сентября 2027</time></p>
      <button className="run-read" onClick={onRead}>Зачем я бегаю <span aria-hidden="true">→</span></button>
    </section>
  )
}
