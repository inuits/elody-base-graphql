import { describe, it, expect } from 'vitest';
import { getConfig } from '../endpoints/appConfigEndpoint';
import { Environment } from '../types/environmentTypes';

const environmentWith = (features: Partial<Environment['features']>) =>
  ({
    api: {},
    oauth: {},
    customization: {},
    features,
  } as unknown as Environment);

describe('getConfig deleteLinkedMediafilesByDefault', () => {
  it('is off for a client that does not set it', () => {
    expect(
      getConfig(environmentWith({})).features.deleteLinkedMediafilesByDefault
    ).toBe(false);
  });

  it('is on for a client that opts in', () => {
    expect(
      getConfig(environmentWith({ deleteLinkedMediafilesByDefault: true }))
        .features.deleteLinkedMediafilesByDefault
    ).toBe(true);
  });
});
