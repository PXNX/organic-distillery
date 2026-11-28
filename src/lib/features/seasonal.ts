export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

export interface SeasonalPick {
	season: Season;
	slug: string;
	note: { de: string; en: string };
}

const picks: Record<Season, SeasonalPick> = {
	winter: {
		season: 'winter',
		slug: 'mandarine-geist',
		note: {
			de: 'Sonnenreife Schale und ein Hauch Orient – ein Tropfen wie eine frisch gepresste Mandarine.',
			en: 'Sun-ripened peel with a hint of the Orient – one drop like a freshly pressed mandarin.'
		}
	},
	spring: {
		season: 'spring',
		slug: 'rosen-monarde-geist',
		note: {
			de: 'Wenn der Garten erwacht: frisch aufgeblühte Rosen für den ersten Frühlingsteller.',
			en: 'As the garden wakes: freshly opened roses for the first spring dish.'
		}
	},
	summer: {
		season: 'summer',
		slug: 'brombeer-geist',
		note: {
			de: 'Hochsommer im Glas – weisser Moschus und dunkle Waldfrucht vom Pinienwald.',
			en: 'High summer in a glass – white musk and dark forest fruit from the pine woods.'
		}
	},
	autumn: {
		season: 'autumn',
		slug: 'cistrose-geist',
		note: {
			de: 'Rauchig, harzig, nach Schwarztee – der mediterrane Herbst auf dem Teller.',
			en: 'Smoky, resinous, like black tea – Mediterranean autumn on the plate.'
		}
	}
};

/** Months are 1-based, like `Date#getMonth() + 1`. */
export function seasonForMonth(month: number): Season {
	if (!Number.isInteger(month) || month < 1 || month > 12) throw new RangeError('Invalid month');
	if (month === 12 || month <= 2) return 'winter';
	if (month <= 5) return 'spring';
	if (month <= 8) return 'summer';
	return 'autumn';
}

export function seasonalPick(month: number): SeasonalPick {
	return picks[seasonForMonth(month)];
}
