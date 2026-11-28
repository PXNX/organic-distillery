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

/** Approximate city centres, enough to suggest the closest stockists. */
const cityCoordinates: Record<string, [number, number]> = {
	berlin: [52.52, 13.405],
	bern: [46.948, 7.447],
	bregenz: [47.503, 9.748],
	davos: [46.803, 9.834],
	dusseldorf: [51.227, 6.774],
	eschenbach: [47.174, 8.586],
	frankfurt: [50.11, 8.682],
	friedrichshafen: [47.654, 9.474],
	graz: [47.07, 15.439],
	hamburg: [53.551, 9.994],
	heiden: [47.449, 9.536],
	koln: [50.938, 6.96],
	langenlebahrn: [48.19, 11.59],
	lindau: [47.54, 9.69],
	lochau: [47.53, 9.74],
	meersburg: [47.694, 9.272],
	munchen: [48.137, 11.575],
	nonnenhorn: [47.573, 9.623],
	passau: [48.573, 13.458],
	ravensburg: [47.78, 9.612],
	salzburg: [47.809, 13.055],
	'st gallen': [47.424, 9.377],
	'stuben am arlberg': [47.13, 10.25],
	stuttgart: [48.775, 9.183],
	villingen: [48.063, 8.46],
	waltrop: [51.52, 7.27],
	wien: [48.208, 16.373],
	ybbs: [48.206, 15.077],
	zurich: [47.376, 8.541],
	basel: [47.559, 7.589]
};

const coordinatesFor = (city: string) => cityCoordinates[normalizeSearch(city)];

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

/** Stockists in cities within `radiusKm` of the given position, nearest first. */
export function retailersNear(latitude: number, longitude: number, radiusKm = 100): RetailerHit[] {
	return allRetailerHits
		.filter((hit) => {
			const coordinates = coordinatesFor(hit.retailer.city);
			return (
				coordinates !== undefined &&
				distanceKm(latitude, longitude, coordinates[0], coordinates[1]) <= radiusKm
			);
		})
		.sort((a, b) => {
			const first = coordinatesFor(a.retailer.city)!;
			const second = coordinatesFor(b.retailer.city)!;
			return (
				distanceKm(latitude, longitude, first[0], first[1]) -
				distanceKm(latitude, longitude, second[0], second[1])
			);
		});
}

export const retailerCities = [...new Set(allRetailerHits.map((hit) => hit.retailer.city))].sort(
	(a, b) => a.localeCompare(b, 'de')
);
