import { cac } from 'cac';

import { check, includeError } from './helpers/check.ts';
import { format, formatHuman } from './helpers/report.ts';

import type { IncludeFlag } from './helpers/types.ts';

export { check, type ProjectCheckOptions } from './helpers/check.ts';
export { checkEngine, type CheckOptions } from './helpers/checkEngine.ts';
export { fetchNodeInfo } from './helpers/fetchNodeInfo.ts';
export { findWorkspaces } from './helpers/findWorkspaces.ts';
export { buildReport, format, formatHuman } from './helpers/report.ts';
export type * from './helpers/types.ts';

export const cli = cac('check-engine');

cli
  .command('', 'Check Your engines.node config for project')
  .option('--include <list>', 'Also check dependency groups: dev, peer, optional (comma-separated)')
  .option('--no-lts', 'Skip the Node LTS lookup and its advisory')
  .option('--json', 'Write the report as JSON to stdout')
  .option('--quiet', 'Print nothing to stderr when every workspace passes')
  .action(async (options: { include?: string; lts?: boolean; json?: boolean; quiet?: boolean }) => {
    const include = options.include?.split(',') ?? [];
    const error = includeError(include);

    if (error !== null) {
      process.stderr.write(`${error}\n`);
      process.exitCode = 1;

      return;
    }

    const report = await check({ include: include as IncludeFlag[], lts: options.lts !== false });
    const text = options.quiet
      ? formatHuman(report.workspaces, { quiet: true })
      : formatHuman(report.workspaces);

    if (text !== '') {
      process.stderr.write(text);
    }

    if (options.json) {
      process.stdout.write(format(report, true));
    }

    if (!report.ok) {
      process.exitCode = 1;
    }
  });

cli.help();
