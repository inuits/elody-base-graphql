import { resolveSelectedOptions } from '../resolvers/selectedOptionsResolver';
import { saveEntityRelations } from '../resolvers/saveEntityRelations';
import {
  attachOptionImages,
  type OptionImagesConfig,
} from '../helpers/optionImages';
import {
  isMetaDataRelation,
  parseIdToGetMoreData,
  parseRelationTypesForEntityType,
  removePrefixFromId,
} from '../parsers/entity';
import {
  resolveMetadata,
  resolveMetadataItemOfPreferredLanguage,
  resolveRelations,
} from '../resolvers/entityResolver';
import {
  resolveAdvancedEntities,
  resolveSimpleEntities,
  resolveAdvancedHistoryEntities,
  resolvePrioritizedEntities,
} from '../resolvers/entitiesResolver';
import { resolveJobStatusForEntity } from '../resolvers/jobStatusResolver';
import { evaluateMetadataConditions } from '../resolvers/contextMenuResolver';
import {
  commentsEnabled,
  getCurrentEnvironment,
  jsonBulkEditEnabled,
} from '../environment';
import {
  getFieldValidation,
  isEmptinessMatcher,
  isRegistryOptOut,
  isRequiredFilter,
  MATCHERS_FOR_REQUIRED_FIELDS,
  mergeValidations,
  normalizeValidation,
  validationRuleScalar,
  withExplicitMetadataKey,
} from '../helpers/validationRules';
import {
  evaluateAdvancedPermission,
  filterPermittedOptions,
  isCommentPostingPermitted,
  isElementPermitted,
  isPanelPermitted,
  isPermissionListSatisfied,
  isEntityTypePermitted,
  isMenuItemPermitted,
  mayUpdateEntity,
  mayDeleteEntity,
  isContextMenuActionPermitted,
  tagContextMenuEntityRole,
} from '../helpers/permissions';
import {
  ActionButton,
  ActionButtonResult,
  ActionElement,
  ActionProgress,
  ActionProgressIndicatorType,
  ActionProgressStep,
  Actions,
  ActionsOnResult,
  ActionsOnResultTypes,
  ActionOnClick,
  DisplayCondition,
  ActionType,
  AdvancedFilterTypes,
  BaseLibraryModes,
  BaseRelationValuesInput,
  BreadCrumbRoute,
  Buttons,
  RelationDirection,
  Collection,
  Column,
  ColumnSizes,
  CopyFromParentConfig,
  CopyValueFromParentIntialValues,
  ContextMenuActions,
  ContextMenuElodyAction,
  ContextMenuElodyActionEnum,
  ContextMenuGeneralAction,
  ContextMenuGeneralActionEnum,
  ContextMenuLinkAction,
  CommentCreateFields,
  DamsIcons,
  DeepRelationsFetchStrategy,
  DropdownOption,
  EditMetadataButton,
  EditStatus,
  EndpointInformation,
  EntitiesResults,
  Entity,
  EntityListElement,
  EntityListViewMode,
  Entitytyping,
  FrontendEntitytyping,
  EntityViewElements,
  EntityViewerElement,
  ExpandButtonOptions,
  FetchDeepRelations,
  Form,
  FormAction,
  FormFields,
  FormTab,
  GraphElement,
  CommentsElement,
  HiddenField,
  IntialValues,
  KeyValueSource,
  ListItemCoverageTypes,
  ManifestViewerElement,
  MapElement,
  HierarchyListElement,
  MapMetadata,
  GeoJsonFeature,
  MapTypes,
  MarkdownViewerElement,
  Maybe,
  MediaFileElement,
  MediaFileElementTypes,
  MenuBadge,
  MenuIcons,
  MenuTypeLink,
  Metadata,
  Orientations,
  ParentRelationsConfigInput,
  PanelInfo,
  PanelLink,
  PanelMetaData,
  PanelMetadataValueTooltipInput,
  PanelRelation,
  PanelRelationMetaData,
  PanelRelationRootData,
  PanelThumbnail,
  Permission,
  PermissionRequestInfo,
  PreviewTypes,
  ProgressStepStatus,
  Resolvers,
  SearchInputType,
  SingleMediaFileElement,
  SortingDirection,
  TimeUnit,
  UploadContainer,
  UploadField,
  UploadFieldSize,
  UploadFieldType,
  ValueMapping,
  Validation,
  ViewModes,
  WindowElement,
  WindowElementPanel,
  WindowElementLayout,
  WysiwygElement,
  type WysiwygElementConfiguration,
  type TaggingExtensionConfiguration,
  ConfigItem,
  ChangesPreview,
  ColumnList,
  AdvancedFilters,
  FilterOptionsMappingType,
  AdvancedFilterLimitConfigType,
  Operator,
  AdvancedFilterInput,
  AdvancedFilterInputType,
  LookupInputType,
  AutocompleteSelectionOptions,
  MapFeatureMetadata,
  ContextMenuCustomAction,
  ContextMenuQueryAction,
  ContextMenuFormFlow,
  ActionTone,
  FilterMatchers,
  MetadataOnRelationFieldConfig,
  PanelHeaderContent,
  PanelStatus,
  PanelStatusInput,
  WindowElementStatus,
  VirtualKeyboardConfig,
  RepetitiveForm,
  RepetitiveStep,
  RepetitiveFinalize,
  RepetitiveHostFinalize,
  RepetitiveStepScope,
  RepetitiveStepHostMark,
  RepetitiveStepRelation,
  RepetitiveFinalizeRelation,
  RepetitiveMetadataPrefill,
  EntityPickerSearchMode,
  HistoryVersionResults,
} from '../generated-types/type-defs';
import { ContextValue } from '../types';
import { baseFields } from '../sources/forms';
import { GraphQLError, GraphQLScalarType, Kind } from 'graphql';
import {
  normalizeCoordinatesForHeatmap,
  normalizeWeightForHeatmap,
  getEntityId,
  getRelationsByType,
  setPreferredLanguageForDataSources,
  getYesterdayFormatted,
  getDaysAgoFormatted,
  buildRelationsAfterBulkEdit,
  stripRelation,
  toStoredMetadataValue,
} from '../helpers/helpers';
import { parseItemTypesFromInputField } from '../parsers/inputField';
import {
  resolveIntialValueLocation,
  resolveIntialValueLockedProperties,
  resolveIntialValueMetadata,
  resolveIntialValueRepeatableMetadata,
  resolveIntialValueMetadataOrRelation,
  resolveIntialValueRelationMetadata,
  resolveIntialValueRelationRootdata,
  resolveIntialValueRelations,
  resolveIntialValueRoot,
  resolveIntialValueTechnicalMetadata,
  resolveIntialValueTypePillLabel,
  resolveIntialValueParentRoot,
  resolveIntialValueParentMetadata,
  resolveIntialValueParentRelations,
} from '../resolvers/intialValueResolver';
import { resolveRelationLabelsForIds } from '../resolvers/relationLabelsResolver';
import { resolveGroupByOptions } from '../resolvers/groupByOptionsResolver';
import {
  resolveEntityHistoryVersions,
  resolveEntityHistoryVersionList,
  resolveEntityHistoryVersionDetail,
} from '../resolvers/entityHistoryResolver';
import {
  prepareLocationFieldForMapData,
  prepareMetadataFieldForMapData,
  prepareRelationFieldForMapData,
} from '../resolvers/mapComponentResolver';
import { getWithDefaultFormatters } from '../utilities/elodyMetadataFormatters';
import { CollectionAPIMediaFile } from '../types/collectionAPITypes';
import { defaultMatchers } from '../sources/filtersMatchers';

const resolvePermittedElement = async (
  parent: any,
  { dataSources, customPermissions }: any,
  info: any
) => {
  const isPermitted = await isElementPermitted(
    info,
    parent,
    dataSources,
    customPermissions
  );
  return isPermitted ? parent : null;
};

const resolveReadOnly = async (
  parent: unknown,
  { input }: { input?: string[] | null },
  { dataSources, customPermissions }: any,
  info?: { variableValues?: Record<string, unknown> }
): Promise<boolean | null> =>
  input?.length
    ? !(await isPermissionListSatisfied(
        input,
        parent,
        dataSources,
        customPermissions,
        info?.variableValues
      ))
    : null;

export const baseResolver: Resolvers<ContextValue> = {
  ValidationRule: validationRuleScalar,
  StringOrInt: new GraphQLScalarType({
    name: 'StringOrInt',
    description: 'A String or an Int union type',
    serialize(value) {
      if (typeof value !== 'string' && typeof value !== 'number')
        throw new Error('Value must be either a String or an Int');
      if (typeof value === 'number' && !Number.isInteger(value))
        throw new Error('Number value must be an Int');
      return value;
    },
    parseValue(value) {
      if (typeof value !== 'string' && typeof value !== 'number')
        throw new Error('Value must be either a String or an Int');
      if (typeof value === 'number' && !Number.isInteger(value))
        throw new Error('Number value must be an Int');
      return value;
    },
    parseLiteral(value) {
      switch (value.kind) {
        case Kind.INT:
          return parseInt(value.value, 10);
        case Kind.STRING:
          return value.value;
        default:
          throw new Error('Value must be either a String or an Int');
      }
    },
  }),
  Query: {
    getElodyUser: async (_source, _args, { dataSources }) => {
      return await dataSources.CollectionAPI.getElodyUser();
    },
    Entity: async (
      _source,
      { id, type, collection, preferredLanguage },
      { dataSources }
    ) => {
      if (preferredLanguage)
        setPreferredLanguageForDataSources(dataSources, preferredLanguage);
      return await dataSources.CollectionAPI.getEntity(
        parseIdToGetMoreData(id),
        type,
        collection ?? undefined
      );
    },
    Entities: async (
      _source,
      {
        type,
        limit,
        skip,
        searchValue,
        advancedSearchValue,
        advancedFilterInputs,
        searchInputType,
        preferredLanguage,
        exactCount,
        prioritize,
      },
      { dataSources }
    ): Promise<Maybe<EntitiesResults>> => {
      if (preferredLanguage)
        setPreferredLanguageForDataSources(dataSources, preferredLanguage);

      const fetchPage = (
        filters: AdvancedFilterInput[],
        pageLimit: number | undefined,
        pageSkip: number | undefined
      ) =>
        resolveAdvancedEntities(
          dataSources,
          type as Entitytyping | undefined,
          filters,
          pageLimit,
          pageSkip,
          searchValue,
          exactCount as boolean | undefined
        );

      const entitiesResolverMapping: Partial<
        Record<SearchInputType, () => Promise<EntitiesResults>>
      > = {
        [SearchInputType.AdvancedInputType]: async () => {
          if (!prioritize)
            return fetchPage(
              advancedFilterInputs,
              limit as number | undefined,
              skip as number | undefined
            );
          const user = await dataSources.CollectionAPI.getElodyUser().catch(
            () => undefined
          );
          const userRelations: { key: string; type: string }[] =
            (user as any)?.relations ?? [];
          const priorityIds = userRelations
            .filter(({ type }) => type === prioritize.userRelationType)
            .map(({ key }) => key);
          return resolvePrioritizedEntities(
            fetchPage,
            advancedFilterInputs,
            prioritize.filterKey,
            priorityIds,
            limit ?? undefined,
            skip ?? undefined
          );
        },
        [SearchInputType.SimpleInputtype]: async () =>
          await resolveSimpleEntities(dataSources),
      };

      return entitiesResolverMapping[searchInputType!!]!!();

    },
    EntitiesHistory: async (
      _source,
      {
        type,
        limit,
        skip,
        searchValue,
        advancedSearchValue,
        advancedFilterInputs,
        searchInputType,
        preferredLanguage,
      },
      { dataSources }
    ): Promise<Maybe<EntitiesResults>> => {
      if (preferredLanguage)
        setPreferredLanguageForDataSources(dataSources, preferredLanguage);

      const entitiesResolverMapping: Partial<
        Record<SearchInputType, () => Promise<EntitiesResults>>
      > = {
        [SearchInputType.AdvancedInputType]: async () =>
          await resolveAdvancedHistoryEntities(
            dataSources,
            type as Entitytyping | undefined,
            advancedFilterInputs,
            limit as number | undefined,
            skip as number | undefined,
            searchValue
          ),
        [SearchInputType.SimpleInputtype]: async () =>
          await resolveSimpleEntities(dataSources),
      };

      return entitiesResolverMapping[searchInputType!!]!!();
    },
    RelationLabelsForIds: async (
      _source,
      { ids, types, historyKeys, keyAsLabel },
      { dataSources }
    ) => {
      return resolveRelationLabelsForIds(dataSources, {
        ids,
        types,
        historyKeys,
        keyAsLabel,
      });
    },
    EntityHistoryVersions: async (
      _source,
      { id, type, limit, skip },
      { dataSources }
    ) => {
      return resolveEntityHistoryVersions(dataSources, id, type, limit, skip);
    },
    EntityHistoryVersionList: async (
      _source,
      { limit, skip, advancedFilterInputs },
      { dataSources }
    ) => {
      return resolveEntityHistoryVersionList(
        dataSources,
        advancedFilterInputs,
        limit ?? undefined,
        skip ?? undefined
      ) as unknown as Promise<HistoryVersionResults>;
    },
    EntityHistoryVersionDetail: async (
      _source,
      { id, type, versionId },
      { dataSources }
    ) => {
      return resolveEntityHistoryVersionDetail(dataSources, id, type, versionId);
    },
    EntitiesByAdvancedSearch: async (
      _source,
      {
        q = '*',
        query_by = '',
        filter_by = '',
        query_by_weights = '',
        sort_by = '',
        limit = 25,
        per_page = 25,
        facet_by = '',
      },
      { dataSources }
    ): Promise<EntitiesResults> => {
      return dataSources.CollectionAPI.getEntitiesByAdvancedSearch(
        q as string,
        query_by as string,
        filter_by as string,
        query_by_weights as string,
        sort_by as string,
        limit as number,
        per_page as number,
        facet_by as string
      );
    },
    Tenants: async (_source, _args, { dataSources }) => {
      return await dataSources.CollectionAPI.getTenants();
    },
    UserPermissions: async (_source, _args, { dataSources }) => {
      return dataSources.CollectionAPI.getUserPermissions();
    },
    Menu: async (_source, { name }, { dataSources }) => {
      return {
        menu: {
          name,
        },
      };
    },
    DropzoneEntityToCreate: async (_source, {}, { dataSources }) => {
      return {
        options: [],
      };
    },
    EntityTypeSortOptions: async (_source, { entityType }, { dataSources }) => {
      return {
        type: entityType,
        sortOptions: {},
      } as Entity;
    },
    EntityTypeGroupByOptions: async () => {
      return { options: [] };
    },
    PaginationLimitOptions: async (_source, {}, { dataSources }) => {
      return { options: [] };
    },
    PreviewComponents: async (_source, { entityType }, { dataSources }) => {
      return {
        type: entityType,
        previewComponent: {},
      } as Entity;
    },
    PreviewElement: async (_source: any, _args, { dataSources }) => {
      return {} as ColumnList;
    },
    BulkOperations: async (_source, { entityType }, { dataSources }) => {
      return {
        type: entityType,
        bulkOperationOptions: {},
      } as Entity;
    },
    CustomBulkOperations: async (_source, {}, { dataSources }) => {
      return {
        bulkOperationOptions: {},
      } as Entity;
    },
    BulkOperationCsvExportKeys: async (
      _source,
      { entityType },
      { dataSources }
    ) => {
      return await dataSources.CollectionAPI.GetCsvExportKeysPerEntityType(
        entityType,
        ['identifiers', 'id', 'type']
      );
    },
    GraphData: async (_source, { id, graph }, { dataSources }) => {
      const stats = await dataSources.CollectionAPI.GetStats(id, graph);
      if (!stats) return { labels: [], dataset: { data: [] } };

      stats.labels = stats.labels.map((label: any) => {
        if (graph.timeUnit === TimeUnit.DayOfYear) {
          const date = new Date(new Date().getFullYear(), 0);
          date.setDate(label);
          return date.toLocaleString('nl-BE', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
          });
        }
      });

      for (let i = 0; i < stats.datasets.length; i++) {
        if (stats.datasets[i].label) {
          const label = graph.dataset.labels.filter((label) =>
            new RegExp(`.*${stats.datasets[i].label}.*`).test(label)
          );
          if (label) stats.datasets[i].label = label;
        } else {
          stats.datasets[i].label = graph.dataset.labels[i];
        }
        stats.datasets[i]['borderWidth'] = 1;
      }

      return { labels: stats.labels, datasets: stats.datasets };
    },
    PermissionMapping: async (
      _source,
      { entities = [] },
      { dataSources, customPermissions = [] }
    ) => {
      let permissionsMappings: {
        [key: string]: { [permission: string]: boolean };
      } = {};
      let promises: Promise<void>[] = [];
      const frontendEntities = Object.values(FrontendEntitytyping);

      for (const entity of entities as Entitytyping[]) {
        let shouldCall = true;
        for (const frontendEntity of frontendEntities as string[]) {
          if (entity == frontendEntity) {
            shouldCall = false;
            break;
          }
        }
        if (!shouldCall) continue;

        const permissions: { [permission: string]: boolean } = {
          [Permission.Canread]: false,
          [Permission.Cancreate]: false,
        };
        permissionsMappings[entity] = permissions;

        const canReadPermission: any =
          dataSources.CollectionAPI.postEntitiesFilterSoftCall(entity).then(
            (result) => {
              permissionsMappings[entity][Permission.Canread] = result == '200';
            }
          );

        const canCreatePermission: any =
          dataSources.CollectionAPI.postEntitySoftCall(entity).then(
            (result) => {
              permissionsMappings[entity][Permission.Cancreate] =
                result == '200';
            }
          );

        promises.push(canReadPermission);
        promises.push(canCreatePermission);
      }

      await Promise.all(promises);
      return permissionsMappings;
    },
    AdvancedPermission: async (
      _source,
      { permission, parentEntityId, childEntityId },
      { dataSources, customPermissions }
    ) => {
      return evaluateAdvancedPermission(
        permission,
        dataSources,
        customPermissions,
        parentEntityId,
        childEntityId
      );
    },
    AdvancedPermissions: async (
      _source,
      { permissions, parentEntityId, childEntityId },
      { dataSources, customPermissions }
    ) => {
      return Promise.all(
        permissions.map(async (permission) => ({
          permission,
          hasPermission: await evaluateAdvancedPermission(
            permission,
            dataSources,
            customPermissions,
            parentEntityId,
            childEntityId
          ),
        }))
      );
    },
    PermissionMappingPerEntityType: async (
      _source,
      { type },
      { dataSources }
    ) => {
      let status =
        await dataSources.CollectionAPI.postEntitiesFilterSoftCall(type);
      return status == '200';
    },
    PermissionMappingCreate: async (
      _source,
      { entityType },
      { dataSources }
    ) => {
      const status =
        await dataSources.CollectionAPI.postEntitySoftCall(entityType);
      return status == '200';
    },
    CustomFormattersSettings: async (_source, _, { customFormatters = {} }) => {
      return getWithDefaultFormatters(customFormatters);
    },
    PermissionMappingEntityDetail: async (
      _source,
      { id, entityType },
      { dataSources }
    ) => {
      const edit = await dataSources.CollectionAPI.patchEntityDetailSoftCall(
        id,
        entityType
      );
      const del = await dataSources.CollectionAPI.delEntityDetailSoftCall(
        id,
        entityType
      );
      return [
        {
          permission: Permission.Canupdate,
          hasPermission: edit == '200',
        },
        {
          permission: Permission.Candelete,
          hasPermission: del == '200',
        },
      ];
    },
    BulkOperationsRelationForm: async (
      _source: any,
      _args,
      { dataSources }
    ) => {
      return {} as WindowElement;
    },
    GetDynamicForm: async (_source: any, { entityType }) => {
      return (entityType ? { validationEntityType: entityType } : {}) as Form;
    },
    GetRepetitiveForm: async (_source: any, _args, { dataSources }) => {
      return {} as RepetitiveForm;
    },
    GeoFilterForMap: async (_source, _args, { dataSources }) => {
      return {} as AdvancedFilters;
    },
    FilterMatcherMapping: async (
      _source,
      { keys = [] },
      { customFilterMatchers = {} }
    ) => {
      const allMatchers: Record<string, string[]> = {
        ...defaultMatchers,
        ...customFilterMatchers,
      };
      const targetKeys = keys?.length ? keys : Object.keys(allMatchers);

      return targetKeys.map(
        (key: string): FilterMatchers => ({
          key,
          matchers: allMatchers[key] || [],
        })
      ) as FilterMatchers[];
    },
    EntityTypeFilters: async (_source, { type }) => {
      return {
        type,
        advancedFilters: { entityType: type },
      } as unknown as Entity;
    },
    FilterOptions: async (
      _source,
      { input, limit, entityType },
      { dataSources }
    ) => {
      return await dataSources.CollectionAPI.GetFilterOptions(
        input,
        limit,
        entityType
      );
    },
    jobStatusForEntity: async (_source, { id, type }, { dataSources }) => {
      return await resolveJobStatusForEntity(dataSources, id, type);
    },
    mergePreview: async (_source, { id, collection }, { dataSources }) => {
      return await dataSources.CollectionAPI.getMergePreview(id, collection);
    },
    mergeEvaluations: async (
      _source,
      { ids, collection, strategy },
      { dataSources }
    ) => {
      return await Promise.all(
        ids.map((id: string) =>
          dataSources.CollectionAPI.getMergeEvaluation(id, strategy, collection)
        )
      );
    },
  },
  Mutation: {
    mutateEntityValues: async (
      _source,
      { id, formInput, collection, preferredLanguage },
      { dataSources }
    ) => {
      if (preferredLanguage)
        setPreferredLanguageForDataSources(dataSources, preferredLanguage);
      const mutateRelations = async () =>
        saveEntityRelations(dataSources, id, formInput.relations, collection);

      const mutateMetadata = async () => {
        for (const metadata of formInput.metadata)
          metadata.value = toStoredMetadataValue(metadata.value);

        await dataSources.CollectionAPI.patchMetadata(
          id,
          formInput.metadata,
          collection
        );
      };

      if (formInput.updateOnlyRelations) {
        await mutateRelations();
      } else {
        await mutateMetadata();
        await mutateRelations();
      }

      return await dataSources.CollectionAPI.getEntity(
        parseIdToGetMoreData(id),
        'BaseEntity',
        collection
      );
    },
    mergeEntities: async (
      _source,
      { survivorId, victimId, formInput, collection },
      { dataSources }
    ) => {
      await dataSources.CollectionAPI.mergeEntities(
        survivorId,
        victimId,
        formInput.metadata.map((metadata) => ({
          ...metadata,
          value: toStoredMetadataValue(metadata.value),
        })),
        formInput.relations,
        collection
      );
      return await dataSources.CollectionAPI.getEntity(
        parseIdToGetMoreData(survivorId),
        'BaseEntity',
        collection
      );
    },
    deleteData: async (
      _source,
      { id, path, deleteMediafiles },
      { dataSources }
    ) => {
      return dataSources.CollectionAPI.deleteData(id, path, deleteMediafiles);
    },
    bulkDeleteEntities: async (
      _source,
      { ids, path, deleteEntities, skipItemsWithRelationDuringBulkDelete },
      { dataSources }
    ) => {
      return dataSources.CollectionAPI.bulkDeleteEntities(
        ids,
        path,
        deleteEntities ?? {},
        (skipItemsWithRelationDuringBulkDelete as string[]) ?? []
      );
    },
    bulkEditEntities: async (
      _source,
      {
        ids,
        metadata,
        relationsToAdd,
        relationsToRemove,
        relationsToReplace,
        relationTypesToClear,
        collection,
      },
      { dataSources }
    ) => {
      const targetCollection = collection ?? Collection.Entities;
      const typesToClear: string[] = relationTypesToClear ?? [];
      const needsRelationRewrite =
        relationsToRemove.length > 0 ||
        relationsToReplace.length > 0 ||
        typesToClear.length > 0;

      const editEntity = async (id: string) => {
        if (metadata.length > 0)
          await dataSources.CollectionAPI.patchMetadata(
            id,
            metadata,
            targetCollection
          );

        // POST, not PATCH: the collection-api merges the posted relations with
        // the ones already on the entity, and unlike PATCH it is implemented for
        // the relations route on every client.
        if (relationsToAdd.length > 0)
          await dataSources.CollectionAPI.postRelations(
            id,
            relationsToAdd.map(stripRelation),
            targetCollection
          );

        // ponytail: read-modify-write because the relations route has no DELETE,
        // so removals race the backend's own relation-sync hook — the same
        // exposure the detail page already has (see useDeleteRelations.ts).
        // Fix both together if an atomic relation endpoint ever lands.
        if (needsRelationRewrite) {
          // The whole document, not GET .../relations: that sub-route is not
          // implemented on every client, while the entity itself always carries
          // its relations.
          const entity = await dataSources.CollectionAPI.getEntity(
            id,
            'BaseEntity',
            targetCollection
          );
          // putRelations replaces the entity's whole relation list, so a read that
          // came back empty because it failed would wipe every relation. Fail this
          // entity instead; the caller keeps it selected and can retry.
          if (!entity)
            throw new Error(
              `Could not read ${id} to rewrite its relations, nothing was changed`
            );
          const existingRelations = entity.relations ?? [];
          await dataSources.CollectionAPI.putRelations(
            id,
            buildRelationsAfterBulkEdit(existingRelations as any[], {
              relationsToRemove,
              relationsToReplace,
              relationTypesToClear: typesToClear,
            }),
            targetCollection
          );
        }
      };

      // One request set per entity, so the per-entity entity_changed event the
      // history and aggregation consumers rely on still fires — but in bounded
      // batches, because a selection can be a few hundred entities wide.
      const concurrency = 10;
      const results: PromiseSettledResult<void>[] = [];
      for (let index = 0; index < ids.length; index += concurrency) {
        results.push(
          ...(await Promise.allSettled(
            ids
              .slice(index, index + concurrency)
              .map((id: string) => editEntity(id))
          ))
        );
      }

      const succeededIds: string[] = [];
      const failedIds: string[] = [];
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') succeededIds.push(ids[index]);
        else {
          failedIds.push(ids[index]);
          console.error(
            `bulkEditEntities failed for ${ids[index]}:`,
            result.reason
          );
        }
      });

      return { succeededIds, failedIds };
    },
    bulkAddRelations: async (
      _source,
      { entityIds, relationEntityId, relationType },
      { dataSources }
    ) => {
      const relationsInput: BaseRelationValuesInput[] = entityIds.map(
        (entityId: string) => {
          return {
            editStatus: EditStatus.New,
            key: entityId,
            type: relationType,
          };
        }
      );
      dataSources.CollectionAPI.patchRelations(
        relationEntityId,
        relationsInput
      );
      return '';
    },
    addEntityRelations: async (
      _source,
      { id, relations, collection },
      { dataSources }
    ) => {
      await dataSources.CollectionAPI.postRelations(id, relations, collection);
      return '';
    },
    updateMetadataWithCsv: async (
      _source,
      { entityType, csv },
      { dataSources }
    ) => {
      return await dataSources.CollectionAPI.updateMetadataWithCsv(
        entityType,
        csv
      );
    },
    bulkUpdateEntitiesWithJson: async (
      _source,
      { documents },
      { dataSources }
    ) => {
      const requestedIds: string[] = documents.map(
        (document: any) => document.id ?? document.identifiers?.[0]
      );

      // Opt-in per client: where PUT /entities is not the patch-only batch resource it
      // is a full document replace that answers 201, which would wipe every field this
      // partial document does not carry. Reporting nothing written makes the caller
      // write the same edit through the per-entity mutation, which every client has.
      if (!jsonBulkEditEnabled()) return { succeededIds: [], failedIds: [] };

      // The batch endpoint answers 400 on a partial failure, which the data source
      // turns into a throw — but the good rows were still written, and the body
      // says which. Read the body instead of failing the whole call.
      let result: any;
      try {
        result =
          await dataSources.CollectionAPI.updateEntitiesWithJson(documents);
      } catch (error: any) {
        result = error?.extensions?.response?.body ?? error?.response?.body;
        if (!result) {
          console.error('bulkUpdateEntitiesWithJson failed outright:', error);
          return { succeededIds: [], failedIds: requestedIds };
        }
      }

      // Match the way the collection-api reports what it wrote: a patched document
      // can carry the id under id, _id or identifiers.
      const patchedIds = new Set<string>(
        (result?.entities ?? []).flatMap((entity: any) =>
          [entity?.id, entity?._id, ...(entity?.identifiers ?? [])].filter(
            Boolean
          )
        )
      );
      const succeededIds = requestedIds.filter((id) => patchedIds.has(id));
      const failedIds = requestedIds.filter((id) => !patchedIds.has(id));

      if (failedIds.length > 0)
        console.error('bulkUpdateEntitiesWithJson failed for', failedIds, {
          errors: result?.errors,
          warnings: result?.warnings,
        });

      return { succeededIds, failedIds };
    },
    setPrimaryMediafile: async (
      _source,
      { entityId, mediafileId },
      { dataSources }
    ) => {
      return await dataSources.CollectionAPI.setMediaPrimaire(
        entityId,
        mediafileId
      );
    },
    setPrimaryThumbnail: async (
      _source,
      { entityId, mediafileId },
      { dataSources }
    ) => {
      return await dataSources.CollectionAPI.setThumbnailPrimaire(
        entityId,
        mediafileId
      );
    },
  },
  BaseEntity: {
    intialValues: async (parent: any, _args) => {
      return parent;
    },
  },
  teaserMetadata: {
    metaData: async (parent: unknown, {}, { dataSources }) => {
      return parent as PanelMetaData;
    },
    relationMetaData: async (parent: unknown, {}, { dataSources }) => {
      return parent as PanelRelationMetaData;
    },
    relationRootData: async (parent: unknown, {}, { dataSources }) => {
      return parent as PanelRelationRootData;
    },
    thumbnail: async (parent: unknown, {}, { dataSources }) => {
      return parent as PanelThumbnail;
    },
    link: async (parent: unknown, {}, { dataSources }) => {
      return parent as PanelLink;
    },
    forceShowContextMenuActions: async (
      _source,
      { input },
      { dataSources }
    ) => {
      return input ? input : false;
    },
    buttons: async (parent: unknown) => {
      return tagContextMenuEntityRole(parent, 'child') as Buttons;
    },
  },
  Buttons: {
    contextMenu: async (parent: unknown) => {
      return parent as ContextMenuActions;
    },
    button: async (
      parent: unknown,
      {},
      { dataSources, customPermissions, parentEntityId },
      info
    ) => {
      const isPermitted = await isContextMenuActionPermitted(
        info,
        parent,
        dataSources,
        customPermissions,
        parentEntityId
      );
      return isPermitted ? (parent as ActionButton) : null;
    },
  },
  ActionButton: {
    label: async (_parent, { input }) => (input ? input : 'no-input'),
    icon: async (_parent, { input }) => (input ? input : 'no-input'),
    can: async (_parent, { input }) => input || [],
    query: async (_parent, { input }) => input as string,
    variables: async (_parent, { input }) => input,
    hideIf: async (_parent, { input }) => input || [],
    onResult: async (_parent, { input }) =>
      (input ?? ActionButtonResult.None) as ActionButtonResult,
  },
  Job: {
    id: async (parent: any, _args, { dataSources }) => {
      return getEntityId(parent);
    },
    uuid: async (parent: any, _args, { dataSources }) => {
      return getEntityId(parent);
    },
    intialValues: async (parent: any, _args, { dataSources }) => {
      return parent;
    },
    allowedViewModes: async (parent: any, _args, { dataSources }) => {
      return parent;
    },
    relationValues: async (parent: any, _args, { dataSources }) => {
      return resolveRelations(parent);
    },
    entityView: async (parent: any, _args, { dataSources }) => {
      return parent;
    },
    teaserMetadata: async (parent: any, _args, { dataSources }) => {
      return parent;
    },
  },
  HistoryVersion: {
    uuid: async (parent: any) => parent.id,
    intialValues: async (parent: any) => parent,
    allowedViewModes: async (parent: any) => parent,
    entityView: async (parent: any) => parent,
    teaserMetadata: async (parent: any) => parent,
  },
  User: {
    intialValues: async (parent: any, _args, { dataSources }) => {
      return parent;
    },
    allowedViewModes: async (parent: any, _args, { dataSources }) => {
      return parent;
    },
    relationValues: async (parent: any, _args, { dataSources }) => {
      return resolveRelations(parent);
    },
    entityView: async (parent: any, _args, { dataSources }) => {
      return parent;
    },
    teaserMetadata: async (parent: any, _args, { dataSources }) => {
      return parent;
    },
  },
  Tenant: {
    id: async (parent: any, _args, { dataSources }) => {
      return getEntityId(parent);
    },
    uuid: async (parent: any, _args, { dataSources }) => {
      return getEntityId(parent);
    },
    intialValues: async (parent: any, _args, { dataSources }) => {
      return parent;
    },
    allowedViewModes: async (parent: any, _args, { dataSources }) => {
      return parent;
    },
    relationValues: async (parent: any, _args, { dataSources }) => {
      return resolveRelations(parent);
    },
    entityView: async (parent: any, _args, { dataSources }) => {
      return parent;
    },
    teaserMetadata: async (parent: any, _args, { dataSources }) => {
      return parent;
    },
  },
  MetadataRelation: {
    linkedEntity: async (parent, _args, { dataSources }) => {
      if (parent.type !== 'hasMediafile') {
        // Check if the Object is an OCR'ed mediafile
        if (
          parent?.metadataOnRelation?.find(
            (m) => m !== null && m.key === 'is_ocr' && Boolean(m.value) === true
          )
        ) {
          // OCR'ed objects are mediafiles, so use getMediaFile
          return await dataSources.CollectionAPI.getEntity(
            parent.key,
            Entitytyping.BaseEntity
          );
        } else {
          // use getEntity for the other things
          //        return await dataSources.CollectionAPI.getEntity(
          //          parseIdToGetMoreData(parent.key)
          //        );
        }
      }
    },
  },
  MetadataAndRelation: {
    __resolveType(obj: any) {
      return isMetaDataRelation(obj);
    },
  },
  IntialValues: {
    id: async (parent: any, {}, { dataSources }) => {
      return parent._id;
    },
    keyValue: async (
      parent: any,
      {
        key: explicitKey,
        source,
        uuid,
        keyAsLabel,
        nestedMetadataKeys,
        containsRelationPropertyKey,
        containsRelationPropertyValue,
        relationKey,
        relationEntityType,
        keyOnMetadata,
        formatter = '',
        technicalOrigin,
        index,
        parentRelations,
        repeatableMetadataKey = '',
        asArray = false,
        relationDirection = RelationDirection.FromEntity,
        relatedEntityRelationKey,
      },
      { dataSources, customFormatters },
      info
    ) => {
      const key = explicitKey ?? String(info.path.key);
      try {
        const resolveObject: { [key: string]: Function } = {
          metadata: () =>
            resolveIntialValueMetadata(
              dataSources,
              parent,
              key,
              keyOnMetadata,
              formatter
            ),
          repeatableMetadata: () =>
            resolveIntialValueRepeatableMetadata(
              dataSources,
              parent,
              key,
              formatter,
              repeatableMetadataKey,
              asArray
            ),
          root: () =>
            resolveIntialValueRoot(
              dataSources,
              parent,
              key,
              formatter,
              customFormatters
            ),
          relations: () =>
            resolveIntialValueRelations(
              dataSources,
              parent,
              key,
              keyAsLabel ?? undefined,
              containsRelationPropertyKey as string,
              containsRelationPropertyValue as string,
              relationEntityType as string,
              formatter as string,
              customFormatters,
              nestedMetadataKeys as string[],
              {
                relationDirection: relationDirection as RelationDirection,
                uuid: uuid as string,
                relatedEntityRelationKey: relatedEntityRelationKey as string,
              }
            ),
          relationMetadata: () =>
            resolveIntialValueRelationMetadata(
              parent,
              key,
              uuid as string,
              relationKey as string,
              formatter as string,
              relationDirection as RelationDirection,
              dataSources
            ),
          relationRootdata: () =>
            resolveIntialValueRelationRootdata(
              parent,
              key,
              uuid as string,
              relationKey as string,
              formatter as string
            ),
          technicalMetadata: () =>
            resolveIntialValueTechnicalMetadata(parent, key),
          metadataOrRelation: () =>
            resolveIntialValueMetadataOrRelation(
              dataSources,
              parent,
              key,
              relationKey as string,
              formatter as string,
              customFormatters
            ),
          typePillLabel: () =>
            resolveIntialValueTypePillLabel(
              parent,
              key,
              index as number,
              formatter
            ),
          location: () =>
            resolveIntialValueLocation(
              dataSources,
              parent,
              key,
              keyOnMetadata,
              formatter
            ),
          parentRoot: () =>
            resolveIntialValueParentRoot(
              dataSources,
              parent,
              key,
              parentRelations as ParentRelationsConfigInput[]
            ),
          parentMetadata: () =>
            resolveIntialValueParentMetadata(
              dataSources,
              parent,
              key,
              parentRelations as ParentRelationsConfigInput[]
            ),
          parentRelations: () =>
            resolveIntialValueParentRelations(
              dataSources,
              parent,
              key,
              parentRelations as ParentRelationsConfigInput[]
            ),
        };

        const returnObject = await resolveObject[source]();
        return returnObject !== undefined ? returnObject : '';
      } catch (e) {
        console.log(e);
        return '';
      }
    },
    keyLabel: async (parent: any, { key, source }, { dataSources }) => {
      try {
        if (source === KeyValueSource.Metadata) {
          const preferredLanguage = dataSources.CollectionAPI.preferredLanguage;
          const metadata = await resolveMetadata(parent, [key], undefined);
          if (metadata.length > 1) {
            return resolveMetadataItemOfPreferredLanguage(
              metadata,
              preferredLanguage
            )?.label;
          }
          return metadata[0]?.label ?? '';
        }
      } catch (e) {
        return '';
      }
    },
    relationMetadata: async (parent: any, { type }, { dataSources }) => {
      const relation = parent?.relations.find(
        (relation: any) => relation.type === type
      );
      return (await dataSources.CollectionAPI.getEntityById(
        relation.key
      )) as IntialValues;
    },
    lockedProperties: async (parent: any) => {
      return resolveIntialValueLockedProperties(parent);
    },
    canUpdate: async (parent: any, {}, { dataSources }) => {
      return mayUpdateEntity(parent, dataSources);
    },
    canDelete: async (parent: any, {}, { dataSources }) => {
      return mayDeleteEntity(parent, dataSources);
    },
  },
  AllowedViewModes: {
    viewModes: async (parent, { input }, { dataSources }) => {
      return input ? input : [{ viewMode: ViewModes.ViewModesList }];
    },
  },
  MediaFileElement: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    isCollapsed: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    type: async (_source, { input }, { dataSources }) => {
      return input || MediaFileElementTypes.Media;
    },
  },
  MapElement: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    isCollapsed: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    center: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? (input as string) : '';
    },
    type: async (_source, { input }, { dataSources }) => {
      return input as string;
    },
    metaData: async (parent: unknown, {}, { dataSources }) => {
      return parent as PanelMetaData;
    },
    mapMetadata: async (parent: unknown, {}, { dataSources }) => {
      return parent as MapMetadata;
    },
    geoJsonFeature: async (parent: unknown, {}, { dataSources }) => {
      return parent as GeoJsonFeature;
    },
    mapFeatureMetadata: async (parent: unknown, {}, { dataSources }) => {
      return parent as MapFeatureMetadata;
    },
    config: async (_source, { input }, { dataSources }) => {
      return input as ConfigItem[];
    },
  },
  HierarchyListElement: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    isCollapsed: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    hierarchyRelationList: async (_source, { input }, { dataSources }) => {
      return input || [];
    },
    customQuery: async (_source, { input }, { dataSources }) => {
      return input || '';
    },
    can: async (_source, { input }, { dataSources }) => {
      return input as string[];
    },
    entityTypeAsCenterPoint: async (_source, { input }, { dataSources }) => {
      return input as Entitytyping;
    },
    centerCoordinatesKey: async (_source, { input }, { dataSources }) => {
      return input || '';
    },
  },
  SingleMediaFileElement: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    isCollapsed: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    type: async (_source, { input }, { dataSources }) => {
      return input || MediaFileElementTypes.Media;
    },
  },
  GraphElement: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    isCollapsed: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    type: async (_source, { input }, { dataSources }) => {
      return input;
    },
    datasource: async (_source, { input }, { dataSources }) => {
      return input;
    },
    dataset: async (_source, { input }, { dataSources }) => {
      return {
        labels: input.labels,
        filter: input.filter,
      };
    },
    timeUnit: async (_source, { input }, { dataSources }) => {
      return input;
    },
    datapoints: async (_source, { input }, { dataSources }) => {
      return input;
    },
    convert_to: async (_source, { input }, { dataSources }) => {
      return input;
    },
  },
  EntityListElement: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    isCollapsed: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    enableAdvancedFilters: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    type: async (_source, { input }, { dataSources }) => {
      return input ? input : 'undefined';
    },
    customQuery: async (parent, { input }, { dataSources }) => {
      return input ? input : 'undefined';
    },
    customQueryFilters: async (parent, { input }, { dataSources }) => {
      return input ? input : 'undefined';
    },
    filtersNeedContext: async (parent, { input }, { dataSources }) => {
      return input ? input : [];
    },
    customQueryEntityPickerList: async (parent, { input }, { dataSources }) => {
      return input ? input : 'undefined';
    },
    customQueryEntityPickerListFilters: async (
      parent,
      { input },
      { dataSources }
    ) => {
      return input ? input : 'undefined';
    },
    searchInputType: async (parent, { input }, { dataSources }) => {
      return input ? input : 'AdvancedInputType';
    },
    entityTypes: async (parent: any, { input }, { dataSources }) => {
      return input || [];
    },
    viewMode: async (parent: any, { input }, { dataSources }) => {
      return input || EntityListViewMode.Library;
    },
    hideInHistory: async (_source, { input }) => {
      return input ?? false;
    },
    actionOnClick: async (_source, { input }) => {
      return input ?? ActionOnClick.Navigate;
    },
    baseLibraryMode: async (parent: any, { input }, { dataSources }) => {
      return input ? input : BaseLibraryModes.NormalBaseLibrary;
    },
    disableLibraryBar: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    entityListElement: async (parent: any, {}, context, info) =>
      resolvePermittedElement(
        parent,
        context,
        info
      ) as Promise<EntityListElement | null>,
    customBulkOperations: async (parent, { input }, { dataSources }) => {
      return input ? input : 'undefined';
    },
    fetchDeepRelations: async (parent: unknown, {}, { dataSources }) => {
      return parent as FetchDeepRelations;
    },
    can: async (parent, { input }, { dataSources }) => {
      return input || [];
    },
    cropMediafileCoordinatesKey: async (parent, { input }, { dataSources }) => {
      return input || '';
    },
    openPreviewByDefault: async (parent, { input }, { dataSources }) => {
      return input ?? null;
    },
    actionsOnResult: async (parent: unknown, {}, { dataSources }) => {
      return parent as ActionsOnResult;
    },
    displayCondition: async (parent: unknown, {}, { dataSources }) => {
      return parent as unknown as DisplayCondition;
    },
    addEntitiesToForms: async (parent, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    localSortKey: async (_parent, { input }) => {
      return input ?? null;
    },
    customPaginationLimitOptions: async (_parent, { input }) => {
      return input ?? null;
    },
    showCountWhenCollapsed: async (_parent, { input }) => {
      return input ?? false;
    },
  },
  DisplayCondition: {
    key: async (_source, { input }, { dataSources }) => {
      return input as string;
    },
    value: async (_source, { input }, { dataSources }) => {
      return input as string;
    },
  },
  ActionsOnResult: {
    type: async (_source, { input }, { dataSources }) => {
      return input as ActionsOnResultTypes;
    },
    options: async (
      _source,
      { input },
      { dataSources, customPermissions, parentEntityId }
    ) => {
      return filterPermittedOptions(
        input,
        dataSources,
        customPermissions,
        parentEntityId
      );
    },
  },
  ManifestViewerElement: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    isCollapsed: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    manifestUrl: async (_source: any, { metadataKey }, { dataSources }) => {
      const value = _source.metadata.find(
        (metadataItem: Metadata) => metadataItem.key === metadataKey
      )?.value;
      return value;
    },
    manifestVersion: async (_source: any, { metadataKey }, { dataSources }) => {
      const value = _source.metadata.find(
        (metadataItem: Metadata) => metadataItem.key === metadataKey
      )?.value;
      return value || 3;
    },
  },
  EntityViewerElement: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    entityId: async (
      _source: any,
      { relationType, metadataKey },
      { dataSources }
    ) => {
      try {
        if (relationType)
          return getRelationsByType(relationType, _source.relations)[0].key;
        return '';
      } catch {
        return '';
      }
    },
  },
  WysiwygElement: {
    label: async (_source, { input }, { dataSources }) => {
      return input;
    },
    metadataKey: async (_source, { input }, { dataSources }) => {
      return input;
    },
    extensions: async (_source, { input }, { dataSources }) => {
      return input;
    },
    taggingConfiguration: async (_source, {}, { dataSources }) => {
      return {} as TaggingExtensionConfiguration;
    },
    wysiwygElementConfiguration: async (_source: any, {}, { dataSources }) => {
      return _source as WysiwygElementConfiguration;
    },
    isMultilingual: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    infoPanel: async (_source, { title, content }) => {
      if (!content) return null;
      return { title: title ?? '', content };
    },
    lockedTooltip: async (_source, { input }, { dataSources }) => {
      return input ?? null;
    },
    copyToClipboard: async (_source, { input }) => {
      return input ?? false;
    },
  },
  MarkdownViewerElement: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    isCollapsed: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    markdownContent: async (_source: any, { metadataKey }, { dataSources }) => {
      const content = _source.metadata.filter(
        (metadataItem: Metadata) => metadataItem.key === metadataKey
      );

      return resolveMetadataItemOfPreferredLanguage(
        content,
        dataSources.CollectionAPI.preferredLanguage
      )?.value;
    },
  },
  WindowElement: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    hideInHistory: async (_source, { input }) => {
      return input ?? false;
    },
    panels: async (
      parent: unknown,
      {},
      { dataSources, customPermissions },
      info
    ) => {
      const isPermitted = await isPanelPermitted(
        info,
        parent,
        dataSources,
        customPermissions
      );
      return isPermitted ? (parent as WindowElementPanel) : null;
    },
    layout: async (_source, { input }, { dataSources }) => {
      return input ? input : WindowElementLayout.Vertical;
    },
    expandButtonOptions: async (parent: unknown, {}, { dataSources }) => {
      return parent as ExpandButtonOptions;
    },
    editMetadataButton: async (_source, { input }, { dataSources }) => {
      return input as EditMetadataButton;
    },
    lineClamp: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    contextMenuActions: async (parent: unknown, {}, { dataSources }) => {
      return tagContextMenuEntityRole(parent, 'parent') as ContextMenuActions;
    },
    windowElementStatus: async (
      _source,
      { windowElementStatusInput },
      { dataSources }
    ) => {
      return windowElementStatusInput as unknown as WindowElementStatus;
    },
  },
  ActionElement: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    actions: async (_source, { input }, { dataSources }) => {
      return input ? input : [Actions.NoActions];
    },
  },
  WindowElementPanel: {
    panelHeaderContent: async (
      _source,
      { panelHeaderContentInput },
      { dataSources }
    ) => {
      return panelHeaderContentInput as unknown as PanelHeaderContent;
    },
    isEditable: async (_source, { input }, { dataSources }) => {
      return input != undefined ? input : false;
    },
    isCollapsed: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    can: async (_source, { input }, { dataSources }) => {
      return input || '';
    },
    canBeMultipleColumns: async (_source, { input }, { dataSources }) => {
      return input;
    },
    panelType: async (_source, { input }, { dataSources }) => {
      return input;
    },
    bulkData: async (
      _source: { [key: string]: any },
      { bulkDataSource },
      { dataSources }
    ) => {
      return _source[bulkDataSource];
    },
    info: async (parent: unknown, {}, { dataSources }) => {
      return parent as PanelInfo;
    },
    metaData: async (parent: any, _args, _context, info) => {
      return withExplicitMetadataKey(parent, info) as PanelMetaData;
    },
    relation: async (parent: any, {}, { dataSources }) => {
      try {
        const relations = (
          await dataSources.CollectionAPI.getRelations(
            removePrefixFromId(parent.uuid)
          )
        ).map((rel: Metadata) => {
          return { value: rel.value || rel.key, label: rel.label || '' };
        });
        return relations as [PanelRelation];
      } catch (e) {
        console.log('Item has no relations');
        return [];
      }
    },
    entityListElement: async (parent: any, {}, context, info) =>
      resolvePermittedElement(
        parent,
        context,
        info
      ) as Promise<EntityListElement | null>,
    wysiwygElement: async (parent: unknown, {}, { dataSources }) => {
      return parent as WysiwygElement;
    },
    repetitionConfig: async (_source, { repetitionKey }, { dataSources }) => {
      if (repetitionKey) return { repetitionKey };
      return { repetitionKey: undefined };
    },
    displayCondition: async (parent: unknown, {}, { dataSources }) => {
      return parent as unknown as DisplayCondition;
    },
  },
  PanelHeaderContent: {
    label: async (_source, {}, { dataSources }) => {
      return _source.label || 'no-input';
    },
    panelStatus: async (_source, {}, { dataSources }) => {
      return _source.panelStatus as PanelStatus;
    },
  },
  PanelStatus: {
    statusMetadataKey: async (_source, {}, { dataSources }) => {
      return _source.statusMetadataKey;
    },
    statusInputField: async (_source, {}, { dataSources }) => {
      return baseFields[
        (_source as unknown as PanelStatusInput).statusInputFieldType
      ];
    },
  },
  WindowElementStatus: {
    label: async (parent, {}, { dataSources }) => {
      return parent.label;
    },
    statusMetadataKey: async (parent, {}, { dataSources }) => {
      return parent.statusMetadataKey;
    },
    statusInputField: async (parent, {}, { dataSources }) => {
      // Duck-type to the only field we use; WindowElementStatusInput is defined
      // in the schema but not yet emitted to generated-types. PanelStatusInput
      // has the same shape but is semantically a different input — avoid
      // borrowing it here and just look up the field type directly.
      return baseFields[
        (parent as unknown as { statusInputFieldType: string })
          .statusInputFieldType
      ];
    },
  },
  ExpandButtonOptions: {
    shown: async (_source, { input }, { dataSources }) => {
      return input ? input : true;
    },
    orientation: async (_source, { input }, { dataSources }) => {
      return input ? input : Orientations.Left;
    },
  },
  PanelInfo: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    value: async (_source: any, { input }, { dataSources }) => {
      return _source[input] || '';
    },
    inputField: async (parent, { type }, { dataSources }) => {
      return baseFields[type];
    },
  },
  PanelMetaData: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    key: async (_source, { input }, _context, info) => {
      return input ?? String(info.path.prev?.key);
    },
    hiddenField: async (_source, { input }, { dataSources }) => {
      return input as HiddenField;
    },
    displayCondition: async (parent: unknown) => {
      return parent as unknown as DisplayCondition;
    },
    unit: async (_source, { input }, { dataSources }) => {
      return input;
    },
    linkText: async (_source, { input }, { dataSources }) => {
      return input;
    },
    inputField: async (parent: any, { type }, _context, info) => {
      const baseField = baseFields[type];
      if (!baseField) return baseField;
      return {
        ...baseField,
        __entity: parent,
        validationContext: {
          entityType: parent?.validationEntityType ?? parent?.type,
          key: parent?.validationKey ?? info?.path?.prev?.key,
        },
      };
    },
    nonEditableField: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    showOnlyInEditMode: async (_source, { input }, { dataSources }) => {
      return input != undefined ? input : false;
    },
    tooltip: async (_source, { input }, { dataSources }) => {
      return input ?? '';
    },
    infoPanel: async (_source, { title, content }) => {
      if (!content) return null;
      return { title: title ?? '', content };
    },
    valueTooltip: async (_source, { input }, { dataSources }) => {
      return (input ?? {}) as PanelMetadataValueTooltipInput;
    },
    lineClamp: async (_source, { input }, { dataSources }) => {
      return input ?? '';
    },
    colSpan: async (_source, { input }) => {
      return input ?? '';
    },
    copyToClipboard: async (_source, { input }, { dataSources }) => {
      return input ?? false;
    },
    masked: async (_source, { input }) => {
      return input ?? false;
    },
    revealQuery: async (_source, { input }) => {
      return input ?? '';
    },
    editFormQuery: async (_source, { input }) => {
      return input ?? null;
    },
    customValue: async (_source, { input }, { dataSources }) => {
      return input ?? '';
    },
    permitted: async (
      parent: unknown,
      { input },
      { dataSources, customPermissions },
      info
    ) => {
      return isPermissionListSatisfied(
        input,
        parent,
        dataSources,
        customPermissions,
        info?.variableValues
      );
    },
    readOnly: resolveReadOnly,
    isMultilingual: async (_source, { input }, { dataSources }) => {
      return input ?? false;
    },
    valueTranslationKey: async (_source, { input }, { dataSources }) => {
      return input ?? '';
    },
    onlyForEntityTypes: async (_source, { input }, { dataSources }) => {
      return input ?? [];
    },
    highlightIfPrimaryMediafile: async (
      _source,
      { input },
      { dataSources }
    ) => {
      return input ?? false;
    },
    highlightIfPrimaryThumbnail: async (
      _source,
      { input },
      { dataSources }
    ) => {
      return input ?? false;
    },
    repetitionConfig: async (_source, { repetitionKey }, { dataSources }) => {
      if (repetitionKey) return { repetitionKey };
      return { repetitionKey: undefined };
    },
    copyValueFromParent: async (_source, { input }, { dataSources }) => {
      return input as CopyValueFromParentIntialValues;
    },
    defaultValue: async (_source, { input }, { dataSources }) => {
      return input as string;
    },
    disabled: async (_source, { input }, { dataSources }) => {
      return input || false;
    },
    lockedTooltip: async (_source, { input }, { dataSources }) => {
      return input ?? null;
    },
  },
  UploadContainer: {
    uploadFlow: async (_source, { input }, { dataSources }) => {
      return input;
    },
    uploadMetadata: async (parent: unknown, {}, { dataSources }) => {
      return parent as PanelMetaData;
    },
    uploadField: async (parent: unknown, {}, { dataSources }) => {
      return parent as UploadField;
    },
  },
  UploadField: {
    label: async (_source, { input }, { dataSources }) => {
      return input || '';
    },
    uploadFieldSize: async (parent: any, { input }, { dataSources }) => {
      return input || UploadFieldSize.Big;
    },
    inputField: async (parent: any, { type }, { dataSources }) => {
      return baseFields[type];
    },
    dryRunUpload: async (parent: any, { input }, { dataSources }) => {
      return input || false;
    },
    extraMediafileType: async (parent: any, { input }, { dataSources }) => {
      return input as string;
    },
    uploadFieldType: async (parent: any, { input }, { dataSources }) => {
      return input || UploadFieldType.Batch;
    },
    templateCsvs: async (parent: any, { input }, { dataSources }) => {
      return input as string[];
    },
    infoLabelUrl: async (parent: any, { input }, { dataSources }) => {
      return input as string;
    },
    addTypeToEndpoint: async (parent: any, { input }, { dataSources }) => {
      return input as boolean;
    },
    extractTypeFromKey: async (parent: any, { input }, { dataSources }) => {
      return input as string;
    },
  },
  FormAction: {
    label: async (_source, { input }, { dataSources }) => {
      return input || '';
    },
    icon: async (_source, { input }, { dataSources }) => {
      return input || DamsIcons.NoIcon;
    },
    actionType: async (_source, { input }, { dataSources }) => {
      return input || ActionType.Submit;
    },
    actionQuery: async (_source, { input }, { dataSources }) => {
      return input || '';
    },
    endpointInformation: async (_source, { input }, { dataSources }) => {
      return input as EndpointInformation;
    },
    creationType: async (_source, { input }, { dataSources }) => {
      return input || Entitytyping.BaseEntity;
    },
    showsFormErrors: async (_source, { input }, { dataSources }) => {
      return input || false;
    },
    actionProgressIndicator: async (_source, _args, { dataSources }) => {
      return {} as ActionProgress;
    },
  },
  ActionProgress: {
    type: async (_source, { input }, { dataSources }) => {
      return input || ActionProgressIndicatorType.Spinner;
    },
    step: async (_source, _args, { dataSources }) => {
      return {} as ActionProgressStep;
    },
  },
  ActionProgressStep: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    stepType: async (_source, { input }, { dataSources }) => {
      return input;
    },
    status: async (_source, _args, { dataSources }) => {
      return ProgressStepStatus.Empty;
    },
  },
  PanelRelationMetaData: {
    readOnly: resolveReadOnly,
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    key: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    unit: async (_source, { input }, { dataSources }) => {
      return input;
    },
    linkText: async (_source, { input }, { dataSources }) => {
      return input;
    },
    inputField: async (parent: any, { type }, { dataSources }) => {
      return baseFields[type];
    },
    showOnlyInEditMode: async (_source, { input }, { dataSources }) => {
      return input ? input : false;
    },
    colSpan: async (_source, { input }) => {
      return input ?? '';
    },
    infoPanel: async (_source, { title, content }) => {
      if (!content) return null;
      return { title: title ?? '', content };
    },
  },
  PanelRelationRootData: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    key: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    unit: async (_source, { input }, { dataSources }) => {
      return input;
    },
    linkText: async (_source, { input }, { dataSources }) => {
      return input;
    },
    inputField: async (parent: any, { type }, { dataSources }) => {
      return baseFields[type];
    },
    showOnlyInEditMode: async (_source, { input }, { dataSources }) => {
      return input ? input : false;
    },
    colSpan: async (_source, { input }) => {
      return input ?? '';
    },
    infoPanel: async (_source, { title, content }) => {
      if (!content) return null;
      return { title: title ?? '', content };
    },
  },
  PanelThumbnail: {
    key: async (_source, { input }, { dataSources }) => {
      return input;
    },
    nativeSize: async (_source, { input }) => {
      return input === true;
    },
    customUrl: async (_source, { input }, { dataSources }) => {
      return input;
    },
    filename: async (
      _source: any,
      { input, fromMediafile },
      { dataSources }
    ) => {
      if (!fromMediafile) return input || '';
      try {
        const thumbnailId: string = _source['primary_thumbnail_id'];
        const mediafile: CollectionAPIMediaFile =
          await dataSources.CollectionAPI.getEntity(
            thumbnailId,
            Entitytyping.BaseEntity
          );

        return mediafile.thumbnail_filename || mediafile.display_filename;
      } catch {
        return '';
      }
    },
    width: async (_source, { input }, { dataSources }) => {
      return input;
    },
    height: async (_source, { input }, { dataSources }) => {
      return input;
    },
  },
  PanelLink: {
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    key: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    linkText: async (_source, { input }, { dataSources }) => {
      return input;
    },
    linkIcon: async (_source, { input }, { dataSources }) => {
      return input;
    },
  },
  Column: {
    size: async (_source, { size }, { dataSources }) => {
      return size as ColumnSizes;
    },
    elements: async (parent: unknown, {}, { dataSources }) => {
      return parent as EntityViewElements;
    },
  },
  ColumnList: {
    column: async (parent: unknown, {}, { dataSources }) => {
      return parent as Column;
    },
  },
  EntityViewElements: {
    entityViewerElement: async (parent: unknown, {}, { dataSources }) => {
      return parent as EntityViewerElement;
    },
    entityListElement: async (parent: any, {}, context, info) =>
      resolvePermittedElement(
        parent,
        context,
        info
      ) as Promise<EntityListElement | null>,
    mediaFileElement: async (parent: unknown, {}, { dataSources }) => {
      return parent as MediaFileElement;
    },
    singleMediaFileElement: async (parent: unknown, {}, { dataSources }) => {
      return parent as SingleMediaFileElement;
    },
    windowElement: async (parent: unknown, {}, { dataSources }) => {
      return parent as WindowElement;
    },
    actionElement: async (parent: unknown, {}, { dataSources }) => {
      return parent as ActionElement;
    },
    graphElement: async (parent: unknown, {}, { dataSources }) => {
      return parent as GraphElement;
    },
    manifestViewerElement: async (parent: unknown, {}, { dataSources }) => {
      return parent as ManifestViewerElement;
    },
    markdownViewerElement: async (parent: unknown, {}, { dataSources }) => {
      return parent as MarkdownViewerElement;
    },
    mapElement: async (parent: unknown, {}, { dataSources }) => {
      return parent as MapElement;
    },
    wysiwygElement: async (parent: unknown, {}, { dataSources }) => {
      return parent as WysiwygElement;
    },
    hierarchyListElement: async (parent: any, {}, context, info) =>
      resolvePermittedElement(
        parent,
        context,
        info
      ) as Promise<HierarchyListElement | null>,
    commentsElement: async (parent: unknown, {}, { dataSources }) => {
      if (!commentsEnabled()) return null;
      const mayReadComments = await isEntityTypePermitted(
        'comment',
        Permission.Canread,
        dataSources
      );
      return mayReadComments ? (parent as CommentsElement) : null;
    },
  },
  CommentsElement: {
    label: async (_parent: unknown, { input }) => {
      return input;
    },
    parentEntityFilterKey: async (_parent: unknown, { input }) => {
      return input;
    },
    readOnly: async (parent: unknown, {}, { dataSources }) =>
      !(await isCommentPostingPermitted(parent, dataSources)),
    composer: async (parent: unknown, {}, { dataSources }) => {
      return parent as WysiwygElement;
    },
    createFields: async (parent: unknown, {}, { dataSources }) => {
      return parent as CommentCreateFields;
    },
  },
  CommentCreateFields: {
    metaData: async (parent: unknown, {}, { dataSources }) => {
      return parent as PanelMetaData;
    },
  },
  MenuWrapper: {
    menu: async (parent, {}, { dataSources }) => {
      return parent.menu;
    },
  },
  Menu: {
    menuItem: async (
      _source,
      {
        label,
        entityType,
        icon,
        isLoggedIn,
        typeLink,
        requiresAuth,
        can,
        badge,
        showChildBadgeTotal,
      },
      { dataSources, customPermissions }
    ) => {
      const isPermitted = await isMenuItemPermitted(
        {
          can,
          entityType,
          requiresAuth,
          neededPermission: typeLink?.modal?.neededPermission,
        },
        dataSources,
        customPermissions
      );
      if (!isPermitted) return null;

      return {
        label,
        entityType,
        icon,
        isLoggedIn,
        typeLink,
        requiresAuth,
        can,
        badge,
        showChildBadgeTotal,
      };
    },
  },
  MenuItem: {
    label: async (parent, {}, { dataSources }) => {
      return parent.label;
    },
    entityType: async (parent, {}, { dataSources }) => {
      return parent.entityType as Entitytyping;
    },
    subMenu: async (parent, { name }, { dataSources }) => {
      return { name };
    },
    icon: async (parent, {}, { dataSources }) => {
      return parent.icon as MenuIcons;
    },
    isLoggedIn: async (parent, {}, { dataSources }) => {
      return parent.isLoggedIn as boolean;
    },
    typeLink: async (parent, {}, { dataSources }) => {
      return parent.typeLink as MenuTypeLink;
    },
    requiresAuth: async (parent, {}, { dataSources }) => {
      return parent.requiresAuth as boolean;
    },
    can: async (parent, {}, { dataSources }) => {
      return parent.can as string[];
    },
    badge: async (parent) => {
      return parent.badge as MenuBadge;
    },
    showChildBadgeTotal: async (parent) => {
      return parent.showChildBadgeTotal as boolean;
    },
  },
  DropzoneEntityToCreate: {
    options: async (parent, { input }, { dataSources }) => {
      return input;
    },
  },
  SortOptions: {
    options: async (
      parent,
      { input, excludeBaseSortOptions },
      { dataSources, customPermissions, parentEntityId }
    ) => {
      let baseSortOptions: DropdownOption[] = [];
      if (!excludeBaseSortOptions)
        baseSortOptions = [
          {
            icon: DamsIcons.NoIcon,
            label: 'metadata.labels.date-updated',
            value: 'date_updated',
          },
          {
            icon: DamsIcons.NoIcon,
            label: 'metadata.labels.last-editor',
            value: 'last_editor',
          },
        ];
      const permittedInput = await filterPermittedOptions(
        input,
        dataSources,
        customPermissions,
        parentEntityId
      );
      return [
        ...permittedInput.filter((option) => option.primary),
        ...baseSortOptions,
        ...permittedInput.filter((option) => !option.primary),
      ];
    },
    isAsc: async (parent, { input }, { dataSources }) => {
      return input ? input : SortingDirection.Asc;
    },
  },
  GroupByOptions: {
    options: async (_parent, { input, defaults }, { dataSources }) => {
      return resolveGroupByOptions(input, defaults, (key) =>
        dataSources.CollectionAPI.getSessionInfo(key)
      );
    },
  },
  DropdownOption: {
    subOptions: async (
      parent,
      {},
      { dataSources, customPermissions, parentEntityId }
    ) => {
      if (!parent.subOptions?.length) return parent.subOptions ?? null;
      return filterPermittedOptions(
        parent.subOptions.filter(Boolean) as DropdownOption[],
        dataSources,
        customPermissions,
        parentEntityId
      );
    },
  },
  BulkOperationOptions: {
    options: async (
      parent,
      { condition, input },
      { dataSources, customPermissions, parentEntityId }
    ) => {
      const allowedByCondition = !condition
        ? input
        : input.filter(
            (option) =>
              !option.allowCondition ||
              option.allowCondition.includes(condition)
          );
      return filterPermittedOptions(
        allowedByCondition,
        dataSources,
        customPermissions,
        parentEntityId
      );
    },
  },
  DeleteQueryOptions: {
    deleteEntityLabel: async (parent, { input }, { dataSources }) => {
      return input as string;
    },
    customQueryDeleteRelations: async (parent, { input }, { dataSources }) => {
      return input as string;
    },
    customQueryDeleteRelationsFilters: async (
      parent,
      { input },
      { dataSources }
    ) => {
      return input as string;
    },
    customQueryEntityTypes: async (parent, { input }, { dataSources }) => {
      return input as Entitytyping[];
    },
    deleteRelationsLabel: async (parent, { input }, { dataSources }) => {
      return input as string;
    },
    customQueryBlockingRelations: async (
      parent,
      { input },
      { dataSources }
    ) => {
      return input as string;
    },
    customQueryBlockingRelationsFilters: async (
      parent,
      { input },
      { dataSources }
    ) => {
      return input as string;
    },
    customQueryBlockingEntityTypes: async (
      parent,
      { input },
      { dataSources }
    ) => {
      return input as Entitytyping[];
    },
    blockingRelationsLabel: async (parent, { input }, { dataSources }) => {
      return input as string;
    },
  },
  MapMetadata: {
    value: async (
      parent: any,
      { key, source, defaultValue, relationKey },
      { dataSources }
    ) => {
      const resolveObject: { [key: string]: Function } = {
        metadata: () =>
          prepareMetadataFieldForMapData(parent.metadata, key, defaultValue),
        location: () =>
          prepareLocationFieldForMapData(parent.location, key, defaultValue),
        root: () =>
          resolveIntialValueRoot(dataSources, parent, key, null, undefined),
        relations: () =>
          prepareRelationFieldForMapData(
            dataSources,
            parent.relations,
            key,
            relationKey
          ),
      };
      return (await resolveObject[source]()) || '';
    },
  },
  GeoJsonFeature: {
    value: async (
      parent: any,
      { id, weight, coordinates },
      { dataSources }
    ) => {
      const resolveObject: { [key: string]: Function } = {
        root: (currentKey: string, currentDefaultValue: any) =>
          resolveIntialValueRoot(
            dataSources,
            parent,
            currentKey,
            null,
            undefined
          ),
        metadata: (currentKey: string, currentDefaultValue: any) =>
          prepareMetadataFieldForMapData(
            parent.metadata,
            currentKey,
            currentDefaultValue
          ),
        location: (currentKey: string, currentDefaultValue: any) =>
          prepareLocationFieldForMapData(
            parent.location,
            currentKey,
            currentDefaultValue
          ),
      };

      const coordinatesValue =
        (await resolveObject[coordinates.source](
          coordinates.key,
          coordinates.defaultValue
        )) || '';
      const idValue =
        (await resolveObject[id.source](id.key, id.defaultValue)) || '';
      const weightValue =
        (await resolveObject[weight.source](weight.key, weight.defaultValue)) ||
        '';

      return {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: normalizeCoordinatesForHeatmap(coordinatesValue),
        },
        properties: {
          id: idValue,
          weight: normalizeWeightForHeatmap(weightValue, weight.minimalValue), // value between 0 and 1
        },
      };
    },
  },
  FetchDeepRelations: {
    deepRelationsFetchStrategy: async (parent, { input }, { dataSources }) => {
      return input as DeepRelationsFetchStrategy;
    },
    entityTypes: async (parent, { input }, { dataSources }) => {
      return input as Entitytyping[];
    },
    routeConfig: async (parent, { input }, { dataSources }) => {
      return input as BreadCrumbRoute[];
    },
    amountOfRecursions: async (parent, { input }, { dataSources }) => {
      return input as number;
    },
  },
  PaginationLimitOptions: {
    options: async (parent, { input }, { dataSources }) => {
      return input;
    },
  },
  PreviewComponent: {
    type: async (parent, { input }, { dataSources }) => {
      return input as PreviewTypes;
    },
    title: async (parent, { input }, { dataSources }) => {
      return input as string;
    },
    listItemsCoverage: async (parent, { input }, { dataSources }) => {
      return input as ListItemCoverageTypes;
    },
    previewQuery: async (parent, { input }, { dataSources }) => {
      return input as string;
    },
    openByDefault: async (parent, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    metadataPreviewQuery: async (parent, { input }, { dataSources }) => {
      return input as string;
    },
    showCurrentPreviewFlow: async (parent, { input }, { dataSources }) => {
      return input !== undefined ? input : true;
    },
    previewConfiguration: async (parent, {}, { dataSources }) => {
      return {};
    },
    changesPreview: async () => {
      return {} as ChangesPreview;
    },
  },
  ChangesPreview: {
    query: async (_parent, { input }) => input,
    relationType: async (_parent, { input }) => input,
    entityType: async (_parent, { input }) => input,
    changedKeysKey: async (_parent, { input }) => input,
  },
  PreviewConfiguration: {
    keepLastActiveItemHighlighted: async (
      parent,
      { input },
      { dataSources }
    ) => {
      return input !== undefined ? input : false;
    },
  },
  FormTab: {
    formFields: async (parent: any, {}, { dataSources }) => {
      return parent as FormFields;
    },
    formKey: async (parent: any, { input }, { dataSources }) => {
      return input as string;
    },
    label: async (parent: any, { input }, { dataSources }) => {
      return input as string;
    },
    relationType: async (parent: any, { input }, { dataSources }) => {
      return input as string;
    },
    copyFromParent: async (parent: any, { input }, { dataSources }) => {
      return input as CopyFromParentConfig;
    },
  },
  Form: {
    label: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    infoLabel: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    modalStyle: async (parent: any, { input }, { dataSources }) => {
      return input;
    },
    copyFromParent: async (parent: any, { input }, { dataSources }) => {
      return input as CopyFromParentConfig;
    },
    formTab: async (parent: any, {}, { dataSources }) => {
      return parent as FormTab;
    },
  },
  FormFields: {
    metaData: async (parent: any, _args, _context, info) => {
      return withExplicitMetadataKey(parent, info) as PanelMetaData;
    },
    uploadContainer: async (parent: any, {}, { dataSources }) => {
      return parent as UploadContainer;
    },
    action: async (parent: any, {}, { dataSources }) => {
      return parent as FormAction;
    },
  },
  InputField: {
    fieldName: async (parent, { input }, { dataSources }) => {
      return input || '';
    },
    selectedOptions: async (parent: any, _args, { dataSources }, info) => {
      const inEntityView = info.path
        ? JSON.stringify(info.path).includes('"entityView"')
        : false;
      if (!inEntityView || !parent.__entity) return null;
      return resolveSelectedOptions(parent, parent.__entity, dataSources);
    },
    type: async (parent, _args, { dataSources }) => {
      return parent.type;
    },
    validation: async (parent: any, { input }, { validationRules }) => {
      const queryInput = parent.validation ?? input;
      const { entityType, key } = parent.validationContext ?? {};
      return mergeValidations(
        normalizeValidation(queryInput),
        getFieldValidation(validationRules, entityType, key),
        isRegistryOptOut(queryInput)
      );
    },
    options: async (parent, _args, { dataSources }) => {
      const options = parent['options'] || [];
      if (!parent.optionImages) return options;
      return await attachOptionImages(
        options,
        parent.optionImages as OptionImagesConfig,
        dataSources
      );
    },
    subFields: async (parent, _args, { dataSources }) => {
      return parent.subFields || [];
    },
    relationType: async (parent, _args, { dataSources }) => {
      if (parent.relationType) return parent.relationType;
      const entityType: Entitytyping[] = parseItemTypesFromInputField(
        parent
      ) as Entitytyping[];
      if (!entityType) return '';
      return parseRelationTypesForEntityType(entityType[0]).relationType;
    },
    fromRelationType: async (parent, _args, { dataSources }) => {
      if (parent.fromRelationType) return parent.fromRelationType;
      const entityType: Entitytyping[] = parseItemTypesFromInputField(
        parent
      ) as Entitytyping[];
      if (!entityType) return '';
      return parseRelationTypesForEntityType(entityType[0]).fromRelationType;
    },
    advancedFilterInputForRetrievingOptions: async (
      parent,
      _args,
      { dataSources }
    ) => {
      const sessionRegex = /^session-\$(.+)$/;
      const filters = parent.advancedFilterInputForRetrievingOptions || [];
      return Promise.all(
        filters.map(async (item: AdvancedFilterInputType) => {
          const { value, ...rest } = item;
          if (typeof value !== 'string') return { ...rest, value };
          const match = value.match(sessionRegex);
          if (!match?.[1]) return { ...rest, value };
          const sessionValue = await dataSources.CollectionAPI.getSessionInfo(
            match[1]
          );
          return { ...rest, value: sessionValue };
        })
      );
    },
    advancedFilterInputForRetrievingRelatedOptions: async (
      parent,
      _args,
      { dataSources }
    ) => {
      return parent.advancedFilterInputForRetrievingRelatedOptions || [];
    },
    advancedFilterInputForRetrievingAllOptions: async (
      parent,
      _args,
      { dataSources }
    ) => {
      return parent.advancedFilterInputForRetrievingAllOptions || [];
    },
    advancedFilterInputForSearchingOptions: async (
      parent,
      _args,
      { dataSources }
    ) => {
      const emptyFilterInput = { type: AdvancedFilterTypes.Text, value: '*' };
      return parent.advancedFilterInputForSearchingOptions || emptyFilterInput;
    },
    autoSelectable: async (parent, _args, { dataSources }) => {
      return parent.autoSelectable || false;
    },
    disabled: async (parent, _args, { dataSources }) => {
      return parent.disabled || false;
    },
    canCreateEntityFromOption: async (parent, _args, { dataSources }) => {
      return parent.canCreateEntityFromOption || false;
    },
    deferEntityCreation: async (parent, _args, { dataSources }) => {
      return parent.deferEntityCreation || false;
    },
    canOpenEntityInModal: async (parent, _args, { dataSources }) => {
      return parent.canOpenEntityInModal || false;
    },
    dependsOn: async (parent, _args, { dataSources }) => {
      return parent.dependsOn || '';
    },
    hasVirtualKeyboard: async (parent, _args, { dataSources }) => {
      return parent.hasVirtualKeyboard || false;
    },
    virtualKeyboardConfig: async (parent, { input }, { dataSources }) => {
      return input as VirtualKeyboardConfig;
    },
    metadataKeyToCreateEntityFromOption: async (
      parent,
      _args,
      { dataSources }
    ) => {
      return parent.metadataKeyToCreateEntityFromOption || '';
    },
    metadataToCreateEntityFromOption: async (parent) => {
      return parent.metadataToCreateEntityFromOption || [];
    },
    fieldKeyToSave: async (parent, { input }, { dataSources }) => {
      return input as string;
    },
    isMetadataField: async (parent, _args, { dataSources }) => {
      return parent.isMetadataField || false;
    },
    readOnlyValueAsPlainText: async (parent, _args, { dataSources }) => {
      return parent.readOnlyValueAsPlainText || false;
    },
    valueAsList: async (parent) => {
      return parent.valueAsList || false;
    },
    multiple: async (parent, _args, { dataSources }) => {
      return parent.multiple || false;
    },
    entityType: async (parent, _args, { dataSources }) => {
      return parent.entityType || '';
    },
    metadataOnRelationFieldConfig: async (parent, _args, { dataSources }) => {
      return parent.metadataOnRelationFieldConfig as MetadataOnRelationFieldConfig;
    },
    entityPickerSearchConfig: (_parent: any, { input }: { input?: any }) =>
      input ?? null,
    visibleIf: (_parent: any, { input }: { input?: any }) => input ?? null,
  },
  VisibleIf: {
    dependsOn: (parent: any) => parent.dependsOn,
    values: (parent: any) => parent.values ?? [],
  },
  EntityPickerSearchConfig: {
    mode: (parent: any) => parent?.mode ?? null,
    metadataKeys: (parent: any) => parent?.metadataKeys ?? null,
    acceptedTypes: (parent: any) => parent?.acceptedTypes ?? null,
    staticFilters: (parent: any) => parent?.staticFilters ?? null,
  },
  VirtualKeyboardConfig: {
    layouts: async (parent: any, _args: any) => {
      return parent.layouts;
    },
  },
  SubField: {
    label: async (parent: any, _args: any) => {
      return parent.label;
    },
    key: async (parent: any, _args: any) => {
      return parent.key;
    },
    inputField: async (parent: any, _args: any) => {
      return parent.inputField;
    },
    hidden: async (parent: any, _args: any) => {
      return parent.hidden ?? false;
    },
    entitySourceKey: async (parent: any, _args: any) => {
      return parent.entitySourceKey ?? null;
    },
    isCandidateList: async (parent: any, _args: any) => {
      return parent.isCandidateList ?? false;
    },
  },
  ContextMenuActions: {
    doLinkAction: async (
      parent: unknown,
      {},
      { dataSources, customPermissions, parentEntityId },
      info
    ) => {
      const isPermitted = await isContextMenuActionPermitted(
        info,
        parent,
        dataSources,
        customPermissions,
        parentEntityId
      );
      return isPermitted ? (parent as ContextMenuLinkAction) : null;
    },
    doGeneralAction: async (
      parent: unknown,
      {},
      { dataSources, customPermissions, parentEntityId },
      info
    ) => {
      const isPermitted = await isContextMenuActionPermitted(
        info,
        parent,
        dataSources,
        customPermissions,
        parentEntityId
      );
      return isPermitted ? (parent as ContextMenuGeneralAction) : null;
    },
    doElodyAction: async (
      parent: unknown,
      {},
      { dataSources, customPermissions, parentEntityId },
      info
    ) => {
      const isPermitted = await isContextMenuActionPermitted(
        info,
        parent,
        dataSources,
        customPermissions,
        parentEntityId
      );
      return isPermitted ? (parent as ContextMenuElodyAction) : null;
    },
    doCustomAction: async (
      parent: unknown,
      {},
      { dataSources, customPermissions, parentEntityId },
      info
    ) => {
      const isPermitted = await isContextMenuActionPermitted(
        info,
        parent,
        dataSources,
        customPermissions,
        parentEntityId
      );
      return isPermitted ? (parent as ContextMenuCustomAction) : null;
    },
    doQueryAction: async (
      parent: unknown,
      {},
      { dataSources, customPermissions, parentEntityId },
      info
    ) => {
      const isPermitted = await isContextMenuActionPermitted(
        info,
        parent,
        dataSources,
        customPermissions,
        parentEntityId
      );
      return isPermitted ? (parent as ContextMenuQueryAction) : null;
    },
  },
  ContextMenuLinkAction: {
    tone: (_source, { input }) => {
      return input ?? ActionTone.Default;
    },
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    icon: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    can: async (_source, { input }, { dataSources }) => {
      return input || [];
    },
  },
  ContextMenuElodyAction: {
    tone: (_source, { input }) => {
      return input ?? ActionTone.Default;
    },
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    action: async (_source, { input }, { dataSources }) => {
      return input as ContextMenuElodyActionEnum;
    },
    icon: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    can: async (_source, { input }, { dataSources }) => {
      return input || [];
    },
    formQuery: async (_source, { input }, { dataSources }) => {
      return input || '';
    },
    hidden: async (_source: any, { input }, { dataSources }) => {
      return evaluateMetadataConditions(_source.metadata, input as string[]);
    },
    formFlow: async (_source, { input }, { dataSources }) => {
      return input || ContextMenuFormFlow.Update;
    },
    showAsButton: (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    formTitle: async (_source, { input }, { dataSources }) => {
      return input || '';
    },
  },
  ContextMenuGeneralAction: {
    tone: (_source, { input }) => {
      return input ?? ActionTone.Default;
    },
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    action: async (_source, { input }, { dataSources }) => {
      return input as ContextMenuGeneralActionEnum;
    },
    icon: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    can: async (_source, { input }, { dataSources }) => {
      return input || [];
    },
  },
  ContextMenuCustomAction: {
    tone: (_source, { input }) => {
      return input ?? ActionTone.Default;
    },
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    action: async (_source, { input }, { dataSources }) => {
      return input as ContextMenuElodyActionEnum;
    },
    icon: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    can: async (_source, { input }, { dataSources }) => {
      return input || [];
    },
    endpointUrl: async (_source, { input }, { dataSources }) => {
      return input || '';
    },
    endpointMethod: async (_source, { input }, { dataSources }) => {
      return input || '';
    },
  },
  ContextMenuQueryAction: {
    tone: (_source, { input }) => {
      return input ?? ActionTone.Default;
    },
    label: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    icon: async (_source, { input }, { dataSources }) => {
      return input ? input : 'no-input';
    },
    query: async (_source, { input }, { dataSources }) => {
      return input || '';
    },
    refreshAfterAction: async (_source, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    navigateToCreatedEntity: async (_source, { input }, { dataSources }) => {
      return input ?? false;
    },
    can: async (_source, { input }, { dataSources }) => {
      return input || [];
    },
  },
  TaggingExtensionConfiguration: {
    customQuery: async (_source, { input }, { dataSources }) => {
      return input;
    },
    taggableEntityConfiguration: async (
      _source,
      { configuration },
      { dataSources }
    ) => {
      return configuration;
    },
  },
  WysiwygElementConfiguration: {
    customEditorStyles: async (_source: any, { input }) => {
      return input || null;
    },
    showLineNumbers: async (_source: any, { input }, { dataSources }) => {
      return input || false;
    },
    virtualKeyboardLayouts: async (
      _source: any,
      { input },
      { dataSources }
    ) => {
      // In order to display different language layouts we need to define that resolver on a client side.
      // So by default we have an English layout and others we can add through that resolver. Simple example below:
      // ----------------------------------------------------
      // const allKeyboardLayouts: { [key: string]: any } = {
      //   'nl': {
      //     default: "q w e",
      //     shift: "Q W E"
      //   }
      // };
      // const requestedLayouts: { [key: string]: any } = {};
      // input.forEach((key: string) => {
      //   if (allKeyboardLayouts[key]) {
      //     requestedLayouts[key] = allKeyboardLayouts[key];
      //   }
      // });
      // return requestedLayouts;
      // ----------------------------------------------------

      return input || {};
    },
    transliterationConfig: async (_source: any) => {
      return {};
    },
  },
  WysiwygTransliterationConfig: {
    transliterationConfigItem: async (
      _source: any,
      {
        label,
        mappingKey,
        insertSpaces,
      }: { label: string; mappingKey: string; insertSpaces?: boolean }
    ) => {
      return { label, mappingKey, insertSpaces };
    },
    enabledByProperty: async (_source: any, { input }: { input?: string }) => {
      return input || null;
    },
  },
  TransliterationConfigItem: {
    label: async (_source: any) => {
      return _source.label;
    },
    mapping: async (_source: any) => {
      return null;
    },
    insertSpaces: async (_source: any) => {
      return _source.insertSpaces ?? false;
    },
  },
  AdvancedFilters: {
    advancedFilter: async (
      _source,
      {
        lookup,
        type,
        selectionOption,
        parentKey,
        key,
        itemTypes,
        label,
        isDisplayedByDefault,
        showTimeForDateFilter,
        advancedFilterInputForRetrievingOptions,
        options,
        aggregation,
        min,
        max,
        unit,
        context,
        useOldWayToFetchOptions,
        entityType,
        matchExact,
        distinctBy,
        filterOptionsMapping,
        limitConfig,
        optionLabelKeys,
        operator,
        facets,
        bucket,
        includeDefaultValuesFromIntialValues,
        defaultMatcher,
        allowedMatchers,
        matchersType,
        matcherLabels,
        containsLookup,
        minDropdownSearchCharacters,
        can,
      },
      resolverContext
    ) => {
      const ownerEntityType = (_source as { entityType?: string })?.entityType;
      const isRequired =
        !allowedMatchers &&
        !isEmptinessMatcher(defaultMatcher) &&
        isRequiredFilter(
          resolverContext?.validationRules,
          ownerEntityType,
          key,
          () => getCurrentEnvironment().features.simpleSearch?.clientKeyFormat
        );
      if (can?.length) {
        const permitted = await evaluateAdvancedPermission(
          can[0] as string,
          resolverContext.dataSources,
          resolverContext.customPermissions
        );
        if (!permitted) return null;
      }
      return {
        lookup,
        type,
        selectionOption: selectionOption || AutocompleteSelectionOptions.Auto,
        parentKey,
        key,
        itemTypes,
        label: label || '',
        isDisplayedByDefault: isDisplayedByDefault || false,
        showTimeForDateFilter: showTimeForDateFilter,
        options: options ?? [],
        advancedFilterInputForRetrievingOptions,
        minDropdownSearchCharacters,
        aggregation,
        defaultValue: '',
        doNotOverrideValue: false,
        hidden: false,
        min,
        max,
        unit,
        context,
        matchExact,
        distinctBy,
        useOldWayToFetchOptions,
        entityType,
        filterOptionsMapping,
        limitConfig,
        optionLabelKeys,
        operator,
        facets,
        bucket,
        includeDefaultValuesFromIntialValues,
        defaultMatcher,
        allowedMatchers: isRequired ? MATCHERS_FOR_REQUIRED_FIELDS : allowedMatchers,
        matchersType,
        matcherLabels,
        containsLookup,
      };
    },
  },
  AdvancedFilter: {
    lookup: async (parent) => {
      return parent.lookup as LookupInputType;
    },
    type: async (parent) => {
      return parent.type;
    },
    selectionOption: async (parent) => {
      return parent.selectionOption || AutocompleteSelectionOptions.Auto;
    },
    parentKey: async (parent) => {
      return parent.parentKey || '';
    },
    key: async (parent) => {
      return parent.key || '';
    },
    itemTypes: async (parent) => {
      return parent.itemTypes || [];
    },
    label: async (parent) => {
      return parent.label || '';
    },
    isDisplayedByDefault: async (parent) => {
      return parent.isDisplayedByDefault || false;
    },
    showTimeForDateFilter: async (parent) => {
      return parent.showTimeForDateFilter !== undefined
        ? parent.showTimeForDateFilter
        : true;
    },
    options: async (parent) => {
      return parent.options ?? [];
    },
    advancedFilterInputForRetrievingOptions: async (
      parent,
      _,
      { dataSources }
    ) => {
      const processFilterItem = async (item: AdvancedFilterInputType) => {
        const { value, ...rest } = item;

        if (typeof value !== 'string') {
          return { ...rest, value };
        }

        const sessionRegex = /^session-\$(.+)$/;
        const match = value.match(sessionRegex);

        if (!match?.[1]) {
          return { ...rest, value };
        }

        const sessionValue = await dataSources.CollectionAPI.getSessionInfo(
          match[1]
        );
        return { ...rest, value: sessionValue };
      };

      const originalFilters =
        parent.advancedFilterInputForRetrievingOptions || [];
      const processedFilters = await Promise.all(
        originalFilters.map(processFilterItem)
      );
      return processedFilters as AdvancedFilterInputType[];
    },
    aggregation: async (parent) => {
      return parent.aggregation || '';
    },
    defaultValue: async (parent, { value }, { dataSources }) => {
      if (value && typeof value === 'string') {
        const sessionRegex = /^session-\$(.+)$/;
        let match = value.match(sessionRegex);
        if (match && match[1])
          return await dataSources.CollectionAPI.getSessionInfo(match[1]);

        const relationsRegex = /^parent.relationValues-\$(.+)$/;
        match = value.match(relationsRegex);
        if (match && match[1]) {
          const relations = parent?.context || [''];
          const defaultValueInfo = match[1].split('-');
          if (defaultValueInfo[0] === 'components') {
            const relation = relations[0]?.components?.filter(
              (relation: any) =>
                relation.label === defaultValueInfo[defaultValueInfo.length - 1]
            );
            if (relation?.length <= 0) return [''];
            const key = relation?.[0].key;
            if (key) {
              return [key, 'entities/' + key, 'mediafiles/' + key];
            }
          }
        }
        const dateRegex = /^date-\$(.+)$/;
        match = value.match(dateRegex);
        if (match && match[1]) {
          if (match[1] == 'yesterdaystart')
            return getYesterdayFormatted('start');
          if (match[1] == 'yesterdayend') return getYesterdayFormatted('end');
          if (match[1] == 'todaystart') return getDaysAgoFormatted(0, 'start');
          if (match[1] == 'todayend') return getDaysAgoFormatted(0, 'end');
          // date-$last<n>daysstart / date-$last<n>daysend, e.g. date-$last7daysstart
          const daysAgo = match[1].match(/^last(\d+)days(start|end)$/);
          if (daysAgo)
            return getDaysAgoFormatted(
              Number(daysAgo[1]),
              daysAgo[2] as 'start' | 'end'
            );
        }
      }
      return value;
    },
    defaultValueMapping: (parent, { value }) => {
      return value as ValueMapping[];
    },
    doNotOverrideDefaultValue: (parent, { value }) => {
      return value !== undefined ? value : false;
    },
    hidden: (parent, { value }) => {
      return value ? value : false;
    },
    tooltip: (parent, { value }) => {
      return value ? value : false;
    },
    min: (parent) => {
      return parent?.min ?? 0;
    },
    max: (parent) => {
      return parent?.max ?? 0;
    },
    unit: (parent) => {
      return parent?.unit ?? '';
    },
    minDropdownSearchCharacters: (parent, { value }) => {
      return value ?? 3;
    },
    useOldWayToFetchOptions: (parent) => {
      return parent.useOldWayToFetchOptions ?? false;
    },
    entityType: (parent) => {
      return parent.entityType ?? '';
    },
    filterOptionsMapping: (parent) => {
      return parent.filterOptionsMapping as FilterOptionsMappingType;
    },
    limitConfig: (parent) => {
      return parent.limitConfig as AdvancedFilterLimitConfigType;
    },
    operator: (parent) => {
      return parent.operator as Operator;
    },
    facets: (parent) => {
      return parent.facets || [];
    },
    bucket: (parent) => {
      return parent.bucket || '';
    },
    includeDefaultValuesFromIntialValues: (parent) => {
      return parent.includeDefaultValuesFromIntialValues || [];
    },
    defaultMatcher: (parent) => {
      return parent.defaultMatcher || null;
    },
    allowedMatchers: (parent, rest) => {
      return parent.allowedMatchers || null;
    },
    matchersType: (parent) => {
      return parent.matchersType || null;
    },
    matcherLabels: (parent) => {
      return parent.matcherLabels || null;
    },
    containsLookup: (parent) => {
      return parent.containsLookup || null;
    },
  },
  ValueMapping: {
    value: (parent) => {
      return parent.value || null;
    },
    mapping: (parent) => {
      return parent.mapping || null;
    },
  },
  MapFeatureMetadata: {
    metaData: async (parent: unknown, {}, { dataSources }) => {
      return parent as PanelMetaData;
    },
  },
  RepetitiveForm: {
    label: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    repeatable: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    linear: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    startOnFirstStep: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    refetchOnFinish: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    returnsSelection: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    routeToStep: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    routeToRoute: async (parent: any, { input }, { dataSources }) => {
      return input || 'SingleEntity';
    },
    steps: async (parent: any, {}, { dataSources }) => {
      // each aliased `steps` field in the self-describing query yields one step
      return [parent ?? {}] as RepetitiveStep[];
    },
    finalize: async (parent: any, {}, { dataSources }) => {
      return parent as RepetitiveFinalize;
    },
    finalizeOnHost: async (parent: any, {}, { dataSources }) => {
      return parent as RepetitiveHostFinalize;
    },
  },
  RepetitiveHostFinalize: {
    fromStep: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    relationType: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    replaceExisting: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
  },
  RepetitiveStep: {
    key: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    label: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    entityType: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    createForm: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    showBackButton: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : true;
    },
    skipSearchIfPriorIsNew: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    metadataOnly: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : false;
    },
    acceptedTypes: async (parent: any, { input }, { dataSources }) => {
      return input || [];
    },
    pickerQuery: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    pickerFiltersQuery: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    pickerFiltersCollapsed: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : true;
    },
    maxSelection: async (parent: any, { input }, { dataSources }) => {
      return input ?? -1;
    },
    overviewFields: async (parent: any, { input }, { dataSources }) => {
      return input || [];
    },
    creatableTypes: async (parent: any, { input }, { dataSources }) => {
      return input || [];
    },
    creatableTypeFromParentKey: async (
      parent: any,
      { input },
      { dataSources }
    ) => {
      return input || '';
    },
    terminalActionLabel: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    scopeToRelationOf: async (parent: any, {}, { dataSources }) => {
      return parent as RepetitiveStepScope;
    },
    markCurrentOnHost: async (parent: any, {}, { dataSources }) => {
      return parent as RepetitiveStepHostMark;
    },
    relations: async (parent: any, {}, { dataSources }) => {
      return [parent ?? {}] as RepetitiveStepRelation[];
    },
    entityPickerSearchConfig: async (parent: any, { input }: { input?: any }) =>
      input ?? null,
  },
  RepetitiveFinalize: {
    label: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    entityType: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    createForm: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    creatableTypes: async (parent: any, { input }, { dataSources }) => {
      return input || [];
    },
    relations: async (parent: any, {}, { dataSources }) => {
      return [parent ?? {}] as RepetitiveFinalizeRelation[];
    },
    prefillMetadata: async (parent: any, {}, { dataSources }) => {
      return [parent ?? {}] as RepetitiveMetadataPrefill[];
    },
  },
  RepetitiveStepHostMark: {
    relationType: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    label: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
  },
  RepetitiveStepScope: {
    step: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    relationType: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    filterKey: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
  },
  RepetitiveStepRelation: {
    to: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    relationType: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    createWhen: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : undefined;
    },
    metadataFields: async (parent: any, { input }, { dataSources }) => {
      return input || [];
    },
  },
  RepetitiveFinalizeRelation: {
    toAllOf: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    relationType: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    createWhen: async (parent: any, { input }, { dataSources }) => {
      return input !== undefined ? input : undefined;
    },
  },
  RepetitiveMetadataPrefill: {
    key: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
    value: async (parent: any, { input }, { dataSources }) => {
      return input || '';
    },
  },
};
