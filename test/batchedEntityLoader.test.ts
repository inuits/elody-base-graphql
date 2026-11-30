import { describe, it, expect, vi } from 'vitest';
import { createBatchedEntityLoader } from '../sources/batchedEntityLoader';

const batchOf = (
  results: Record<string, any>,
  forbidden: string[] = [],
  missing: string[] = []
) => vi.fn(async () => ({ results, forbidden, missing }));

describe('batched entity loader', () => {
  it('asks for every id of one moment in a single call', async () => {
    const fetchBatch = batchOf({ A: { _id: 'a' }, B: { _id: 'b' } });
    const fetchOne = vi.fn();
    const load = createBatchedEntityLoader(fetchBatch, fetchOne);

    const [a, b] = await Promise.all([load('A'), load('B')]);

    expect(a).toEqual({ _id: 'a' });
    expect(b).toEqual({ _id: 'b' });
    expect(fetchBatch).toHaveBeenCalledTimes(1);
    expect(fetchBatch).toHaveBeenCalledWith(['A', 'B']);
    expect(fetchOne).not.toHaveBeenCalled();
  });

  it('gives the id itself for a forbidden or missing entity, as a failed single read does', async () => {
    const load = createBatchedEntityLoader(
      batchOf({}, ['P'], ['X']),
      vi.fn()
    );

    expect(await Promise.all([load('P'), load('X')])).toEqual(['P', 'X']);
  });

  it('asks for an id once per request', async () => {
    const fetchBatch = batchOf({ A: { _id: 'a' } });
    const load = createBatchedEntityLoader(fetchBatch, vi.fn());

    await Promise.all([load('A'), load('A')]);
    await load('A');

    expect(fetchBatch).toHaveBeenCalledTimes(1);
    expect(fetchBatch).toHaveBeenCalledWith(['A']);
  });

  it('splits many ids into calls of at most the chunk size', async () => {
    const fetchBatch = vi.fn(async (ids: string[]) => ({
      results: Object.fromEntries(ids.map((id) => [id, { id }])),
      forbidden: [],
      missing: [],
    }));
    const load = createBatchedEntityLoader(fetchBatch, vi.fn(), 2);

    await Promise.all(['A', 'B', 'C', 'D', 'E'].map(load));

    expect(fetchBatch.mock.calls.map(([ids]) => ids)).toEqual([
      ['A', 'B'],
      ['C', 'D'],
      ['E'],
    ]);
  });

  it('reads one by one when the batch endpoint is not there', async () => {
    const fetchOne = vi.fn(async (id: string) => ({ id }));
    const load = createBatchedEntityLoader(vi.fn(async () => null), fetchOne);

    expect(await Promise.all([load('A'), load('B')])).toEqual([
      { id: 'A' },
      { id: 'B' },
    ]);
    expect(fetchOne.mock.calls.map(([id]) => id)).toEqual(['A', 'B']);
  });

  it('reads one by one when the batch call fails', async () => {
    const fetchOne = vi.fn(async (id: string) => id);
    const load = createBatchedEntityLoader(
      vi.fn(async () => {
        throw new Error('502');
      }),
      fetchOne
    );

    expect(await load('A')).toBe('A');
    expect(fetchOne).toHaveBeenCalledWith('A');
  });
});
