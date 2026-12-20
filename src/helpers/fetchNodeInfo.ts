import { major } from 'semver';

import { readJsonSync } from './readJson.ts';

import type { LtsInfo } from './types.ts';

interface IDataRow {
  version: string;
  date: string;
  lts: string | false;
  security: boolean;
}

interface IScheduleRow {
  lts?: string;
  end?: string;
}

const RELEASE_INDEX_URL = 'https://nodejs.org/download/release/index.json';
const RELEASE_SCHEDULE_URL = 'https://raw.githubusercontent.com/nodejs/Release/main/schedule.json';

const fetchJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(3000),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return (await response.json()) as T;
};

const isScheduleMap = (value: unknown): value is Record<string, IScheduleRow> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const activeLtsMajors = (
  ltsMajors: readonly number[],
  schedule: Record<string, IScheduleRow>,
  today: string
): number[] =>
  ltsMajors.filter((maj) => {
    const entry = schedule[`v${maj}`];

    return Boolean(entry?.lts && entry.end && entry.lts <= today && today <= entry.end);
  });

export const fetchNodeInfo = async (path: string): Promise<LtsInfo> => {
  const [indexResult, scheduleResult] = await Promise.allSettled([
    fetchJson<IDataRow[]>(RELEASE_INDEX_URL),
    fetchJson<unknown>(RELEASE_SCHEDULE_URL),
  ]);

  let data: IDataRow[];
  const formatData = (rawData: IDataRow[]): IDataRow[] =>
    rawData
      .filter((row) => row.lts && row.security)
      .toSorted((a: IDataRow, b: IDataRow) => (new Date(a.date) > new Date(b.date) ? 1 : -1));

  if (indexResult.status === 'fulfilled') {
    data = formatData(indexResult.value);
  } else {
    try {
      data = formatData(readJsonSync<IDataRow[]>(path));
    } catch {
      throw new Error(
        `Can't read '${RELEASE_INDEX_URL}' and no '${path}' found in the project root. Pass --no-lts to skip the LTS lookup.`
      );
    }
  }

  const ltsDictionary = data.reduce((acc: Record<number, string>, current: IDataRow) => {
    acc[major(current.version)] ??= current.version;

    return acc;
  }, {});

  const majorsDesc = Object.keys(ltsDictionary)
    .map(Number)
    .sort((a, b) => b - a);
  const schedule =
    scheduleResult.status === 'fulfilled' && isScheduleMap(scheduleResult.value)
      ? scheduleResult.value
      : null;
  const active = schedule
    ? activeLtsMajors(majorsDesc, schedule, new Date().toISOString().slice(0, 10))
    : [];
  const currentLtsKey = active[0] ?? majorsDesc[0];
  const maintainedLtsKey = active.length > 0 ? active.at(-1) : majorsDesc[1];

  return {
    currentLts: currentLtsKey === undefined ? '' : (ltsDictionary[currentLtsKey] ?? ''),
    maintainedLts: maintainedLtsKey === undefined ? '' : (ltsDictionary[maintainedLtsKey] ?? ''),
  };
};
