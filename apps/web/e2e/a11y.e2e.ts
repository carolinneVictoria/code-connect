import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Mesmas tags de src/test/axe.ts, agora com navegador real (inclui color-contrast).
const WCAG_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const pages = ['/login', '/cadastro']
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 375, height: 812 },
]

for (const path of pages) {
  for (const vp of viewports) {
    test(`a11y WCAG AA ${path} (${vp.name})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA_TAGS).analyze()
      expect(
        violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target.join(' ')) })),
      ).toEqual([])
    })
  }
}
