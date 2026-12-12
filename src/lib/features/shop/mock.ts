import { basketTotal, formatEuro, type BasketItem } from '../basket.js';

export interface MockOrderLine {
	description: string;
	quantity: number;
	unitPrice?: number;
}

export interface MockOrder {
	lines: MockOrderLine[];
	name: string;
	email: string;
	reference?: string;
	note?: string;
	pickupDate?: string;
}

export interface MockOrderDraft {
	name: string;
	email: string;
	pickupDate?: string;
	note?: string;
}

export type MockOrderErrors = Partial<Record<'name' | 'email' | 'pickupDate', string>>;

export interface MockOrderResult {
	reference: string;
	receipt: string;
	total: number;
	totalLabel: string;
	lines: MockOrderLine[];
	createdAt: string;
	pickupDate?: string;
}

export type MockOrderOutcome =
	{ ok: true; order: MockOrderResult } | { ok: false; errors: MockOrderErrors };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

function pad(value: number): string {
	return value.toString().padStart(2, '0');
}

/** Local calendar date as `yyyy-mm-dd`, the value Cally and `<input type=date>` use. */
export function isoDate(date: Date = new Date()): string {
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** German display form `dd.mm.yyyy` without relying on the runtime locale. */
export function formatMockDate(value: string): string {
	if (!isoDatePattern.test(value)) return value;
	const [year, month, day] = value.split('-');
	return `${day}.${month}.${year}`;
}

/** Turns the basket into printable mock order lines. */
export function mockOrderLines(items: BasketItem[]): MockOrderLine[] {
	return items.map((item) => ({
		description: `${item.name} – ${item.label}`,
		quantity: item.quantity,
		unitPrice: item.price
	}));
}

/** Short, stable order reference derived from the order contents. */
export function createMockReference(seed: string): string {
	let hash = 0x811c9dc5;
	for (let index = 0; index < seed.length; index += 1) {
		hash ^= seed.charCodeAt(index);
		hash = Math.imul(hash, 0x01000193);
	}
	return (hash >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(-7);
}

/** Validates the mock checkout form. Dates in the past are rejected. */
export function validateMockOrderDraft(
	draft: MockOrderDraft,
	options: { today?: string } = {}
): MockOrderErrors {
	const errors: MockOrderErrors = {};
	const name = draft.name.trim();
	const email = draft.email.trim();
	const pickupDate = draft.pickupDate?.trim() ?? '';

	if (!name) errors.name = 'Bitte geben Sie Ihren Namen ein.';
	if (!email) errors.email = 'Bitte geben Sie Ihre E-Mail-Adresse ein.';
	else if (!emailPattern.test(email)) {
		errors.email = 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
	}
	if (pickupDate) {
		if (!isoDatePattern.test(pickupDate)) {
			errors.pickupDate = 'Bitte wählen Sie ein gültiges Datum.';
		} else if (pickupDate < (options.today ?? isoDate())) {
			errors.pickupDate = 'Das Datum darf nicht in der Vergangenheit liegen.';
		}
	}
	return errors;
}

/**
 * Places an order against the local mock instead of a real shop.
 * `now` is injectable so the receipt and reference stay deterministic in tests.
 */
export function placeMockOrder(
	items: BasketItem[],
	draft: MockOrderDraft,
	options: { now?: Date; today?: string } = {}
): MockOrderOutcome {
	const errors = validateMockOrderDraft(draft, options);
	if (Object.keys(errors).length > 0) return { ok: false, errors };

	const now = options.now ?? new Date();
	const lines = mockOrderLines(items);
	const pickupDate = draft.pickupDate?.trim() || undefined;
	const note = draft.note?.trim() || undefined;
	const order: MockOrder = {
		lines,
		name: draft.name.trim(),
		email: draft.email.trim(),
		reference: createMockReference(
			[now.toISOString(), draft.email.trim(), ...lines.map((line) => line.description)].join('|')
		),
		...(pickupDate ? { pickupDate } : {}),
		...(note ? { note } : {})
	};
	const total = basketTotal(items);

	return {
		ok: true,
		order: {
			reference: order.reference ?? '',
			receipt: formatMockOrder(order),
			total,
			totalLabel: formatEuro(total),
			lines,
			createdAt: now.toISOString(),
			...(pickupDate ? { pickupDate } : {})
		}
	};
}

/** Pure formatter so the mock receipt can be unit tested without a DOM. */
export function formatMockOrder(order: MockOrder): string {
	const lines = order.lines.length
		? order.lines.map((line) => `• ${line.quantity} × ${line.description}`).join('\n')
		: '• (keine Artikel ausgewählt)';
	const reference = order.reference ? `Referenz: ${order.reference}\n` : '';
	const pickup = order.pickupDate ? `Abholung: ${formatMockDate(order.pickupDate)}\n` : '';
	const note = order.note ? `\nNotiz: ${order.note}` : '';
	return `Mock-Bestellung – es wird nichts versendet\n${reference}${pickup}\n${lines}\n\n${order.name || '–'} / ${order.email || '–'}${note}`;
}
