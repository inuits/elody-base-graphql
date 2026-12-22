import { describe, it, expect } from 'vitest';
import { baseResolver } from '../baseModule/baseResolver';

describe('AdvancedFilters.advancedFilter', () => {
  it('forwards distinctBy, needed to dedupe listings behind a $lookup + $unwind', async () => {
    const filter = await (baseResolver.AdvancedFilters as any).advancedFilter(
      {},
      {
        type: 'boolean',
        key: 'lookup.virtual_relations.ref_organizations.properties.is_booker.value',
        distinctBy: 'id',
        lookup: {
          from: 'organizations_actual',
          local_field: 'properties.ref_organizations.value',
          foreign_field: 'id',
          as: 'lookup.virtual_relations.ref_organizations',
        },
      }
    );

    expect(filter.distinctBy).toBe('id');
    expect(filter.lookup.from).toBe('organizations_actual');
  });

  it('forwards containsLookup, used by the contains matchers on a relation filter', async () => {
    const containsLookup = {
      key: ['vlacc:1|lookup.virtual_relations.ref_series.properties.title.value'],
      lookup: {
        from: 'entities_actual',
        local_field: 'properties.ref_series.value',
        foreign_field: 'identifiers',
        as: 'lookup.virtual_relations.ref_series',
      },
      lookupTypes: ['title'],
    };
    const filter = await (baseResolver.AdvancedFilters as any).advancedFilter(
      {},
      {
        type: 'selection',
        key: ['vlacc:1|properties.ref_series.value'],
        containsLookup,
      }
    );

    expect(filter.containsLookup).toEqual(containsLookup);
    expect(
      await (baseResolver.AdvancedFilter as any).containsLookup(filter)
    ).toEqual(containsLookup);
  });

  it('resolves containsLookup to null when it is not configured', async () => {
    expect(
      await (baseResolver.AdvancedFilter as any).containsLookup({})
    ).toBeNull();
  });
});
