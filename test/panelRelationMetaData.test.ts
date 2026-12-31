import { describe, it, expect } from 'vitest';
import { baseResolver } from '../baseModule/baseResolver';
import { setCurrentEnvironment } from '../environment';

setCurrentEnvironment({ customization: {} } as any);

const resolveHideWhenCoveredBy = (input?: string) =>
  (baseResolver as any).PanelRelationMetaData.hideWhenCoveredBy(
    {},
    { input },
    { dataSources: {} }
  );

describe('PanelRelationMetaData.hideWhenCoveredBy', () => {
  it('returns the configured key', async () => {
    expect(await resolveHideWhenCoveredBy('works')).toBe('works');
  });

  it('is null when nothing is configured', async () => {
    expect(await resolveHideWhenCoveredBy()).toBeNull();
  });
});
