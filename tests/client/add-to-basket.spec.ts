import { beforeEach, describe, expect, it } from 'vitest';
import { tick } from 'svelte';
import { fireEvent, render } from '@testing-library/svelte';
import AddToBasket from '../../src/lib/ui/AddToBasket.svelte';
import { basket, basketUi } from '../../src/lib/features/basket.svelte.js';
import type { Product } from '../../src/lib/features/basket.js';

const product: Product = {
	id: '/gins/test-gin',
	name: 'Test Gin',
	variants: [
		{ id: '500ml', label: '500 ml', price: 115 },
		{ id: '200ml', label: '200 ml', price: 55 }
	]
};

beforeEach(() => {
	basket.items = [];
	basketUi.open = false;
	basketUi.pulse = 0;
});

describe('AddToBasket', () => {
	it('renders the size select only for multi-variant products', () => {
		const { container } = render(AddToBasket, { product });
		expect(
			[...container.querySelectorAll<HTMLOptionElement>('select option')].map(
				(option) => option.value
			)
		).toEqual(['500ml', '200ml']);
	});

	it('does not render a select for a single-variant product', () => {
		const { container } = render(AddToBasket, {
			product: { ...product, variants: [product.variants[0]!] }
		});
		expect(container.querySelector('select')).toBeNull();
	});

	it('adds the selected quantity of the default variant', async () => {
		const { container } = render(AddToBasket, { product });
		await fireEvent.input(container.querySelector('input[type="number"]')!, {
			target: { value: '2' }
		});
		await tick();
		const button = container.querySelector<HTMLButtonElement>('.add-to-basket__button');
		await fireEvent.click(button!);

		expect(basket.items).toHaveLength(1);
		expect(basket.items[0]).toMatchObject({ variantId: '500ml', quantity: 2, price: 115 });
		expect(button?.classList.contains('is-added')).toBe(true);
	});

	it('adds the variant chosen in the size select', async () => {
		const { container } = render(AddToBasket, { product });
		const select = container.querySelector('select')!;
		expect(select.value).toBe('500ml');
		await fireEvent.change(select, { target: { value: '200ml' } });
		await tick();
		expect(select.value).toBe('200ml');
		await fireEvent.click(container.querySelector<HTMLButtonElement>('.add-to-basket__button')!);
		expect(basket.items[0]).toMatchObject({ variantId: '200ml', price: 55 });
	});

	it('clamps the quantity to 1..99 before adding', async () => {
		const { container } = render(AddToBasket, { product });
		await fireEvent.input(container.querySelector('input[type="number"]')!, {
			target: { value: '1000' }
		});
		await tick();
		await fireEvent.click(container.querySelector<HTMLButtonElement>('.add-to-basket__button')!);
		expect(basket.items[0]?.quantity).toBe(99);
	});
});
