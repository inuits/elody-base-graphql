<p align="center">
  <a href="https://elody.eu"><img src="https://elody.eu/images/logo.svg" alt="Elody" width="96" /></a>
</p>

<p align="center">Part of <a href="https://elody.eu">Elody</a> — the open semantic data platform.<br /><a href="https://docs.elody.eu">Documentation</a> · <a href="https://elody.eu">Website</a></p>

# Base GraphQL

The foundation module for every Elody GraphQL service. It boots an Apollo Server on top of Express, wires in the shared `baseModule` schema, handles Keycloak/OAuth session auth, ships the default REST endpoints (upload, download, export, health, version, app configs, auth, SEO, Prometheus), and exposes the `AuthRESTDataSource` base class that every other module extends.

Client GraphQL services import the `start()` function from this package, pass a `customModuleConfig` (with additional modules and data sources — e.g. from `@elody/mediafile-module`, `@elody/import-module`, `advanced-filters-module`), and get a fully wired server.

## Quick start

`baseGraphql` is a library, not a runnable service on its own — every real deployment is a *client-side GraphQL service* that imports `start()` and layers on modules, translations, permissions, etc. A minimal, runnable one lives in [`examples/starter-client-graphql-service`](../../examples/starter-client-graphql-service) — copy it as a starting point for a new client.

```bash
cd examples/starter-client-graphql-service
cp .env.dist .env
pnpm install
pnpm dev
```

In development mode, `APOLLO_SESSION_SECRET` and `APOLLO_CLIENT_SECRET` are auto-defaulted to random hex values with a startup warning — no env setup required to see the server boot. In production (`NODE_ENV=production`) they are still required and boot throws if unset.

## What's included

| Layer | What it adds |
|-------|-------------|
| Bootstrapper | `start({ customModuleConfig, appConfig, customTranslations, ... })` — creates Express + Apollo, applies auth, runs OIDC discovery, mounts default endpoints, serves the PWA (Vite in dev, static in prod), prints a startup banner |
| GraphQL schema | `baseModule` — Entity, Metadata, Relations, Form, User, Permissions, Menu, BulkOperations, Formatters, and many more shared types |
| GraphQL resolvers | Base resolvers for entities, metadata, initial values, context menu, map component, formatters |
| DataSources | `CollectionAPI`, `TranscodeService`, `StorageAPI`, `OcrService`, `GraphQLAPI` — extendable via declaration merging on `DataSources` |
| Auth | OIDC flow with optional `.well-known/openid-configuration` auto-discovery, session (in-memory or MongoDB), token refresh, static-token fallback, `AuthRESTDataSource` for downstream calls |
| Express endpoints | `/api/graphql`, `/api/auth_code`, `/api/logout`, `/api/me`, `/api/upload/xml`, `/api/upload/csv`, `/api/download/csv`, `/api/export/csv`, `/api/app-configs`, `/api/version`, `/api/health`, `/api/seo`, `/api/prom/query_range` |
| Middleware | CORS, CSP, compression, JSON/urlencoded body limits, session cookies, depth-limit query validation |

### Startup banner

On boot the server prints a titled banner listing mode, version, port, GraphQL path, collection-api URL, and the OIDC source (`manual` or `discovery`). The title reads `${APPLICATION_TITLE} GraphQL`, so a client extending baseGraphql sets `APPLICATION_TITLE=digipolis-dams` (or similar) and sees its own name. Any env var that was auto-defaulted for dev is called out below the info rows.

### Required data sources

`CollectionAPI` is the only required data source. If it's missing at request time the server responds with `Missing required data sources: CollectionAPI`. Extension modules (`mediafileModule`, `importModule`, ...) contribute *optional* data sources — if a future extension needs its data source to be mandatory, promote it to base rather than extending the required list from outside.

---

## Express endpoints

### Auth — `auth/index.ts`

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/auth_code` | Exchange an OAuth authorization code for a session (Keycloak PKCE flow). |
| `GET`  | `/api/logout` | Destroy the session and redirect to the Keycloak logout endpoint. |
| `GET`  | `/api/me` | Return the currently authenticated user's profile and token metadata. |

### Upload — `endpoints/uploadEndpoint.ts`

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/upload/xml` | Upload an XML payload; proxied to collection-api. |
| `POST` | `/api/upload/csv` | Upload a CSV payload; proxied to collection-api. |

> Batch/single file uploads for mediafiles live in `mediafileModule` (`/api/upload/batch`, `/api/upload/single`).

### Download & Export — `endpoints/downloadEndpoint.ts`, `exportEndpoint.ts`

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/download/csv` | Stream a CSV export of the requested entities. |
| `POST` | `/api/export/csv` | Kick off a CSV export job on collection-api. |

> Mediafile downloads live in `mediafileModule` (`/api/download/zip/:id`, `/api/mediafile/*`, `/api/iiif/*`).

### App configuration — `endpoints/appConfigEndpoint.ts`

| Method | Path | Purpose |
|--------|------|---------|
| `GET`  | `/api/app-configs` | Return runtime config the PWA needs at boot: translations, feature flags, type→URL mapping, OAuth endpoints, custom formatters. |

### Route configuration — `routes/routesHelper.ts`

A client or module passes its routes through `getRoutesObject`, which fills in
default `meta.queries` and appends the base routes. Annotate the array to get
checking and autocomplete while writing it:

```ts
import { getRoutesObject, type Route } from '@elody/base-graphql';

export const myRoutes: Route[] = [
  {
    path: '/',
    name: RouteNames.Home,
    component: 'HomeWrapper',
    meta: { type: Collection.Entities, entityType: Entitytyping.Asset },
  },
];
```

`Route` is `path`, `name`, `component`, `redirect`, `children` and `meta`.
`name`, `component`, `type` and `entityType` are `string` on purpose — each
client generates its own `RouteNames` / `Entitytyping` / `Collection` enums, and
those are not assignable to @elody/base-graphql's copies.

`RouteMeta` — every field optional:

| Field | Type | Purpose |
|-------|------|---------|
| `requiresAuth` | `boolean` | Route needs an authenticated session. |
| `ignoreRedirect` | `boolean` | Do not store this route as the post-login redirect. |
| `type` | `string` | Collection the route lists (`Collection.Entities`). |
| `entityType` | `string` | Entity type the route lists. |
| `slug` | `string` | URL segment used to resolve the route from a type. |
| `title` | `string` | Page title. |
| `logo` | `RouteLogo` | `{ src, alt? }`, shown by the embedded viewer. |
| `queries` | `RouteQueries` | Overrides for `getEntities`, `getFilters`, `getSortOptions`, `getBulkOperations`, `getMultiEntity`. Defaults are filled in. |
| `breadcrumbs` | `Breadcrumb[]` | `overviewPage`, `title` (a string or `{ type, key }`), `entityType`, `key`, `relation`, `current`, `pillLabel`. |
| `simpleSearch` | `SimpleSearch` | `{ keys, relationKeys? }` searched from this route. |
| `multiEntityLayout` | `boolean` | Render the multi-entity layout. |
| `actionOnClick` | `ActionOnClick` | What clicking an overview list item does: `navigate` (default), `openPreview`, `openInModal` or `none`. |
| `hasEditMetadataButton` / `hasDeleteButton` | `boolean` | Show those buttons. |
| `entityPageConfig` | `object` | Per-type single-entity page config. |
| `can` | `string[]` | Permission resolved into `meta.permitted`. |
| `alternativeRoutes` | `{ [role]: string }` | Where to send a user `permitted` denies, by role. |
| `landingRedirect` | `LandingRedirect \| LandingRedirect[]` | See below. |

`permitted` and `landingRoute` are also on `RouteMeta`, but the app-config
endpoint writes them — a client does not set them.

#### Per-user landing routes

A route's `meta.landingRedirect` hands its landing page to another route for the
users a rule applies to. The endpoint resolves the rules per request and ships
`meta.landingRoute`; the PWA guard redirects to it. Rules are tried in config
order and the first that applies wins.

A rule takes either condition, or both (then both must hold) — the type rejects
a half-filled pair:

| Field | Meaning |
|-------|---------|
| `route` | Where to send the user. |
| `sessionKey` + `matches` | The user holds one of `matches` under `sessionKey`. `sessionKey` is a token claim — dotted for a nested one, e.g. `resource_access.<client>-dashboard.roles` — falling back to a metadata key on the user entity. |
| `entityType` + `filters` | A `POST <collection>/filter` with `filters` returns at least one result. `session-$<key>` in a filter value is substituted the same way. |

```ts
meta: {
  landingRedirect: [
    {
      route: '/reports',
      sessionKey: 'resource_access.dams-dashboard.roles',
      matches: ['dams_admin'],
    },
    { route: '/notifications', entityType: 'user', filters: [...] },
  ],
}
```

### Ops — `endpoints/versionEndpoint.ts`, `healthEndpoint.ts`, `promEndpoint.ts`, `seoEndpoint.ts`

| Method | Path | Purpose |
|--------|------|---------|
| `GET`  | `/api/version` | Return the running service version. |
| `GET`  | `/api/health` | Liveness probe. |
| `GET`  | `/api/prom/query_range` | Proxy to Prometheus `query_range` (only mounted when `api.promUrl` is set). |
| `GET`  | `/api/seo` | Server-rendered SEO metadata (only mounted when `features.SEO` is true). |

### Frontend — `endpoints/frontendEndpoint.ts`

Serves the PWA on all remaining routes. In non-production it mounts Vite in middleware mode with HMR on port `24678`; in production it serves the built `dashboard/` bundle.

---

## GraphQL API (baseModule)

### Queries

| Query | Description |
|-------|-------------|
| `Entity(id, type, preferredLanguage)` | Fetch a single entity. |
| `Entities(type, limit, skip, searchInputType, searchValue, advancedSearchValue, advancedFilterInputs, ...)` | Paginated, searchable, filterable entity list. |
| `EntitiesHistory(...)` | Same shape as `Entities`, scoped to history collection. |
| `EntitiesByAdvancedSearch(q, filter_by, query_by, ...)` | Typesense-style search against the search index. |
| `Tenants` | List tenants visible to the caller. |
| `User` / `UserPermissions` / `getElodyUser` | Current user info and permissions. |
| `Menu(name)` | Dynamic menu definition. |
| `EntityTypeSortOptions(entityType)` | Sortable field options for a type. |
| `PreviewComponents(entityType)` / `PreviewElement` | UI preview definitions. |
| `DropzoneEntityToCreate` / `PaginationLimitOptions` | UI defaults. |
| `BulkOperations(entityType)` / `CustomBulkOperations` / `BulkOperationsRelationForm` | Bulk-action definitions. |
| `BulkOperationCsvExportKeys(entityType)` | Fields available for CSV export. |
| `GraphData(id, graph)` | Data for the graph view. |
| `PermissionMapping(entities)` / `PermissionMappingPerEntityType(type)` / `PermissionMappingCreate(entityType)` / `PermissionMappingEntityDetail(id, entityType)` | Permission lookups. |
| `AdvancedPermission(permission, parentEntityId, childEntityId)` / `AdvancedPermissions(permissions, ...)` | Relation-aware permission checks. |
| `CustomFormattersSettings` | Client-supplied metadata formatter config. |
| `GetDynamicForm` / `GetRepetitiveForm` | Form definitions rendered by `DynamicForm.vue`. |
| `GetEntityDetailContextMenuActions` | Right-click / context-menu actions on the entity detail page. |
| `GeoFilterForMap` | Map-view filter definition. |
| `FilterMatcherMapping(keys)` / `EntityTypeFilters(type)` / `FilterOptions(input, limit, entityType)` | Filter metadata and dropdown option resolution. |

### Mutations

| Mutation | Description |
|----------|-------------|
| `mutateEntityValues(id, formInput, collection, preferredLanguage)` | Persist a form submit. |
| `deleteData(id, path, deleteMediafiles)` | Delete an entity, optionally cascading to mediafiles. |
| `bulkDeleteEntities(ids, path, deleteEntities, skipItemsWithRelationDuringBulkDelete)` | Bulk delete. |
| `bulkAddRelations(entityIds, relationEntityId, relationType)` | Bulk add a relation to many entities. |
| `addEntityRelations(id, relations, collection)` | Add relations to a single entity. |
| `updateMetadataWithCsv(entityType, csv)` | Patch metadata from a CSV payload. |
| `setPrimaryMediafile(entityId, mediafileId)` / `setPrimaryThumbnail(entityId, mediafileId)` | Promote a mediafile. |

The full schema (2 600+ lines) lives in `baseModule/baseSchema.schema.ts` — types for `Entity`, `Metadata`, `Relation`, `Form`, `FormTab`, `InputField`, `MenuItem`, `AdvancedFilter*`, `Formatter` union, permission types, etc.

---

## DataSources

All extend `AuthRESTDataSource` and are injected into every resolver as `context.dataSources.*`. Downstream modules extend the `DataSources` interface via declaration merging.

| Source | Target | Purpose |
|--------|--------|---------|
| `CollectionAPI` | `api.collectionApiUrl` | The main REST client — entities, metadata, relations, permissions, user info, tenants, jobs, forms, bulk ops, search. See `sources/collection.ts` (~40 methods). |
| `TranscodeService` | `api.transcodeService` | Base class for transcode calls; extended by `mediafileModule`. |
| `StorageAPI` | `api.storageApiUrl` | Typed handle to the storage service; most storage traffic goes through the mediafile proxy endpoints. |
| `OcrService` | `api.ocrService` | OCR trigger endpoint; extended by `mediafileModule`. |
| `GraphQLAPI` | `api.collectionApiUrl` | GraphQL-over-REST helper for querying collection-api's GraphQL surface. |

### `AuthRESTDataSource`
Extends Apollo's `RESTDataSource`. Injects the current session's bearer token, refreshes it via `fetchWithTokenRefresh` on 401, falls back to the static JWT (`STATIC_JWT`) when configured, and forwards `X-Tenant-ID`, `X-Client-IP`, and `Origin` headers to downstream services.

---

## Using the module

`baseGraphql` is the entry point of every GraphQL service. Client services call `start()` and spread in any additional modules:

```ts
import start, { ElodyModuleConfig } from '@elody/base-graphql';
import { mediafileElodyConfig } from '@elody/mediafile-module';
import { importModule, ImportAPI } from '@elody/import-module';
import { advancedFiltersElodyConfig } from 'advanced-filters-module';
import customTranslations from './translations';
import appConfig from './appConfig';

const customModuleConfig: ElodyModuleConfig = {
  modules: [
    ...mediafileElodyConfig.modules,
    ...advancedFiltersElodyConfig.modules,
    importModule,
  ],
  dataSources: {
    ...mediafileElodyConfig.dataSources,
    ...advancedFiltersElodyConfig.dataSources,
    ImportAPI,
  },
  endpoints: [
    ...(mediafileElodyConfig.endpoints ?? []),
  ],
};

start({
  customModuleConfig,
  appConfig,
  customTranslations,
  customEndpoints: [/* extra express handlers */],
  customInputFields: {/* client-specific InputField definitions merged into baseFields */},
  customTypeCollectionMapping: {/* entityType -> Collection */},
  customPermissions: {/* PermissionRequestInfo per key */},
  customFormatters: {/* metadata display formatters */},
  customTypeUrlMapping: { mapping: {}, reverseMapping: {} },
  customTypePillLabelMapping: {/* type -> pill label keys */},
  customFilterMatchers: {/* filter key -> match strategies */},
});
```

### Extension points
- **`customModuleConfig.modules`** — extra `graphql-modules` to merge into the schema.
- **`customModuleConfig.dataSources`** — extra data source classes; use declaration merging to type them on `DataSources`.
- **`customModuleConfig.endpoints`** — extra Express handler factories `(app, environment) => void`.
- **`customInputFields`** — register new `InputField` types available in dynamic forms.
- **`customFormatters`** — hook into metadata rendering (link/pill/regexp).
- **`customPermissions`** — declare custom permission keys resolvable via `AdvancedPermission(s)`.
- **`customTypeUrlMapping`** / **`customTypePillLabelMapping`** / **`customTypeCollectionMapping`** — per-client type mappings.
- **`customFilterMatchers`** — extend the advanced-filter matcher registry.

---

## Environment

### `apollo`

| Key | Type | Description |
|-----|------|-------------|
| `graphqlPath` | `string` | Where the GraphQL API mounts. Default `/api/graphql`. |
| `introspection` | `boolean` | Enable GraphQL introspection. |
| `playground` | `boolean` | Enable the GraphQL playground. |
| `tokenLogging` | `'true' \| 'false'` | Log user tokens in the container (string flag — legacy). |
| `maxQueryDepth` | `number` | Query depth limit. Default `10` (falls back to `15` if unset). |
| `maxFragmentReuseWork` | `number` | How much repeated fragment expansion one operation may contain (env: `APOLLO_MAX_FRAGMENT_REUSE_WORK`). Enforced by graphql 16.16.0 and up, which defaults to 50,000. |

### `oauth`

Endpoint defaults have Keycloak's URL shape but any OIDC-compliant IdP (Auth0, Okta, Cognito, Google, Azure AD, ...) works. Recommended path for a new deployment: set `OIDC_DISCOVERY_URL` only, and the four endpoints below are auto-populated from `.well-known/openid-configuration` at boot. Individual `OAUTH_*_ENDPOINT` env vars still take precedence over discovered values, so existing setups keep working unchanged.

| Key | Description |
|-----|-------------|
| `discoveryUrl` | Optional. OIDC issuer URL (env: `OIDC_DISCOVERY_URL`). When set, base URL and endpoints are resolved from the issuer's discovery document at boot. Falls back to the manual env vars below on failure — non-fatal. |
| `baseUrl` | Backend base URL of the OAuth provider (env: `OAUTH_BASE_URL`). |
| `baseUrlFrontend` | Frontend-facing base URL (env: `OAUTH_BASE_URL_FRONTEND`). |
| `clientId` | OAuth client id (env: `OAUTH_CLIENT_ID`). |
| `tokenEndpoint` | Default `/protocol/openid-connect/token` (env: `OAUTH_TOKEN_ENDPOINT`). |
| `logoutEndpoint` | Default `/protocol/openid-connect/logout` (env: `OAUTH_LOGOUT_ENDPOINT`). |
| `authEndpoint` | Default `/protocol/openid-connect/auth` (env: `OAUTH_AUTH_ENDPOINT`). |
| `apiCodeEndpoint` | Default `/api/auth_code` (env: `OAUTH_API_CODE_ENDPOINT`). |

### `api`

| Key | Env var | Description |
|-----|---------|-------------|
| `collectionApiUrl` | `COLLECTION_API_URL` | Collection API base URL. |
| `csvImportServiceUrl` | `CSV_IMPORTER_URL` | CSV import service. |
| `fileSystemImporterServiceUrl` | `FILE_SYSTEM_IMPORTER_URL` | Filesystem importer service (opt-in per client). |
| `iiifUrl` / `iiifUrlFrontend` | `IMAGE_API_URL` / `IMAGE_API_URL_EXT` | Internal & external IIIF service URLs. |
| `storageApiUrl` / `storageApiUrlExt` | `STORAGE_API_URL` / `STORAGE_API_URL_EXT` | Internal & external storage-api URLs. |
| `transcodeService` | `TRANSCODE_SERVICE_URL` | Transcode service base URL. |
| `ocrService` | `OCR_SERVICE_URL` | OCR service base URL. |
| `promUrl` | — | Prometheus URL, or `'no-prom'` to skip mounting `/api/prom/*`. |

### `features`

| Key | Description |
|-----|-------------|
| `hasPersistentSessions` | With Mongo configured, store sessions in Mongo instead of memory so they survive deploys. |
| `hasRedirectToExternalSites` | Sets cookies to `{ sameSite: 'none', secure: true }` so sessions survive round-trips through external redirects. Requires `X-Forwarded-Proto: https` — force it in Traefik when the LB strips it:<br>``"traefik.http.middlewares.${job_name}-forcehttps.headers.customrequestheaders.X-Forwarded-Proto=https"``<br>``"traefik.http.routers.${job_name}-http.middlewares=${job_name}-forcehttps"`` |
| `ipWhiteListing` | Log & enforce client IP allow-list. |
| `domainWhiteListing` | Log & enforce client `Origin` allow-list. |
| `SEO` | Mount `/api/seo`. |

### OpenTelemetry

The server's traces and console logs come from `tracing.ts`, which has to load before `express` and `graphql` are required. Preload it, for example from `NODE_OPTIONS` (the Helm chart does this when OpenTelemetry is on):

```bash
NODE_OPTIONS="--require @elody/base-graphql/dist/tracing.js" node dist/server
```

| Env var | Description |
|---------|-------------|
| `OTEL_SDK_DISABLED` | `true` switches everything off, even when preloaded. |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Collector base URL (OTLP/HTTP). Console logs are only sent when it is set. |
| `OTEL_SERVICE_NAME` | Service name; falls back to `SERVICE_NAME`, then `elody-graphql`. |
| `OTEL_RESOURCE_ATTRIBUTES` | Extra resource attributes, e.g. `service.namespace=<instance>,deployment.environment=dev`; they override `NODE_ENV` and `APP_VERSION`/`VERSION`. |
| `OTEL_LOGS_EXPORTER` | `none` keeps console logs local, e.g. for a traces-only backend such as Tempo. |

### Other

| Key | Description |
|-----|-------------|
| `staticToken` (`STATIC_JWT`) | Fallback bearer for unauthenticated / server-to-server calls. |
| `glitchtipEnabled` / `glitchtipDsn` | Sentry/Glitchtip error reporting. |
| `maxUploadSize` | Body-parser limit for JSON & urlencoded requests. |
| `port` | HTTP port (default from env). |

