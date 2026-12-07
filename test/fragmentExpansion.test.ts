/**
 * Walkers over a resolver's sub-selection must expand each named fragment
 * once. A chain of fragments that each spread the next one twice used to
 * expand exponentially: a 944-byte anonymous query froze the BFF for 15 s.
 */
import { describe, it, expect, vi } from 'vitest';
import {
  parse,
  Kind,
  FragmentDefinitionNode,
  OperationDefinitionNode,
  FieldNode,
} from 'graphql';
import { readSubFieldArgument } from '../helpers/permissions';
import { explicitMetadataKey } from '../helpers/validationRules';

// express-session comes from the hosting service, not from baseGraphql
vi.mock('express-session', () => ({ default: vi.fn() }));

// `{ field { ...F0 } }` with F0..F(n-1) each spreading the next twice; Fn holds `leaf`
const infoFor = (n: number, leaf: string): any => {
  const fragments = Array.from(
    { length: n },
    (_, i) => `fragment F${i} on T { ...F${i + 1} ...F${i + 1} }`
  ).join(' ');
  const document = parse(
    `query { field { ...F0 } } ${fragments} fragment F${n} on T { ${leaf} }`
  );
  const operation = document.definitions.find(
    (d) => d.kind === Kind.OPERATION_DEFINITION
  ) as OperationDefinitionNode;
  return {
    fieldNodes: [operation.selectionSet.selections[0] as FieldNode],
    fragments: Object.fromEntries(
      document.definitions
        .filter((d) => d.kind === Kind.FRAGMENT_DEFINITION)
        .map((d) => [(d as FragmentDefinitionNode).name.value, d])
    ),
    variableValues: {},
  };
};

const timed = <T>(fn: () => T): [T, number] => {
  const start = performance.now();
  const result = fn();
  return [result, performance.now() - start];
};

describe('fragment expansion', () => {
  it('readSubFieldArgument finds an argument behind repeated fragments', () => {
    expect(
      readSubFieldArgument(infoFor(3, 'can(input: "x")'), 'can', 'input')
    ).toBe('x');
  });

  it('readSubFieldArgument stays fast on a doubling fragment chain', () => {
    const [result, ms] = timed(() =>
      readSubFieldArgument(infoFor(16, 'label'), 'can', 'input')
    );
    expect(result).toBeUndefined();
    expect(ms).toBeLessThan(50);
  });

  it('explicitMetadataKey finds a key behind repeated fragments', () => {
    expect(explicitMetadataKey(infoFor(3, 'key(input: "title")'))).toBe(
      'title'
    );
  });

  it('explicitMetadataKey stays fast on a doubling fragment chain', () => {
    const [result, ms] = timed(() => explicitMetadataKey(infoFor(22, 'label')));
    expect(result).toBeUndefined();
    expect(ms).toBeLessThan(50);
  });
});
