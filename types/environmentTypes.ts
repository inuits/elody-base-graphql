import type { TelemetryTargets } from '../endpoints/telemetryEndpoint';
import { Entitytyping } from '../generated-types/type-defs';
import { Route } from '../routes/routesHelper';

export type BrowserTracing = {
  tracesUrl: string;
  serviceName: string;
  apiKey?: string;
  // repeated on every browser span, e.g. service.namespace (the client)
  attributes?: Record<string, string>;
};

export type UsageAnalytics = {
  clientId: string;
  apiUrl: string;
};

export interface Environment {
  apollo: {
    graphqlPath: string;
    introspection: boolean;
    playground: boolean;
    tokenLogging: string;
    maxQueryDepth: number;
  };
  port: number | string;
  environment: string;
  sessionSecret: string;
  clientSecret: string;
  version: string;
  oauth: {
    baseUrl: string;
    baseUrlFrontend: string;
    clientId: string;
    tokenEndpoint: string;
    authEndpoint: string;
    apiCodeEndpoint: string;
    logoutEndpoint: string;
    discoveryUrl?: string;
  };
  api: {
    collectionApiUrl: string;
    csvImportServiceUrl: string;
    csvExportService?: {
      csvExportServiceUrl?: string;
      csvExportServiceEnabled?: boolean;
    };
    fileSystemImporterServiceUrl?: string;
    iiifUrl: string;
    iiifUrlFrontend: string;
    storageApiUrl: string;
    storageApiUrlExt: string;
    promUrl: 'no-prom' | string;
    transcodeService?: string;
    historyServiceUrl?: string;
    ocrService?: string;
  };
  db: {
    mongodb: {
      username?: string;
      password?: string;
      port: string;
      hostname: string;
      dbName: string;
      replicaSet?: string;
      tls?: boolean;
      authSource?: string;
    };
  };
  features: {
    simpleSearch?: {
      itemTypes: Entitytyping[];
      simpleSearchMetadataKey: string[];
      clientKeyFormat?: string[];
      relationKeys?: string[];
      virtualKeyboardLayouts?: string[];
    };
    ipWhiteListing?: {
      whiteListedIpAddresses: string[];
      tokenToUseForWhiteListedIpAddresses: string;
    };
    domainWhiteListing?: {
      whiteListedDomainAddresses: string[];
      tokenToUseForWhiteListedDomainAddresses: string;
    };
    hasTenantSelect?: boolean;
    enableCrossTabAuthSync?: boolean;
    hasBulkOperations?: boolean;
    hasBulkSelect?: boolean;
    hideSuperTenant?: boolean;
    hasComments?: boolean;
    supportsJsonBulkEdit?: boolean;
    hasStickyTableColumns?: boolean;
    advancedSearch?: {
      queryBy: string;
      queryByWeights?: string;
      filterBy: string;
      sortBy?: string;
      limit?: number;
      perPage?: number;
      facetBy?: string;
    };
    SEO?: {
      seoMetadataKeys: {
        title: string;
        description: string;
        image: string;
      };
    };
    hasPersistentSessions?: boolean;
    supportsMultilingualMetadataEditing?: boolean;
    deleteLinkedMediafilesByDefault?: boolean;
    hasRedirectToExternalSites: boolean;
    globalNotification?: {
      title: string;
      description: string;
    };
  };
  customization: {
    applicationTitle: string;
    applicationLocale: string;
    hideEmptyFields?: boolean;
    availableLanguages?: string[];
    uploadEntityTypeToCreate?: Entitytyping;
    entityIdKey?: string;
    mediafileIdKey?: string;
    userEmailMetadataKey?: string;
    // Design-system colour tokens for this deployment ({ "--color-accent":
    // "#…" }); the PWA sets them on <body> at boot. Only --color-* tokens
    // with colour values are applied.
    theme?: Record<string, string>;
    // label is a translation key
    navLinks?: { label: string; url: string }[];
  };
  allowAnonymousUsers: boolean;
  maintenanceMode: boolean;
  tenantDefiningTypes?: string;
  routerConfig: Route[];
  damsFrontend: string;
  graphqlEndpoint: string;
  corsAllowedOrigins: string;
  staticToken: string | undefined | null;
  glitchtipEnabled: boolean;
  glitchtipDsn: string;
  glitchtipDsnFrontend: string;
  nomadNamespace: string;
  browserTracing?: BrowserTracing;
  usageAnalytics?: UsageAnalytics;
  // the UI this deployment runs (helpers/uiVersion.ts)
  uiVersion?: string;
  // where the PWA's telemetry goes on to, inside the network (endpoints/telemetryEndpoint.ts)
  telemetry?: TelemetryTargets;
  ignorePermissions: boolean;
  maxUploadSize: number;
  bulkSelectAllSizeLimit: number;
  listingCountCap: number;
  skeletonLayouts?: Record<string, string[]>;
}

// Todo: Find a better way to create a fully optional mirror of Environment
export interface FullyOptionalEnvironmentInput {
  apollo?: {
    graphqlPath?: string;
    introspection?: boolean;
    playground?: boolean;
    tokenLogging?: string;
    maxQueryDepth?: number;
  };
  port?: number | string;
  environment?: string;
  sessionSecret?: string;
  clientSecret?: string;
  version?: string;
  oauth?: {
    baseUrl?: string;
    baseUrlFrontend?: string;
    clientId?: string;
    tokenEndpoint?: string;
    authEndpoint?: string;
    apiCodeEndpoint?: string;
    logoutEndpoint?: string;
    discoveryUrl?: string;
  };
  api?: {
    collectionApiUrl?: string;
    csvImportServiceUrl?: string;
    fileSystemImporterServiceUrl?: string;
    iiifUrl?: string;
    iiifUrlFrontend?: string;
    storageApiUrl?: string;
    storageApiUrlExt?: string;
    promUrl?: 'no-prom' | string;
    transcodeService?: string;
    historyServiceUrl?: string;
    ocrService?: string;
  };
  db?: {
    mongodb?: {
      username?: string;
      password?: string;
      port?: string;
      hostname?: string;
      dbName?: string;
      replicaSet?: string;
      tls?: boolean;
      authSource?: string;
    };
  };
  features?: {
    simpleSearch?: {
      itemTypes?: Entitytyping[];
      simpleSearchMetadataKey?: string[];
      clientKeyFormat?: string[];
      virtualKeyboardLayouts?: string[];
    };
    ipWhiteListing?: {
      whiteListedIpAddresses?: string[];
      tokenToUseForWhiteListedIpAddresses?: string;
    };
    domainWhiteListing?: {
      whiteListedDomainAddresses?: string[];
      tokenToUseForWhiteListedDomainAddresses?: string;
    };
    hasTenantSelect?: boolean;
    enableCrossTabAuthSync?: boolean;
    hasBulkOperations?: boolean;
    hasBulkSelect?: boolean;
    hideSuperTenant?: boolean;
    hasComments?: boolean;
    supportsJsonBulkEdit?: boolean;
    hasStickyTableColumns?: boolean;
    advancedSearch?: {
      queryBy?: string;
      queryByWeights?: string;
      filterBy?: string;
      sortBy?: string;
      limit?: number;
      perPage?: number;
      facetBy?: string;
    };
    SEO?: {
      seoMetadataKeys?: {
        title?: string;
        description?: string;
        image?: string;
      };
    };
    hasPersistentSessions?: boolean;
    supportsMultilingualMetadataEditing?: boolean;
    deleteLinkedMediafilesByDefault?: boolean;
    hasRedirectToExternalSites?: boolean;
    globalNotification?: {
      title?: string;
      description?: string;
    };
  };
  customization?: {
    applicationTitle?: string;
    applicationLocale?: string;
    hideEmptyFields?: boolean;
    availableLanguages?: string[];
    uploadEntityTypeToCreate?: Entitytyping;
    entityIdKey?: string;
    mediafileIdKey?: string;
    userEmailMetadataKey?: string;
    // Design-system colour tokens for this deployment ({ "--color-accent":
    // "#…" }); the PWA sets them on <body> at boot. Only --color-* tokens
    // with colour values are applied.
    theme?: Record<string, string>;
    // label is a translation key
    navLinks?: { label: string; url: string }[];
  };
  allowAnonymousUsers?: boolean;
  maintenanceMode?: boolean;
  tenantDefiningTypes?: string;
  routerConfig?: Route[];
  damsFrontend?: string;
  graphqlEndpoint?: string;
  corsAllowedOrigins?: string;
  staticToken?: string | undefined | null;
  glitchtipEnabled?: boolean;
  glitchtipDsn?: string;
  glitchtipDsnFrontend?: string;
  nomadNamespace?: string;
  browserTracing?: BrowserTracing;
  usageAnalytics?: UsageAnalytics;
  // the UI this deployment runs (helpers/uiVersion.ts)
  uiVersion?: string;
  ignorePermissions?: boolean;
  maxUploadSize?: number;
  bulkSelectAllSizeLimit?: number;
  listingCountCap?: number;
  skeletonLayouts?: Record<string, string[]>;
}
