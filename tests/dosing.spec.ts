import { describe, expect, it } from 'vitest';
import { BASE_SERVINGS, scaleDrops } from '../src/lib/features/dosing.js';
import { essences } from '../src/lib/content/products.js';

describe('dosing', () => {
	it('keeps the published amounts at the baseline', () => {
		expect(BASE_SERVINGS).toBe(4);
		expect(scaleDrops('10–20 Tropfen', 4)).toBe('10–20 Tropfen');
		expect(scaleDrops('15 Tropfen', 4)).toBe('15 Tropfen');
	});

	it('scales single amounts and ranges', () => {
		expect(scaleDrops('15 Tropfen', 8)).toBe('30 Tropfen');
		expect(scaleDrops('10–20 Tropfen', 2)).toBe('5–10 Tropfen');
		expect(scaleDrops('5-10 Tropfen', 6)).toBe('8–15 Tropfen');
	});

	it('never suggests zero drops and leaves other amounts untouched', () => {
		expect(scaleDrops('5 Tropfen', 1)).toBe('1 Tropfen');
		expect(scaleDrops('Auffüllen', 12)).toBe('Auffüllen');
	});

	it('can scale every published drop amount in the content', () => {
		for (const essence of essences) {
			for (const use of essence.recipe.uses) {
				if (!use.drops) continue;
				expect(scaleDrops(use.drops, 12)).toMatch(/Tropfen$/);
			}
		}
	});
});
