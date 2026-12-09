import { describe, it, expect, vi, beforeEach } from 'vitest';
import { clearPermissionCache } from '../helpers/permissionCache';

vi.mock('../auth/AuthRESTDataSource', () => ({
  AuthRESTDataSource: class {
    protected environment: any;
    protected session: any;
    constructor(options: any) {
      this.environment = options.environment;
      this.session = options.session;
    }
  },
}));

const { CollectionAPI } = await import('../sources/collection');

const api = () => {
  const collectionApi = new CollectionAPI({
    environment: { api: { collectionApiUrl: 'http://collection-api' } } as any,
    session: {},
  } as any) as any;
  collectionApi.resolveEffectiveToken = vi.fn(async () => 'token');
  collectionApi.delete = vi.fn(async () => 'good');
  return collectionApi;
};

const deleteProduction = {
  datasource: 'CollectionAPI',
  crud: 'delete',
  uri: '/entities/$parentEntityId',
  body: {},
};

describe('checkAdvancedPermission with unresolved placeholders', () => {
  beforeEach(() => clearPermissionCache());

  it('denies without calling the backend when the parent id is missing', async () => {
    const collectionApi = api();

    const permitted = await collectionApi.checkAdvancedPermission(
      deleteProduction,
      undefined,
      'PR-1'
    );

    expect(permitted).toBe(false);
    expect(collectionApi.delete).not.toHaveBeenCalled();
  });

  it('denies without calling the backend when the child id is missing', async () => {
    const collectionApi = api();

    const permitted = await collectionApi.checkAdvancedPermission(
      { ...deleteProduction, uri: '/entities/$childEntityId' },
      'PR-1',
      undefined
    );

    expect(permitted).toBe(false);
    expect(collectionApi.delete).not.toHaveBeenCalled();
  });

  it('still asks the backend once the placeholder is resolved', async () => {
    const collectionApi = api();

    const permitted = await collectionApi.checkAdvancedPermission(
      deleteProduction,
      'PR-1',
      undefined
    );

    expect(permitted).toBe(true);
    expect(collectionApi.delete).toHaveBeenCalledWith('entities/PR-1?soft=1', {
      body: {},
    });
  });
});
