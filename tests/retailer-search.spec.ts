import { describe, expect, it } from 'vitest';
import {
	allRetailerHits,
	findRetailers,
	retailerCities,
	retailersNear
} from '../src/lib/features/retailer-search.js';

describe('retailer search', () => {
	it('ignores case, accents and umlauts', () => {
		expect(findRetailers('zurich').length).toBeGreaterThan(0);
		expect(findRetailers('Dusseldorf').map((hit) => normalize(hit.retailer.city))).toContain(
			'dusseldorf'
		);
	});

	it('finds shops by city, name and postcode', () => {
		expect(findRetailers('Malabar')[0]?.retailer.zip).toBe('8050 Zürich');
		expect(findRetailers('8050').length).toBeGreaterThan(0);
		expect(findRetailers('').length).toBe(0);
	});

	it('can search across all fields at once', () => {
		const hits = findRetailers('Basel Restaurant');
		expect(hits.length).toBeGreaterThan(0);
		expect(hits.every((hit) => normalize(hit.retailer.city) === 'basel')).toBe(true);
	});
});

describe('nearby retailers', () => {
	it('returns the closest stockists first', () => {
		const hits = retailersNear(47.654, 9.474, 60);
		expect(hits.length).toBeGreaterThan(0);
		expect(hits[0]?.retailer.city).toBe('Friedrichshafen');
		expect(hits.every((hit) => hit.retailer.city !== 'Berlin')).toBe(true);
	});

	it('has an empty result far out at sea', () => {
		expect(retailersNear(0, -140, 50)).toEqual([]);
	});

	it('lists every retailer and every city', () => {
		expect(allRetailerHits.length).toBeGreaterThan(50);
		expect(retailerCities).toContain('Zürich');
	});
});

function normalize(value: string): string {
	return value
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '');
}
