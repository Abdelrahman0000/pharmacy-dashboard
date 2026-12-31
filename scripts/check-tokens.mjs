import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const roots = ['src']
const violations = []
const physicalProperties = /(?:^|[;{\s])(left|right)\s*:/m
const hexColors = /#[\da-fA-F]{3,8}\b/

async function walk(directory) {
  let entries

  try {
    entries = await readdir(directory, { withFileTypes: true })
  } catch {
    return
  }

  for (const entry of entries) {
    const path = join(directory, entry.name)

    if (entry.isDirectory()) {
      await walk(path)
      continue
    }

    if (!entry.isFile() || !entry.name.endsWith('.module.css')) {
      continue
    }

    const content = await readFile(path, 'utf8')

    if (hexColors.test(content)) {
      violations.push(`${path}: literal hex color; use a token`)
    }

    if (physicalProperties.test(content)) {
      violations.push(`${path}: physical left/right property; use a logical property`)
    }
  }
}

for (const root of roots) {
  await walk(root)
}

if (violations.length > 0) {
  process.stderr.write(`${violations.join('\n')}\n`)
  process.exitCode = 1
} else {
  process.stdout.write('Token checks passed.\n')
}