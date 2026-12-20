import { About } from './About'
import { useCallback, useState } from 'react'
import { tap, useTelegram } from './telegram'
import { Icon } from './Icon'
import portrait from './assets/avatar.png'

const sections = [
  { title: 'Кто я', icon: 'person', description: 'Об авторе дневника' },
  { title: 'История канала', icon: 'history', description: 'С чего всё началось' },
  { title: 'Бег', icon: 'run', description: 'Дистанции и тренировки' },
  { title: 'Книги', icon: 'book', description: 'Заметки на полях' },
  { title: 'Архив', icon: 'archive', description: 'Записи по датам' },
  { title: 'Случайный текст', icon: 'shuffle', description: 'Открыть наугад' },
] as const

function Header() {
  return (
    <>
      <header className="panel">
        <img src={portrait} width="96" height="96" alt="Портрет автора" />
        <div>
          <h1><span>&gt;_</span> дневник</h1>
          <code>diary.open()</code>
          <p>О жизни после сорока</p>
        </div>
      </header>
      <div className="stats" aria-label="Пример статистики">
        {['пробег, км', 'книги', 'публикации'].map(label => (
          <div className="panel" key={label}>
            <strong>00</strong>
            <small>/ {label}</small>
          </div>
        ))}
      </div>
    </>
  )
}

export function App({ about }: { about: string }) {
  const [index, setIndex] = useState<number | null>(null)
  const section = index === null ? null : sections[index]
  const navigate = useCallback((next: number | null) => {
    tap()
    setIndex(next)
  }, [])
  const goBack = useCallback(() => navigate(null), [navigate])
  useTelegram(section ? goBack : null)

  return (
    <main key={index ?? 'home'}>
      {section ? (
        <>
          <button className="back" onClick={goBack}>← К разделам</button>
          <article className="panel">
            <Icon name={section.icon} />
            <small>/ дневник</small>
            <h1>{section.title}</h1>
            {section.icon === 'person' ? <About text={about} /> : <p>Раздел пока пуст.</p>}
          </article>
        </>
      ) : (
        <>
          <Header />
          <nav aria-label="Разделы">
            <small className="label">/ разделы</small>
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
