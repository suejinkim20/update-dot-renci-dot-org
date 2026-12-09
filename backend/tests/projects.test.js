import { describe, expect, it } from 'vitest';
import { buildProjectUpdateSubitems, formatList } from '../routes/projects.js';

describe('formatList', () => {
  it('includes new organization official name, short name, and url', () => {
    expect(
      formatList([
        {
          officialName: 'National Institutes of Health',
          shortName: 'NIH',
          url: 'https://nih.gov',
        },
      ])
    ).toBe('National Institutes of Health (NIH) - https://nih.gov');
  });

  it('keeps existing slim relational objects readable', () => {
    expect(
      formatList([
        { name: 'RENCI', slug: 'renci', id: 1 },
        { slug: 'free-text-slug' },
      ])
    ).toBe('RENCI, free-text-slug');
  });
});

describe('buildProjectUpdateSubitems', () => {
  it('includes short name and url for new funding organizations', () => {
    const subitems = buildProjectUpdateSubitems([
      {
        field: 'fundingOrgs',
        label: 'Edit Funding Organizations',
        value: {
          addExisting: [],
          addNew: {
            officialName: 'National Institutes of Health',
            shortName: 'NIH',
            url: 'https://nih.gov',
          },
          remove: [],
        },
      },
    ]);

    expect(subitems).toEqual([
      {
        title: 'Add New Funding Organization: National Institutes of Health (NIH) — https://nih.gov',
        content: [
          'Add New Funding Organization:',
          '- Official Name: National Institutes of Health',
          '- Short Name: NIH',
          '- Website: https://nih.gov',
        ].join('\n'),
      },
    ]);
  });
});
