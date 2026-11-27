import {
  ArrowUp,
  Brain,
  ChevronDown,
  CodeXml,
  Copy,
  MessageSquare,
  Mic,
  PanelLeft,
  Plus,
  SquarePen,
} from 'lucide-react'
import { Stage, Stream, Window, type Act } from '../../kit'
import provider from './openai.svg'
import wordmark from './wordmark.png'
import './scene.css'

const question = 'Why do we have seasons?'
const answer =
  'Earth’s axis is tilted. As Earth orbits the Sun, each hemisphere takes a turn getting longer days and more direct sunlight.'
const wordCount = answer.split(' ').length
type Scene = { draft: string; sent: boolean; words: number }
const start: Scene = { draft: '', sent: false, words: 0 }
const poster: Scene = { draft: '', sent: true, words: wordCount }

async function script(act: Act<Scene>) {
  await act.wait(1000)
  act.mark('compose')
  await act.click('draft')
  await act.type('draft', question, { interval: 46 })
  await act.wait(400)
  act.mark('send')
  await act.click('send')
  await act.set({ sent: true, draft: '' })
  await act.wait(420)
  act.mark('response')
  for (let words = 1; words <= wordCount; words++) {
    act.put({ words })
    await act.wait(65)
  }
  await act.wait(2900)
  act.mark('new-chat')
  await act.click('new-chat')
  await act.set(start)
  await act.wait(750)
}

export default function URouterChat() {
  return (
    <Stage
      width={840}
      height={392}
      compact={{ below: 600, width: 358, height: 352 }}
      initial={start}
      poster={poster}
      script={script}
      play="once"
      cursor={{ at: 'draft', style: 'real', idle: 550 }}
      theme="dark"
      fidelity="realistic"
      className="ur-demo"
    >
      {(s, _rect, layout) => {
        const compact = layout === 'compact'
        const newChat = (
          <span
            className="ur-icon"
            data-target="new-chat"
            data-cursor="hand"
            aria-label="New chat"
          >
            <SquarePen />
          </span>
        )
        const chat = (
          <div className="ur-app" data-sent={s.sent || undefined}>
            {!compact && (
              <aside className="ur-rail">
                <span className="ur-icon">
                  <PanelLeft />
                </span>
                {newChat}
                <span className="ur-icon ur-current">
                  <MessageSquare />
                </span>
                <span className="ur-icon">
                  <CodeXml />
                </span>
              </aside>
            )}
            <main className="ur-chat">
              <header className="ur-tools">
                <span className="ur-model">
                  <img src={provider} alt="" />
                  GPT-4o Mini
                  <ChevronDown />
                </span>
                {compact && newChat}
              </header>
              <div className="ur-greeting">
                <img className="ur-wordmark" src={wordmark} alt="uRouter" />
                <h2>Where to next, Guest?</h2>
              </div>
              <div className="ur-thread">
                <div className="ur-question">{question}</div>
                <div className="ur-answer">
                  <div className="ur-author">
                    <img src={provider} alt="" />
                    GPT-4o Mini
                  </div>
                  <Stream className="ur-stream" text={answer} count={s.words} />
                  <Copy
                    className="ur-copy"
                    data-visible={s.words === wordCount || undefined}
                  />
                </div>
              </div>
              <div className="ur-composer">
                <div
                  className="ur-input"
                  data-target="draft"
                  data-cursor="ibeam"
                  data-typing=""
                  data-filled={!!s.draft || undefined}
                >
                  {s.draft || 'Message gpt-4o-mini'}
                </div>
                <div className="ur-actions">
                  <Plus />
                  <Brain className="ur-think" />
                  <Mic />
                  <span
                    className="ur-send"
                    data-enabled={!!s.draft || undefined}
                    data-target="send"
                    data-cursor="hand"
                  >
                    <ArrowUp />
                  </span>
                </div>
              </div>
              <span className="ur-caption">Earth Rotating</span>
            </main>
          </div>
        )
        return compact ? (
          chat
        ) : (
          <Window url="urouter.net" lights="grey" className="ur-window">
            {chat}
          </Window>
        )
      }}
    </Stage>
  )
}
