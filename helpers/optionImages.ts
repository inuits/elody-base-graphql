type Metadata = { key: string; value: unknown };
type ImageEntity = { metadata?: Metadata[] };

export type OptionImagesConfig = {
  entityType: string;
  filters?: Record<string, unknown>[];
  matchKey: string;
  imageKey: string;
};

const OPTION_IMAGES_LIMIT = 500;

const metadataValue = (entity: ImageEntity, key: string): unknown =>
  entity.metadata?.find((metadata) => metadata.key === key)?.value;

export const attachOptionImages = async <T extends { value: unknown }>(
  options: T[],
  config: OptionImagesConfig,
  dataSources: any
): Promise<(T & { image?: string })[]> => {
  if (!options.length) return options;

  let entities: ImageEntity[];
  try {
    const result = await dataSources.CollectionAPI.GetAdvancedEntities(
      config.entityType,
      OPTION_IMAGES_LIMIT,
      1,
      [{ type: 'type', value: config.entityType }, ...(config.filters || [])],
      { value: '' }
    );
    entities = result?.results || [];
  } catch {
    return options;
  }

  const imageByValue = new Map<unknown, string>();
  for (const entity of entities) {
    const image = metadataValue(entity, config.imageKey);
    if (typeof image === 'string' && image)
      imageByValue.set(metadataValue(entity, config.matchKey), image);
  }

  return options.map((option) => {
    const image = imageByValue.get(option.value);
    return image ? { ...option, image } : option;
  });
};
