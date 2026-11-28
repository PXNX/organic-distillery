import { retailerCoordinates } from '#lib/content/retailer-coordinates.js';
import { retailerSections } from '#lib/content/retailers.js';
import type { Retailer } from '#lib/content/types.js';

export interface RetailerHit {
	retailer: Retailer;
	group: string;
	section: string;
}

export const allRetailerHits: RetailerHit[] = retailerSections.flatMap((section) =>
	section.groups.flatMap((group) =>
		group.retailers.map((retailer) => ({
			retailer,
			group: group.label,
			section: section.title
		}))
	)
);

/** Accents and umlauts should not get in the way of a quick search. */
export function normalizeSearch(value: string): string {
	return value
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[\s.,-]+/g, ' ')
		.trim();
}

export function findRetailers(query: string): RetailerHit[] {
	const terms = normalizeSearch(query).split(' ').filter(Boolean);
	if (terms.length === 0) return [];
	return allRetailerHits.filter((hit) => {
		const haystack = normalizeSearch(
			`${hit.retailer.city} ${hit.retailer.name} ${hit.retailer.street} ${hit.retailer.zip} ${hit.group}`
		);
		return terms.every((term) => haystack.includes(term));
	});
}

/** Key shared with the generated coordinate table and the list keys. */
export const retailerKey = (retailer: Retailer) => `${retailer.name}|${retailer.street}`;
export const retailerPosition = (retailer: Retailer) => retailerCoordinates[retailerKey(retailer)];

const EARTH_RADIUS_KM = 6371;

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
	const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
	const dLat = toRadians(lat2 - lat1);
	const dLon = toRadians(lon2 - lon1);
	const a =
		Math.sin(dLat / 2) ** 2 +
		Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
	return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

/** Stockists within `radiusKm` of the given position, nearest first. */
export function retailersNear(latitude: number, longitude: number, radiusKm = 60): RetailerHit[] {
	return allRetailerHits
		.filter((hit) => {
			const position = retailerPosition(hit.retailer);
			return (
				position !== undefined &&
				distanceKm(latitude, longitude, position[0], position[1]) <= radiusKm
			);
		})
		.sort((a, b) => {
			const first = retailerPosition(a.retailer)!;
			const second = retailerPosition(b.retailer)!;
			return (
				distanceKm(latitude, longitude, first[0], first[1]) -
				distanceKm(latitude, longitude, second[0], second[1])
			);
		});
}

export const retailerCities = [...new Set(allRetailerHits.map((hit) => hit.retailer.city))].sort(
	(a, b) => a.localeCompare(b, 'de')
);
