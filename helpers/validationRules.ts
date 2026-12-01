import {
  FieldNode,
  GraphQLResolveInfo,
  GraphQLScalarType,
  Kind,
  SelectionSetNode,
  valueFromASTUntyped,
} from 'graphql';
import { ValidationInput, ValidationRules } from '../generated-types/type-defs';
import { parseValidationRulesString } from '../utilities/validationParser';

export type ValidationRulesRegistry = {
  [entityType: string]: { [metadataKey: string]: ValidationInput };
};

export type ValidationContext = { entityType?: string; key?: string };

// What the frontend receives: one entry per rule, parameters included,
// e.g. "required", "regex:/^[0-9]+$/", "between:-180,180".
export type FlatValidation = {
  value: string[];
  fastValidationMessage?: string | null;
};

const DEFAULT_CLIENT_KEY_FORMATS = ['elody:1|metadata.$metadata_key.value'];
const METADATA_KEY_PLACEHOLDER = '$metadata_key';

// The vee-validate rules the PWA registers next to our own ValidationRules.
const VEE_VALIDATE_RULES = [
  'between', 'confirmed', 'digits', 'dimensions', 'ext', 'image', 'integer',
  'is', 'is_not', 'length', 'max', 'max_value', 'mimes', 'min', 'min_value',
  'not_one_of', 'one_of', 'size',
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

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const ruleWithSettings = (rule: string, input: any): string[] => {
  switch (rule) {
    case ValidationRules.Regex:
      return input.regex ? [`regex:${input.regex}`] : [];
    case ValidationRules.CustomValue:
      return (input.customValue ?? '')
        .split('|')
        .map((part: string) => part.trim())
        .filter(Boolean);
    case ValidationRules.HasRequiredRelation: {
      const settings = input.has_required_relation;
      if (!settings) return [rule];
      return [`${rule}:${settings.amount ?? 1}:${settings.relationType}:${settings.exact ?? false}`];
    }
    case ValidationRules.HasMinMaxAmountOfRelations: {
      const settings = input.has_min_max_amount_of_relations;
      if (!settings) return [rule];
      return [`${rule}:${settings.relationType}:${settings.min ?? ''}:${settings.max ?? ''}`];
    }
    case ValidationRules.HasOneOfRequiredRelations: {
      const settings = input.has_one_of_required_relations;
      if (!settings) return [rule];
      return [`${rule}:${settings.amount ?? 1}:${settings.relationTypes.join(':')}`];
    }
    case ValidationRules.HasOneOfRequiredMetadata: {
      const settings = input.has_one_of_required_metadata;
      if (!settings) return [rule];
      return [`${rule}:${settings.amount ?? 1}:${settings.includedMetadataFields.join(':')}`];
    }
    default:
      return [rule];
  }
};

// Accepts every input form we have supported (rules strings, enum lists with
// separate settings fields, flat rule strings) and returns the flat form.
export const normalizeValidation = (
  input?: ValidationInput | FlatValidation | null
): FlatValidation | undefined => {
  if (!input) return undefined;
  const { rules } = input as ValidationInput;
  const source: any = typeof rules === 'string' ? parseValidationRulesString(rules) : input;
  const value = [
    ...new Set(
      (Array.isArray(source.value) ? source.value : source.value ? [source.value] : [])
        .flatMap((rule: string) => ruleWithSettings(rule, source))
    ),
  ] as string[];
  return source.fastValidationMessage
    ? { value, fastValidationMessage: source.fastValidationMessage }
    : { value };
};

export const metadataKeyFromFilterKey = (
  filterKey: string,
  clientKeyFormats?: string[]
): string | undefined => {
  const formats = clientKeyFormats?.length ? clientKeyFormats : DEFAULT_CLIENT_KEY_FORMATS;
  for (const format of formats) {
    const [prefix, suffix] = format.split(METADATA_KEY_PLACEHOLDER).map(escapeRegExp);
    const match = filterKey.match(new RegExp(`^${prefix}([^.|]+)${suffix ?? ''}$`));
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

export const isRequiredFilter = (
  registry: ValidationRulesRegistry | undefined,
  entityType: string | undefined,
  filterKey: unknown,
  clientKeyFormats?: string[]
): boolean => {
  const keys = (Array.isArray(filterKey) ? filterKey : [filterKey]).filter(
    (key): key is string => typeof key === 'string'
  );
  if (!entityType || !keys.length) return false;
  return keys.every((filterKeyPart) => {
    const metadataKey = metadataKeyFromFilterKey(filterKeyPart, clientKeyFormats);
    const validation = getFieldValidation(registry, entityType, metadataKey);
    return !!validation?.value.includes(ValidationRules.Required);
  });
};

// Only an explicit empty rule list opts a field out of the registry, e.g. a
// search form where email is optional. A query that only sets a message, or a
// rule whose setting is missing, normalizes to an empty list too.
export const isRegistryOptOut = (input?: ValidationInput | null): boolean =>
  !!input &&
  typeof (input as ValidationInput).rules !== 'string' &&
  Array.isArray(input.value) &&
  !input.value.length;

// One rule per name: the query's version wins, so explicit query config can
// still override a registry parameter; the message works the same way.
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
    ...registryValidation.value.filter((rule) => !queryRuleNames.has(ruleName(rule))),
  ];
  const fastValidationMessage =
    queryValidation.fastValidationMessage ?? registryValidation.fastValidationMessage;
  return fastValidationMessage ? { value, fastValidationMessage } : { value };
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

const findKeyField = (
  selectionSet: SelectionSetNode | undefined,
  fragments: GraphQLResolveInfo['fragments']
): FieldNode | undefined => {
  for (const selection of selectionSet?.selections ?? []) {
    if (selection.kind === Kind.FIELD && selection.name.value === 'key') return selection;
    const nestedSelections =
      selection.kind === Kind.INLINE_FRAGMENT
        ? selection.selectionSet
        : selection.kind === Kind.FRAGMENT_SPREAD
          ? fragments[selection.name.value]?.selectionSet
          : undefined;
    const keyField = findKeyField(nestedSelections, fragments);
    if (keyField) return keyField;
  }
  return undefined;
};

// The PWA's aliasAsKeyTransform injects key(input: <alias>) unless the query
// sets one, so the metadata key lives on the metaData field node, not the path.
export const explicitMetadataKey = (info?: FieldNodeInfo): string | undefined => {
  const keyField = findKeyField(info?.fieldNodes?.[0]?.selectionSet, info?.fragments ?? {});
  const inputArgument = keyField?.arguments?.find(
    (argument) => argument.name.value === 'input'
  );
  if (!inputArgument) return undefined;
  const key = valueFromASTUntyped(inputArgument.value, info?.variableValues);
  return typeof key === 'string' ? key : undefined;
};

export const withExplicitMetadataKey = <T>(parent: T, info?: FieldNodeInfo): T => {
  const metadataKey = explicitMetadataKey(info);
  return metadataKey ? { ...parent, validationKey: metadataKey } : parent;
};
