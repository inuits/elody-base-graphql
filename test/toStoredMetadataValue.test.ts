import { describe, it, expect } from 'vitest';
import { toStoredMetadataValue } from '../helpers/helpers';

describe('toStoredMetadataValue', () => {
  it('unwraps a link formatter to the linked entity id', () => {
    expect(
      toStoredMetadataValue({
        label: 'Independent personal pronoun',
        link: '/epi-doc-tags/EDT-PTVNCS14',
        entity: { id: 'EDT-PTVNCS14', uuid: 'c4e', type: 'epi_doc_tag' },
        openInNewTab: false,
        formatter: 'link|epi_doc_tag',
      })
    ).toBe('EDT-PTVNCS14');
  });

  it('unwraps a pill formatter to its label', () => {
    expect(toStoredMetadataValue({ label: 'Draft', formatter: 'pill' })).toBe(
      'Draft'
    );
  });

  it('turns an empty list into an empty string', () => {
    expect(toStoredMetadataValue([])).toBe('');
  });

  it('leaves plain values alone', () => {
    expect(toStoredMetadataValue('maar')).toBe('maar');
    expect(toStoredMetadataValue(['a'])).toEqual(['a']);
    expect(toStoredMetadataValue(null)).toBe(null);
  });
});
