import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/svelte';
import Calendar from '../../src/lib/ui/Calendar.svelte';

describe('Calendar', () => {
	it('renders an accessible native date field as the progressive fallback', () => {
		const { container, getByLabelText } = render(Calendar, {
			value: '2026-12-12',
			min: '2026-12-01',
			label: 'Abholdatum'
		});
		const input = container.querySelector<HTMLInputElement>('input[type="date"]');
		expect(input).not.toBeNull();
		expect(input?.value).toBe('2026-12-12');
		expect(input?.min).toBe('2026-12-01');
		expect(getByLabelText('Abholdatum')).toBe(input);
	});

	it('reports the selected date', () => {
		const onSelect = vi.fn();
		const { container } = render(Calendar, { value: '', label: 'Datum', onSelect });
		const input = container.querySelector<HTMLInputElement>('input[type="date"]')!;
		input.value = '2026-12-24';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		input.dispatchEvent(new Event('change', { bubbles: true }));
		expect(onSelect).toHaveBeenCalledWith('2026-12-24');
	});
});
