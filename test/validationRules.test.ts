import { describe, it, expect } from 'vitest';
import { parse } from 'graphql';
import {
  explicitMetadataKey,
  getFieldValidation,
  isRegistryOptOut,
  normalizeValidation,
  isRequiredFilter,
  mergeValidations,
  metadataKeyFromFilterKey,
  validationRuleScalar,
} from '../helpers/validationRules';
import {
  assembleElodyModules,
  defineElodyModule,
} from '../helpers/elodyModule';
import { ValidationRules } from '../generated-types/type-defs';

const PODIUMNET_FORMAT = ['podiumnet:1|properties.$metadata_key.value'];

const registry = {
  user: {
    email: { rules: 'required|email' },
    phone_number: { value: [ValidationRules.Regex], regex: '/^[0-9]+$/' },
  },
};

describe('metadataKeyFromFilterKey', () => {
  it('extracts the metadata key using the client key format', () => {
    expect(
      metadataKeyFromFilterKey(
        'podiumnet:1|properties.email.value',
        PODIUMNET_FORMAT
      )
    ).toBe('email');
  });

  it('falls back to the elody metadata format', () => {
    expect(
      metadataKeyFromFilterKey('elody:1|metadata.title.value', undefined)
    ).toBe('title');
  });

  it('returns undefined for keys that do not follow the format', () => {
    expect(
      metadataKeyFromFilterKey(
        'podiumnet:1|properties.ref_organizations.function',
        PODIUMNET_FORMAT
      )
    ).toBeUndefined();
  });
});

describe('getFieldValidation', () => {
  it('parses a rules string into a validation', () => {
    expect(getFieldValidation(registry, 'user', 'email')?.value).toEqual([
      ValidationRules.Required,
      ValidationRules.Email,
    ]);
  });

  it('returns undefined for unknown types or keys', () => {
    expect(getFieldValidation(registry, 'production', 'email')).toBeUndefined();
    expect(getFieldValidation(registry, 'user', 'first_name')).toBeUndefined();
    expect(getFieldValidation(registry, undefined, 'email')).toBeUndefined();
  });
});

describe('isRequiredFilter', () => {
  it('is true when every key maps to a required field', () => {
    expect(
      isRequiredFilter(
        registry,
        'user',
        ['podiumnet:1|properties.email.value'],
        () => PODIUMNET_FORMAT
      )
    ).toBe(true);
    expect(
      isRequiredFilter(
        registry,
        'user',
        'podiumnet:1|properties.email.value',
        () => PODIUMNET_FORMAT
      )
    ).toBe(true);
  });

  it('is false when one of the keys is not required', () => {
    expect(
      isRequiredFilter(
        registry,
        'user',
        [
          'podiumnet:1|properties.email.value',
          'podiumnet:1|properties.phone_number.value',
        ],
        () => PODIUMNET_FORMAT
      )
    ).toBe(false);
  });

  it('is false without entity type or key', () => {
    expect(
      isRequiredFilter(
        registry,
        undefined,
        ['podiumnet:1|properties.email.value'],
        () => PODIUMNET_FORMAT
      )
    ).toBe(false);
    expect(isRequiredFilter(registry, 'user', [], () => PODIUMNET_FORMAT)).toBe(
      false
    );
    expect(
      isRequiredFilter(registry, 'user', undefined, () => PODIUMNET_FORMAT)
    ).toBe(false);
  });
});

describe('mergeValidations', () => {
  it('unions the rule lists and lets the query win on other fields', () => {
    expect(
      mergeValidations(
        { value: [ValidationRules.Required], fastValidationMessage: 'query' },
        {
          value: [ValidationRules.Required, ValidationRules.Email],
          fastValidationMessage: 'registry',
        }
      )
    ).toEqual({
      value: [ValidationRules.Required, ValidationRules.Email],
      fastValidationMessage: 'query',
    });
  });

  it('returns null when neither side has a validation', () => {
    expect(mergeValidations(undefined, undefined)).toBeNull();
  });

  it('returns the side that exists', () => {
    expect(
      mergeValidations(undefined, { value: [ValidationRules.Required] })
    ).toEqual({
      value: [ValidationRules.Required],
    });
  });
});

describe('module validationRules', () => {
  it('defaults to an empty registry and merges per entity type', () => {
    expect(defineElodyModule({ name: 'empty' }).validationRules).toEqual({});
    expect(
      assembleElodyModules([
        defineElodyModule({
          name: 'base',
          validationRules: { user: { email: { rules: 'required' } } },
        }),
        defineElodyModule({
          name: 'client',
          validationRules: { user: { last_name: { rules: 'required' } } },
        }),
      ]).validationRules
    ).toEqual({
      user: { email: { rules: 'required' }, last_name: { rules: 'required' } },
    });
  });
});

describe('review fixes', () => {
  it('keeps registry settings when the query uses a rules string', () => {
    const queryValidation = normalizeValidation({ rules: 'required' });
    expect(
      mergeValidations(
        queryValidation,
        normalizeValidation({
          value: [ValidationRules.Regex],
          regex: '/^[0-9]+$/',
          fastValidationMessage: 'metadata.validation.digits',
        })
      )
    ).toEqual({
      value: ['required', 'regex:/^[0-9]+$/'],
      fastValidationMessage: 'metadata.validation.digits',
    });
  });

  it('lets an explicit empty rule list in the query replace the registry', () => {
    expect(
      mergeValidations(
        { value: [] },
        { value: [ValidationRules.Required] },
        true
      )
    ).toEqual({ value: [] });
  });

  it('lets a later module replace a field instead of merging rule lists', () => {
    expect(
      assembleElodyModules([
        defineElodyModule({
          name: 'base',
          validationRules: { user: { email: { rules: 'required|email' } } },
        }),
        defineElodyModule({
          name: 'client',
          validationRules: { user: { email: { value: [] } } },
        }),
      ]).validationRules
    ).toEqual({ user: { email: { value: [] } } });
  });

  it('reads an explicit key argument from the metaData field node', () => {
    const document = parse(
      'query Q($k: String) { firstName: metaData { key(input: "first_name") } byVariable: metaData { key(input: $k) } plain: metaData { label } }'
    );
    const [firstName, byVariable, plain] = (document.definitions[0] as any)
      .selectionSet.selections;
    expect(
      explicitMetadataKey({
        fieldNodes: [firstName],
        variableValues: {},
      } as any)
    ).toBe('first_name');
    expect(
      explicitMetadataKey({
        fieldNodes: [byVariable],
        variableValues: { k: 'last_name' },
      } as any)
    ).toBe('last_name');
    expect(
      explicitMetadataKey({ fieldNodes: [plain], variableValues: {} } as any)
    ).toBeUndefined();
  });
});

describe('normalizeValidation to a flat rule list', () => {
  const flat = (input: any) => normalizeValidation(input);

  it('keeps plain rule names', () => {
    expect(
      flat({ value: [ValidationRules.Required, ValidationRules.Email] })
    ).toEqual({
      value: ['required', 'email'],
    });
  });

  it('passes rules that already carry their parameters through', () => {
    expect(
      flat({ value: ['required', 'regex:/^a|b$/', 'between:-180,180'] })
    ).toEqual({
      value: ['required', 'regex:/^a|b$/', 'between:-180,180'],
    });
  });

  it('folds regex into the rule', () => {
    expect(
      flat({ value: [ValidationRules.Regex], regex: '/^a|b,c$/' })
    ).toEqual({
      value: ['regex:/^a|b,c$/'],
    });
  });

  it('keeps the other rules next to a customValue', () => {
    expect(
      flat({
        value: [ValidationRules.Required, ValidationRules.CustomValue],
        customValue: 'between:-180,180',
      })
    ).toEqual({ value: ['required', 'between:-180,180'] });
  });

  it('folds the relation rule settings into the rule', () => {
    expect(
      flat({
        value: [
          ValidationRules.HasRequiredRelation,
          ValidationRules.HasMinMaxAmountOfRelations,
          ValidationRules.HasOneOfRequiredRelations,
          ValidationRules.HasOneOfRequiredMetadata,
        ],
        has_required_relation: {
          relationType: 'hasCreator',
          amount: 1,
          exact: true,
        },
        has_min_max_amount_of_relations: {
          relationType: 'hasAuthor',
          min: 1,
          max: 3,
        },
        has_one_of_required_relations: {
          relationTypes: ['hasA', 'hasB'],
          amount: 1,
        },
        has_one_of_required_metadata: {
          includedMetadataFields: ['date', 'year'],
          amount: 2,
        },
      })
    ).toEqual({
      value: [
        'has_required_relation:1:hasCreator:true',
        'has_min_max_amount_of_relations:hasAuthor:1:3',
        'has_one_of_required_relations:1:hasA:hasB',
        'has_one_of_required_metadata:2:date:year',
      ],
    });
  });

  it('converts a legacy rules string, message included', () => {
    expect(
      flat({
        rules: 'required|regex:/^[0-9]+$/|message:metadata.validation.digits',
      })
    ).toEqual({
      value: ['required', 'regex:/^[0-9]+$/'],
      fastValidationMessage: 'metadata.validation.digits',
    });
    expect(
      flat({ rules: 'has_required_relation:relationType=hasCreator,amount=1' })
    ).toEqual({
      value: ['has_required_relation:1:hasCreator:false'],
    });
  });

  it('keeps fastValidationMessage', () => {
    expect(
      flat({ value: [ValidationRules.Required], fastValidationMessage: 'msg' })
    ).toEqual({
      value: ['required'],
      fastValidationMessage: 'msg',
    });
  });
});

describe('ValidationRule scalar', () => {
  const parseRule = (literal: string) => {
    const document = parse(`{ f(input: { value: [${literal}] }) }`);
    const valueNode = (document.definitions[0] as any).selectionSet
      .selections[0].arguments[0].value.fields[0].value.values[0];
    return validationRuleScalar.parseLiteral(valueNode, {});
  };

  it('accepts enum literals and rule strings with parameters', () => {
    expect(parseRule('required')).toBe('required');
    expect(parseRule('"between:-180,180"')).toBe('between:-180,180');
    expect(parseRule('"regex:/^a:b$/"')).toBe('regex:/^a:b$/');
  });

  it('rejects unknown rule names', () => {
    expect(() => parseRule('"betwen:1,2"')).toThrow(/betwen/);
    expect(() => parseRule('nope')).toThrow(/nope/);
  });
});

describe('second review', () => {
  const registryRequired = { value: ['required'] };

  it('keeps registry rules when the query only sets a message', () => {
    const raw = { fastValidationMessage: 'metadata.validation.x' };
    expect(
      mergeValidations(
        normalizeValidation(raw),
        registryRequired,
        isRegistryOptOut(raw)
      )
    ).toEqual({
      value: ['required'],
      fastValidationMessage: 'metadata.validation.x',
    });
  });

  it('keeps registry rules when a regex rule has no regex setting', () => {
    const raw = { value: [ValidationRules.Regex] };
    expect(
      mergeValidations(
        normalizeValidation(raw),
        registryRequired,
        isRegistryOptOut(raw)
      )
    ).toEqual({ value: ['required'] });
  });

  it('opts out only on an explicit empty value list', () => {
    expect(isRegistryOptOut({ value: [] })).toBe(true);
    expect(isRegistryOptOut({ rules: '' })).toBe(false);
    expect(isRegistryOptOut({ fastValidationMessage: 'x' })).toBe(false);
    expect(isRegistryOptOut(undefined)).toBe(false);
  });

  it('keeps one rule per name, the query version winning', () => {
    expect(
      mergeValidations(
        { value: ['max:200'] },
        { value: ['max:500', 'required'] }
      )
    ).toEqual({ value: ['max:200', 'required'] });
  });

  it('reads key(input:) from fragment spreads and inline fragments', () => {
    const document = parse(`
      query Q {
        viaSpread: metaData { ...KeyFields }
        viaInline: metaData { ... on PanelMetaData { key(input: "official_name") } }
      }
      fragment KeyFields on PanelMetaData { label key(input: "billing_email") }
    `);
    const [viaSpread, viaInline] = (document.definitions[0] as any).selectionSet
      .selections;
    const fragments = { KeyFields: document.definitions[1] } as any;
    expect(
      explicitMetadataKey({
        fieldNodes: [viaSpread],
        variableValues: {},
        fragments,
      } as any)
    ).toBe('billing_email');
    expect(
      explicitMetadataKey({
        fieldNodes: [viaInline],
        variableValues: {},
        fragments,
      } as any)
    ).toBe('official_name');
  });

  it('rejects the removed conditional rules in a rules string', () => {
    expect(() =>
      normalizeValidation({ rules: 'required_if:field=a,value=b' })
    ).toThrow(/required_if/);
  });
});
