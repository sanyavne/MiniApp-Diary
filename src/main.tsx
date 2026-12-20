import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/cyrillic-400.css'
import '@fontsource/jetbrains-mono/latin-700.css'
import '@fontsource/jetbrains-mono/cyrillic-700.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import about from '../content/about/index.md?raw'
import './style.css'

const root = createRoot(document.getElementById('root')!)
root.render(<App about={about} />)

// При сохранении текста обновляем страницу, сохраняя открытый раздел.
if (import.meta.hot) {
  import.meta.hot.accept('../content/about/index.md?raw', updated => {
    if (updated) root.render(<App about={updated.default} />)
  })
}
