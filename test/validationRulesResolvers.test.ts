import { describe, it, expect, vi } from 'vitest';
import { parse } from 'graphql';
import { baseResolver } from '../baseModule/baseResolver';
import { Matchers, ValidationRules } from '../generated-types/type-defs';

vi.mock('../environment', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../environment')>()),
  getCurrentEnvironment: () => ({
    features: {
      simpleSearch: {
        clientKeyFormat: ['podiumnet:1|properties.$metadata_key.value'],
      },
    },
  }),
}));

const validationRules = {
  user: {
    email: { rules: 'required|email' },
    first_name: { value: [ValidationRules.Required] },
  },
  organization: {
    peppol_id: {
      value: ['regex:/^[0-9]{4}:.+$/'],
      mask: '####:X',
      maskTokens: 'X:[A-Za-z0-9.-]:multiple',
    },
  },
} as any;
const context = { validationRules } as any;

const resolveFilter = (source: any, args: any) =>
  (baseResolver.AdvancedFilters as any).advancedFilter(source, args, context);

describe('EntityTypeFilters', () => {
  it('passes the entity type down to the advanced filters', async () => {
    const entity = await (baseResolver.Query as any).EntityTypeFilters(
      {},
      { type: 'user' }
    );
    expect(entity.advancedFilters).toEqual({ entityType: 'user' });
  });
});

describe('advancedFilter on required fields', () => {
  it('drops Any and None for a required field', async () => {
    const filter = await resolveFilter(
      { entityType: 'user' },
      { type: 'text', key: ['podiumnet:1|properties.email.value'] }
    );
    expect(filter.allowedMatchers).not.toContain(Matchers.AnyMatcher);
    expect(filter.allowedMatchers).not.toContain(Matchers.NoneMatcher);
    expect(filter.allowedMatchers).toContain(Matchers.ContainsMatcher);
  });

  it('leaves a non-required field untouched', async () => {
    const filter = await resolveFilter(
      { entityType: 'user' },
      { type: 'text', key: ['podiumnet:1|properties.phone_number.value'] }
    );
    expect(filter.allowedMatchers).toBeUndefined();
  });

  it('keeps explicit allowedMatchers', async () => {
    const filter = await resolveFilter(
      { entityType: 'user' },
      {
        type: 'text',
        key: ['podiumnet:1|properties.email.value'],
        allowedMatchers: [Matchers.AnyMatcher],
      }
    );
    expect(filter.allowedMatchers).toEqual([Matchers.AnyMatcher]);
  });

  it('leaves filters without an entity type untouched', async () => {
    const filter = await resolveFilter(
      {},
      {
        type: 'text',
        key: ['podiumnet:1|properties.email.value'],
      }
    );
    expect(filter.allowedMatchers).toBeUndefined();
  });
});

describe('form validation from the registry', () => {
  const inputFieldInfo = {
    path: { key: 'inputField', prev: { key: 'email' } },
  } as any;

  it('passes entity type and key from an edit form entity to the input field', async () => {
    const inputField = await (baseResolver.PanelMetaData as any).inputField(
      { type: 'user', id: 'u1' },
      { type: 'baseTextField' },
      context,
      inputFieldInfo
    );
    expect(inputField.validationContext).toEqual({
      entityType: 'user',
      key: 'email',
    });
  });

  it('passes the entity type of a dynamic form down to its fields', async () => {
    const form = await (baseResolver.Query as any).GetDynamicForm(
      {},
      { entityType: 'user' },
      context
    );
    const inputField = await (baseResolver.PanelMetaData as any).inputField(
      form,
      { type: 'baseTextField' },
      context,
      inputFieldInfo
    );
    expect(inputField.validationContext).toEqual({
      entityType: 'user',
      key: 'email',
    });
  });

  it('uses the registry when the query has no validation', async () => {
    const validation = await (baseResolver.InputField as any).validation(
      {
        type: 'baseTextField',
        validationContext: { entityType: 'user', key: 'email' },
      },
      {},
      context
    );
    expect(validation.value).toEqual([
      ValidationRules.Required,
      ValidationRules.Email,
    ]);
  });

  it('unions query validation with the registry', async () => {
    const validation = await (baseResolver.InputField as any).validation(
      {
        type: 'baseTextField',
        validationContext: { entityType: 'user', key: 'first_name' },
      },
      { input: { value: [ValidationRules.Alpha] } },
      context
    );
    expect(validation.value).toEqual([
      ValidationRules.Alpha,
      ValidationRules.Required,
    ]);
  });

  it('keeps the query validation without context', async () => {
    const validation = await (baseResolver.InputField as any).validation(
      { type: 'baseTextField' },
      { input: { rules: 'required|email' } },
      context
    );
    expect(validation.value).toEqual([
      ValidationRules.Required,
      ValidationRules.Email,
    ]);
  });

  it('returns null without query validation or registry entry', async () => {
    const validation = await (baseResolver.InputField as any).validation(
      {
        type: 'baseTextField',
        validationContext: { entityType: 'user', key: 'phone_number' },
      },
      {},
      context
    );
    expect(validation).toBeNull();
  });
});

describe('explicit metadata key', () => {
  it('uses key(input:) over the alias for the registry lookup', async () => {
    const [field] = (
      parse('{ firstName: metaData { key(input: "first_name") } }')
        .definitions[0] as any
    ).selectionSet.selections;
    const metaData = await (baseResolver.FormFields as any).metaData(
      { validationEntityType: 'user' },
      {},
      context,
      { fieldNodes: [field], variableValues: {} }
    );
    const inputField = await (baseResolver.PanelMetaData as any).inputField(
      metaData,
      { type: 'baseTextField' },
      context,
      { path: { key: 'inputField', prev: { key: 'firstName' } } }
    );
    expect(inputField.validationContext).toEqual({
      entityType: 'user',
      key: 'first_name',
    });
  });
});

describe('required filter with a neutral default matcher', () => {
  it('leaves the filter untouched when its default matcher is Any or None', async () => {
    const filter = await resolveFilter(
      { entityType: 'user' },
      {
        type: 'text',
        key: ['podiumnet:1|properties.email.value'],
        defaultMatcher: Matchers.AnyMatcher,
      }
    );
    expect(filter.allowedMatchers).toBeUndefined();
  });
});

describe('InputField.validation opt-out', () => {
  it('keeps registry rules when the query only sets a message', async () => {
    const validation = await (baseResolver.InputField as any).validation(
      {
        type: 'baseTextField',
        validationContext: { entityType: 'user', key: 'email' },
      },
      { input: { fastValidationMessage: 'msg' } },
      context
    );
    expect(validation).toEqual({
      value: ['required', 'email'],
      fastValidationMessage: 'msg',
    });
  });

  it('drops registry rules on an explicit empty value list', async () => {
    const validation = await (baseResolver.InputField as any).validation(
      {
        type: 'baseTextField',
        validationContext: { entityType: 'user', key: 'email' },
      },
      { input: { value: [] } },
      context
    );
    expect(validation).toEqual({ value: [] });
  });
});

describe('InputField.validation input mask', () => {
  const resolveValidation = (input?: any) =>
    (baseResolver.InputField as any).validation(
      {
        type: 'baseTextField',
        validationContext: { entityType: 'organization', key: 'peppol_id' },
      },
      { input },
      context
    );

  it('passes the registry mask and its tokens to the frontend', async () => {
    expect(await resolveValidation()).toEqual({
      value: ['regex:/^[0-9]{4}:.+$/'],
      mask: '####:X',
      maskTokens: 'X:[A-Za-z0-9.-]:multiple',
    });
  });

  it('lets a mask in the query override the registry mask', async () => {
    expect(await resolveValidation({ mask: '####' })).toMatchObject({
      mask: '####',
      maskTokens: 'X:[A-Za-z0-9.-]:multiple',
    });
  });
});
