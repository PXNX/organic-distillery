import { beforeEach, describe, expect, it } from 'vitest';
import { basket, basketUi, openBasket } from '../../src/lib/features/basket.svelte.js';
import type { Product } from '../../src/lib/features/basket.js';

const product: Product = {
	id: '/essenzen/test-geist',
	name: 'Test Geist',
	variants: [{ id: '50ml', label: '50 ml', price: 22.5 }]
};

const stored = () => JSON.parse(window.localStorage.getItem('organic-distillery:basket') ?? '[]');

beforeEach(() => {
	basket.items = [];
	basketUi.open = false;
	basketUi.pulse = 0;
	basketUi.lastAdded = '';
	window.localStorage.clear();
});

describe('basket store', () => {
	it('adds an item, persists it and pulses the shop button', () => {
		basket.add(product, '50ml', 2);
		expect(basket.items).toHaveLength(1);
		expect(basket.count).toBe(2);
		expect(basket.total).toBe(45);
		expect(basketUi.pulse).toBe(1);
		expect(basketUi.lastAdded).toBe('Test Geist');
		expect(stored()).toMatchObject([{ productId: product.id, variantId: '50ml', quantity: 2 }]);
	});

	it('merges repeated adds of the same variant', () => {
		basket.add(product, '50ml', 1);
		basket.add(product, '50ml', 3);
		expect(basket.items).toHaveLength(1);
		expect(basket.count).toBe(4);
		expect(basketUi.pulse).toBe(2);
	});

	it('ignores unknown variants and non-positive quantities', () => {
		basket.add(product, 'missing', 1);
		basket.add(product, '50ml', 0);
		expect(basket.items).toEqual([]);
		expect(basketUi.pulse).toBe(0);
	});

	it('updates quantities and removes a line at zero', () => {
		basket.add(product, '50ml', 2);
		basket.setQuantity(0, 5);
		expect(basket.count).toBe(5);
		basket.setQuantity(0, 0);
		expect(basket.items).toEqual([]);
	});

	it('removes by index and clears everything', () => {
		basket.add(product, '50ml', 1);
		basket.remove(0);
		expect(basket.items).toEqual([]);
		basket.add(product, '50ml', 2);
		basket.clear();
		expect(basket.items).toEqual([]);
		expect(stored()).toEqual([]);
	});

	it('restores a saved basket and migrates renamed products', () => {
		window.localStorage.setItem(
			'organic-distillery:basket',
			JSON.stringify([
				{
					productId: '/essenzen/137-2',
					variantId: '50ml',
					name: 'Koriander Geist',
					label: '50 ml',
					price: 22.5,
					quantity: 1
				}
			])
		);
		basket.restore();
		expect(basket.items[0]?.productId).toBe('/essenzen/koriander-geist');
	});

	it('ignores corrupt storage', () => {
		window.localStorage.setItem('organic-distillery:basket', '{not json');
		basket.restore();
		expect(basket.items).toEqual([]);
	});

	it('opens the basket drawer', () => {
		openBasket();
		expect(basketUi.open).toBe(true);
	});
});
