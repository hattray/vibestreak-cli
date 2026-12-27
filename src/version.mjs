import { readFileSync } from 'node:fs'

export const VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version

// Release versions only (x.y.z): negative when a is older than b.
export function compareVersions(a, b) {
  const pa = String(a).split('.').map(Number)
  const pb = String(b).split('.').map(Number)
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0)
  return 0
}

// What to say when the server knows of a newer CLI; nothing otherwise. The
// command stands on a line of its own, to be seen and copied. With autosync
// on, it also moves the background jobs to the new version.
export function updateNotice(cli, { brand = 'vibestreak', autosync = false, current = VERSION } = {}) {
  if (!cli?.latest || compareVersions(current, cli.latest) >= 0) return undefined
  return [
    `Update available: ${brand} ${cli.latest} (this is ${current}).`,
    autosync ? 'Background syncs stay on the old version until you run, once:' : 'Run it, and keep your profile current in the background, with:',
    `    ${updateCommand(brand)}`,
  ].join('\n')
}

export const updateCommand = brand => `npx ${brand}@latest autosync on`

// Whether a background sync should say a newer CLI is out: nobody reads its
// log. Once per release, and never to someone who turned the nudge off.
export const shouldTellUpdate = (cli, config, current = VERSION) =>
  !!cli?.latest && compareVersions(current, cli.latest) < 0 && config.nudge !== false && config.lastUpdateTold !== cli.latest
