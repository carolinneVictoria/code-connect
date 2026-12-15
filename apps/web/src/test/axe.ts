import { configureAxe } from 'vitest-axe'

// WCAG 2.x nível AA (inclui A). `color-contrast` fica fora porque o jsdom não calcula
// layout/estilos: contraste é verificado no navegador real em e2e/a11y.e2e.ts.
export const WCAG_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

export const axe = configureAxe({
  runOnly: { type: 'tag', values: WCAG_AA_TAGS },
  rules: { 'color-contrast': { enabled: false } },
})
