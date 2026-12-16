import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/svelte';

// jsdom has no WebGL; pretend the browser supports it unless a test says otherwise.
const originalGetContext = HTMLCanvasElement.prototype.getContext;

beforeEach(() => {
	HTMLCanvasElement.prototype.getContext = vi.fn((type: string) =>
		String(type).startsWith('webgl') ? {} : null
	) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

afterEach(() => {
	HTMLCanvasElement.prototype.getContext = originalGetContext;
});

const { instances } = vi.hoisted(() => ({ instances: [] as Record<string, unknown>[] }));

vi.mock('maplibre-gl', () => {
	class FakeMap {
		options: Record<string, unknown>;
		removed = false;
		sources: Record<string, { setData: (data: unknown) => void }> = {};
		controls: unknown[] = [];

		constructor(options: Record<string, unknown>) {
			this.options = options;
			instances.push(this as unknown as Record<string, unknown>);
		}

		addControl(control: unknown) {
			this.controls.push(control);
		}

		on(event: string, layerOrHandler: unknown, handler?: () => void) {
			if (event === 'style.load') {
				(typeof layerOrHandler === 'function' ? layerOrHandler : handler)?.();
			}
		}

		addSource(id: string, source: { data: unknown }) {
			this.sources[id] = { setData: vi.fn() };
			void source;
		}

		addLayer() {}

		fitBounds() {}

		getSource(id: string) {
			return this.sources[id];
		}

		getCanvas() {
			return document.createElement('canvas');
		}

		remove() {
			this.removed = true;
		}
	}

	class FakePopup {
		setLngLat() {
			return this;
		}
		setDOMContent() {
			return this;
		}
		addTo() {
			return this;
		}
	}

	return { Map: FakeMap, NavigationControl: class {}, Popup: FakePopup };
});

import RetailerMap from '../../src/lib/ui/RetailerMap.svelte';
import { allRetailerHits } from '../../src/lib/features/retailer-search.js';

const retailers = allRetailerHits.slice(0, 3).map((hit) => hit.retailer);

describe('RetailerMap', () => {
	it('does not load MapLibre until the map is requested', async () => {
		instances.length = 0;
		const { container, getByRole } = render(RetailerMap, { retailers });
		expect(instances).toHaveLength(0);
		expect(container.querySelector('#retailer-map')).toBeNull();

		const button = getByRole('button');
		expect(button.getAttribute('aria-expanded')).toBe('false');
		await fireEvent.click(button);

		await vi.waitFor(() => expect(instances).toHaveLength(1));
		expect(button.getAttribute('aria-expanded')).toBe('true');
		expect(instances[0]?.options).toMatchObject({
			style: 'https://tiles.openfreemap.org/styles/positron'
		});
		const host = container.querySelector('#retailer-map');
		expect(host).not.toBeNull();
		expect(host?.getAttribute('data-map-ready')).toBe('true');
		expect(host?.getAttribute('data-map-points')).toBe(String(retailers.length));
		expect(container.querySelector('.alert-error')).toBeNull();
	});

	it('reports an error without loading MapLibre when WebGL is unavailable', async () => {
		instances.length = 0;
		HTMLCanvasElement.prototype.getContext = vi.fn(
			() => null
		) as unknown as typeof HTMLCanvasElement.prototype.getContext;
		const { container, getByRole } = render(RetailerMap, { retailers });
		await fireEvent.click(getByRole('button'));
		await vi.waitFor(() => expect(container.querySelector('.alert-error')).not.toBeNull());
		expect(instances).toHaveLength(0);
		expect(container.querySelector('.alert-error button')).not.toBeNull();
	});

	it('removes the map when it is closed again', async () => {
		instances.length = 0;
		const { getByRole } = render(RetailerMap, { retailers });
		const button = getByRole('button');
		await fireEvent.click(button);
		await vi.waitFor(() => expect(instances).toHaveLength(1));
		await fireEvent.click(button);
		await vi.waitFor(() => expect(instances[0]?.removed).toBe(true));
		expect(button.getAttribute('aria-expanded')).toBe('false');
	});
});
