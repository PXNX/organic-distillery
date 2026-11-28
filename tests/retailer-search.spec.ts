import { describe, expect, it } from 'vitest';
import {
	allRetailerHits,
	findRetailers,
	retailerCities,
	retailerPosition,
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
		expect(findRetailers('Malabar')[0]?.retailer.zip).toBe('8152 Opfikon');
		expect(findRetailers('8152').length).toBeGreaterThan(0);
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

	it('uses exact coordinates for every retailer', () => {
		expect(allRetailerHits).toHaveLength(51);
		for (const hit of allRetailerHits) {
			const position = retailerPosition(hit.retailer);
			expect(position, hit.retailer.name).toBeDefined();
			expect(position?.[0]).toBeGreaterThan(45);
			expect(position?.[1]).toBeGreaterThan(5);
		}
	});

	it('ranks the actual closest shop first, not just the city centre', () => {
		const position = retailerPosition(allRetailerHits[0]!.retailer)!;
		const hits = retailersNear(position[0], position[1], 5);
		expect(hits[0]?.retailer.name).toBe(allRetailerHits[0]!.retailer.name);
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
