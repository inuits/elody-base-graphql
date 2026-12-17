import {
  FieldNode,
  GraphQLResolveInfo,
  GraphQLScalarType,
  Kind,
  SelectionNode,
  SelectionSetNode,
  valueFromASTUntyped,
} from 'graphql';
import {
  Matchers,
  ValidationInput,
  ValidationRules,
} from '../generated-types/type-defs';
import { parseValidationRulesString } from '../utilities/validationParser';

export type ValidationRulesRegistry = {
  [entityType: string]: { [metadataKey: string]: ValidationInput };
};

// What the frontend receives: one entry per rule, parameters included,
// e.g. "required", "regex:/^[0-9]+$/", "between:-180,180".
export type FlatValidation = {
  value: string[];
  fastValidationMessage?: string | null;
  mask?: string | null;
  maskTokens?: string | null;
};

// What a validation carries next to its rules.
type ValidationExtras = Omit<FlatValidation, 'value'>;
const EXTRA_KEYS = ['fastValidationMessage', 'mask', 'maskTokens'] as const;

const DEFAULT_CLIENT_KEY_FORMATS = ['elody:1|metadata.$metadata_key.value'];
const METADATA_KEY_PLACEHOLDER = '$metadata_key';

// The vee-validate rules the PWA registers next to our own ValidationRules.
const VEE_VALIDATE_RULES = [
  'between',
  'confirmed',
  'digits',
  'dimensions',
  'ext',
  'image',
  'integer',
  'is',
  'is_not',
  'length',
  'max',
  'max_value',
  'mimes',
  'min',
  'min_value',
  'not_one_of',
  'one_of',
  'size',
];
const KNOWN_RULE_NAMES = new Set<string>([
  ...Object.values(ValidationRules),
  ...VEE_VALIDATE_RULES,
]);

export const ruleName = (rule: string): string => rule.split(':', 1)[0];

const assertKnownRule = (rule: unknown): string => {
  if (typeof rule !== 'string' || !KNOWN_RULE_NAMES.has(ruleName(rule)))
    throw new TypeError(`Unknown validation rule: ${String(rule)}`);
  return rule;
};

export const validationRuleScalar = new GraphQLScalarType({
  name: 'ValidationRule',
  description:
    'A validation rule name, optionally with parameters: required, "regex:/^[0-9]+$/", "between:-180,180"',
  serialize: assertKnownRule,
  parseValue: assertKnownRule,
  parseLiteral(node) {
    if (node.kind === Kind.ENUM || node.kind === Kind.STRING)
      return assertKnownRule(node.value);
    throw new TypeError('A validation rule is a rule name or a string');
  },
});

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Relation rules carry their settings as one ":"-separated parameter, which is
// what their validators in the PWA read.
const withParameters = (rule: string, ...parameters: unknown[]): string =>
  [rule, ...parameters].join(':');

// Converts a rule written with separate settings fields (the old notation) into
// rule strings that carry their parameters.
const toRuleStrings = (rule: string, legacyInput: any): string[] => {
  switch (rule) {
    case ValidationRules.Regex:
      if (!legacyInput.regex) return [];
      return [withParameters(rule, legacyInput.regex)];
    case ValidationRules.CustomValue:
      return (legacyInput.customValue ?? '')
        .split('|')
        .map((part: string) => part.trim())
        .filter(Boolean);
    case ValidationRules.HasRequiredRelation: {
      const settings = legacyInput.has_required_relation;
      if (!settings) return [rule];
      const { amount = 1, relationType, exact = false } = settings;
      return [withParameters(rule, amount, relationType, exact)];
    }
    case ValidationRules.HasMinMaxAmountOfRelations: {
      const settings = legacyInput.has_min_max_amount_of_relations;
      if (!settings) return [rule];
      const { relationType, min = '', max = '' } = settings;
      return [withParameters(rule, relationType, min, max)];
    }
    case ValidationRules.HasOneOfRequiredRelations: {
      const settings = legacyInput.has_one_of_required_relations;
      if (!settings) return [rule];
      const { amount = 1, relationTypes } = settings;
      return [withParameters(rule, amount, ...relationTypes)];
    }
    case ValidationRules.HasOneOfRequiredMetadata: {
      const settings = legacyInput.has_one_of_required_metadata;
      if (!settings) return [rule];
      const { amount = 1, includedMetadataFields } = settings;
      return [withParameters(rule, amount, ...includedMetadataFields)];
    }
    default:
      return [rule];
  }
};

const toList = (value: unknown): string[] => {
  if (Array.isArray(value)) return value;
  if (value) return [value as string];
  return [];
};

const withExtras = (
  value: string[],
  extras: ValidationExtras
): FlatValidation => {
  const validation: FlatValidation = { value };
  EXTRA_KEYS.forEach((key) => {
    if (extras[key]) validation[key] = extras[key];
  });
  return validation;
};

// Accepts every input form we have supported (rules strings, enum lists with
// separate settings fields, flat rule strings) and returns the flat form.
export const normalizeValidation = (
  input?: ValidationInput | FlatValidation | null
): FlatValidation | undefined => {
  if (!input) return undefined;
  const { rules } = input as ValidationInput;
  const validationInput: any =
    typeof rules === 'string' ? parseValidationRulesString(rules) : input;
  const ruleStrings = toList(validationInput.value).flatMap((rule) =>
    toRuleStrings(rule, validationInput)
  );
  return withExtras([...new Set(ruleStrings)], validationInput);
};

export const metadataKeyFromFilterKey = (
  filterKey: string,
  clientKeyFormats?: string[]
): string | undefined => {
  const formats = clientKeyFormats?.length
    ? clientKeyFormats
    : DEFAULT_CLIENT_KEY_FORMATS;
  for (const format of formats) {
    const [prefix, suffix] = format
      .split(METADATA_KEY_PLACEHOLDER)
      .map(escapeRegExp);
    const match = filterKey.match(
      new RegExp(`^${prefix}([^.|]+)${suffix ?? ''}$`)
    );
    if (match) return match[1];
  }
  return undefined;
};

export const getFieldValidation = (
  registry: ValidationRulesRegistry | undefined,
  entityType?: string,
  key?: string
): FlatValidation | undefined => {
  if (!entityType || !key) return undefined;
  return normalizeValidation(registry?.[entityType]?.[key]);
};

// "Has a value" / "has no value" say nothing about a field that is always filled.
const EMPTINESS_MATCHERS: string[] = [
  Matchers.AnyMatcher,
  Matchers.NoneMatcher,
];

export const MATCHERS_FOR_REQUIRED_FIELDS = Object.values(Matchers).filter(
  (matcher) => !EMPTINESS_MATCHERS.includes(matcher)
);

export const isEmptinessMatcher = (matcher?: string | null): boolean =>
  !!matcher && EMPTINESS_MATCHERS.includes(matcher);

// clientKeyFormats is read lazily: most filters belong to a type without
// registry rules and never need it.
export const isRequiredFilter = (
  registry: ValidationRulesRegistry | undefined,
  entityType: string | undefined,
  filterKey: unknown,
  getClientKeyFormats: () => string[] | undefined
): boolean => {
  if (!entityType || !registry?.[entityType]) return false;
  const keys = toList(filterKey).filter((key) => typeof key === 'string');
  if (!keys.length) return false;
  const clientKeyFormats = getClientKeyFormats();
  return keys.every((key) => {
    const metadataKey = metadataKeyFromFilterKey(key, clientKeyFormats);
    const validation = getFieldValidation(registry, entityType, metadataKey);
    return !!validation?.value.includes(ValidationRules.Required);
  });
};

// Only an explicit empty rule list opts a field out of the registry, e.g. a
// search form where email is optional. A query that only sets a message, or a
// rule whose setting is missing, normalizes to an empty list too.
export const isRegistryOptOut = (input?: ValidationInput | null): boolean =>
  !!input &&
  typeof input.rules !== 'string' &&
  Array.isArray(input.value) &&
  !input.value.length;

// One rule per name: the query's version wins, so explicit query config can
// still override a registry parameter; the message and mask work the same way.
export const mergeValidations = (
  queryValidation?: FlatValidation,
  registryValidation?: FlatValidation,
  optOutOfRegistry = false
): FlatValidation | null => {
  if (optOutOfRegistry) return queryValidation ?? null;
  if (!queryValidation && !registryValidation) return null;
  if (!queryValidation || !registryValidation)
    return (queryValidation ?? registryValidation) as FlatValidation;
  const queryRuleNames = new Set(queryValidation.value.map(ruleName));
  const value = [
    ...queryValidation.value,
    ...registryValidation.value.filter(
      (rule) => !queryRuleNames.has(ruleName(rule))
    ),
  ];
  const extras: ValidationExtras = {};
  EXTRA_KEYS.forEach((key) => {
    extras[key] = queryValidation[key] ?? registryValidation[key];
  });
  return withExtras(value, extras);
};

export const mergeValidationRules = (
  registries: ValidationRulesRegistry[]
): ValidationRulesRegistry =>
  registries.reduce<ValidationRulesRegistry>((merged, registry) => {
    Object.entries(registry).forEach(([entityType, fields]) => {
      merged[entityType] = { ...merged[entityType], ...fields };
    });
    return merged;
  }, {});

type FieldNodeInfo = Pick<GraphQLResolveInfo, 'fieldNodes' | 'variableValues'> &
  Partial<Pick<GraphQLResolveInfo, 'fragments'>>;

const fragmentSelectionSet = (
  selection: SelectionNode,
  fragments: GraphQLResolveInfo['fragments']
): SelectionSetNode | undefined => {
  if (selection.kind === Kind.INLINE_FRAGMENT) return selection.selectionSet;
  if (selection.kind === Kind.FRAGMENT_SPREAD)
    return fragments[selection.name.value]?.selectionSet;
  return undefined;
};

// expandedFragments: each named fragment is searched once, so repeated spreads cannot blow up the walk.
const findKeyField = (
  selectionSet: SelectionSetNode | undefined,
  fragments: GraphQLResolveInfo['fragments'],
  expandedFragments = new Set<string>()
): FieldNode | undefined => {
  for (const selection of selectionSet?.selections ?? []) {
    if (selection.kind === Kind.FIELD && selection.name.value === 'key')
      return selection;
    if (selection.kind === Kind.FRAGMENT_SPREAD) {
      if (expandedFragments.has(selection.name.value)) continue;
      expandedFragments.add(selection.name.value);
    }
    const keyField = findKeyField(
      fragmentSelectionSet(selection, fragments),
      fragments,
      expandedFragments
    );
    if (keyField) return keyField;
  }
  return undefined;
};

// The PWA's aliasAsKeyTransform injects key(input: <alias>) unless the query
// sets one, so the metadata key lives on the metaData field node, not the path.
export const explicitMetadataKey = (
  info?: FieldNodeInfo
): string | undefined => {
  const keyField = findKeyField(
    info?.fieldNodes?.[0]?.selectionSet,
    info?.fragments ?? {}
  );
  const inputArgument = keyField?.arguments?.find(
    (argument) => argument.name.value === 'input'
  );
  if (!inputArgument) return undefined;
  const key = valueFromASTUntyped(inputArgument.value, info?.variableValues);
  return typeof key === 'string' ? key : undefined;
};

export const withExplicitMetadataKey = <T>(
  parent: T,
  info?: FieldNodeInfo
): T => {
  const metadataKey = explicitMetadataKey(info);
  return metadataKey ? { ...parent, validationKey: metadataKey } : parent;
};
