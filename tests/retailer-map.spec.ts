import { describe, expect, it } from 'vitest';
import {
	fitBoundsFor,
	pointsBounds,
	pointsGeoJson,
	retailerPoint,
	retailerPoints,
	type RetailerPoint
} from '../src/lib/features/retailer-map.js';
import { allRetailerHits } from '../src/lib/features/retailer-search.js';

const point = (id: string, lat: number, lon: number): RetailerPoint => ({
	id,
	name: `Shop ${id}`,
	city: 'Teststadt',
	street: 'Testweg 1',
	lat,
	lon
});

describe('retailer points', () => {
	it('maps every stockist with coordinates and skips unknown addresses', () => {
		const points = retailerPoints(allRetailerHits.map((hit) => hit.retailer));
		expect(points.length).toBeGreaterThan(30);
		expect(points.every((entry) => Number.isFinite(entry.lat) && Number.isFinite(entry.lon))).toBe(
			true
		);
		expect(retailerPoint({ name: 'Nowhere', city: 'X', street: 'Y', zip: '00000' })).toBeNull();
	});

	it('uses a stable id from name and street', () => {
		const retailer = allRetailerHits[0]!.retailer;
		expect(retailerPoint(retailer)?.id).toBe(`${retailer.name}|${retailer.street}`);
	});
});

describe('map data', () => {
	it('builds GeoJSON with longitude first', () => {
		const data = pointsGeoJson([point('a', 47.65, 9.47)]);
		expect(data.type).toBe('FeatureCollection');
		expect(data.features[0]?.geometry.coordinates).toEqual([9.47, 47.65]);
		expect(data.features[0]?.properties).toMatchObject({
			id: 'a',
			name: 'Shop a',
			city: 'Teststadt'
		});
	});

	it('returns an empty feature collection for no points', () => {
		expect(pointsGeoJson([])).toEqual({ type: 'FeatureCollection', features: [] });
	});

	it('computes the bounding box', () => {
		expect(pointsBounds([point('a', 47, 9), point('b', 48, 10)])).toEqual([
			[9, 47],
			[10, 48]
		]);
		expect(pointsBounds([])).toBeNull();
	});

	it('pads the bounds and keeps a minimum span for a single point', () => {
		const bounds = fitBoundsFor([point('a', 47.65, 9.47)])!;
		const [[west, south], [east, north]] = bounds;
		expect(east - west).toBeGreaterThanOrEqual(0.05);
		expect(north - south).toBeGreaterThanOrEqual(0.05);
		expect(west).toBeLessThan(9.47);
		expect(east).toBeGreaterThan(9.47);
		expect(fitBoundsFor([])).toBeNull();
	});

	it('keeps a wider span when several points are far apart', () => {
		const bounds = fitBoundsFor([point('a', 47, 9), point('b', 52, 13)])!;
		expect(bounds[1][0] - bounds[0][0]).toBeGreaterThan(4);
		expect(bounds[1][1] - bounds[0][1]).toBeGreaterThan(5);
	});
});
