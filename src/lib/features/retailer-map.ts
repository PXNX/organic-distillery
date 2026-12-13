import type { Retailer } from '#lib/content/types.js';
import { retailerKey, retailerPosition } from './retailer-search.js';

/** Keyless vector style hosted by OpenFreeMap, made for MapLibre. */
export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';

export const MAP_SOURCE_ID = 'retailers';
export const MAP_LAYER_ID = 'retailer-points';

export interface RetailerPoint {
	id: string;
	name: string;
	city: string;
	street: string;
	lat: number;
	lon: number;
}

export interface RetailerFeature {
	type: 'Feature';
	geometry: { type: 'Point'; coordinates: [number, number] };
	properties: { id: string; name: string; city: string; street: string };
}

export interface RetailerFeatureCollection {
	type: 'FeatureCollection';
	features: RetailerFeature[];
}

export type MapBounds = [[number, number], [number, number]];

/** One map point per stockist that has coordinates. */
export function retailerPoint(retailer: Retailer): RetailerPoint | null {
	const position = retailerPosition(retailer);
	if (!position) return null;
	return {
		id: retailerKey(retailer),
		name: retailer.name,
		city: retailer.city,
		street: retailer.street,
		lat: position[0],
		lon: position[1]
	};
}

export function retailerPoints(retailers: Retailer[]): RetailerPoint[] {
	return retailers.map(retailerPoint).filter((point): point is RetailerPoint => point !== null);
}

/** GeoJSON source data for MapLibre (longitude first, like GeoJSON). */
export function pointsGeoJson(points: RetailerPoint[]): RetailerFeatureCollection {
	return {
		type: 'FeatureCollection',
		features: points.map((point) => ({
			type: 'Feature',
			geometry: { type: 'Point', coordinates: [point.lon, point.lat] },
			properties: {
				id: point.id,
				name: point.name,
				city: point.city,
				street: point.street
			}
		}))
	};
}

/** Bounding box of all points, or null for an empty set. */
export function pointsBounds(points: RetailerPoint[]): MapBounds | null {
	if (points.length === 0) return null;
	let west = 180;
	let south = 90;
	let east = -180;
	let north = -90;
	for (const point of points) {
		west = Math.min(west, point.lon);
		east = Math.max(east, point.lon);
		south = Math.min(south, point.lat);
		north = Math.max(north, point.lat);
	}
	return [
		[west, south],
		[east, north]
	];
}

/**
 * Bounds with breathing room for `fitBounds`. A single point (or a very tight
 * cluster) gets a minimum span so the map does not zoom to street level.
 */
export function fitBoundsFor(points: RetailerPoint[], minSpan = 0.05): MapBounds | null {
	const bounds = pointsBounds(points);
	if (!bounds) return null;
	const [[west, south], [east, north]] = bounds;
	const centerLon = (west + east) / 2;
	const centerLat = (south + north) / 2;
	const spanLon = Math.max(east - west, minSpan);
	const spanLat = Math.max(north - south, minSpan);
	return [
		[centerLon - spanLon / 2 - minSpan * 0.1, centerLat - spanLat / 2 - minSpan * 0.1],
		[centerLon + spanLon / 2 + minSpan * 0.1, centerLat + spanLat / 2 + minSpan * 0.1]
	];
}
