---
sidebar_label: 'JSON & JavaScript API'
sidebar_position: 4
title: 'Check Engine JSON report and JavaScript API'
description: 'The Check Engine --json report shape and the ESM functions checkEngine, findWorkspaces, fetchNodeInfo, buildReport and formatHuman.'
keywords: [check-engine api, checkEngine, json report, esm, typescript]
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
import { buildReport, checkEngine, findWorkspaces } from '@ladamczyk/check-engine';

const results = findWorkspaces(process.cwd(), ['packages/*']).map((path) => checkEngine(path));
console.log(buildReport(results, null).ok);
```

Also exported: `fetchNodeInfo`, `formatHuman`, the `cli` command object and the result types.
