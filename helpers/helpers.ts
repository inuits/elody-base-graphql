import {
  AdvancedFilterInput,
  AdvancedFilterTypes,
  BaseRelationValuesInput,
  EditStatus,
  Entitytyping,
  Metadata,
  Collection,
} from '../generated-types/type-defs';
import { DataSources } from '../types';
import {
  CollectionAPIEntity,
  CollectionAPIRelation,
} from '../types/collectionAPITypes';
import proj4 from 'proj4';
import type { Request, Response } from 'express';
import { getCurrentEnvironment } from '../environment';
import { Environment } from '../types/environmentTypes';

let typeCollectionMapping: { [key: string]: string } = {};

export const isTypeKey = (key: unknown): boolean => {
  if (key === 'type') return true;
  if (Array.isArray(key)) {
    return key.some(
      (k) =>
        k === 'type' || (typeof k === 'string' && k.split('|').pop() === 'type')
    );
  }
  return typeof key === 'string' && key.split('|').pop() === 'type';
};

export const setTypeCollectionMapping = (mapping: {
  [key: string]: string;
}): void => {
  typeCollectionMapping = mapping;
};

export const getCollectionValueForEntityType = (entityType: string): string => {
  return Collection.Entities;
};

export const getEntityCollectionForType = (entityType: string): string => {
  return typeCollectionMapping[entityType] || Collection.Entities;
};

export const customSort = (
  customSortOrder: string[],
  arrayToSort: any[],
  sortKey: string
) => {
  const ordering: any = {};
  for (let i = 0; i < customSortOrder.length; i++) {
    ordering[customSortOrder[i]] = i;
  }

  arrayToSort.sort(function (a: any, b: any) {
    return ordering[a[sortKey]] - ordering[b[sortKey]];
  });
  return arrayToSort;
};

export const setPreferredLanguageForDataSources = (
  dataSources: DataSources,
  preferredLanguage: string
) => {
  dataSources.CollectionAPI.preferredLanguage = preferredLanguage;
};

export const getMetadataItemValueByKey = (
  metadataKey: string,
  metadata: Metadata[],
  backupValue: string = ''
): string => {
  return (
    metadata.find((metadataItem: Metadata) => metadataItem.key === metadataKey)
      ?.value || backupValue
  );
};

export const getRelationsByType = (
  relationType: string,
  relations: CollectionAPIRelation[]
): CollectionAPIRelation[] => {
  if (!relations) return [];
  return relations.filter(
    (relation: CollectionAPIRelation) => relation.type === relationType
  );
};

export const getPrimaryThumbnailIDOfEntity = (
  entity: CollectionAPIEntity
): string | undefined => {
  try {
    return entity.primary_thumbnail_id;
  } catch {
    return undefined;
  }
};

export const getEntityId = (entity: any) => {
  const environment: Environment = getCurrentEnvironment();
  const key: string = environment.customization?.entityIdKey || '_id';
  return entity[key];
};

export const getMediafileId = (mediafile: any) => {
  const customization = getCurrentEnvironment().customization;
  const entityIdKey: string = customization?.entityIdKey || '_id';
  const key: string = customization?.mediafileIdKey || entityIdKey;
  return mediafile[key] ?? mediafile[entityIdKey];
};

export const capitalizeString = (string: string): string => {
  return string.charAt(0).toUpperCase() + string.slice(1);
};

export const extractErrorCode = (error: any): number => {
  return (
    error.extensions?.statusCode ||
    error.extensions?.response?.status ||
    error.status ||
    500
  );
};

export const normalizeCoordinatesForHeatmap = (coordinates: number[]) => {
  return proj4('EPSG:4326', 'EPSG:3857', coordinates);
};

export const normalizeWeightForHeatmap = (
  value: number,
  minimalValue?: number
) => {
  const valueToNormalize =
    !!minimalValue && value < minimalValue ? minimalValue : value;
  return valueToNormalize / 100;
};

export const getTypesFromFilterInputs = (
  advancedFilterInputs: AdvancedFilterInput[],
  entityType?: Entitytyping
): Entitytyping[] => {
  const entityTypes: Set<string> = new Set(entityType ? [entityType] : []);
  const typeFilters: AdvancedFilterInput[] = advancedFilterInputs.filter(
    (advancedFilter) => advancedFilter.type === AdvancedFilterTypes.Type
  );
  const selectionFilters: AdvancedFilterInput[] = advancedFilterInputs.filter(
    (advancedFilter) => advancedFilter.type === AdvancedFilterTypes.Selection
  );

  typeFilters
    .flatMap((filter: AdvancedFilterInput) => filter.value)
    .forEach((val) => entityTypes.add(val));

  if (selectionFilters.length) {
    const typeSelectionFilter: AdvancedFilterInput | undefined =
      selectionFilters.find((filter: AdvancedFilterInput) =>
        isTypeKey(filter.key)
      );
    if (typeSelectionFilter) {
      const selectionTypes = Array.isArray(typeSelectionFilter.value)
        ? typeSelectionFilter.value
        : [typeSelectionFilter.value];
      selectionTypes.forEach((type) => entityTypes.add(type));
    }
  }

  return Array.from(entityTypes) as Entitytyping[];
};

export const checkRequestContentType = (req: Request, res: Response) => {
  const allowed = ['application/json'];
  const contentType = req.headers['content-type'];
  if (!contentType || !allowed.includes(contentType)) {
    res.status(415).send('Unsupported Media Type');
    return true;
  }
  return false;
};

const globToRegExp = (pattern: string): RegExp =>
  new RegExp(
    `^${pattern
      .split('*')
      .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('.*')}$`
  );

export const isIpAddressWhitelisted = (
  ipAddress: string,
  environment: Environment
): boolean => {
  const whitelist: string[] =
    environment?.features?.ipWhiteListing?.whiteListedIpAddresses ?? [];
  // req.ip arrives as ::ffff:10.0.0.1 when the socket accepted IPv4 over IPv6
  const normalizedIpAddress = ipAddress?.replace(/^::ffff:/i, '');
  return whitelist.some((ip) =>
    ip.includes('*')
      ? globToRegExp(ip).test(normalizedIpAddress)
      : normalizedIpAddress === ip
  );
};

export const getClientOrigin = (
  headers: Record<string, string | string[] | undefined>
): string | undefined => {
  const pick = (value: string | string[] | undefined): string | undefined =>
    Array.isArray(value) ? value[0] : value;
  const rawOrigin = pick(headers?.origin) ?? pick(headers?.referer);
  if (!rawOrigin) return undefined;
  try {
    return new URL(rawOrigin).hostname.toLowerCase();
  } catch {
    return undefined;
  }
};

const toHostname = (value: string): string => {
  const trimmed = value.trim().toLowerCase();
  try {
    return new URL(trimmed.includes('://') ? trimmed : `https://${trimmed}`)
      .hostname;
  } catch {
    return trimmed;
  }
};

export const isDomainWhitelisted = (
  origin: string | undefined,
  environment: Environment
): boolean => {
  if (!origin) return false;
  const whitelist: string[] =
    environment?.features?.domainWhiteListing?.whiteListedDomainAddresses ?? [];
  const normalizedOrigin = toHostname(origin);
  return whitelist.some((domain) => {
    const normalizedDomain = toHostname(domain);
    return normalizedDomain.includes('*')
      ? globToRegExp(normalizedDomain).test(normalizedOrigin)
      : normalizedDomain === normalizedOrigin;
  });
};

export const getFormattedOffset = (date: Date, timeZone: string): string => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    timeZoneName: 'shortOffset',
  }).formatToParts(date);

  const offsetPart = parts.find((p) => p.type === 'timeZoneName')?.value || '';
  if (offsetPart === 'GMT') return '+00:00';

  let res = offsetPart.replace('GMT', '');
  if (!res.includes(':')) {
    const sign = res.substring(0, 1); // + or -
    const value = res.substring(1).padStart(2, '0');
    res = `${sign}${value}:00`;
  }
  return res;
};

export const getYesterdayFormatted = (time: 'start' | 'end'): string =>
  getDaysAgoFormatted(1, time);

export const getDaysAgoFormatted = (
  days: number,
  time: 'start' | 'end'
): string => {
  const timeZone = 'Europe/Brussels';
  const date = new Date();
  date.setDate(date.getDate() - days);

  const datePart = date.toLocaleDateString('sv-SE', { timeZone });
  const timePart = time === 'start' ? '00:01:00' : '23:59:00';
  const offset = getFormattedOffset(date, timeZone);

  return `${datePart}T${timePart}${offset}`;
};

export const stripRelation = (relation: any) => {
  const result: any = {};
  Object.keys(relation)
    .filter((key) => key !== 'editStatus' && key !== 'teaserMetadata')
    .forEach((key) => (result[key] = relation[key]));
  return result;
};

export const buildRelationsAfterBulkEdit = (
  existingRelations: any[],
  {
    relationsToRemove,
    relationsToReplace,
    relationTypesToClear = [],
  }: {
    relationsToRemove: BaseRelationValuesInput[];
    relationsToReplace: BaseRelationValuesInput[];
    relationTypesToClear?: string[];
  }
): any[] => {
  const removed = relationsToRemove.map(stripRelation);
  const incoming = relationsToReplace.map(stripRelation);
  const replacedTypes = new Set([
    ...incoming.map((relation) => relation.type),
    ...relationTypesToClear,
  ]);

  const surviving = existingRelations.filter(
    (existing) =>
      !replacedTypes.has(existing.type) &&
      !removed.some(
        (relation) =>
          relation.type === existing.type && relation.key === existing.key
      )
  );

  return [...surviving, ...incoming];
};

// Formatted keyValues come back as display objects; store what they display.
export const toStoredMetadataValue = (value: any): any => {
  if (Array.isArray(value) && value.length === 0) return '';
  if (value?.formatter?.startsWith('pill')) return value.label;
  if (value?.formatter?.startsWith('link')) return value.entity?.id;
  return value;
};

export const buildMergedRelations = (
  formRelations: BaseRelationValuesInput[],
  existingRelations: any[]
): any[] => {
  const deleted = formRelations
    .filter((r) => r.editStatus === EditStatus.Deleted)
    .map(stripRelation);

  const incoming = formRelations
    .filter((r) => r.editStatus !== EditStatus.Deleted)
    .map(stripRelation);

  const surviving = existingRelations.filter(
    (existing) =>
      !deleted.some(
        (d) => d.type === existing.type && d.key === existing.key
      ) &&
      !incoming.some(
        (inc) => inc.type === existing.type && inc.key === existing.key
      )
  );

  return [...surviving, ...incoming];
};
