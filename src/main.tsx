import { createRoot } from 'react-dom/client'
import { App } from './App'
import about from '../content/about/index.md?raw'
import history from '../content/history/index.md?raw'
import './style.css'

// Временное сравнение шрифтов по ссылке с ?font=yeseva.
if (new URLSearchParams(location.search).get('font') === 'yeseva') {
  document.documentElement.dataset.font = 'yeseva'
}

const root = createRoot(document.getElementById('root')!)
const articles = { about, history }

function render() {
  root.render(<App {...articles} />)
}

render()

// При сохранении текста обновляем страницу, сохраняя открытый раздел.
if (import.meta.hot) {
  import.meta.hot.accept('../content/about/index.md?raw', updated => {
    if (updated) articles.about = updated.default
    render()
  })
  import.meta.hot.accept('../content/history/index.md?raw', updated => {
    if (updated) articles.history = updated.default
    render()
  })
}
