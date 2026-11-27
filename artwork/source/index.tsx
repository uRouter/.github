import {
  ArrowUp,
  Brain,
  CodeXml,
  Copy,
  MessageSquare,
  Mic,
  PanelLeft,
  Plus,
  SquarePen,
} from 'lucide-react'
import { Stage, Stream, type Act } from '../../kit'
import deepseek from './deepseek.svg'
import provider from './openai.svg'
import { Picker } from './picker'
import wordmark from './wordmark.png'
import './scene.css'

const question = 'Why do we have seasons?'
const answer =
  'Earth’s axis is tilted. As Earth orbits the Sun, each hemisphere takes a turn getting longer days and more direct sunlight.'
const followup = 'Why are the seasons opposite?'
const followupAnswer =
  'When one hemisphere tilts toward the Sun, the other tilts away.'
const wordCount = answer.split(' ').length
const followupWordCount = followupAnswer.split(' ').length
const originalModel = {
  name: 'GPT-4o Mini',
  id: 'gpt-4o-mini',
  icon: provider,
  discount: '83.29%',
}
const nextModel = {
  name: 'DeepSeek V3.2',
  id: 'deepseek-v3.2',
  icon: deepseek,
  discount: '76.19%',
}
type Scene = {
  draft: string
  sent: boolean
  words: number
  open: boolean
  labOpen: boolean
  hovered: boolean
  scrub: number | null
  switched: boolean
  followupSent: boolean
  followupWords: number
}
const start: Scene = {
  draft: '',
  sent: false,
  words: 0,
  open: false,
  labOpen: false,
  hovered: false,
  scrub: null,
  switched: false,
  followupSent: false,
  followupWords: 0,
}
const poster: Scene = {
  ...start,
  sent: true,
  words: wordCount,
  switched: true,
  followupSent: true,
  followupWords: followupWordCount,
}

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
  await act.wait(1600)
  act.mark('picker')
  await act.click('model')
  await act.set({ open: true })
  await act.wait(370)
  await act.move('deepseek-lab')
  await act.wait(220)
  await act.set({ labOpen: true })
  await act.wait(370)
  act.mark('scroll-models')
  await act.scroll('models', 'deepseek-option', { duration: 820, offset: 41 })
  await act.wait(330)
  act.mark('price-history')
  await act.move('deepseek-price')
  await act.wait(230)
  await act.set({ hovered: true })
  await act.wait(780)
  const chart = act.rect('history-point')
  await act.move({ at: 'history-point', x: 0.25, y: 0.56 })
  await act.set({ scrub: 0.25 })
  await act.move(
    { at: 'history-point', x: 0.68, y: 0.56 },
    {
      duration: 640,
      path: (progress, from, to) => ({
        x: from.x + (to.x - from.x) * progress,
        y: from.y,
      }),
      onMove: (point) => {
        act.put({ scrub: (point.x - chart.x) / chart.width })
      },
    },
  )
  await act.wait(620)
  act.mark('switch-model')
  await act.move({ at: 'deepseek-option', x: 0.32, y: 0.5 })
  await act.set({ hovered: false, scrub: null })
  await act.click({ at: 'deepseek-option', x: 0.32, y: 0.5 })
  await act.set({ open: false, labOpen: false, switched: true })
  await act.wait(350)
  act.mark('follow-up')
  await act.click('draft')
  await act.type('draft', followup, { interval: 38 })
  await act.wait(320)
  await act.click('send')
  await act.set({ followupSent: true, draft: '' })
  await act.wait(360)
  act.mark('deepseek-response')
  for (let words = 1; words <= followupWordCount; words++) {
    act.put({ followupWords: words })
    await act.wait(59)
  }
  await act.wait(1850)
  act.mark('new-chat')
  await act.click('new-chat')
  await act.set(start)
  await act.wait(750)
}

function Reply({
  text,
  words,
  complete,
  model,
}: {
  text: string
  words: number
  complete: boolean
  model: typeof originalModel
}) {
  return (
    <div className="ur-answer">
      <div className="ur-author">
        <img
          src={model.icon}
          data-deepseek={model === nextModel || undefined}
          alt=""
        />
        {model.name}
      </div>
      <Stream className="ur-stream" text={text} count={words} />
      <Copy className="ur-copy" data-visible={complete || undefined} />
    </div>
  )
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
        const model = s.switched ? nextModel : originalModel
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
        const firstComplete = s.words === wordCount
        const followupComplete = s.followupWords === followupWordCount
        return (
          <div
            className="ur-app"
            data-sent={s.sent || undefined}
            data-followup={s.followupSent || undefined}
            data-selected-model={model.id}
          >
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
                <span
                  className="ur-model"
                  data-target="model"
                  data-cursor="hand"
                  data-open={s.open || undefined}
                  data-deepseek={s.switched || undefined}
                >
                  <img
                    src={model.icon}
                    data-deepseek={s.switched || undefined}
                    alt=""
                  />
                  {model.name}
                  <span className="ur-model-discount">
                    {model.discount} off
                  </span>
                </span>
                {compact && newChat}
              </header>
              <Picker
                open={s.open}
                expanded={s.labOpen}
                hovered={s.hovered}
                compact={compact}
                scrub={s.scrub}
              />
              <div className="ur-greeting">
                <img className="ur-wordmark" src={wordmark} alt="uRouter" />
                <h2>Where to next, Guest?</h2>
              </div>
              <div className="ur-thread">
                <div className="ur-thread-track">
                  <div className="ur-question">{question}</div>
                  <Reply
                    text={answer}
                    words={s.words}
                    complete={firstComplete}
                    model={originalModel}
                  />
                  <div className="ur-followup" aria-hidden={!s.followupSent}>
                    <div className="ur-question">{followup}</div>
                    <Reply
                      text={followupAnswer}
                      words={s.followupWords}
                      complete={followupComplete}
                      model={nextModel}
                    />
                  </div>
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
                  {s.draft || `Message ${model.id}`}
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
              <div className="ur-caption">
                {firstComplete ? (
                  <>
                    <span>
                      {followupComplete ? '$0.0005' : '$0.0003'} Spent
                    </span>
                    <span>
                      {followupComplete ? '$0.0016' : '$0.0008'} Saved
                    </span>
                  </>
                ) : !s.sent ? (
                  <span className="ur-scene-name">Earth Rotating</span>
                ) : null}
              </div>
            </main>
          </div>
        )
      }}
    </Stage>
  )
}
