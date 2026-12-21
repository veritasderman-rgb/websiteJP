#!/usr/bin/env node
// Kontrola médií: každý odkaz začínající /media/ v src/ a content/ musí
// odpovídat souboru v public/media/. Chybějící soubory vypíše a skončí s kódem 1.

import { readdir, readFile, stat } from 'node:fs/promises'
import { join, relative, resolve, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const SCAN_DIRS = ['src', 'content']
const PUBLIC_DIR = join(ROOT, 'public')
const EXTENSIONS = new Set(['.ts', '.tsx', '.yaml', '.yml', '.json'])

// Odkaz na médium: /media/ a pak znaky cesty. Konec odkazu je uvozovka,
// závorka, mezera, šablonový znak apod.; query a fragment se odřezávají.
// Začátek interpolace `${` se bere jako součást odkazu, aby šlo dynamickou cestu poznat.
const MEDIA_REF = /(?<![\w/.])\/media\/(?:\$\{|[^\s"'`<>(){}\[\],;\\])*/g

async function walk(dir) {
  const out = []
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return out
  }
  for (const entry of entries) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...(await walk(full)))
    } else if (EXTENSIONS.has(extname(entry.name))) {
      out.push(full)
    }
  }
  return out
}

function normalizeRef(raw) {
  // Odřízne query string, fragment a koncovou interpunkci.
  let ref = raw.split(/[?#]/)[0]
  ref = ref.replace(/[.:]+$/, '')
  return ref
}

async function exists(path) {
  try {
    const s = await stat(path)
    return s.isFile()
  } catch {
    return false
  }
}

async function main() {
  const files = []
  for (const dir of SCAN_DIRS) {
    files.push(...(await walk(join(ROOT, dir))))
  }

  const refs = new Map() // odkaz -> Set(soubory, kde je použit)
  let total = 0
  let dynamic = 0

  for (const file of files) {
    const text = await readFile(file, 'utf8')
    for (const match of text.matchAll(MEDIA_REF)) {
      const ref = normalizeRef(match[0])
      // Dynamicky skládané cesty (např. `/media/${slug}.webp`) nejdou
      // ověřit statickou analýzou; počítají se zvlášť.
      if (ref.includes('${')) {
        dynamic++
        continue
      }
      total++
      if (!refs.has(ref)) refs.set(ref, new Set())
      refs.get(ref).add(relative(ROOT, file))
    }
  }

  const missing = []
  for (const [ref, sources] of refs) {
    const target = join(PUBLIC_DIR, ref)
    if (!(await exists(target))) {
      missing.push({ ref, sources: [...sources] })
    }
  }

  if (missing.length > 0) {
    console.error(`Chybějící média (${missing.length}):`)
    for (const { ref, sources } of missing) {
      console.error(`  ${ref}`)
      for (const s of sources) console.error(`    použito v: ${s}`)
    }
    process.exit(1)
  }

  console.log(
    `Média OK: ${total} odkazů (${refs.size} unikátních) ověřeno v public/media/` +
      (dynamic ? `; ${dynamic} dynamických odkazů přeskočeno` : ''),
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
