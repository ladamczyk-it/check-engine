---
sidebar_label: 'What it checks'
sidebar_position: 3
title: 'How Check Engine compares engines.node ranges'
description: 'How Check Engine reads dependency engines.node ranges, decides compatibility, computes the required floor and discovers monorepo workspaces.'
keywords: [engines.node range, semver subset, npm workspaces, required node version, dependencies]
---

# What Check Engine checks

For each `package.json` in scope:

1. Reads its own `engines.node`.
2. Reads `engines.node` from every installed entry in `dependencies`, or from `devDependencies` when `dependencies` is empty. `--include` adds more groups. A name listed in several groups is checked once.
3. Compares the two. An exact version must satisfy each dependency range; a range must be a subset of each one.
4. On failure, lists the conflicting dependencies and the lowest version that satisfies all of them.

Dependencies that are not installed or declare no `engines.node` are counted as skipped. A malformed range is skipped with a warning. Install your dependencies before running the check.

## Monorepos

Workspaces come from the root `package.json` `workspaces` field, including glob and `!` exclusion patterns. The root is checked first, then each workspace, and the command exits once at the end.
