import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, renameSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'

import { commitsSince, FULL_DAYS, sinceDate } from '../src/collect.mjs'
import { collectCommits } from '../src/git.mjs'
import { isCode } from '../src/lines.mjs'

test('source files are code; docs, config, data, generated and vendored files are not', () => {
  for (const path of ['a.ts', 'src/App.tsx', 'ios/Main.SWIFT', 'src/{old => new}/a.py', '{a.md => a.go}', 'old.txt => new.rs', '"src/caf\\303\\251.kt"', 'app/{ => ui}/x.css', 'types/index.d.ts']) assert.ok(isCode(path), path)
  for (const path of ['README.md', 'package-lock.json', 'data.csv', 'index.html', 'ci.yml', 'Makefile', '.ts', 'node_modules/x/a.js', 'ios/Pods/A.swift', 'dist/app.js', 'jquery.min.js', 'api_pb2.py', 'model.g.dart', 'a.py => a.md', '{src => vendor}/a.go', 'logo.svg']) assert.ok(!isCode(path), path)
})

function repoWith() {
  const root = mkdtempSync(join(tmpdir(), 'vibestreak-lines-'))
  const repo = join(root, 'a', 'repo')
  mkdirSync(repo, { recursive: true })
  writeFileSync(join(root, 'gitconfig'), '')
  const env = { ...process.env, GIT_CONFIG_GLOBAL: join(root, 'gitconfig') }
  const git = (...args) => execFileSync('git', ['-C', repo, '-c', 'user.email=me@x.dev', '-c', 'user.name=Me', ...args], { env }).toString()
  const write = (path, lines) => {
    mkdirSync(dirname(join(repo, path)), { recursive: true })
    writeFileSync(join(repo, path), Array.from({ length: lines }, (_, i) => `line ${i}\n`).join(''))
  }
  const commit = (ai = true) => {
    git('add', '-A')
    git('commit', '-q', '-m', ai ? 'x\n\nCo-Authored-By: Claude <noreply@anthropic.com>' : 'x')
  }
  git('init', '-q')
  return { root, repo, git, write, commit, env }
}
const collected = async roots => (await collectCommits({ emails: ['me@x.dev'], roots, since: '2020-01-01', salt: 's' })).commits
const totals = commits => commits.reduce((t, c) => [t[0] + (c.add ?? 0), t[1] + (c.del ?? 0)], [0, 0])

test('a commit carries the code lines it added and removed, and nothing else about the files', async () => {
  const { root, repo, write, commit } = repoWith()
  write('src/a.ts', 10)
  write('README.md', 500)
  commit()
  write('src/a.ts', 4)
  commit()
  // A move adds nothing.
  renameSync(join(repo, 'src/a.ts'), join(repo, 'src/b.ts'))
  commit()
  // Made without an agent: its lines count the same.
  write('src/c.ts', 7)
  commit(false)
  const commits = await collected([root])
  assert.equal(commits.length, 4)
  assert.deepEqual(totals(commits), [17, 6])
  assert.equal(commits.filter(c => !c.agent).length, 1)
  for (const c of commits) assert.deepEqual(Object.keys(c).sort(), ['add', 'agent', 'date', 'del', 'h'])
})

test('a shallow clone never counts the whole project as one commit; a full clone fills it in', async () => {
  const { root, repo, write, commit, env } = repoWith()
  write('a.ts', 100)
  commit()
  write('b.ts', 3)
  commit()
  const shallow = join(root, '0-shallow', 'repo')
  execFileSync('git', ['clone', '-q', '--depth', '1', `file://${repo}`, shallow], { env })
  const alone = await collected([join(root, '0-shallow')])
  assert.equal(alone.length, 1)
  assert.ok(!('add' in alone[0]))
  assert.deepEqual(totals(await collected([root])), [103, 0])
})

test('a year of commits goes again once after updating, then the usual week, or back to the last sync that sent lines', () => {
  const week = sinceDate(7)
  assert.equal(commitsSince({}, week), sinceDate(FULL_DAYS))
  assert.equal(commitsSince({ allLinesSent: week }, week), week)
  // 0.4.0 sent AI commits' lines only: the rest go once more.
  assert.equal(commitsSince({ linesSent: week }, week), sinceDate(FULL_DAYS))
  // An older CLI in the background sent three weeks of commits without lines.
  assert.equal(commitsSince({ allLinesSent: sinceDate(21) }, week), sinceDate(21))
  // --full, or a day of the person's own, reaches at least as far.
  assert.equal(commitsSince({ allLinesSent: week }, sinceDate(FULL_DAYS)), sinceDate(FULL_DAYS))
})
