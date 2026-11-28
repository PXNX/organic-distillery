import { describe, expect, it } from 'vitest';
import de from '../messages/de.json';
import en from '../messages/en.json';
import { catalog } from '../src/lib/content/catalog.js';
import { productTranslations } from '../src/lib/content/en.js';

describe('translations', () => {
	it('defines every German message in English too', () => {
		const german = Object.keys(de).filter((key) => key !== '$schema');
		const english = Object.keys(en).filter((key) => key !== '$schema');
		expect(english.sort()).toEqual(german.sort());
	});

	it('keeps placeholders in sync across locales', () => {
		for (const key of Object.keys(de)) {
			if (key === '$schema') continue;
			const inGerman = de[key as keyof typeof de].match(/\{(\w+)\}/g)?.sort() ?? [];
			const inEnglish = en[key as keyof typeof en].match(/\{(\w+)\}/g)?.sort() ?? [];
			expect(inEnglish, key).toEqual(inGerman);
		}
	});

	it('translates every product in the catalog', () => {
		for (const entry of catalog) {
			const translation = productTranslations[entry.path];
			expect(translation, entry.path).toBeDefined();
			expect(translation?.lead.length, entry.path).toBeGreaterThan(40);
		}
	});
});
