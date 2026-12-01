import { describe, it, expect, vi } from 'vitest';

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
  collectionApi.post = vi.fn(async (_path: string, { body }: any) => ({
    results: Object.fromEntries(
      body.ids.map((id: string) => [id, { _id: id, type: 'genre' }])
    ),
    forbidden: [],
    missing: [],
  }));
  collectionApi.get = vi.fn(async (path: string) => ({ _id: path }));
  return collectionApi;
};

describe('getRelationEntity', () => {
  it('reads related entities of one request in a single by-ids call', async () => {
    const collectionApi = api();

    await Promise.all([
      collectionApi.getRelationEntity('GN-1', 'genre'),
      collectionApi.getRelationEntity('entities/GN-2', 'genre'),
    ]);

    expect(collectionApi.post).toHaveBeenCalledTimes(1);
    expect(collectionApi.post).toHaveBeenCalledWith('entities/by-ids', {
      body: { ids: ['GN-1', 'GN-2'] },
    });
    expect(collectionApi.get).not.toHaveBeenCalled();
  });

  it('reads an entity of another collection on its own', async () => {
    const collectionApi = api();

    await collectionApi.getRelationEntity('MF-1', 'mediafile', 'mediafiles');

    expect(collectionApi.post).not.toHaveBeenCalled();
    expect(collectionApi.get).toHaveBeenCalledTimes(1);
  });
});
