import { describe, expect, it } from 'vitest';

import { check } from './check.ts';
import { format } from './report.ts';

describe('check', () => {
  it('should report the current project without fetching LTS when lts is false', async () => {
    const report = await check({ lts: false });

    expect(report.lts).toBeNull();
    expect(report.workspaces.map(({ path }) => path)).toContain('.');
    expect(JSON.parse(format(report, true))).toStrictEqual(report);
    expect(format(report)).toContain('✔ .');
  });

  it('should reject an unknown include value', async () => {
    await expect(check({ include: ['banana' as 'dev'] })).rejects.toThrow('banana');
  });
});
