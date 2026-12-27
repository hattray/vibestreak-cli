# Changelog

Any version runs with `npx vibestreak@<version>`; `npx vibestreak@latest autosync on`
moves the background sync to the newest one.

## 0.4.1 (2026-12-27)

- Your total work counts, with AI or without: every commit now sends how many
  lines of code it added and removed, not only those made with an AI agent. As
  before, only the two numbers leave your machine. The first sync after updating
  reads a year of commits once to fill in the past.
- `me`, `profile` and `board` show all commits, the heatmap marks every day you
  committed, and a day with any commit keeps a streak alive. `board commits` ranks
  by commits (`board shipped` still works).

## 0.4.0 (2026-12-27)

- Lines of code: each commit made with an AI agent now also sends how many
  lines it added and removed, for your profile and Wrapped (never ranked). Source
  files only: docs, config, data, HTML, and generated or vendored code are left
  out. The counts come from git on your machine; no file name or type is sent.
  The first sync after updating reads a year of commits once to fill in the past.
- Updates are harder to miss: the notice puts its command on a line of its own,
  and a background sync says once per release, in a notification, that a newer
  version is out (not if you turned the nudge off). Nothing updates by itself.
- `autosync on` also syncs right away.
- Claude Code: a first sync (or `--full`) no longer runs out of memory on
  gigabytes of history. Counts are unchanged.

## 0.3.7 (2026-11-05)

- A settings folder copied to a new computer (Migration Assistant, a backup
  restore) no longer shares its machine id with the old computer. Both used
  to sync as one machine at the same minutes, overwriting each other's days
  and refusing every other sync. The CLI now sends a hash of the computer's
  own id; a computer found using another's machine id takes one of its own and
  sends only what happened since the copy.

## 0.3.6 (2026-10-26)

- Codex: messages are counted again for Codex versions that log no message
  events (only tool calls and token counts), where earlier versions counted
  none. Your active days were never affected.

## 0.3.5 (2026-10-26)

- The site moved to https://vibestreak.dev, and new machines link there by default.
  Machines set up earlier keep syncing to the old address, which still works;
  `vibestreak login --server https://vibestreak.dev` moves one.

## 0.3.4 (2026-10-25)

- The source is public: https://github.com/hattray/vibestreak-cli. The npm
  page now links to it and to its issue tracker.
- No change to what the CLI does or sends.

## 0.3.3 (2026-10-25)

- `vibestreak board all` shows consistency as the share of days active since
  each person's first (over at least 90 days), as the website does, with a
  line saying how it's counted.

## 0.3.2 (2026-10-25)

- Linking says up front that your profile is public (and how to hide it), and
  that linking means agreeing to the Terms and Privacy policy.
- If the server ever stops accepting this version, the background sync shows
  a notification (once a day) with the command that updates it, instead of
  failing quietly while your streak runs out.

## 0.3.1 (2026-10-25)

- `vibestreak --version` (or `-v`), and the version in `help` and `status`.
- Says when a newer version is out: after `vibestreak`, `sync` and in `status`.
- Sends its version with each sync. Settings shows each machine's version, and
  the server can turn away versions too old to count correctly, with the
  command that updates them.

## 0.3.0 (2026-10-25)

- First run: plain `npx vibestreak` signs in through the browser (no token to
  copy), syncs, and offers background sync and the evening nudge.
- `vibestreak setup [--token <t>]`: all of that with the defaults and no
  questions; commit addresses come from git config.
- `vibestreak login` signs in through the browser; `--token` still works.
- `vibestreak pause [1h|3d|tomorrow]` and `resume`: the background syncs and
  nudge skip their runs for up to 7 days, and nothing is lost.

## 0.2.0 (2026-10-25)

- `vibestreak` shows a dashboard: streak, level, a 12-week heatmap and your rank.
- `vibestreak me`, `profile <handle>`, `board`, `today` in the terminal.
- Syncs after the first one send only the last 7 days: about 3 seconds.

## 0.1.2 (2026-10-25)

- `vibestreak nudge at <time>`: when the evening streak check runs (17:00 to
  23:30; 20:30 by default).

## 0.1.1 (2026-10-25)

- `vibestreak status`; plain `vibestreak nudge` shows the nudge's status.
- The evening job runs `nudge run` (older schedules keep working).

## 0.1.0 (2026-10-25)

- First release: reads Claude Code, Codex, Cursor, Copilot (CLI and VS Code),
  Gemini CLI, Antigravity and OpenCode history and git; syncs daily totals.
- Background sync on macOS (launchd), Linux (systemd or cron) and Windows
  (Task Scheduler), with the evening streak nudge.
