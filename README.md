# @ladamczyk/check-engine

![GitHub Actions Workflow Status](https://img.shields.io/github/actions/workflow/status/ladamczyk-it/check-engine/main.yml?logo=github&style=for-the-badge)
![Docusaurus Build Status](https://img.shields.io/badge/dynamic/xml?url=https%3A%2F%2Fwp.hapi.ovh%2Fapi%2Fbadges%2Fladamczyk-it%2Fcheck-engine%2Fcc.xml&query=%2FProjects%2FProject%2F%40lastBuildStatus&style=for-the-badge&logo=docusaurus&label=Docs)
![NPM Downloads](https://img.shields.io/npm/dm/%40ladamczyk%2Fcheck-engine?logo=npm&style=for-the-badge)

![NPM Version](https://img.shields.io/npm/v/%40ladamczyk%2Fcheck-engine?label=NPM%20version)
![NPM Unpacked Size](https://img.shields.io/npm/unpacked-size/%40ladamczyk%2Fcheck-engine?label=Size)
![NPM License](https://img.shields.io/npm/l/%40ladamczyk%2Fcheck-engine?label=License&color=blue)

[![Homepage](https://img.shields.io/github/package-json/homepage/ladamczyk-it/check-engine?label=Homepage&color=orange&style=plastic)](https://check-engine.adamczyk.ovh/)
[![Author](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fladamczyk-it%2Fcheck-engine%2Frefs%2Fheads%2Fmain%2Fpackage.json&query=%24.author.name&label=Author&color=orange&style=plastic)](https://adamczyk.ovh/)

## Rationale

To catch Node version mismatches before they cause runtime failures, **check-engine** validates that a package's own `engines.node` field is actually compatible with the `engines.node` requirements declared by its dependencies — and does so across every workspace in a monorepo, not just the root. It also reports the current and maintained Node LTS versions on each run for reference.

## Available options

Run `check-engine` from the project root — no configuration file is required. Run `check-engine --help` or `check-engine -h` to print CLI help.

- `--include <list>` — also check these dependency groups, comma-separated: `dev` (`devDependencies`), `peer` (`peerDependencies`), `optional` (`optionalDependencies`). Any other value prints a one-line error to stderr and exits `1` without checking anything. A package listed in several groups is checked once (precedence: `dependencies`, `devDependencies`, `peerDependencies`, `optionalDependencies`).
- `--no-lts` — skip the Node LTS lookup and its advisory.
- `--json` — also write the report to stdout as one JSON document, `{ ok, lts, workspaces }` (`workspaces` sorted by `path`, `lts` is `null` with `--no-lts`). Human text stays on stderr.
- `--quiet` — print nothing to stderr when every workspace passes (warnings and advisories included); failures still print in full. Combined with `--json`, the JSON document is still written.

## What it checks

For each `package.json` in scope:

1. Reads the package's own `engines.node` value (warns in yellow if missing; does not fail).
2. Collects `engines.node` from `dependencies` (falls back to `devDependencies` when `dependencies` is empty), plus any groups requested via `--include`.
3. Compares the configured range against the collected dependency requirements. An exact version must satisfy every dependency range; a ranged `engines.node` must be a subset of every dependency range.
4. Prints the report to stderr and exits with code `1` once at the end if any workspace fails (incompatible, invalid `engines.node`, or unreadable `package.json`).

### Monorepo support

Workspaces are discovered automatically from the root `package.json` `workspaces` field (array or `{ packages }` form, supporting `!` exclusions). Patterns with glob characters (`*?[]{}()`) are expanded with `fs.globSync`; literal paths are checked directly and reported unreadable if missing.

### Node LTS advisory

Unless `--no-lts` is passed, the Node release list is fetched once per run from `https://nodejs.org/download/release/index.json` alongside `https://raw.githubusercontent.com/nodejs/Release/main/schedule.json` (3s timeout each) so all non-EOL LTS majors stay recognized during overlap windows (falling back to the top two LTS majors if the schedule is unreachable). When `index.json` is unreachable, `./node.json` in the project root is used instead; if neither works, the run fails with instructions. Offline? Download `https://nodejs.org/download/release/index.json` to `./node.json` in the project root, or pass `--no-lts`.

A workspace whose `engines.node` floor has a lower major than the maintained LTS gets a yellow `⚠` advisory line. The advisory never changes the result or the exit code.

## JavaScript API

ESM, typed. `check()` runs the same check on the current working directory and resolves to the `--json` document (`{ ok, lts, workspaces }`); it never prints or sets the exit code.

```js
import { check, format } from '@ladamczyk/check-engine';

const report = await check({ include: ['dev'], lts: false });

report.ok; // false when any workspace fails
process.stdout.write(format(report)); // or format(report, true) for JSON
process.exitCode = report.ok ? 0 : 1;
```

Both options are optional: `include` (`'dev'`, `'peer'`, `'optional'`; default none) and `lts` (default `true`). `check()` rejects on an unknown `include` value, when the LTS list can't be loaded, or when the root `package.json` contains invalid JSON. A missing root `package.json` (when none is found up the directory tree) does not reject; it returns `ok: false` with `reason: 'unreadable'` for the root workspace.

## Integration

Add it to `package.json` scripts for CI or a pre-push hook (for example via `@ladamczyk/qoq-cli`):

```json
"scripts": {
  "check:engine": "check-engine"
}
```

See the full documentation at [check-engine.adamczyk.ovh/docs](https://check-engine.adamczyk.ovh/docs/).
