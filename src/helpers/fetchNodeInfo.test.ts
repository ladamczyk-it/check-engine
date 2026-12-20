import { afterEach, describe, it, expect, vi } from 'vitest';

import { fetchNodeInfo } from './fetchNodeInfo.ts';
import { readJsonSync } from './readJson.ts';

vi.mock('./readJson.ts', () => ({
  readJsonSync: vi.fn(),
}));

const releaseIndex = [
  { version: 'v20.1.0', date: '2023-05-01', lts: 'Iron', security: true },
  { version: 'v20.2.0', date: '2023-06-01', lts: 'Iron', security: true },
  { version: 'v18.1.0', date: '2022-05-01', lts: 'Hydrogen', security: true },
  { version: 'v16.0.0', date: '2021-01-01', lts: false, security: true },
  { version: 'v19.0.0', date: '2022-11-01', lts: 'NotSecure', security: false },
];

const overlapReleaseIndex = [
  { version: 'v26.13.1', date: '2026-11-01', lts: 'Lithium', security: true },
  { version: 'v24.13.0', date: '2025-11-01', lts: 'Krypton', security: true },
  { version: 'v22.13.1', date: '2024-11-01', lts: 'Jod', security: true },
  { version: 'v20.11.1', date: '2023-11-01', lts: 'Iron', security: true },
];

const overlapSchedule = {
  v26: { lts: '2026-10-28', end: '2029-04-30' },
  v24: { lts: '2025-10-28', end: '2028-04-30' },
  v22: { lts: '2024-10-29', end: '2027-04-30' },
  v20: { lts: '2023-10-24', end: '2026-04-30' },
};

const mockFetchByUrl = (
  indexResponse: () => Promise<unknown>,
  scheduleResponse: () => Promise<unknown>
): ReturnType<typeof vi.fn> =>
  vi.fn((url: string) => (url.includes('schedule.json') ? scheduleResponse() : indexResponse()));

describe('fetchNodeInfo', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('derives the two highest active LTS majors from the network response when schedule is unavailable', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetchByUrl(
        () => Promise.resolve({ ok: true, json: () => Promise.resolve(releaseIndex) }),
        () => Promise.reject(new Error('schedule unavailable'))
      )
    );

    await expect(fetchNodeInfo('./node.json')).resolves.toStrictEqual({
      currentLts: 'v20.1.0',
      maintainedLts: 'v18.1.0',
    });
    expect(readJsonSync).not.toHaveBeenCalled();
  });

  it('keeps all non-EOL LTS majors during a 3-way overlap window', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T12:00:00Z'));
    vi.stubGlobal(
      'fetch',
      mockFetchByUrl(
        () => Promise.resolve({ ok: true, json: () => Promise.resolve(overlapReleaseIndex) }),
        () => Promise.resolve({ ok: true, json: () => Promise.resolve(overlapSchedule) })
      )
    );

    await expect(fetchNodeInfo('./node.json')).resolves.toStrictEqual({
      currentLts: 'v26.13.1',
      maintainedLts: 'v22.13.1',
    });
  });

  it('keeps the oldest LTS major through its exact EOL date', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-04-30T23:59:59Z'));
    vi.stubGlobal(
      'fetch',
      mockFetchByUrl(
        () => Promise.resolve({ ok: true, json: () => Promise.resolve(overlapReleaseIndex) }),
        () => Promise.resolve({ ok: true, json: () => Promise.resolve(overlapSchedule) })
      )
    );

    await expect(fetchNodeInfo('./node.json')).resolves.toStrictEqual({
      currentLts: 'v26.13.1',
      maintainedLts: 'v22.13.1',
    });
  });

  it('drops the oldest LTS major after its EOL date passes', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-05-01T00:00:00Z'));
    vi.stubGlobal(
      'fetch',
      mockFetchByUrl(
        () => Promise.resolve({ ok: true, json: () => Promise.resolve(overlapReleaseIndex) }),
        () => Promise.resolve({ ok: true, json: () => Promise.resolve(overlapSchedule) })
      )
    );

    await expect(fetchNodeInfo('./node.json')).resolves.toStrictEqual({
      currentLts: 'v26.13.1',
      maintainedLts: 'v24.13.0',
    });
  });

  it('excludes a major before its scheduled LTS start date', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-20T12:00:00Z'));
    vi.stubGlobal(
      'fetch',
      mockFetchByUrl(
        () => Promise.resolve({ ok: true, json: () => Promise.resolve(overlapReleaseIndex) }),
        () => Promise.resolve({ ok: true, json: () => Promise.resolve(overlapSchedule) })
      )
    );

    await expect(fetchNodeInfo('./node.json')).resolves.toStrictEqual({
      currentLts: 'v24.13.0',
      maintainedLts: 'v22.13.1',
    });
  });

  it('falls back to the top two majors when the schedule has no active match', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2035-01-01T00:00:00Z'));
    vi.stubGlobal(
      'fetch',
      mockFetchByUrl(
        () => Promise.resolve({ ok: true, json: () => Promise.resolve(overlapReleaseIndex) }),
        () => Promise.resolve({ ok: true, json: () => Promise.resolve(overlapSchedule) })
      )
    );

    await expect(fetchNodeInfo('./node.json')).resolves.toStrictEqual({
      currentLts: 'v26.13.1',
      maintainedLts: 'v24.13.0',
    });
  });

  it('falls back to the top two majors when the schedule response is not an object map', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(overlapReleaseIndex) })
    );

    await expect(fetchNodeInfo('./node.json')).resolves.toStrictEqual({
      currentLts: 'v26.13.1',
      maintainedLts: 'v24.13.0',
    });
  });

  it('falls back to the local snapshot when the fetch fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    vi.mocked(readJsonSync).mockReturnValue(releaseIndex);

    await expect(fetchNodeInfo('./node.json')).resolves.toStrictEqual({
      currentLts: 'v20.1.0',
      maintainedLts: 'v18.1.0',
    });
    expect(readJsonSync).toHaveBeenCalledWith('./node.json');
  });

  it('calls fetch with an AbortSignal', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: true, json: () => Promise.resolve(releaseIndex) });

    vi.stubGlobal('fetch', fetchMock);
    await fetchNodeInfo('./node.json');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://nodejs.org/download/release/index.json',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });

  it('falls back to the local snapshot when the response is not OK', async () => {
    const json = vi.fn();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, json }));
    vi.mocked(readJsonSync).mockReturnValue(releaseIndex);

    await expect(fetchNodeInfo('./node.json')).resolves.toStrictEqual({
      currentLts: 'v20.1.0',
      maintainedLts: 'v18.1.0',
    });
    expect(readJsonSync).toHaveBeenCalledWith('./node.json');
    expect(json).not.toHaveBeenCalled();
  });

  it('throws a message naming the URL, file, project root and --no-lts when both sources fail', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    vi.mocked(readJsonSync).mockImplementation(() => {
      throw new Error('no file');
    });

    const message = await fetchNodeInfo('./node.json').then(
      () => '',
      (error: Error) => error.message
    );

    for (const fragment of [
      'https://nodejs.org/download/release/index.json',
      './node.json',
      'project root',
      '--no-lts',
    ]) {
      expect(message).toContain(fragment);
    }
  });
});
