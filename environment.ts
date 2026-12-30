import { randomBytes } from 'crypto';
import {
  Environment,
  FullyOptionalEnvironmentInput,
} from './types/environmentTypes';
import { browserTracingFromEnv } from './helpers/browserTracing';
import { usageAnalyticsFromEnv } from './helpers/usageAnalytics';
import { uiVersionFromPackageVersion } from './helpers/uiVersion';
import packageJson from './package.json';
import { telemetryTargetsFromEnv } from './endpoints/telemetryEndpoint';

export let currentEnvironment: Environment | undefined = undefined;

export const autoDefaultedSecrets: string[] = [];

export const setCurrentEnvironment = (environment: Environment): void => {
  currentEnvironment = environment;
};

export const getCurrentEnvironment = (): Environment => {
  if (!currentEnvironment) throw new Error('Environment not found');
  return currentEnvironment;
};

export const commentsEnabled = (): boolean =>
  currentEnvironment?.features?.hasComments === true;

export const permissionsIgnored = (): boolean =>
  currentEnvironment?.ignorePermissions === true;

export const jsonBulkEditEnabled = (): boolean =>
  currentEnvironment?.features?.supportsJsonBulkEdit === true;

const getRequiredEnv = (key: string): string => {
  const value = process.env[key];

  if (typeof value === 'undefined') {
    if (process.env.NODE_ENV === 'testing') return 'placeholder-value';
    if (process.env.NODE_ENV !== 'production') {
      autoDefaultedSecrets.push(key);
      return randomBytes(32).toString('hex');
    }
    throw new Error(`Environment variable "${key}" is required and not set.`);
  }
  return value;
};

export const baseEnvironment: Environment = {
  apollo: {
    graphqlPath: process.env.APOLLO_GRAPHQL_PATH || '/api/graphql',
    introspection: process.env.APOLLO_INTROSPECTION === 'true',
    playground: process.env.APOLLO_PLAYGROUND === 'true',
    tokenLogging: process.env.APOLLO_TOKEN_LOGGING || 'false',
    maxQueryDepth: Number(process.env.APOLLO_MAX_QUERY_DEPTH) || 15,
    maxFragmentReuseWork:
      Number(process.env.APOLLO_MAX_FRAGMENT_REUSE_WORK) || undefined,
  },
  environment: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,
  sessionSecret: getRequiredEnv('APOLLO_SESSION_SECRET'),
  clientSecret: getRequiredEnv('APOLLO_CLIENT_SECRET'),
  version: process.env.VERSION || 'development-version',
  oauth: {
    // Defaults below assume Keycloak's URL shape. Any OIDC-compliant IdP works —
    // either override each *_ENDPOINT env var manually, or set OIDC_DISCOVERY_URL
    // and endpoints get auto-populated from .well-known/openid-configuration at boot.
    baseUrl:
      process.env.OAUTH_BASE_URL || 'http://keycloak:8080/auth/realms/elody',
    discoveryUrl: process.env.OIDC_DISCOVERY_URL || undefined,
    baseUrlFrontend:
      process.env.OAUTH_BASE_URL_FRONTEND ||
      'http://keycloak.elody.localhost:8100/auth/realms/elody',
    clientId: process.env.OAUTH_CLIENT_ID || 'elody-dashboard',
    tokenEndpoint:
      process.env.OAUTH_TOKEN_ENDPOINT || '/protocol/openid-connect/token',
    logoutEndpoint:
      process.env.OAUTH_LOGOUT_ENDPOINT || '/protocol/openid-connect/logout',
    authEndpoint:
      process.env.OAUTH_AUTH_ENDPOINT || '/protocol/openid-connect/auth',
    apiCodeEndpoint: process.env.OAUTH_API_CODE_ENDPOINT || '/api/auth_code',
  },
  api: {
    promUrl: 'no-prom',
    collectionApiUrl:
      process.env.COLLECTION_API_URL || 'http://collection-api-elody:5000/',
    csvImportServiceUrl:
      process.env.CSV_IMPORTER_URL || 'http://dams-csv-import-service:8003',
    csvExportService: {
      csvExportServiceUrl:
        process.env.CSV_EXPORTER_URL ||
        'http://csv-exporter-service-digipolis-dams:5000',
      csvExportServiceEnabled:
        process.env.CSV_EXPORTER_ENABLED === 'true' || false,
    },
    fileSystemImporterServiceUrl: process.env.FILE_SYSTEM_IMPORTER_URL,
    iiifUrl: process.env.IMAGE_API_URL || 'http://cantaloupe:8182',
    iiifUrlFrontend:
      process.env.IMAGE_API_URL_EXT || 'http://cantaloupe.elody.localhost:8000',
    storageApiUrl:
      process.env.STORAGE_API_URL || 'http://storage-api-elody:5000/',
    storageApiUrlExt:
      process.env.STORAGE_API_URL_EXT ||
      'http://storage-api.elody.localhost:8000/',
    transcodeService:
      process.env.TRANSCODE_SERVICE_URL || 'http://transcode-service:5000/',
    ocrService: process.env.OCR_SERVICE_URL || 'http://ocr-service:5000/',
    historyServiceUrl: process.env.HISTORY_SERVICE_URL,
  },
  db: {
    mongodb: {
      username: process.env.MONGODB_USERNAME,
      password: process.env.MONGODB_PASSWORD,
      port: process.env.MONGODB_PORT || '27017',
      hostname: process.env.MONGODB_HOSTS || 'mongo',
      dbName: process.env.MONGODB_DB_NAME || 'elody',
      replicaSet: process.env.MONGODB_REPLICA_SET,
      tls: process.env.MONGODB_TLS === 'true' || undefined,
      authSource: process.env.MONGODB_AUTH_SOURCE,
    },
  },
  features: {
    hasTenantSelect: false,
    hasBulkOperations: true,
    hasBulkSelect: true,
    hideSuperTenant: true,
    hasComments: false,
    hasPersistentSessions: true,
    supportsMultilingualMetadataEditing: false,
    hasRedirectToExternalSites: false,
    enableCrossTabAuthSync: true,
  },
  customization: {
    applicationTitle: process.env.APPLICATION_TITLE || 'Elody',
    applicationLocale: process.env.APPLICATION_LOCALE || 'en',
    hideEmptyFields: false,
    entityIdKey: '_id',
  },
  allowAnonymousUsers:
    process.env.ALLOW_ANONYMOUS_USERS?.toLowerCase() === 'true',
  maintenanceMode: process.env.MAINTENANCE_MODE?.toLowerCase() === 'true',
  routerConfig: [],
  damsFrontend:
    process.env.DAMS_FRONTEND_URL || 'http://dashboard.dams.localhost:8100',
  graphqlEndpoint: process.env.GRAPHQL_ENDPOINT || '/api/graphql',
  corsAllowedOrigins: process.env.CORS_ALLOWED_ORIGINS || '',
  staticToken: process.env.STATIC_JWT || undefined,
  glitchtipEnabled: process.env.GLITCH_TIP_ENABLED === 'true',
  glitchtipDsn: process.env.GLITCH_TIP_DSN || '',
  glitchtipDsnFrontend: process.env.GLITCH_TIP_DSN_FRONTEND || '',
  nomadNamespace: process.env.NOMAD_NAMESPACE || '',
  browserTracing: browserTracingFromEnv(process.env),
  usageAnalytics: usageAnalyticsFromEnv(process.env),
  uiVersion: uiVersionFromPackageVersion(packageJson.version),
  telemetry: telemetryTargetsFromEnv(process.env),
  ignorePermissions: false,
  maxUploadSize: Number(process.env.MAX_UPLOAD_SIZE) || 250 * 1024000,
  bulkSelectAllSizeLimit: 1000,
  listingCountCap: Number(process.env.LISTING_COUNT_CAP) || 0,
};

const deepMerge = <TBase, TOverride>(
  target: TBase,
  source: TOverride
): TBase & TOverride => {
  const output: any = { ...target };
  for (const key in source) {
    const sourceValue = (source as any)[key];
    const targetValue = (target as any)[key];

    if (
      sourceValue &&
      typeof sourceValue === 'object' &&
      !Array.isArray(sourceValue)
    ) {
      output[key] = deepMerge(targetValue || {}, sourceValue);
    } else if (sourceValue !== undefined) {
      output[key] = sourceValue;
    }
  }
  return output;
};

export const createElodyEnvironment = (
  environmentInput: FullyOptionalEnvironmentInput
): Environment => {
  const merged = deepMerge(baseEnvironment, environmentInput);
  return merged as Environment;
};
