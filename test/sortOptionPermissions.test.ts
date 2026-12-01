import { describe, it, expect, vi } from 'vitest';
import { baseResolver } from '../baseModule/baseResolver';

const customPermissions = {
  'read:user:sort:last_seen_time': {
    datasource: 'CollectionAPI',
    crud: 'post',
    uri: '/entities/filter?order_by=last_seen_time',
    body: [{ type: 'type', value: 'user' }],
  },
} as any;

const resolveSortLabels = async (granted: boolean) => {
  const context = {
    dataSources: {
      CollectionAPI: {
        checkAdvancedPermission: vi.fn(async () => granted),
      },
    },
    customPermissions,
  };
  const options = await (baseResolver.SortOptions as any).options(
    {},
    {
      input: [
        { label: 'name', value: 'properties.name.value' },
        {
          label: 'last-seen',
          value: 'last_seen_time',
          can: ['read:user:sort:last_seen_time'],
        },
      ],
      excludeBaseSortOptions: true,
    },
    context
  );
  return options.map((option: { label: string }) => option.label);
};

describe('SortOptions.options', () => {
  it('drops a sort option the user is not permitted to use', async () => {
    expect(await resolveSortLabels(false)).toEqual(['name']);
  });

  it('keeps a sort option the user is permitted to use', async () => {
    expect(await resolveSortLabels(true)).toEqual(['name', 'last-seen']);
  });
});
