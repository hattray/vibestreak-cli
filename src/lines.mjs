import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// Lines of code a commit added and removed, from git's own counts. Only the
// two totals are kept: a file's name is read here to tell code from docs,
// data and generated files, and goes no further.

// Source files. Docs, config, data and markup exports (Markdown, JSON, YAML,
// XML, HTML, CSV, SVG, notebooks) aren't code here: they are long, often
// generated, and would drown the rest.
const CODE = new Set(
  `js jsx mjs cjs ts tsx mts cts vue svelte astro css scss sass less
   py pyi rb erb php ejs hbs pug java kt kts scala groovy clj cljs cljc
   swift m mm c h cc cpp cxx hh hpp cs fs vb go rs zig nim dart lua r jl
   ex exs erl hs ml mli elm pl pm lisp el scm rkt pas f90 gd sol
   sh bash zsh fish ps1 bat sql graphql gql proto prisma tf
   glsl hlsl wgsl metal vert frag cu cuh asm s sv vhd`.split(/\s+/),
)
// Folders of other people's or generated code.
const SKIP_DIRS = new Set(['node_modules', 'bower_components', 'vendor', 'third_party', 'pods', 'carthage', 'dist', 'build', '.next', '.nuxt', 'deriveddata', 'generated', '__generated__', '__snapshots__', 'coverage', 'site-packages', 'venv', '.venv'])
const GENERATED = /\.min\.(js|css)$|\.bundle\.js$|\.generated\.|\.pb\.|_pb2(_grpc)?\.pyi?$|\.(g|freezed)\.dart$|\.designer\.cs$/

// The path a file has after the commit: numstat writes a rename as
// `src/{old => new}/a.ts` or `old.ts => new.ts`, and quotes unusual names.
const pathAfter = path =>
  path
    .replace(/^"|"$/g, '')
    .replace(/\{.*? => (.*?)\}/, '$1')
    .replace(/^.* => /, '')

export function isCode(path) {
  const parts = pathAfter(path).toLowerCase().split('/')
  const name = parts.pop()
  const dot = name.lastIndexOf('.')
  return dot > 0 && CODE.has(name.slice(dot + 1)) && !GENERATED.test(name) && !parts.some(p => SKIP_DIRS.has(p))
}

// `git log --numstat` for just the commits asked for: added, removed, path
// per file ("-" for a binary file), nothing for a merge.
const numstat = (repo, shas) =>
  new Promise((resolve, reject) => {
    const child = execFile(
      'git',
      ['-C', repo, 'log', '--no-walk=unsorted', '--stdin', '--numstat', '-M', '--no-ext-diff', '--no-textconv', '--format=%x1e%H'],
      // A partial clone would download every old file to count its lines: leave those uncounted.
      { maxBuffer: 256 * 1024 * 1024, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } },
      (error, stdout) => (error ? reject(error) : resolve(stdout)),
    )
    child.stdin.on('error', () => {}) // git gone before reading: the callback has the reason.
    child.stdin.end(`${shas.join('\n')}\n`)
  })

// sha → { add, del } for the commits of one repo that can be counted.
export async function codeLines(repo, shas) {
  const lines = new Map()
  // The oldest commit of a shallow clone looks like it added the whole project.
  const cut = new Set((await readFile(join(repo, '.git', 'shallow'), 'utf8').catch(() => '')).split(/\s+/))
  const wanted = shas.filter(sha => !cut.has(sha))
  if (!wanted.length) return lines
  let out
  try {
    out = await numstat(repo, wanted)
  } catch {
    return lines
  }
  for (const record of out.split('\x1e')) {
    const [sha, ...files] = record.trim().split('\n')
    if (!sha) continue
    let add = 0
    let del = 0
    for (const file of files) {
      const [, a, d, path] = /^(\d+)\t(\d+)\t(.+)$/.exec(file) ?? []
      if (!path || !isCode(path)) continue
      add += Number(a)
      del += Number(d)
    }
    lines.set(sha, { add, del })
  }
  return lines
}
