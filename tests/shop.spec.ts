import { describe, expect, it } from 'vitest';
import {
	createMockReference,
	formatMockDate,
	formatMockOrder,
	isoDate,
	mockOrderLines,
	placeMockOrder,
	validateMockOrderDraft
} from '../src/lib/features/shop/mock.js';
import type { BasketItem } from '../src/lib/features/basket.js';

const items: BasketItem[] = [
	{
		productId: '/essenzen/zitronen-verbena-geist',
		variantId: '50ml',
		name: 'ZITRONEN VERBENA GEIST',
		label: '50 ml',
		price: 22.5,
		quantity: 2
	},
	{
		productId: '/gins/ginn',
		variantId: '500ml',
		name: 'GINN',
		label: '500 ml',
		price: 115,
		quantity: 1
	}
];

const now = new Date('2026-12-12T10:30:00.000Z');

describe('formatMockOrder', () => {
	it('lists quantities, descriptions and contact details', () => {
		const receipt = formatMockOrder({
			lines: [
				{ description: 'ZITRONEN VERBENA GEIST – 50 ml', quantity: 2 },
				{ description: 'GINN – 500 ml', quantity: 1 }
			],
			name: 'Ada',
			email: 'ada@example.com'
		});
		expect(receipt).toContain('Mock-Bestellung');
		expect(receipt).toContain('• 2 × ZITRONEN VERBENA GEIST');
		expect(receipt).toContain('• 1 × GINN');
		expect(receipt).toContain('Ada / ada@example.com');
	});

	it('handles an empty order and missing contact details', () => {
		const receipt = formatMockOrder({ lines: [], name: '', email: '' });
		expect(receipt).toContain('keine Artikel ausgewählt');
		expect(receipt).toContain('– / –');
		expect(receipt).not.toContain('Referenz');
	});

	it('includes a mock reference when provided', () => {
		const receipt = formatMockOrder({ lines: [], name: '', email: '', reference: 'AB12CD34' });
		expect(receipt).toContain('Referenz: AB12CD34');
	});

	it('renders pickup date and note', () => {
		const receipt = formatMockOrder({
			lines: [],
			name: 'Ada',
			email: 'ada@example.com',
			pickupDate: '2026-12-24',
			note: 'Bitte klingeln.'
		});
		expect(receipt).toContain('Abholung: 24.12.2026');
		expect(receipt).toContain('Notiz: Bitte klingeln.');
	});
});

describe('date helpers', () => {
	it('formats ISO dates as German dates', () => {
		expect(formatMockDate('2026-01-05')).toBe('05.01.2026');
		expect(formatMockDate('not-a-date')).toBe('not-a-date');
	});

	it('builds the local ISO date', () => {
		expect(isoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
		expect(isoDate(new Date(2026, 11, 31))).toBe('2026-12-31');
	});
});

describe('mock order lines', () => {
	it('maps basket items to printable lines', () => {
		expect(mockOrderLines(items)).toEqual([
			{ description: 'ZITRONEN VERBENA GEIST – 50 ml', quantity: 2, unitPrice: 22.5 },
			{ description: 'GINN – 500 ml', quantity: 1, unitPrice: 115 }
		]);
	});

	it('returns an empty list for an empty basket', () => {
		expect(mockOrderLines([])).toEqual([]);
	});
});

describe('mock references', () => {
	it('is deterministic and case-stable', () => {
		expect(createMockReference('ada|2026-12-12')).toBe(createMockReference('ada|2026-12-12'));
		expect(createMockReference('ada|2026-12-12')).toMatch(/^[0-9A-Z]{7}$/);
	});

	it('changes with the seed', () => {
		expect(createMockReference('ada')).not.toBe(createMockReference('grace'));
	});
});

describe('mock checkout validation', () => {
	const today = '2026-12-12';

	it('requires name and a valid email', () => {
		expect(validateMockOrderDraft({ name: ' ', email: '' }, { today })).toEqual({
			name: 'Bitte geben Sie Ihren Namen ein.',
			email: 'Bitte geben Sie Ihre E-Mail-Adresse ein.'
		});
		expect(validateMockOrderDraft({ name: 'Ada', email: 'ada@' }, { today })).toEqual({
			email: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.'
		});
	});

	it('accepts a complete draft', () => {
		expect(
			validateMockOrderDraft(
				{ name: 'Ada', email: 'ada@example.com', pickupDate: '2026-12-24' },
				{ today }
			)
		).toEqual({});
	});

	it('rejects malformed and past pickup dates', () => {
		expect(
			validateMockOrderDraft(
				{ name: 'Ada', email: 'ada@example.com', pickupDate: '24.12.2026' },
				{ today }
			)
		).toEqual({ pickupDate: 'Bitte wählen Sie ein gültiges Datum.' });
		expect(
			validateMockOrderDraft(
				{ name: 'Ada', email: 'ada@example.com', pickupDate: '2026-12-11' },
				{ today }
			)
		).toEqual({ pickupDate: 'Das Datum darf nicht in der Vergangenheit liegen.' });
	});

	it('allows today and future dates', () => {
		expect(
			validateMockOrderDraft(
				{ name: 'Ada', email: 'ada@example.com', pickupDate: today },
				{ today }
			)
		).toEqual({});
	});
});

describe('placing a mock order', () => {
	it('returns a deterministic receipt when the clock is injected', () => {
		const outcome = placeMockOrder(
			items,
			{ name: 'Ada', email: 'ada@example.com', pickupDate: '2026-12-24', note: 'Klingeln' },
			{ now, today: '2026-12-12' }
		);
		expect(outcome.ok).toBe(true);
		if (!outcome.ok) return;
		expect(outcome.order.total).toBe(160);
		expect(outcome.order.totalLabel).toBe('160,00 €');
		expect(outcome.order.createdAt).toBe(now.toISOString());
		expect(outcome.order.reference).toMatch(/^[0-9A-Z]{7}$/);
		expect(outcome.order.receipt).toContain('Abholung: 24.12.2026');
		expect(outcome.order.receipt).toContain('Ada / ada@example.com');
	});

	it('returns validation errors instead of an order', () => {
		const outcome = placeMockOrder(
			items,
			{ name: '', email: 'nope' },
			{ now, today: '2026-12-12' }
		);
		expect(outcome.ok).toBe(false);
		if (outcome.ok) return;
		expect(outcome.errors.name).toBeDefined();
		expect(outcome.errors.email).toBeDefined();
	});

	it('keeps the receipt stable for the same input and clock', () => {
		const draft = { name: 'Ada', email: 'ada@example.com' };
		const first = placeMockOrder(items, draft, { now, today: '2026-12-12' });
		const second = placeMockOrder(items, draft, { now, today: '2026-12-12' });
		expect(first).toEqual(second);
	});
});
