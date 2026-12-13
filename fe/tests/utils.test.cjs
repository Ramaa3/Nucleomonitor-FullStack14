const { describe, it, expect } = require('vitest');
const { formatDate, filterNotes, validateReport } = require('./utils-under-test.cjs');
describe('formatDate', () => {
  it('formats valid date in Indonesian', () => expect(formatDate('2026-09-27')).toBe('27 September 2026'));
  it('preserves non ISO date', () => expect(formatDate('27/09/2026')).toBe('27/09/2026'));
  it('preserves impossible date', () => expect(formatDate('2026-02-30')).toBe('2026-02-30'));
});
describe('filterNotes', () => {
  const notes = [{ title: 'Kualitas Udara', body: 'Nilai partikulat normal' }, { title: 'Pemeriksaan Air', body: 'pH stabil' }];
  it('matches case-insensitively', () => expect(filterNotes(notes, 'PARTIKULAT')).toHaveLength(1));
  it('returns all on empty query', () => expect(filterNotes(notes, '  ')).toHaveLength(2));
  it('returns none for no match', () => expect(filterNotes(notes, 'reaktor')).toHaveLength(0));
});
describe('validateReport', () => {
  const valid = { id: 'LAP-9', category: 'Air', date: '2026-09-27', status: 'Ditinjau', description: 'Valid' };
  it('accepts complete report', () => expect(validateReport(valid)).toBe(true));
  it('rejects missing field', () => expect(validateReport({ ...valid, status: '' })).toBe(false));
  it('rejects malformed input', () => { expect(validateReport(null)).toBe(false); expect(validateReport({ ...valid, id: 42 })).toBe(false); });
});
