import { createRoot } from 'react-dom/client'
import { App } from './App'
import about from '../content/about/index.md?raw'
import history from '../content/history/index.md?raw'
import whyRun from '../content/Зачем я бегаю.md?raw'
import './style.css'

const root = createRoot(document.getElementById('root')!)
const articles = { about, history, whyRun }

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
  import.meta.hot.accept('../content/Зачем я бегаю.md?raw', updated => {
    if (updated) articles.whyRun = updated.default
    render()
  })
}
