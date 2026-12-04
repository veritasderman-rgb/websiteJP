import { Source_Serif_4, Inter } from 'next/font/google'

/**
 * Písma osobního rozcestníku (design „Lázeňský deník“): Source Serif 4 + Inter.
 * Zbytek webu (fotosekce) jede dál na Playfair + DM Sans.
 * latin-ext je kvůli české diakritice povinný.
 */

export const sourceSerif = Source_Serif_4({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-source-serif',
  display: 'swap',
})

export const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
})

export const uvodFontVariables = [sourceSerif.variable, inter.variable].join(' ')
