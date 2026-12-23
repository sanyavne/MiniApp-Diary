import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/cyrillic-400.css'
import '@fontsource/jetbrains-mono/latin-700.css'
import '@fontsource/jetbrains-mono/cyrillic-700.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import about from '../content/about/index.md?raw'
import history from '../content/history/index.md?raw'
import durov from '../content/history/images/durov.jpg'
import author from '../content/history/images/my-avatar.jpg'
import './style.css'

const root = createRoot(document.getElementById('root')!)
const articles = { about, history }

// Добавляем разметку только при отображении. Адреса картинок подставляет Vite.
function render() {
  const avatars = `---\n\n![Аватар Павла Дурова](${durov}) ![Аватар автора](${author})\n\n`
  const story = articles.history.replace(/^(?=Идею для аватарки)/m, avatars)
  root.render(<App about={articles.about} history={story} />)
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
