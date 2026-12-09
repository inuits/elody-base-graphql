import { bulkDeleteJobId } from '../helpers/bulkDeleteOutcome';
import {
  AdvancedFilterInput,
  BaseRelationValuesInput,
  BulkOperationCsvExportKeys,
  Collection,
  DamsIcons,
  DropdownOption,
  EntitiesResults,
  Entity,
  EntityInput,
  Entitytyping,
  GraphElementInput,
  Maybe,
  Metadata,
  MetadataValuesInput,
  SearchFilter,
  PermissionRequestInfo,
  DeleteEntitiesInput,
} from '../generated-types/type-defs';
import { AuthRESTDataSource } from '../auth/AuthRESTDataSource';
import { substitutePermissionPlaceholders } from '../helpers/permissionPlaceholders';
import jwtDecode from 'jwt-decode';
import { Config } from '../types';
import { GraphQLError } from 'graphql/index';
import {
  applyTypesenseHighlights,
  setId,
  setType,
  TypesenseHighlight,
} from '../parsers/entity';
import {
  getCollectionValueForEntityType,
  getEntityCollectionForType,
  getMetadataItemValueByKey,
} from '../helpers/helpers';
import {
  createBatchedEntityLoader,
  type BatchEndpoint,
  type EntitiesByIds,
} from './batchedEntityLoader';
import {
  buildPermissionCacheKey,
  getCachedPermission,
  principalKeyFromToken,
} from '../helpers/permissionCache';

type EntetiesCallReturn =
  | {
      count: number;
      results: Array<unknown>;
      highlights?: Record<string, Record<string, TypesenseHighlight>>;
    }
  | Array<unknown>
  | 'no-call-is-triggerd';
let sixthCollectionId: string | 'no-id' = 'no-id';
const UNRESOLVED_SESSION_VALUE = '__unresolved-session-value__';
const byIdsEndpoint: BatchEndpoint = { missing: false };
type CRUDMethod = 'get' | 'post' | 'put' | 'delete';

export class CollectionAPI extends AuthRESTDataSource {
  public baseURL = `${this.environment.api.collectionApiUrl}/`;
  public config: Config | 'no-config' = 'no-config';
  public preferredLanguage: string =
    this.environment.customization?.applicationLocale || 'en';

  private elodyUserPromise: Promise<Entity | undefined> | undefined;

  private loadRelationEntity = createBatchedEntityLoader(
    async (ids) => {
      const data = await this.post<EntitiesByIds>(
        `${Collection.Entities}/by-ids`,
        { body: { ids } }
      );
      Object.values(data.results).forEach(setId);
      return data;
    },
    (id) => this.getEntity(id, '', Collection.Entities, true),
    { endpoint: byIdsEndpoint }
  );

  getRelationEntity(id: string, type: string, _collection?: string) {
    const collection = _collection ?? getEntityCollectionForType(type);
    if (collection !== Collection.Entities)
      return this.getEntity(id, type, _collection, true);
    const idSplit = id.split('/');
    return this.loadRelationEntity(
      idSplit.length > 1 ? idSplit.slice(1).join('/') : id
    );
  }

  private async cachedPermissionCall<T>(
    keyParts: (string | undefined)[],
    call: () => Promise<T>,
    isGranted: (value: T) => boolean
  ): Promise<T> {
    const key = buildPermissionCacheKey(
      principalKeyFromToken(await this.resolveEffectiveToken()),
      this.context?.tenantId,
      ...keyParts
    );
    return getCachedPermission(key, call, isGranted);
  }

  private getTokenClaims(): { [key: string]: any } {
    if (!this.session.auth?.accessToken) return {};
    return jwtDecode(this.session.auth.accessToken) as { [key: string]: any };
  }

  private async getElodyUserOnce(): Promise<Entity | undefined> {
    if (!this.elodyUserPromise) {
      this.elodyUserPromise = this.getElodyUser().catch((error: any) => {
        console.error(
          '[getSessionInfo] could not resolve the elody user',
          error
        );
        return undefined;
      });
    }
    return this.elodyUserPromise;
  }

  async getSessionInfo(key?: string): Promise<string> {
    if (!key) return '';

    const claims = this.getTokenClaims();
    if (claims[key] !== undefined) return claims[key];

    const nestedClaim = key
      .split('.')
      .reduce((value: any, part: string) => value?.[part], claims as any);
    if (nestedClaim !== undefined) return nestedClaim;

    const user: any = await this.getElodyUserOnce();
    if (!user) return UNRESOLVED_SESSION_VALUE;
    if (key === 'id') return user.id || UNRESOLVED_SESSION_VALUE;
    return (
      getMetadataItemValueByKey(key, user.metadata || []) ||
      UNRESOLVED_SESSION_VALUE
    );
  }

  async getUserPermissions(): Promise<{ payload: string[] }> {
    let data: string[] = await this.get<string[]>('user/permissions');
    return { payload: data };
  }

  async getEntities(
    limit: number,
    skip: number,
    searchValue: SearchFilter,
    type: Entitytyping
  ): Promise<EntitiesResults> {
    let data;
    try {
      let search = searchValue;
      data = await this.get(
        `${getCollectionValueForEntityType(
          type
        )}?limit=${limit}&skip=${this.getSkip(skip, limit)}&asc=${
          search.isAsc ? 1 : 0
        }&order_by=${search.order_by}`
      );
      data.results.forEach((element: any) => setId(element));
    } catch (e) {
      console.log(e);
    }
    return data as EntitiesResults;
  }

  async getEntitiesByAdvancedSearch(
    q: string,
    query_by: string,
    filter_by: string,
    query_by_weights?: string,
    sort_by?: string,
    limit?: number,
    per_page?: number,
    facet_by?: string
  ): Promise<EntitiesResults> {
    let data;
    const filters = {
      q,
      filter_by,
      query_by,
      sort_by,
      per_page,
      limit,
      query_by_weights,
      facet_by,
    };
    try {
      data = await this.post('filter_typesense', {
        body: filters,
      });
      data.results.forEach((element: any) => setId(element));
    } catch (e) {
      console.log(e);
    }
    return data as EntitiesResults;
  }

  async getTenants(): Promise<EntitiesResults> {
    let data: any;
    data = await this.get('tenants?limit=100&order_by=label');
    if (!data?.results)
      throw new GraphQLError('Failed to fetch data. Please try again later.');
    return data as EntitiesResults;
  }

  async getEntitiesByType(entityType: string): Promise<Entity[]> {
    let data;
    try {
      data = await this.get(
        `${getCollectionValueForEntityType(entityType)}?type=${entityType}`
      );
      if (data.results) data.results.forEach((element: any) => setId(element));
    } catch (e) {
      return [];
    }
    return data?.results;
  }

  async checkAdvancedPermission(
    permissionRequestInfo: PermissionRequestInfo,
    parentEntityId: Maybe<string> | undefined,
    childEntityId: Maybe<string> | undefined,
    queryVariables: Record<string, unknown> = {}
  ): Promise<boolean> {
    try {
      const config = JSON.parse(
        substitutePermissionPlaceholders(
          permissionRequestInfo,
          parentEntityId,
          childEntityId,
          queryVariables
        )
      );

      // An id we could not fill in (e.g. no parent on a list page) can never be permitted,
      // and asking the backend about a literal `$parentEntityId` costs ~1s in its policy layer.
      if (/\$(parentEntityId|childEntityId)\b/.test(config.uri)) return false;

      const hasNoSoftParam = !config.uri.includes('soft=1');
      if (hasNoSoftParam) {
        config.uri += config.uri.includes('?') ? '&soft=1' : '?soft=1';
      }
      if (config.uri.startsWith('/')) config.uri = config.uri.slice(1);

      return await this.cachedPermissionCall(
        [
          'advanced',
          config.crud,
          config.uri,
          JSON.stringify(config.body ?? null),
        ],
        async () => {
          let data;
          if ((config.crud as CRUDMethod) == 'get') {
            data = await this[config.crud as CRUDMethod](config.uri);
          } else {
            data = await this[config.crud as CRUDMethod](config.uri, {
              body: config.body,
            });
          }
          return data === 'good';
        },
        (hasPermission) => hasPermission
      );
    } catch (e) {
      return false;
    }
  }

  async postEntitiesFilterSoftCall(entityType: string): Promise<string> {
    return this.cachedPermissionCall(
      ['entitiesFilter', entityType],
      async () => {
        let data;
        const body = [
          {
            type: 'type',
            value: entityType,
          },
        ];
        try {
          data = await this.post(
            `${getCollectionValueForEntityType(entityType)}/filter?soft=1`,
            { body }
          );
        } catch (e) {
          return '401';
        }
        if (data) return '200';
        return data;
      },
      (status) => status === '200'
    );
  }

  async postEntitySoftCall(entityType: string): Promise<string> {
    return this.cachedPermissionCall(
      ['entityCreate', entityType],
      async () => {
        let data;
        try {
          data = await this.post(
            `${getCollectionValueForEntityType(entityType)}?soft=1`,
            {
              body: { type: entityType },
            }
          );
        } catch (e) {
          return '401';
        }
        if (data === 'good') return '200';
        return data;
      },
      (status) => status === '200'
    );
  }

  async patchEntityDetailSoftCall(
    rawId: String,
    entityType: string
  ): Promise<string> {
    const idSplit = String(rawId).split('/');
    const id = idSplit.length > 1 ? idSplit[1] : idSplit[0];
    return this.cachedPermissionCall(
      ['entityUpdate', entityType, id],
      async () => {
        let data;
        try {
          data = await this.patch(
            `${getCollectionValueForEntityType(entityType)}/${id}?soft=1`,
            {
              body: {},
            }
          );
        } catch (e) {
          return '401';
        }
        if (data === 'good') return '200';
        return data;
      },
      (status) => status === '200'
    );
  }

  async delEntityDetailSoftCall(
    rawId: String,
    entityType: string
  ): Promise<string> {
    const idSplit = String(rawId).split('/');
    const id = idSplit.length > 1 ? idSplit[1] : idSplit[0];
    return this.cachedPermissionCall(
      ['entityDelete', entityType, id],
      async () => {
        let data;
        try {
          data = await this.delete(
            `${getCollectionValueForEntityType(entityType)}/${id}?soft=1`
          );
        } catch (e) {
          return '401';
        }
        if (data === 'good') return '200';
        return data;
      },
      (status) => status === '200'
    );
  }

  async getEntity(
    id: string,
    type: string,
    _collection: string | undefined = undefined,
    returnIdIfFails: boolean = false
  ): Promise<any> {
    let data;
    try {
      const idSplit = id.split('/');
      if (idSplit.length > 1) {
        id = idSplit.slice(1).join('/');
      }
      data = await this.get<any>(
        `${_collection ? _collection : getEntityCollectionForType(type)}/${id}`
      );
    } catch (error: any) {
      if (returnIdIfFails) return id;
      throw error;
    }
    setId(data);
    return data;
  }

  async getEntityById(id: string): Promise<any> {
    let data: any;
    try {
      data = await this.get<any>(`${Collection.Entities}/${id}`);
    } catch {
      return undefined;
    }
    setId(data);
    return data;
  }

  private async filterByTypesAndKey(
    types: string[],
    key: 'id' | '_id',
    values: string[],
    history: boolean
  ): Promise<any[]> {
    if (values.length === 0) return [];
    try {
      const query = `${history ? 'history=true&' : ''}limit=${values.length}&skip=0`;
      const data: any = await this.post(
        `${getCollectionValueForEntityType(types[0] ?? '')}/filter?${query}`,
        {
          body: [
            { type: 'selection', key: 'type', value: types, match_exact: true },
            { type: 'selection', key, value: values, match_exact: true },
          ],
        }
      );
      return Array.isArray(data) ? data : data?.results ?? [];
    } catch {
      return [];
    }
  }

  async getEntitiesByIds(types: string[], ids: string[]): Promise<any[]> {
    return this.filterByTypesAndKey(types, 'id', ids, false);
  }

  async getHistoryEntitiesByIds(
    types: string[],
    historyIds: string[]
  ): Promise<any[]> {
    return this.filterByTypesAndKey(types, '_id', historyIds, true);
  }

  async getHistoryEntity(
    type: string,
    historyId: string
  ): Promise<any | undefined> {
    try {
      const data: any = await this.post(
        `${getCollectionValueForEntityType(type)}/filter?history=true&limit=1&skip=0`,
        {
          body: [
            { type: 'type', value: type },
            {
              type: 'selection',
              key: '_id',
              value: [historyId],
              match_exact: true,
            },
          ],
        }
      );
      const results = Array.isArray(data) ? data : data?.results ?? [];
      return results[0];
    } catch {
      return undefined;
    }
  }

  async hasMatchingEntities(
    entityType: string,
    filters: any[]
  ): Promise<boolean> {
    try {
      const data: any = await this.post(
        `${getCollectionValueForEntityType(entityType)}/filter?limit=1&skip=0`,
        { body: filters }
      );
      const results = Array.isArray(data) ? data : data?.results ?? [];
      return results.length > 0;
    } catch {
      return false;
    }
  }

  async getElodyUser(): Promise<Entity | undefined> {
    if (!this.session.auth?.accessToken) return undefined;
    const email = this.getTokenClaims().email;
    const emailMetadataKey =
      this.environment.customization?.userEmailMetadataKey ??
      'elody:1|metadata.email.value';
    const filters = [
      { type: 'type', value: Entitytyping.User, match_exact: true },
      {
        type: 'text',
        key: [emailMetadataKey],
        value: email,
        match_exact: true,
      },
    ];
    const queryParams = new URLSearchParams({
      limit: '2',
      skip: '0',
      order_by: '',
      asc: '1',
    });
    const data: any = await this.post(
      `${getCollectionValueForEntityType(
        Entitytyping.User
      )}/filter?${queryParams.toString()}`,
      { body: filters }
    );
    const results: Entity[] = Array.isArray(data) ? data : data?.results ?? [];
    if (results.length > 1) {
      throw new GraphQLError(`Multiple users found with email: ${email}`);
    }
    if (results.length === 0) return undefined;
    setId(results[0]);
    return results[0];
  }

  async getNewObjectId(): Promise<string> {
    const data = await this.get(`${Collection.Entities}/sixthcollection/id`);
    return data;
  }

  async setMediaPrimaire(
    entity_id: string,
    mediafile_id: string
  ): Promise<any> {
    const data = await this.put<any>(
      `${Collection.Entities}/${entity_id}/set_primary_mediafile/${mediafile_id}`
    );
    console.log({ data });
    return data;
  }

  async setThumbnailPrimaire(
    entity_id: string,
    mediafile_id: string
  ): Promise<any> {
    const data = await this.put<any>(
      `${Collection.Entities}/${entity_id}/set_primary_thumbnail/${mediafile_id}`
    );
    return data;
  }

  async addRelations(id: string, relations: any[]): Promise<any[]> {
    relations.map((relation) => (relation.key = 'entities/' + relation.key));
    return await this.post(`${Collection.Entities}/${id}/relations`, {
      body: relations,
    });
  }

  async getRelations(
    entityId: string,
    collection: Collection = Collection.Entities
  ): Promise<Metadata[]> {
    // {collection}/{id}/relations has no GET (405): read the document's own.
    const document = await this.get<any>(`${collection}/${entityId}`);
    return document?.relations ?? [];
  }

  async patchMetadata(
    id: String,
    metadata: MetadataValuesInput[],
    collection: Collection = Collection.Entities
  ): Promise<Metadata[]> {
    if (metadata.length <= 0) return [];
    return await this.patch(`${collection}/${id}/metadata`, { body: metadata });
  }

  async postRelations(
    id: string,
    relations: BaseRelationValuesInput[],
    collection: Collection = Collection.Entities
  ): Promise<any[]> {
    if (relations.length <= 0) return [];
    return await this.post(`${collection}/${id}/relations`, {
      body: relations.map(({ editStatus, value, ...rest }) => rest),
    });
  }

  async patchRelations(
    id: string,
    relations: BaseRelationValuesInput[],
    collection: Collection = Collection.Entities
  ): Promise<any[]> {
    if (relations.length <= 0) return [];
    return await this.patch(`${collection}/${id}/relations`, {
      body: relations.map(({ editStatus, value, ...rest }) => rest),
    });
  }

  async deleteRelations(
    id: string,
    relations: BaseRelationValuesInput[],
    collection: Collection = Collection.Entities
  ): Promise<any> {
    if (relations.length <= 0) return [];
    return await this.delete(`${collection}/${id}/relations`, {
      body: relations.map(({ editStatus, value, ...rest }) => rest),
    });
  }

  async putRelations(
    id: string,
    relations: BaseRelationValuesInput[],
    collection: Collection = Collection.Entities
  ): Promise<any> {
    return await this.put(`${collection}/${id}/relations`, {
      body: relations.map(({ editStatus, value, ...rest }) => rest),
    });
  }

  async mergeEntities(
    survivorId: string,
    victimId: string,
    metadata: MetadataValuesInput[],
    relations: BaseRelationValuesInput[],
    collection: Collection = Collection.Entities
  ): Promise<any> {
    return await this.post(`${collection}/${survivorId}/merge`, {
      body: {
        victim_id: victimId,
        metadata,
        relations: relations.map(({ editStatus, value, ...rest }) => rest),
      },
    });
  }

  async getMergePreview(
    id: string,
    collection: Collection = Collection.Entities
  ): Promise<{ inboundReferenceCount: number }> {
    const result = await this.get(
      `${collection}/${id}/inbound-reference-count`
    );
    return { inboundReferenceCount: result?.count ?? 0 };
  }

  async getMergeEvaluation(
    id: string,
    strategy: string,
    collection: Collection = Collection.Entities
  ): Promise<any> {
    const document = await this.get<any>(
      `${collection}/${id}?merge_evaluation=${encodeURIComponent(strategy)}`
    );
    const evaluation = document?.merge_evaluation ?? {};
    return {
      id,
      ...evaluation,
      immutableFields: (evaluation.immutable_fields ?? []).map(
        (field: any) => ({
          key: field.key,
          identityValue: field.identity_value ?? null,
        })
      ),
    };
  }

  async deleteData(
    id: string,
    path: Collection,
    deleteMediafiles: boolean
  ): Promise<any> {
    if (id == null) {
      return 'no id was specified';
    } else {
      const idSplit = id.split('/');
      if (idSplit.length > 1) id = idSplit[1];
      await this.delete(
        `${path}/${id}?delete_mediafiles=${deleteMediafiles ? 1 : 0}`
      );
      return 'data has been successfully deleted';
    }
  }

  async bulkDeleteEntities(
    ids: string[] = [],
    path: Collection,
    deleteEntities: DeleteEntitiesInput,
    skipItemsWithRelationDuringBulkDelete: string[]
  ): Promise<string> {
    if (ids.length === 0) return 'no ids were specified';

    try {
      const queryParams = new URLSearchParams({
        delete_mediafiles: deleteEntities.deleteMediafiles ? '1' : '0',
        skip_items_with_relation:
          skipItemsWithRelationDuringBulkDelete[0] ?? '',
      }).toString();

      const result = await this.delete(`${path}?${queryParams}`, {
        body: { identifiers: ids },
      });
      return bulkDeleteJobId(ids, result);
    } catch (error) {
      throw error;
    }
  }

  async createEntity(
    entity: EntityInput,
    metadata: Metadata[] = [],
    relations: any[] = []
  ): Promise<any> {
    const body: any = {
      type: entity.type,
      metadata,
      relations: relations.map(({ editStatus, value, ...rest }) => rest),
    };
    const newEntity = await this.post(
      `${getCollectionValueForEntityType(entity.type as Entitytyping)}`,
      {
        body,
      }
    );
    return setId(newEntity);
  }

  async getSixthCollectionId(): Promise<string> {
    if (sixthCollectionId == 'no-id') {
      sixthCollectionId = await this.get(
        `${Collection.Entities}/sixthcollection/entity_id`
      );
    }
    return sixthCollectionId;
  }

  async getConfig(): Promise<Config> {
    if (this.config === 'no-config') {
      this.config = await this.get('config');
    }
    return this.config as Config;
  }

  getSkip(skip: number, limit: number) {
    return skip - 1 === 0 ? 0 : limit * (skip - 1);
  }

  setLabels = (response: any) => {
    response.metadata.forEach((md: Maybe<Metadata>) => {
      if (md) {
        md.label = md.key;
      }
    });
  };

  async GetAdvancedEntities(
    type: Entitytyping,
    limit: number,
    skip: number,
    advancedFilterInputs: AdvancedFilterInput[],
    advancedSearchValue: SearchFilter,
    isHistoryCall: boolean = false,
    exactCount: boolean = false
  ): Promise<EntitiesResults> {
    let data: EntetiesCallReturn = 'no-call-is-triggerd';

    if (Entitytyping.History === type) {
      data = await this.doAdvancedHistoryEntitiesCall(
        type,
        1000,
        skip,
        [],
        advancedSearchValue
      );
    } else {
      data = await this.doAdvancedEntitiesCall(
        type,
        limit,
        skip,
        advancedFilterInputs,
        advancedSearchValue,
        isHistoryCall,
        exactCount
      );
    }

    if (data === 'no-call-is-triggerd') {
      throw Error('No call triggerd wen trying to search for entities');
    }

    if (!Array.isArray(data)) {
      data?.results?.forEach((element: unknown): unknown => setId(element));
      applyTypesenseHighlights(data?.results, data?.highlights);
      //Todo write typescheker for EntitieResults
      return data as EntitiesResults;
    }
    if (Array.isArray(data)) {
      let count;
      // @ts-ignore
      if (data[0].count !== undefined) count = data.shift().count;
      else count = data.length;

      data.forEach((element: unknown) => {
        setId(element as Record<string, unknown>);
      });

      return { results: data as Entity[], count: count, limit: limit };
    }

    return { results: [], count: 0, limit };
  }

  private async doAdvancedEntitiesCall(
    type: Entitytyping,
    limit: number,
    skip: number,
    advancedFilterInputs: AdvancedFilterInput[],
    advancedSearchValue: SearchFilter,
    isHistoryCall: boolean = false,
    exactCount: boolean = false
  ): Promise<EntetiesCallReturn> {
    const queryParams = new URLSearchParams({
      limit: String(limit),
      skip: String(this.getSkip(skip, limit)),
      order_by: advancedSearchValue.order_by || '',
      asc: advancedSearchValue.isAsc ? '1' : '0',
    });

    if (isHistoryCall) {
      queryParams.append('history', 'true');
    }

    if (exactCount) {
      queryParams.append('exact_count', '1');
    }

    const endpoint = `${getCollectionValueForEntityType(
      type
    )}/filter?${queryParams.toString()}`;
    return await this.post(endpoint, { body: advancedFilterInputs });
  }

  // TODO: redo or remove after the demo #139636
  private async doAdvancedHistoryEntitiesCall(
    type: Entitytyping,
    limit: number,
    skip: number,
    advancedFilterInputs: AdvancedFilterInput[],
    advancedSearchValue: SearchFilter
  ): Promise<EntetiesCallReturn> {
    const body = advancedFilterInputs;
    const data = await this.post(
      `history/filter?limit=${limit}&skip=${this.getSkip(
        skip,
        limit
      )}&order_by=${advancedSearchValue.order_by}&asc=${
        advancedSearchValue.isAsc ? 1 : 0
      }`,
      { body }
    );

    return {
      ...data,
      results: data.results.map((item: any) => item.object),
      limit,
    };
  }

  async updateMetadataWithCsv(entityType: string, csv: any): Promise<any> {
    const result = await this.put(
      `${getCollectionValueForEntityType(entityType)}`,
      {
        headers: {
          'Content-Type': 'text/csv',
        },
        body: csv,
      }
    );
    return typeof result === 'string' ? result : JSON.stringify(result ?? {});
  }

  async updateEntitiesWithJson(documents: any[]): Promise<any> {
    return await this.put(`${Collection.Entities}`, {
      headers: {
        'Content-Type': 'application/json',
      },
      body: documents,
    });
  }

  async GetCsvExportKeysPerEntityType(
    entityType: string,
    requiredKeys: string[] = []
  ): Promise<BulkOperationCsvExportKeys> {
    const options = {
      headers: {
        Accept: 'text/csv',
      },
      params: {
        type: entityType,
        exclude_non_editable_fields: 1,
        ...(entityType === 'mediafile' && { q: 'technical_origin==original' }),
      },
    };

    const csvData = await this.get(
      getCollectionValueForEntityType(entityType),
      options
    );
    const lines = csvData.split('\n');
    const headers = lines[0].split(',');

    const dropdownOptions: BulkOperationCsvExportKeys = {
      options: [],
    };
    headers.forEach((item: string) => {
      dropdownOptions.options.push({
        icon: DamsIcons.NoIcon,
        label: item,
        value: item,
        required: requiredKeys.includes(item),
      });
    });
    return dropdownOptions;
  }

  async GetFilterOptions(
    input: AdvancedFilterInput[],
    limit: number,
    entityType: string,
    preferredLanguage?: string | null
  ): Promise<DropdownOption[]> {
    const data = await this.post(
      `${getCollectionValueForEntityType(
        entityType
      )}/filter?limit=${limit}&skip=0`,
      {
        body: input,
      }
    );

    if (data.results && data.results.length > 0) return data.results;
    return [];
  }

  async GetStats(id: string, graph: GraphElementInput): Promise<any> {
    let filterValuesQueryString = '';
    for (const value of graph.dataset?.filter?.values || [])
      filterValuesQueryString += `&filter_values=${value}`;

    const data = await this.get(
      `stats/${graph.datasource}/${id}?time_unit=${graph.timeUnit}&datapoints=${
        graph.datapoints
      }&convert_to=${graph.convert_to || ''}&filter_key=${
        graph.dataset?.filter?.key || ''
      }${filterValuesQueryString}`
    );
    if (data.results && data.results.length > 0) return data.results[0];
    return undefined;
  }

  async getDerivatives(mediafileId: string): Promise<any> {
    return this.get(`mediafiles/${mediafileId}/derivatives`);
  }

  async GetJobStatus(id: string): Promise<{ status: string; info?: string }> {
    return this.get(`job/status/${id}`);
  }
}
