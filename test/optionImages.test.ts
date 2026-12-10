import { describe, it, expect, vi } from 'vitest';
import { attachOptionImages } from '../helpers/optionImages';

const config = {
  entityType: 'icon',
  filters: [{ type: 'selection', key: 'icon_type', value: ['pegi_waarde'] }],
  matchKey: 'title',
  imageKey: 'icon_filename',
};

const entity = (title: string, filename?: string) => ({
  id: `ICON-${title}`,
  metadata: [
    { key: 'title', value: title },
    ...(filename ? [{ key: 'icon_filename', value: filename }] : []),
  ],
});

const dataSourcesReturning = (results: unknown[]) => {
  const GetAdvancedEntities = vi.fn(async () => ({ results }));
  return {
    dataSources: { CollectionAPI: { GetAdvancedEntities } } as any,
    GetAdvancedEntities,
  };
};

const options = [
  { label: '3', value: '3' },
  { label: '7', value: '7' },
];

describe('attachOptionImages', () => {
  it('gives each option the image of the entity matching its value', async () => {
    const { dataSources } = dataSourcesReturning([
      entity('3', 'pegi-3.jpeg'),
      entity('7', 'pegi-7.jpeg'),
    ]);

    const result = await attachOptionImages(options, config, dataSources);

    expect(result).toEqual([
      { label: '3', value: '3', image: 'pegi-3.jpeg' },
      { label: '7', value: '7', image: 'pegi-7.jpeg' },
    ]);
  });

  it('leaves options without a matching image as they are', async () => {
    const { dataSources } = dataSourcesReturning([entity('3'), entity('9', 'x')]);

    const result = await attachOptionImages(options, config, dataSources);

    expect(result).toEqual(options);
  });

  it('looks up the entities once with the configured type and filters', async () => {
    const { dataSources, GetAdvancedEntities } = dataSourcesReturning([]);

    await attachOptionImages(options, config, dataSources);

    expect(GetAdvancedEntities).toHaveBeenCalledTimes(1);
    expect(GetAdvancedEntities).toHaveBeenCalledWith(
      'icon',
      expect.any(Number),
      1,
      [{ type: 'type', value: 'icon' }, ...config.filters],
      expect.anything()
    );
  });

  it('keeps the options when the lookup fails', async () => {
    const dataSources = {
      CollectionAPI: {
        GetAdvancedEntities: vi.fn(async () => {
          throw new Error('down');
        }),
      },
    } as any;

    expect(await attachOptionImages(options, config, dataSources)).toEqual(options);
  });

  it('does not look anything up without options', async () => {
    const { dataSources, GetAdvancedEntities } = dataSourcesReturning([]);

    expect(await attachOptionImages([], config, dataSources)).toEqual([]);
    expect(GetAdvancedEntities).not.toHaveBeenCalled();
  });
});
