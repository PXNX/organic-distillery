import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/svelte';

vi.mock('../../src/lib/features/shop/config.js', () => ({ shopMockMode: true }));

import Basket from '../../src/lib/ui/Basket.svelte';
import { basket, basketUi } from '../../src/lib/features/basket.svelte.js';
import type { Product } from '../../src/lib/features/basket.js';

const product: Product = {
	id: '/essenzen/test-geist',
	name: 'Test Geist',
	variants: [{ id: '50ml', label: '50 ml', price: 22.5 }]
};

beforeEach(() => {
	basket.items = [];
	basketUi.open = true;
});

describe('Basket in mock mode', () => {
	it('opens the mock checkout and places a local order', async () => {
		basket.add(product, '50ml', 2);
		const { container } = render(Basket);

		const checkout = container.querySelector<HTMLButtonElement>('.basket__checkout');
		expect(checkout).not.toBeNull();
		await fireEvent.click(checkout!);

		expect(container.querySelector('#mock-checkout-title')).not.toBeNull();
		expect(container.textContent).toContain('Mock-Bestellung');

		const name = container.querySelector<HTMLInputElement>('input[autocomplete="name"]');
		const email = container.querySelector<HTMLInputElement>('input[autocomplete="email"]');
		expect(name).not.toBeNull();
		expect(email).not.toBeNull();
		await fireEvent.input(name!, { target: { value: 'Ada' } });
		await fireEvent.input(email!, { target: { value: 'ada@example.com' } });

		const form = container.querySelector('form');
		expect(form).not.toBeNull();
		await fireEvent.submit(form!);

		expect(container.querySelector('.mock-receipt')?.textContent).toContain(
			'Mock-Bestellung – es wird nichts versendet'
		);
		expect(container.textContent).toContain('ada@example.com');
		expect(basket.items).toEqual([]);
	});

	it('shows validation errors for an incomplete checkout', async () => {
		basket.add(product, '50ml', 1);
		const { container } = render(Basket);
		await fireEvent.click(container.querySelector<HTMLButtonElement>('.basket__checkout')!);
		await fireEvent.submit(container.querySelector('form')!);
		expect(container.textContent).toContain('Bitte geben Sie Ihren Namen ein.');
		expect(basket.items).toHaveLength(1);
	});
});
