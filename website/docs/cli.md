---
sidebar_label: 'Command line'
sidebar_position: 2
title: 'Check Engine CLI options and exit codes'
description: 'Check Engine command-line options: extra dependency groups, skipping the Node LTS lookup, JSON output, quiet mode and the exit codes used in CI.'
keywords: [check-engine cli, include devDependencies, json report, exit codes, node lts]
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

## Node LTS lookup

The release list is fetched once per run from `https://nodejs.org/download/release/index.json` (3 s timeout). If that fails, `./node.json` in the project root is used. If neither works the run fails: save the list as `./node.json`, or pass `--no-lts`.

A workspace whose `engines.node` floor has a lower major than the maintained LTS gets an advisory line. It never changes the exit code.
