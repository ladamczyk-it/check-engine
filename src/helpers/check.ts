import { getPackageJson } from '@ladamczyk/qoq-utils';

import { checkEngine } from './checkEngine.ts';
import { fetchNodeInfo } from './fetchNodeInfo.ts';
import { findWorkspaces } from './findWorkspaces.ts';
import { buildReport } from './report.ts';

import type { IncludeFlag, Report } from './types.ts';

const INCLUDE_FLAGS: readonly IncludeFlag[] = ['dev', 'peer', 'optional'];

export const includeError = (include: readonly string[]): string | null => {
  const bad = include.find((value) => !INCLUDE_FLAGS.includes(value as IncludeFlag));

  return bad === undefined
    ? null
    : `Unknown --include value "${bad}"; allowed: ${INCLUDE_FLAGS.join(', ')}`;
};

// eslint-disable-next-line @typescript-eslint/naming-convention -- matches CheckOptions
export interface ProjectCheckOptions {
  /** Extra dependency groups to check. */
  include?: readonly IncludeFlag[];
  /** Look up the Node LTS releases for the advisory. Default: true. */
  lts?: boolean;
}

/** Checks the project in the current working directory, workspaces included. Never prints or exits. */
export const check = async (options: ProjectCheckOptions = {}): Promise<Report> => {
  const include = options.include ?? [];
  const error = includeError(include);

  if (error !== null) {
    throw new Error(error);
  }

  const lts = options.lts === false ? null : await fetchNodeInfo('./node.json');
  const results = findWorkspaces(process.cwd(), getPackageJson()?.workspaces).map((path) =>
    checkEngine(path, { include, lts })
  );

  return buildReport(results, lts);
};
