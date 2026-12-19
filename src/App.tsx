import { useTelegram } from './telegram'
import { useState } from 'react'

const sections = ['Кто я', 'История канала', 'Бег', 'Книги', 'Архив', 'Случайный текст']

export function App() {
  const [section, setSection] = useState<string | null>(null)

  const goBack = () => setSection(null)
  useTelegram(section ? goBack : null)

  return (
    <main>
      {section ? (
        <>
          <button onClick={goBack}>← К разделам</button>
          <h1>{section}</h1>
          <p>Раздел пока пуст.</p>
        </>
      ) : (
        <>
          <h1>Дневник</h1>
          <nav aria-label="Разделы">
            {sections.map(title => (
              <button key={title} onClick={() => setSection(title)}>{title}</button>
            ))}
          </nav>
        </>
      )}
    </main>
  )
}
