import { execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const output = resolve(here, '../profile/assets')
if (!process.argv[2])
  throw new Error('Usage: node artwork/render.mjs /path/to/stageshow')
const stageshow = resolve(process.argv[2])
const requireKit = createRequire(join(stageshow, 'package.json'))
const { createServer } = await import(
  join(dirname(requireKit.resolve('vite/package.json')), 'dist/node/index.js')
)
const { chromium } = requireKit('playwright-core')
const scratch = await mkdtemp(join(tmpdir(), 'urouter-chat-render-'))

async function render(browser, url, width, height, name) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
  })
  page.on('pageerror', (error) => console.error(error))
  const frames = join(scratch, name)
  await mkdir(frames)
  try {
    await page.goto(url)
    await page.waitForSelector('.ss-stage .ur-app')
    await page.evaluate(() =>
      Promise.all([...document.images].map((img) => img.decode())),
    )
    await page.evaluate(() => window.captureClock.flushLayout())
    let sent = false
    let returned = false
    let resetFrame
    const milestones = new Set()
    // Four virtual frames per export frame preserve cursor and layout timing at 60 Hz.
    for (let frame = 0; frame < 360; frame++) {
      const state = await page.evaluate(async () => {
        await window.captureClock.step(4)
        return {
          sent: document.querySelector('.ur-app').hasAttribute('data-sent'),
          mark: document.querySelector('.ss-stage').getAttribute('data-mark'),
          scrolled:
            (document.querySelector('[data-target="models"]')?.scrollTop ?? 0) >
            0,
          history:
            document
              .querySelector(
                '.ur-catalog-preview[data-show] [data-target="history-point"]',
              )
              ?.getBoundingClientRect().width > 0,
          selected: document.querySelector('.ur-app').dataset.selectedModel,
          followup: document
            .querySelector('.ur-app')
            .hasAttribute('data-followup'),
          totals: document.querySelector('.ur-caption').innerText,
        }
      })
      sent ||= state.sent
      if (state.mark === 'scroll-models' && state.scrolled)
        milestones.add('scroll')
      if (state.mark === 'price-history' && state.history)
        milestones.add('history')
      if (state.followup && state.selected === 'deepseek-v4.1-flash')
        milestones.add('follow-up')
      if (
        state.followup &&
        state.totals.includes('$0.0005 Spent') &&
        state.totals.includes('$0.0016 Saved')
      )
        milestones.add('totals')
      await page.screenshot({
        path: join(frames, String(frame).padStart(3, '0') + '.png'),
      })
      if (
        sent &&
        !state.sent &&
        state.mark === 'new-chat' &&
        resetFrame === undefined
      ) {
        resetFrame = frame
      }
      // Keep filming the exit and the first beat of the next empty chat.
      if (resetFrame !== undefined && frame - resetFrame >= 15) {
        returned = true
        break
      }
    }
    if (!returned || milestones.size !== 4)
      throw new Error(
        'The recording did not capture the picker, DeepSeek follow-up, and updated totals before the reset',
      )
    execFileSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-framerate',
        '15',
        '-i',
        join(frames, '%03d.png'),
        '-filter_complex',
        'split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
        '-loop',
        '0',
        join(scratch, name + '.gif'),
      ],
      { stdio: 'inherit' },
    )
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    await page.waitForSelector('.ss-stage[data-still]')
    await page.evaluate(() =>
      Promise.all([...document.images].map((img) => img.decode())),
    )
    await page.evaluate(() => window.captureClock.step(40))
    const visible = await page
      .locator('.ur-followup .ur-copy')
      .getAttribute('data-visible')
    if (visible === null)
      throw new Error(
        'The reduced-motion frame is missing the completed DeepSeek response',
      )
    await page.screenshot({ path: join(scratch, name + '.png') })
  } finally {
    await page.close()
  }
}

let server
let browser
try {
  await mkdir(join(scratch, 'examples'))
  await cp(join(here, 'source'), join(scratch, 'examples/urouter'), {
    recursive: true,
  })
  await cp(join(stageshow, 'kit'), join(scratch, 'kit'), { recursive: true })
  await symlink(
    join(stageshow, 'node_modules'),
    join(scratch, 'node_modules'),
    'dir',
  )
  await writeFile(
    join(scratch, 'index.html'),
    `<!doctype html>
<meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0}</style><div id="root"></div>
<script type="module">
  import { installVirtualClock } from './kit/clock'
  window.captureClock = installVirtualClock({ fps: 60 })
  await import('./entry.tsx')
</script>`,
  )
  await writeFile(
    join(scratch, 'entry.tsx'),
    `import { createRoot } from 'react-dom/client'
import Chat from './examples/urouter'
createRoot(document.getElementById('root')).render(<Chat />)`,
  )
  server = await createServer({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    esbuild: { jsx: 'automatic' },
    optimizeDeps: {
      include: [
        'react',
        'react-dom/client',
        'react/jsx-runtime',
        'lucide-react',
      ],
    },
    server: { host: '127.0.0.1', port: 0, fs: { allow: [scratch, stageshow] } },
  })
  await server.listen()
  const url = server.resolvedUrls.local[0]
  browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: 'chrome' },
  )
  await render(browser, url, 840, 392, 'chat')
  await render(browser, url, 358, 352, 'chat-mobile')
  for (const name of [
    'chat.gif',
    'chat.png',
    'chat-mobile.gif',
    'chat-mobile.png',
  ]) {
    await cp(join(scratch, name), join(output, name))
  }
} finally {
  await browser?.close()
  await server?.close()
  await rm(scratch, { recursive: true, force: true })
}
