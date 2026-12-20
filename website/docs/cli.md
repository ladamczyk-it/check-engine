---
sidebar_label: 'Command line'
sidebar_position: 2
title: 'Check Engine CLI options and exit codes'
description: 'Check Engine CLI options (--include, --no-lts, --json, --quiet), CI exit codes, and how the Node LTS lookup and offline ./node.json fallback work.'
keywords:
  - check-engine cli
  - engines.node cli
  - include devDependencies
  - node lts lookup
  - node.json
  - json report
  - exit codes
---

# Command-line options and exit codes

```bash
check-engine [options]
```

| Option             | Effect                                                                       |
| ------------------ | ---------------------------------------------------------------------------- |
| `--include <list>` | Also check `dev`, `peer` and `optional` dependencies (comma-separated).      |
| `--no-lts`         | Skip the Node LTS lookup and its advisory.                                   |
| `--json`           | Write the report to stdout as JSON. The human report stays on stderr.        |
| `--quiet`          | Print nothing to stderr when every workspace passes. Failures print in full. |
| `-h`, `--help`     | Show usage.                                                                  |

An unknown `--include` value prints an error and exits `1` without checking anything.

## Exit codes

- `0`: every workspace passed. A missing `engines.node` is a warning, unless dependency requirements contradict each other.
- `1`: a workspace is incompatible, has an invalid `engines.node`, or its `package.json` cannot be read; or the arguments are invalid; or the LTS list could not be loaded.

## How does the Node LTS lookup work?

Unless `--no-lts` is passed, Check Engine fetches the Node release list from `https://nodejs.org/download/release/index.json` alongside the `nodejs/Release` schedule at `https://raw.githubusercontent.com/nodejs/Release/main/schedule.json` once per run in parallel (3 s timeout each).

Using the schedule keeps all non-EOL LTS majors recognized during overlap windows: `currentLts` is the highest active LTS major, and `maintainedLts` is the oldest non-EOL LTS major. If the schedule is unreachable, invalid, or has no active match, Check Engine falls back to the top two LTS majors from the release list.

If `index.json` is unreachable, `./node.json` in the project root is used instead. If neither release source works, the run exits `1` with instructions: save `https://nodejs.org/download/release/index.json` as `./node.json`, or pass `--no-lts`.

A workspace whose `engines.node` floor has a lower major than the maintained LTS gets an advisory line on stderr. The advisory never changes the exit code:

```bash
check-engine
```

```text
✔ .  >=20.19.0  (1 checked, 1 skipped)
  ⚠ engines.node floor 20.19.0 is below the maintained LTS (v22)
```

Pass `--no-lts` to skip both requests and omit the advisory:

```bash
check-engine --no-lts
```

```text
✔ .  >=20.19.0  (1 checked, 1 skipped)
```
