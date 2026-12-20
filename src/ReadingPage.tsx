import type { ComponentProps } from 'react'
import Markdown from 'markdown-to-jsx/react'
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

export function ReadingPage({ title, text }: { title: string; text: string }) {
  return (
    <article className="reading" lang="ru">
      <h1>{title}</h1>
      <Markdown options={{ disableParsingRawHTML: true, overrides: { a: ArticleLink } }}>
        {text}
      </Markdown>
    </article>
  )
}
