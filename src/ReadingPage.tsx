import { useLayoutEffect, useRef, type ComponentProps } from 'react'
import Markdown, { RuleType } from 'markdown-to-jsx/react'
import { openInTelegram } from './telegram'
import type { Preferences } from './readerSettings'
import './reading.css'

export function ArticleLink({ href, children, title }: ComponentProps<'a'>) {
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

function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    function update() {
      const remaining = document.documentElement.scrollHeight - window.innerHeight
      const fraction = remaining > 0 ? Math.min(1, Math.max(0, window.scrollY / remaining)) : 1
      bar.current?.style.setProperty('--progress', String(fraction))
    }
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return <div ref={bar} className="reading-progress" aria-hidden="true" />
}

type ReadingProps = {
  title: string
  text: string
  settings: Preferences
  illustration?: {
    captionStart: string
    images: { src: string; alt: string }[]
  }
}

export function ReadingPage({ title, text, settings, illustration }: ReadingProps) {
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const words = text.replace(/\]\([^)]+\)/g, ']').match(/[\p{L}\p{N}]+/gu)?.length ?? 0
  const minutes = Math.max(1, Math.ceil(words / 180))

  return (
    <article className="reading" lang="ru" data-font={settings.font} style={{ fontSize: settings.size }}>
      <ReadingProgress />
      <h1>{title}</h1>
      <div className="reading-time">≈ {minutes} мин</div>
      <Markdown options={{
        forceBlock: true,
        disableParsingRawHTML: true,
        overrides: { a: ArticleLink },
        renderRule(next, node, _, state) {
          if (illustration && node.type === RuleType.paragraph) {
            const [caption] = node.children
            if (node.children.length === 1 && caption.type === RuleType.text &&
                caption.text.startsWith(illustration.captionStart)) {
              return (
                <figure key={state.key}>
                  <div className="reading-images">
                    {illustration.images.map(image => <img key={image.src} {...image} />)}
                  </div>
                  <figcaption>{caption.text.replace(/\.\s+/g, '.\n')}</figcaption>
                </figure>
              )
            }
          }
          return node.type === RuleType.text ? readingText(node.text) : next()
        },
      }}>
        {text}
      </Markdown>
    </article>
  )
}
