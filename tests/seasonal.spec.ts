import { describe, expect, it } from 'vitest';
import { findEssence } from '../src/lib/content/catalog.js';
import { seasonForMonth, seasonalPick } from '../src/lib/features/seasonal.js';

describe('seasonal rotation', () => {
	it('maps months to the four seasons', () => {
		expect([12, 1, 2].map(seasonForMonth)).toEqual(['winter', 'winter', 'winter']);
		expect([3, 4, 5].map(seasonForMonth)).toEqual(['spring', 'spring', 'spring']);
		expect([6, 7, 8].map(seasonForMonth)).toEqual(['summer', 'summer', 'summer']);
		expect([9, 10, 11].map(seasonForMonth)).toEqual(['autumn', 'autumn', 'autumn']);
	});

	it('picks a real essence with notes in both languages', () => {
		for (let month = 1; month <= 12; month += 1) {
			const pick = seasonalPick(month);
			expect(findEssence(pick.slug), `${month}`).toBeDefined();
			expect(pick.note.de.length, `${month}`).toBeGreaterThan(20);
			expect(pick.note.en.length, `${month}`).toBeGreaterThan(20);
		}
	});

	it('rejects invalid months', () => {
		expect(() => seasonForMonth(0)).toThrow(RangeError);
		expect(() => seasonForMonth(13)).toThrow(RangeError);
	});
});
