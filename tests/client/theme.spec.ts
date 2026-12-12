import { beforeEach, describe, expect, it, vi } from 'vitest';
import { applyTheme, storedTheme } from '../../src/lib/features/theme.js';

beforeEach(() => {
	window.localStorage.clear();
	delete document.documentElement.dataset.theme;
	document.documentElement.style.colorScheme = '';
});

describe('theme persistence', () => {
	it('applies the theme to the document root and stores it', () => {
		applyTheme('dark');
		expect(document.documentElement.dataset.theme).toBe('dark');
		expect(document.documentElement.style.colorScheme).toBe('dark');
		expect(storedTheme()).toBe('dark');
	});

	it('applies without persisting when asked', () => {
		applyTheme('light', false);
		expect(document.documentElement.dataset.theme).toBe('light');
		expect(storedTheme()).toBeNull();
	});

	it('still applies the theme when storage is unavailable', () => {
		const setItem = vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
			throw new Error('private mode');
		});
		applyTheme('dark');
		expect(document.documentElement.dataset.theme).toBe('dark');
		expect(storedTheme()).toBeNull();
		setItem.mockRestore();
	});

	it('reads a saved theme and tolerates storage errors', () => {
		window.localStorage.setItem('organic-distillery:theme', 'dark');
		expect(storedTheme()).toBe('dark');
		const getItem = vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
			throw new Error('blocked');
		});
		expect(storedTheme()).toBeNull();
		getItem.mockRestore();
	});
});
