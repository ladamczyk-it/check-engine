---
sidebar_label: 'JSON & JavaScript API'
sidebar_position: 4
title: 'Check Engine JSON report and JavaScript API'
description: 'The Check Engine --json report shape and the ESM functions check and format with their building blocks.'
keywords: [check-engine api, check, checkEngine, json report, esm, typescript]
---

# JSON report and JavaScript API

## `--json`

```json
{ "ok": true, "lts": { "currentLts": "v24.13.0", "maintainedLts": "v22.13.1" }, "workspaces": [] }
```

`workspaces` is sorted by `path`. Each entry has `status` (`pass` or `fail`), `configured`, `floor`, `requirements`, `skipped`, `counts` and `advisories`; a failure also has `reason` (`incompatible`, `invalid-engines` or `unreadable`). `lts` is `null` with `--no-lts`.

## JavaScript API

The package ships a typed ESM entry point. It is not in the npm release `7.8.1`, which is the command only; it arrives with the next release.

```ts
import { check, format } from '@ladamczyk/check-engine';

const report = await check({ include: ['dev'], lts: false });

report.ok; // false when any workspace fails
process.stdout.write(format(report)); // or format(report, true) for JSON
```

`check()` runs the same check as the command on the current working directory and resolves to the report described above. It never prints or sets the exit code. Both options are optional:

- `include`: extra dependency groups, any of `'dev'`, `'peer'`, `'optional'`. Default: none.
- `lts`: look up the Node LTS releases for the advisory. Default: `true`.

It rejects on an unknown `include` value, and when the LTS list or the root `package.json` can't be loaded.

Also exported: the building blocks `checkEngine`, `findWorkspaces`, `fetchNodeInfo`, `buildReport` and `formatHuman`, the `cli` command object and the types.
