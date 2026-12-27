import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

test('a history far bigger than memory is read: no id kept from a line keeps the line', () => {
  const root = mkdtempSync(join(tmpdir(), 'vibestreak-memory-'))
  mkdirSync(join(root, 'p'))
  const text = 'x'.repeat(200_000)
  const row = i =>
    `{"type":"assistant","uuid":"00000000-0000-4000-8000-${String(i).padStart(12, '0')}","sessionId":"session-number-${i}","requestId":"req_number_${i}","timestamp":"2026-10-24T12:00:00Z","model":"claude-opus-5-5","text":"${text}"}`
  // 120 MB of transcript, a 48 MB heap.
  for (let f = 0; f < 6; f++) writeFileSync(join(root, 'p', `${f}.jsonl`), Array.from({ length: 100 }, (_, i) => row(f * 100 + i)).join('\n'))
  const script = `import { collectClaude } from ${JSON.stringify(new URL('../src/claude.mjs', import.meta.url).href)}; console.log((await collectClaude({ root: ${JSON.stringify(root)} }))[0].messages)`
  const out = execFileSync(process.execPath, ['--max-old-space-size=48', '--input-type=module', '-e', script], { stdio: ['ignore', 'pipe', 'ignore'] })
  assert.equal(out.toString().trim(), '600')
})
