import { describe, expect, it } from 'vitest';
import { checkContent } from './contentChecks';

describe('content integrity', () => {
  it('has no broken references or missing required fields', () => {
    const issues = checkContent();
    expect(issues).toEqual([]);
  });
});
