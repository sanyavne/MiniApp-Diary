import { useLayoutEffect, type ComponentProps } from 'react'
import Markdown, { RuleType } from 'markdown-to-jsx/react'
import { openInTelegram } from './telegram'
import './reading.css'

function ArticleLink({ href, children, title }: ComponentProps<'a'>) {
  if (!href || !URL.canParse(href)) return <>{children}</>
  const url = new URL(href)
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return <>{children}</>

  return (
    <a href={url.href} title={title} target="_blank" rel="noopener noreferrer"
      onClick={event => {
        if (openInTelegram(url)) event.preventDefault()
      }}>
      {children}
    </a>
  )
}

// Разрешаем перенос только длинных слов со строчной буквы, за которыми ещё есть текст.
// В конце фрагмента Markdown выбираем более строгий вариант и оставляем слово целым.
function readingText(text: string) {
  const words = text.split(/(?<![\p{L}\p{N}-])(\p{Ll}{7,})(?![\p{L}\p{N}-])(?=[^\p{L}\p{N}]*[\p{L}\p{N}])/u)
  return words.map((part, i) => i % 2 === 0 ? part : <span className="breakable" key={i}>{part}</span>)
}

export function ReadingPage({ title, text }: { title: string; text: string }) {
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <article className="reading" lang="ru">
      <h1>{title}</h1>
      <Markdown options={{
        forceBlock: true,
        disableParsingRawHTML: true,
        overrides: { a: ArticleLink },
        renderRule(next, node) {
          return node.type === RuleType.text ? readingText(node.text) : next()
        },
      }}>
        {text}
      </Markdown>
    </article>
  )
}
