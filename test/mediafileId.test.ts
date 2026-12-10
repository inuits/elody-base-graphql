import { describe, expect, test, vi, beforeEach } from 'vitest';

const environment: { customization: Record<string, string | undefined> } = {
  customization: {},
};
vi.mock('../environment', () => ({
  getCurrentEnvironment: () => environment,
}));

import { getMediafileId } from '../helpers/helpers';

const mediafile = { _id: 'c4d88963-uuid', id: 'MF-HY47L2J0K' };

describe('getMediafileId', () => {
  beforeEach(() => {
    environment.customization = {};
  });

  test('defaults to _id', () => {
    expect(getMediafileId(mediafile)).toBe('c4d88963-uuid');
  });

  test('follows entityIdKey when no mediafileIdKey is set', () => {
    environment.customization = { entityIdKey: 'id' };
    expect(getMediafileId(mediafile)).toBe('MF-HY47L2J0K');
  });

  test('mediafileIdKey takes precedence over entityIdKey', () => {
    environment.customization = { entityIdKey: '_id', mediafileIdKey: 'id' };
    expect(getMediafileId(mediafile)).toBe('MF-HY47L2J0K');
  });

  test('falls back to the entity id key when the mediafile lacks the configured key', () => {
    environment.customization = { entityIdKey: '_id', mediafileIdKey: 'id' };
    expect(getMediafileId({ _id: 'only-uuid' })).toBe('only-uuid');
  });
});
