---
sidebar_label: 'JSON & JavaScript API'
sidebar_position: 4
title: 'Check Engine JSON report and JavaScript API'
description: 'Inspect the Check Engine --json report schema and run engines.node checks in JavaScript or TypeScript with the ESM check, format and helper exports.'
keywords:
  - check-engine api
  - check-engine json
  - engines.node
  - json report
  - checkEngine
  - fetchNodeInfo
  - esm
  - typescript
---

# JSON report and JavaScript API

## What does the `--json` report contain?

Run `check-engine --json` to write a single JSON document to stdout while human-readable output stays on stderr. Add `--quiet` to suppress stderr when every workspace passes:

```bash
check-engine --json --quiet
```

```json
{
  "ok": true,
  "lts": {
    "currentLts": "v24.13.0",
    "maintainedLts": "v22.13.1"
  },
  "workspaces": [
    {
      "path": ".",
      "packageJsonPath": "package.json",
      "configured": "^22.22.2 || ^24.15.0 || >=26.0.0",
      "configuredFloor": "22.22.2",
      "floor": "20.19.0",
      "requirements": [
        {
          "name": "cac",
          "group": "dependencies",
          "range": ">=20.19.0"
        }
      ],
      "skipped": [
        {
          "name": "picocolors",
          "group": "dependencies",
          "reason": "no-engines",
          "range": null
        }
      ],
      "counts": {
        "checked": 1,
        "skipped": 1
      },
      "advisories": [],
      "status": "pass"
    }
  ]
}
```

`workspaces` is sorted by `path`. Each entry has `status` (`pass` or `fail`), `configured`, `configuredFloor`, `floor`, `requirements`, `skipped`, `counts` and `advisories`; a failure also has `reason` (`incompatible`, `invalid-engines` or `unreadable`), along with `conflicts` for `incompatible` or `message` for `invalid-engines` and `unreadable`. `lts` is `null` with `--no-lts`.

## How do I run Check Engine from JavaScript or TypeScript?

The package ships a typed ESM entry point (`@ladamczyk/check-engine`). Use `check()` and `format()` to run the same check in-process without spawning the CLI:

```ts
import { check, format } from '@ladamczyk/check-engine';

const report = await check({ include: ['dev'], lts: false });

report.ok; // false when any workspace fails
process.stdout.write(format(report)); // or format(report, true) for JSON
process.exitCode = report.ok ? 0 : 1;
```

`check()` runs the same check as the command on the current working directory (including workspaces from the root `package.json`) and resolves to the report described above. It never prints or sets `process.exitCode`. Both options in `ProjectCheckOptions` are optional:

- `include`: extra dependency groups, any of `'dev'`, `'peer'`, `'optional'`. Default: none.
- `lts`: look up the Node LTS releases for the advisory. Default: `true`.

`check()` rejects on an unknown `include` value, and when the LTS list or the root `package.json` cannot be loaded.

## How do I format a report or use the lower-level exports?

`format(report, json?)` renders the command's output for a `Report`:

- `format(report)` returns the human-readable text report (one line per workspace, plus any conflict tables, malformed-range warnings and LTS advisories).
- `format(report, true)` returns the formatted `--json` document with a trailing newline.

For the passing report above, `format(report)` returns:

```text
✔ .  ^22.22.2 || ^24.15.0 || >=26.0.0  (1 checked, 1 skipped)
```

The package also exports its lower-level building blocks and types:

- `checkEngine(packageJsonPath, options?)`: checks a single `package.json` file and returns a `WorkspaceResult`.
- `findWorkspaces(cwd, workspaces)`: expands workspace patterns (root first, then sorted).
- `fetchNodeInfo(path)`: fetches the current and oldest non-EOL maintained Node LTS versions from nodejs.org and the `nodejs/Release` schedule (3 s timeout each, in parallel), falling back to `path` for the release list and to the top two LTS majors if the schedule is unavailable.
- `buildReport(results, lts)`: builds the `{ ok, lts, workspaces }` report sorted by `path`.
- `formatHuman(results, opts?)`: renders workspace results as human-readable text; pass `{ quiet: true }` to return `''` when every workspace passes.
- `cli`: the `cac` command instance, along with the TypeScript types (`ProjectCheckOptions`, `CheckOptions`, `Report`, `WorkspaceResult`, `WorkspaceBase`, `Conflict`, `DependencyRequirement`, `SkippedDependency`, `LtsInfo`, `IncludeFlag` and `DependencyGroup`).
