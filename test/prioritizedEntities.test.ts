import { describe, it, expect, vi } from 'vitest';
import { resolvePrioritizedEntities } from '../resolvers/entitiesResolver';
import type {
  AdvancedFilterInput,
  EntitiesResults,
} from '../generated-types/type-defs';
import { AdvancedFilterTypes } from '../generated-types/type-defs';

const ID_KEY = ['podiumnet:1|identifiers'];

const filtersFor = (ids: string[]): AdvancedFilterInput[] => [
  { type: AdvancedFilterTypes.Type, value: 'organization' },
  { type: AdvancedFilterTypes.Text, key: ID_KEY, value: ids },
];

const fakeBackend = () =>
  vi.fn(
    async (
      filters: AdvancedFilterInput[],
      limit: number,
      skip: number
    ): Promise<EntitiesResults> => {
      const ids = [...(filters[1].value as string[])].sort();
      const offset = (skip - 1) * limit;
      return {
        results: ids
          .slice(offset, offset + limit)
          .map((id) => ({ id }) as any),
        count: ids.length,
        limit,
        sortKeys: [],
        facets: [],
      };
    }
  );

const idsOf = (result: EntitiesResults) =>
  result.results.map((entity: any) => entity.id);

const venues = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
const own = ['f', 'c', 'x'];

describe('resolvePrioritizedEntities', () => {
  it('puts the prioritized ids first, both parts in backend order', async () => {
    const fetch = fakeBackend();
    const result = await resolvePrioritizedEntities(
      fetch,
      filtersFor(venues),
      ID_KEY,
      own,
      20,
      1
    );
    expect(idsOf(result)).toEqual(['c', 'f', 'a', 'b', 'd', 'e', 'g']);
    expect(result.count).toBe(7);
  });

  it('stitches pages exactly across the boundary', async () => {
    const pages = [];
    for (let page = 1; page <= 3; page++) {
      const result = await resolvePrioritizedEntities(
        fakeBackend(),
        filtersFor(venues),
        ID_KEY,
        own,
        3,
        page
      );
      expect(result.count).toBe(7);
      pages.push(idsOf(result));
    }
    expect(pages).toEqual([
      ['c', 'f', 'a'],
      ['b', 'd', 'e'],
      ['g'],
    ]);
  });

  it('falls through to a single fetch when nothing overlaps', async () => {
    const fetch = fakeBackend();
    const filters = filtersFor(venues);
    const result = await resolvePrioritizedEntities(
      fetch,
      filters,
      ID_KEY,
      ['x'],
      20,
      1
    );
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(filters, 20, 1);
    expect(idsOf(result)).toEqual(venues);
  });

  it('handles a list made only of prioritized ids', async () => {
    const result = await resolvePrioritizedEntities(
      fakeBackend(),
      filtersFor(['c', 'f']),
      ID_KEY,
      own,
      20,
      1
    );
    expect(idsOf(result)).toEqual(['c', 'f']);
    expect(result.count).toBe(2);
  });
});
