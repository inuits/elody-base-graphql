import { CollectionAPI } from './sources/collection';
import {
  AdvancedFilter,
  Maybe,
  MetadataFieldOption,
  PermissionRequestInfo,
  Formatters,
} from './generated-types/type-defs';
import { GraphqlAPI } from './sources/graphql';
import { HistoryServiceAPI } from './sources/historyService';
import { AuthRESTDataSource } from './auth/AuthRESTDataSource';
import type { ValidationRulesRegistry } from './helpers/validationRules';

export interface OptionalDataSources {
  CollectionAPI?: CollectionAPI;
  GraphqlAPI?: GraphqlAPI;
  HistoryServiceAPI?: HistoryServiceAPI;
}

interface DefaultDataSources {
  CollectionAPI: CollectionAPI;
  GraphqlAPI: GraphqlAPI;
}

export interface DataSources extends DefaultDataSources {
  [key: string]: AuthRESTDataSource;
}

export interface ContextValue {
  dataSources: DataSources;
  customPermissions: { [key: string]: PermissionRequestInfo };
  customFormatters: FormattersConfig;
  customFilterMatchers?: Record<string, string[]>;
  validationRules?: ValidationRulesRegistry;
  parentEntityId?: string;
}
type Filters = {
  filters: Record<string, Array<AdvancedFilter>>;
};

export type FormattersConfig = {
  [formatterType: string]: {
    [key: string]: Formatters;
  };
};

export type TypeUrlMapping = {
  mapping: { [key: string]: string };
  reverseMapping: { [key: string]: string };
};

export type Config = Record<string, Array<string>> & Filters;
