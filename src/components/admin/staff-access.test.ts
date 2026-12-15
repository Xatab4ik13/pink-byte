import { describe, expect, it } from 'vitest';
import { canOpenSection } from './staff-access';

describe('staff access', () => {
  it('manager cannot open settings', () => expect(canOpenSection('manager', 'settings')).toBe(false));
  it('manager opens deals', () => expect(canOpenSection('manager', 'deals')).toBe(true));
  it('admin opens settings', () => expect(canOpenSection('admin', 'settings')).toBe(true));
});
