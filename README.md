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

CLI has its own documentation just run `check-engine -help` or `check-engine -h`. Pass `--json` for a machine-readable report on stdout.

## JavaScript API

```js
import { check, format } from '@ladamczyk/check-engine';

const report = await check();

process.stdout.write(format(report));
process.exitCode = report.ok ? 0 : 1;
```

See the full documentation at [check-engine.adamczyk.ovh/docs](https://check-engine.adamczyk.ovh/docs/).
