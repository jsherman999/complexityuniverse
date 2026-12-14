// Start a local server at the repository root before running this script.
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
const root = process.env.URL || 'http://127.0.0.1:8080/'
const dir = process.env.FRAMES || 'renders'
const preview = process.argv.includes('--preview')
const fps = 24
const jobs = preview ? 1 : 3
const browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome', args: ['--disable-gpu'] })
try {
  await mkdir(dir, { recursive: true })
  await Promise.all(
    Array.from({ length: jobs }, async (_, i) => {
      const page = await browser.newPage()
      page.on('pageerror', console.error)
      await page.goto(new URL('film/', root).href)
      await page.waitForFunction(() => window.frame !== undefined)
      const frames = preview
        ? [3, 10, 15, 20, 24, 30, 35, 40, 44, 51]
        : Array.from({ length: fps * 54 }, (_, j) => j).filter((j) => j % jobs === i)
      for (const n of frames) {
        const data = await page.evaluate((t) => window.frame(t), preview ? n : n / fps)
        await writeFile(dir + '/' + String(n).padStart(4, '0') + '.jpg', Buffer.from(data, 'base64'))
        if (n % 120 === 0) console.log(n / fps + 's')
      }
    }),
  )
} finally {
  await browser.close()
}
