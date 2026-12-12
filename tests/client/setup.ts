import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/svelte';

// happy-dom has no layout engine and no media queries; components only need
// the API shape and a "no motion" answer.
Object.defineProperty(window, 'matchMedia', {
	writable: true,
	value: vi.fn().mockImplementation((query: string) => ({
		matches: query.includes('prefers-reduced-motion'),
		media: query,
		onchange: null,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
		addListener: vi.fn(),
		removeListener: vi.fn(),
		dispatchEvent: vi.fn()
	}))
});

class MockObserver {
	observe = vi.fn();
	unobserve = vi.fn();
	disconnect = vi.fn();
	takeRecords = vi.fn(() => []);
}

vi.stubGlobal('IntersectionObserver', MockObserver);
vi.stubGlobal('ResizeObserver', MockObserver);
vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
	setTimeout(() => callback(performance.now()), 0)
);
vi.stubGlobal('cancelAnimationFrame', (handle: number) => clearTimeout(handle));
window.scrollTo = vi.fn();

afterEach(() => {
	cleanup();
	window.localStorage.clear();
	vi.clearAllMocks();
});
