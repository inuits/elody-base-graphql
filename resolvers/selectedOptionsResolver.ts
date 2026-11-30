import { DataSources } from '../types';
import { resolveAdvancedEntities } from './entitiesResolver';
import { resolveRelations } from './entityResolver';
import { buildSelectedOptionsRequest } from './selectedOptionsRequest';

type FieldConfig = Record<string, any>;

export const resolveSelectedOptions = async (
  field: FieldConfig | undefined,
  entity: any,
  dataSources: DataSources
): Promise<any[] | null> => {
  const request = buildSelectedOptionsRequest(
    field,
    entity,
    await resolveRelations(entity)
  );
  if (!request) return null;
  try {
    const { results } = await resolveAdvancedEntities(
      dataSources,
      request.type as any,
      request.advancedFilterInputs as any,
      request.limit,
      request.skip,
      request.searchValue as any
    );
    return results ?? [];
  } catch {
    return null;
  }
};
