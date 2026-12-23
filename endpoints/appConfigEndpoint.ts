import { Express } from 'express';
import { Environment } from '../types/environmentTypes';
import { TypeUrlMapping } from '../types';
import { mergeObjects } from 'json-merger';
import { loadTranslationsFromDirectory } from '../translations/loadTranslations';
import { resolveKeyboardLayouts } from '../sources/virtualKeyboardLayouts';
import path from 'path';
import { DataSources } from '../types';
import {
  Permission,
  PermissionRequestInfo,
} from '../generated-types/type-defs';
import {
  evaluateAdvancedPermission,
  isEntityTypePermitted,
} from '../helpers/permissions';
import type { ModuleFeature } from '../helpers/elodyModule';
import type { LandingRedirect, Route } from '../routes/routesHelper';

export type AppConfigRequestContext = {
  buildDataSources: (req: any) => DataSources;
  permissions: { [key: string]: PermissionRequestInfo };
  features: { [key: string]: ModuleFeature };
};

export const getConfig = (config: Environment) => {
  const baseConfig = {
    graphQlLink: config.graphqlEndpoint,
    iiifLink: config.api.iiifUrlFrontend,
    oidc: {
      baseUrl: config.oauth.baseUrlFrontend,
      clientId: config.oauth.clientId,
      tokenEndpoint: config.oauth.tokenEndpoint,
      authEndpoint: config.oauth.authEndpoint,
      apiCodeEndpoint: config.oauth.apiCodeEndpoint,
      logoutEndpoint: config.oauth.logoutEndpoint,
      redirectUri: config.damsFrontend,
    },
    api: {
      storageApiUrl: config.api.storageApiUrlExt,
    },
    features: {
      hasTenantSelect: config.features.hasTenantSelect,
      hasStickyTableColumns: config.features.hasStickyTableColumns,
      enableCrossTabAuthSync:
        config.features.enableCrossTabAuthSync === undefined
          ? true
          : config.features.enableCrossTabAuthSync,
      hasBulkOperations:
        config.features.hasBulkSelect === undefined
          ? true
          : config.features.hasBulkOperations,
      hasBulkSelect:
        config.features.hasBulkSelect === undefined
          ? true
          : config.features.hasBulkSelect,
      hideSuperTenant:
        config.features.hideSuperTenant === undefined
          ? false
          : config.features.hideSuperTenant,
      supportsMultilingualMetadataEditing:
        config.features.supportsMultilingualMetadataEditing === undefined
          ? false
          : config.features.supportsMultilingualMetadataEditing,
      deleteLinkedMediafilesByDefault:
        config.features.deleteLinkedMediafilesByDefault ?? false,
    },
    customization: {
      applicationTitle: config.customization.applicationTitle,
      applicationLocale: config.customization.applicationLocale,
      hideEmptyFields:
        config.customization.hideEmptyFields === undefined
          ? false
          : config.customization.hideEmptyFields,
      entityIdKey: config.customization.entityIdKey || '_id',
      theme: config.customization.theme,
      navLinks: config.customization.navLinks,
    },
    allowAnonymousUsers: config.allowAnonymousUsers,
    maintenanceMode: config.maintenanceMode,
    tenantDefiningTypes: config.tenantDefiningTypes,
    routerConfig: config.routerConfig,
    bulkSelectAllSizeLimit: config.bulkSelectAllSizeLimit,
    listingCountCap: config.listingCountCap,
    GLITCH_TIP_ENABLED: config.glitchtipEnabled,
    GLITCH_TIP_DSN_FRONTEND: config.glitchtipDsnFrontend,
    NOMAD_NAMESPACE: config.nomadNamespace,
    browserTracing: config.browserTracing,
    usageAnalytics: config.usageAnalytics,
    uiVersion: config.uiVersion,
    DEPLOYMENT_ENVIRONMENT: process.env.DEPLOYMENT_ENVIRONMENT || '',
    skeletonLayouts: config.skeletonLayouts,
  };

  if (config.features.advancedSearch)
    Object.assign(baseConfig.features, {
      advancedSearch: {
        queryBy: config.features.advancedSearch.queryBy || '',
        queryByWeights: config.features.advancedSearch.queryByWeights || '',
        filterBy: config.features.advancedSearch.filterBy || '',
        sortBy: config.features.advancedSearch.sortBy || '',
        limit: config.features.advancedSearch.limit || 10,
        perPage: config.features.advancedSearch.perPage || 10,
        facetBy: config.features.advancedSearch.facetBy || '',
      },
    });

  if (config.features.simpleSearch)
    Object.assign(baseConfig.features, {
      simpleSearch: {
        itemTypes: config.features.simpleSearch.itemTypes,
        simpleSearchMetadataKey:
          config.features.simpleSearch.simpleSearchMetadataKey,
        clientKeyFormat: config.features.simpleSearch.clientKeyFormat,
        relationKeys: config.features.simpleSearch.relationKeys,
        virtualKeyboardLayouts: resolveKeyboardLayouts(
          config.features.simpleSearch.virtualKeyboardLayouts
        ),
      },
    });

  if (config.features.globalNotification) {
    Object.assign(baseConfig.features, {
      globalNotification: {
        title: config.features.globalNotification.title,
        description: config.features.globalNotification.description,
      },
    });
  }

  return baseConfig;
};

const getAvailableTranslations = (
  config: { [key: string]: any },
  translations: { [key: string]: Object }
) => {
  const baseTranslations: Object = loadTranslationsFromDirectory(
    path.join(__dirname, `../translations`)
  );
  const fullTranslations = mergeObjects([baseTranslations, translations]);

  const includedTranslationKeys: string[] | undefined =
    config.customization?.availableLanguages;

  if (!includedTranslationKeys) {
    return fullTranslations;
  }

  let availableTranslations: { [key: string]: Object } = {};

  if (includedTranslationKeys) {
    includedTranslationKeys.forEach((key: string) => {
      if (!(key in translations)) {
        console.error(
          `Language with key ${key} not available in translations, check if you are using the correct key or add translations for '${key}'`
        );
      } else {
        availableTranslations[key] = fullTranslations[key];
      }
    });
  } else {
    availableTranslations = { ...fullTranslations };
  }

  return availableTranslations;
};

export const resolveModuleFeatures = async (
  req: any,
  requestContext?: AppConfigRequestContext
): Promise<{ [key: string]: { enabled: boolean } }> => {
  if (!requestContext) return {};

  const featureNames = Object.keys(requestContext.features);
  const dataSources = featureNames.some(
    (name) => requestContext.features[name].permission
  )
    ? requestContext.buildDataSources(req)
    : undefined;

  const resolved = await Promise.all(
    featureNames.map(async (name) => {
      const feature = requestContext.features[name];
      if (!feature.enabled || !feature.permission || !dataSources)
        return [name, { enabled: feature.enabled }] as const;
      const isPermitted = await evaluateAdvancedPermission(
        feature.permission,
        dataSources,
        requestContext.permissions
      );
      return [name, { enabled: isPermitted }] as const;
    })
  );

  return Object.fromEntries(resolved);
};

// Simple search offers only the item types the user may read, so the frontend
// builds its filter off the config it was handed.
export const resolveReadableSimpleSearchTypes = async (
  req: any,
  itemTypes: string[],
  requestContext?: AppConfigRequestContext
): Promise<string[]> => {
  if (!itemTypes.length || !requestContext) return itemTypes;

  const dataSources = requestContext.buildDataSources(req);
  const verdicts = await Promise.all(
    itemTypes.map((itemType) =>
      isEntityTypePermitted(itemType, Permission.Canread, dataSources)
    )
  );
  return itemTypes.filter((_itemType, index) => verdicts[index]);
};

const SESSION_VALUE = /^session-\$(.+)$/;

const holdsOneOf = async (
  rule: LandingRedirect,
  dataSources: DataSources
): Promise<boolean> => {
  const sessionValue = await dataSources.CollectionAPI.getSessionInfo(
    rule.sessionKey
  );
  const heldValues = Array.isArray(sessionValue)
    ? sessionValue
    : [sessionValue];
  return heldValues.some((value) => rule.matches!.includes(value));
};

const hasMatchingEntities = async (
  rule: LandingRedirect,
  dataSources: DataSources
): Promise<boolean> => {
  const filters = await Promise.all(
    rule.filters!.map(async (filter: any) => {
      const sessionKey =
        typeof filter?.value === 'string'
          ? filter.value.match(SESSION_VALUE)?.[1]
          : undefined;
      if (!sessionKey) return filter;
      return {
        ...filter,
        value: await dataSources.CollectionAPI.getSessionInfo(sessionKey),
      };
    })
  );

  return dataSources.CollectionAPI.hasMatchingEntities(
    rule.entityType!,
    filters
  );
};

const ruleApplies = async (
  rule: LandingRedirect,
  dataSources: DataSources
): Promise<boolean> => {
  const conditions: Array<Promise<boolean>> = [];
  if (rule.matches?.length) conditions.push(holdsOneOf(rule, dataSources));
  if (rule.filters?.length)
    conditions.push(hasMatchingEntities(rule, dataSources));
  if (!conditions.length) return false;

  return (await Promise.all(conditions)).every(Boolean);
};

const resolveLandingRoute = async (
  landingRedirect: LandingRedirect | LandingRedirect[],
  dataSources: DataSources
): Promise<string | undefined> => {
  const rules = Array.isArray(landingRedirect)
    ? landingRedirect
    : [landingRedirect];
  const verdicts = await Promise.all(
    rules.map((rule) => ruleApplies(rule, dataSources))
  );

  return rules[verdicts.indexOf(true)]?.route;
};

export const resolveRoutePermissions = async (
  req: any,
  routerConfig: Route[] | undefined,
  requestContext?: AppConfigRequestContext
): Promise<Route[] | undefined> => {
  if (!routerConfig?.length || !requestContext) return routerConfig;
  const dataSources = requestContext.buildDataSources(req);

  const isPermitted = (can?: string[]) =>
    can?.length
      ? evaluateAdvancedPermission(can[0], dataSources, requestContext.permissions)
      : Promise.resolve(true);

  const resolveEntityPageConfig = async (config: Record<string, any>) =>
    Object.fromEntries(
      await Promise.all(
        Object.entries(config).map(async ([type, entityConfig]) => {
          if (!entityConfig?.actions?.some((action: any) => action.can?.length))
            return [type, entityConfig];
          const permitted = await Promise.all(
            entityConfig.actions.map((action: any) => isPermitted(action.can))
          );
          return [
            type,
            {
              ...entityConfig,
              actions: entityConfig.actions.filter((_: any, index: number) => permitted[index]),
            },
          ];
        })
      )
    );

  const resolveMeta = async (meta: Route['meta']) => {
    if (!meta?.can?.length && !meta?.landingRedirect && !meta?.entityPageConfig) return meta;
    const { can, landingRedirect, entityPageConfig, ...rest } = meta;

    const [permitted, landingRoute, resolvedEntityPageConfig] = await Promise.all([
      can?.length ? isPermitted(can) : Promise.resolve(undefined),
      landingRedirect
        ? resolveLandingRoute(landingRedirect, dataSources)
        : Promise.resolve(undefined),
      entityPageConfig
        ? resolveEntityPageConfig(entityPageConfig as Record<string, any>)
        : Promise.resolve(undefined),
    ]);

    return {
      ...rest,
      ...(resolvedEntityPageConfig ? { entityPageConfig: resolvedEntityPageConfig } : {}),
      ...(permitted !== undefined ? { permitted } : {}),
      ...(landingRoute !== undefined ? { landingRoute } : {}),
    };
  };

  const resolveRoute = async (route: Route): Promise<Route> => {
    const [meta, children] = await Promise.all([
      resolveMeta(route.meta),
      route.children
        ? Promise.all(route.children.map(resolveRoute))
        : Promise.resolve(undefined),
    ]);
    return {
      ...route,
      ...(meta ? { meta } : {}),
      ...(children ? { children } : {}),
    };
  };

  return Promise.all(routerConfig.map(resolveRoute));
};

const resolveSimpleSearch = async (
  req: any,
  simpleSearch: { itemTypes?: string[] } | undefined,
  requestContext?: AppConfigRequestContext
) => {
  if (!simpleSearch) return {};
  return {
    simpleSearch: {
      ...simpleSearch,
      itemTypes: await resolveReadableSimpleSearchTypes(
        req,
        simpleSearch.itemTypes ?? [],
        requestContext
      ),
    },
  };
};

export const applyAppConfigsEndpoint = (
  app: Express,
  config: Environment,
  translations: { [key: string]: Object },
  urlMapping: TypeUrlMapping,
  requestContext?: AppConfigRequestContext
) => {
  let availableTranslations: ReturnType<typeof getAvailableTranslations>;
  app.get('/api/app-configs', async (req, res) => {
    const appConfig = getConfig(config);
    availableTranslations ??= getAvailableTranslations(config, translations);
    const translationsAndVersion = {
      translations: availableTranslations,
      urlMapping,
      version: { 'apollo-graphql-version': config.version },
    };
    // The backend may be down during maintenance; the PWA only shows the
    // maintenance screen, so it needs nothing that comes from there.
    if (config.maintenanceMode) {
      res.json({ config: appConfig, ...translationsAndVersion });
      return;
    }
    const [moduleFeatures, simpleSearch, routerConfig] = await Promise.all([
      resolveModuleFeatures(req, requestContext),
      resolveSimpleSearch(
        req,
        (appConfig.features as { simpleSearch?: { itemTypes?: string[] } })
          .simpleSearch,
        requestContext
      ),
      resolveRoutePermissions(
        req,
        appConfig.routerConfig as Route[] | undefined,
        requestContext
      ),
    ]);
    res.json({
      config: {
        ...appConfig,
        routerConfig,
        features: {
          ...appConfig.features,
          ...moduleFeatures,
          ...simpleSearch,
        },
      },
      ...translationsAndVersion,
    });
  });
};
