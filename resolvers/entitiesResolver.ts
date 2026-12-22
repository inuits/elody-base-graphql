import { DataSources } from '../types';
import {
  EntitiesResults,
  AdvancedFilterInput,
  AdvancedFilterTypes,
  Entitytyping,
  SearchFilter,
  Entity,
} from '../generated-types/type-defs';
import { getTypesFromFilterInputs, isTypeKey } from '../helpers/helpers';

type RawFacetGroup = {
  [facetName: string]: { _id: string; count: number }[];
};

export const resolveAdvancedEntities = async (
  dataSources: DataSources,
  entityType: Entitytyping = Entitytyping.BaseEntity,
  advancedFilterInputs: AdvancedFilterInput[],
  limit: number = 20,
  skip: number = 1,
  searchValue: SearchFilter = { value: '' },
  exactCount: boolean = false
): Promise<EntitiesResults> => {
  const entitiesMap = new Map<string, Entity>();
  const distinctResults: Entity[] = [];
  const isDistinctRequest = advancedFilterInputs.some(
    (filter: AdvancedFilterInput) => filter.distinct_by
  );
  const facetsList: RawFacetGroup[] = [];
  let limitResult = limit;

  let typesFromFilters = getTypesFromFilterInputs(advancedFilterInputs);
  let entityTypes =
    typesFromFilters.length > 0 ? typesFromFilters : [entityType];
  let entityTypesToLoop = entityTypes;
  let totalCount = 0;

  const containSelectionFilterWithMultipleValues = advancedFilterInputs.some(
    (filter: AdvancedFilterInput) =>
      filter.type === AdvancedFilterTypes.Selection &&
      isTypeKey(filter.key) &&
      filter.value?.length > 1
  );
  if (containSelectionFilterWithMultipleValues) {
    entityTypesToLoop = [entityTypesToLoop[0]];
  }

  for await (const entityType of entityTypesToLoop as Entitytyping[]) {
    const iterationFilters: AdvancedFilterInput[] = advancedFilterInputs.filter(
      (filter: AdvancedFilterInput) =>
        filter.type !== AdvancedFilterTypes.Type ||
        filter.facets ||
        filter.distinct_by
    );

    const containsTypeFilter =
      iterationFilters.some(
        (filter: AdvancedFilterInput) =>
          filter.type === AdvancedFilterTypes.Type
      ) ||
      iterationFilters.some(
        (filter: AdvancedFilterInput) =>
          filter.type === AdvancedFilterTypes.Selection &&
          isTypeKey(filter.key)
      );

    if (!containsTypeFilter) {
      iterationFilters.push({
        type: AdvancedFilterTypes.Type,
        value: entityType as string,
        match_exact: true,
      });
    }

    if (containSelectionFilterWithMultipleValues) {
      const selectionFilter = iterationFilters.find(
        (filter) =>
          filter.type === AdvancedFilterTypes.Selection && filter.key === 'type'
      );
      if (selectionFilter) selectionFilter.value = entityTypes;
    }

    const iterationResult = await dataSources.CollectionAPI.GetAdvancedEntities(
      entityType,
      limit,
      skip,
      iterationFilters,
      searchValue,
      false,
      exactCount
    );

    const iterationEntities: Entity[] = iterationResult?.results as Entity[];
    totalCount += iterationResult.count ?? 0;

    if (!iterationEntities) break;

    if (iterationResult?.facets) {
      facetsList.push(...iterationResult.facets);
    }

    iterationEntities.forEach((entity) => {
      if (isDistinctRequest) {
        distinctResults.push(entity);
      } else if (entity.id) {
        entitiesMap.set(entity.id, entity); // overwrite duplicates
      }
    });
  }

  return {
    results: isDistinctRequest
      ? distinctResults
      : Array.from(entitiesMap.values()),
    sortKeys: [],
    facets: facetsList,
    limit: limitResult,
    count: totalCount,
  };
};

export const resolveSimpleEntities = (
  dataSources: DataSources
): EntitiesResults => {
  let entities: EntitiesResults = {
    results: [],
    sortKeys: [],
    count: 0,
    limit: 0,
  };
  return entities;
};

export const resolveAdvancedHistoryEntities = async (
  dataSources: DataSources,
  entityType: Entitytyping = Entitytyping.BaseEntity,
  advancedFilterInputs: AdvancedFilterInput[],
  limit: number = 20,
  skip: number = 1,
  searchValue: SearchFilter = { value: '' }
): Promise<EntitiesResults> => {
  const entitiesMap = new Map<string, Entity>();
  const facetsList: RawFacetGroup[] = [];
  let limitResult = limit;
  let totalCount = 0;

  const response = await dataSources.CollectionAPI.GetAdvancedEntities(
    entityType,
    limit,
    skip,
    advancedFilterInputs,
    searchValue,
    true
  );

  const iterationEntities: Entity[] = response?.results as Entity[];
  totalCount += response.count ?? 0;

  iterationEntities.forEach((entity, index) => {
    //@ts-ignore
    const mongoId = entity['_id'];

    if (entity.id || mongoId) {
      const updatedEntity = {
        ...entity,
        id: mongoId || entity.id + `${index}_history`,
      };
      entitiesMap.set(updatedEntity.id, updatedEntity);
    }
  });

  return {
    results: Array.from(entitiesMap.values()),
    sortKeys: [],
    facets: facetsList,
    limit: limitResult,
    count: totalCount,
  };
};

type FetchEntitiesPage = (
  filters: AdvancedFilterInput[],
  limit: number,
  skip: number
) => Promise<EntitiesResults>;

const sameKey = (key: unknown, other: string[]) =>
  [key].flat().map(String).sort().join('|') === [...other].sort().join('|');

export const resolvePrioritizedEntities = async (
  fetchPage: FetchEntitiesPage,
  advancedFilterInputs: AdvancedFilterInput[],
  filterKey: string[],
  priorityIds: string[],
  limit: number = 20,
  skip: number = 1
): Promise<EntitiesResults> => {
  const idFilter = advancedFilterInputs.find(
    (filter) => sameKey(filter.key, filterKey) && Array.isArray(filter.value)
  );
  const ids: string[] = idFilter?.value ?? [];
  const prioritized = ids.filter((id) => priorityIds.includes(id));
  if (!idFilter || prioritized.length === 0)
    return fetchPage(advancedFilterInputs, limit, skip);

  const remaining = ids.filter((id) => !prioritized.includes(id));
  const withIds = (value: string[]) =>
    advancedFilterInputs.map((filter) =>
      filter === idFilter ? { ...filter, value } : filter
    );

  const first = await fetchPage(withIds(prioritized), prioritized.length, 1);
  const offset = (skip - 1) * limit;
  const firstPart = first.results.slice(offset, offset + limit);
  const needed = limit - firstPart.length;
  if (remaining.length === 0)
    return { ...first, results: firstPart, limit, count: first.count };

  const restOffset = Math.max(0, offset - (first.count ?? 0));
  const restPage = Math.floor(restOffset / limit) + 1;
  const sliceStart = restOffset % limit;
  const rest = await fetchPage(withIds(remaining), limit, restPage);
  const restResults =
    sliceStart + needed > limit && rest.results.length === limit
      ? rest.results.concat(
          (await fetchPage(withIds(remaining), limit, restPage + 1)).results
        )
      : rest.results;

  return {
    ...rest,
    results: [
      ...firstPart,
      ...restResults.slice(sliceStart, sliceStart + needed),
    ],
    limit,
    count: (first.count ?? 0) + (rest.count ?? 0),
  };
};
