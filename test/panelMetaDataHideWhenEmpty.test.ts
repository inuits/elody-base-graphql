import { describe, it, expect } from 'vitest';
import { baseResolver } from '../baseModule/baseResolver';
import { setCurrentEnvironment } from '../environment';

setCurrentEnvironment({ customization: {} } as any);

const resolveHideWhenEmpty = (input?: boolean) =>
  (baseResolver as any).PanelMetaData.hideWhenEmpty(
    {},
    { input },
    { dataSources: {} }
  );

describe('PanelMetaData.hideWhenEmpty', () => {
  it('returns the configured value', async () => {
    expect(await resolveHideWhenEmpty(true)).toBe(true);
  });

  it('is false when nothing is configured', async () => {
    expect(await resolveHideWhenEmpty()).toBe(false);
  });
});
