import { describe, expect, it } from 'vitest';
import { load as loadEssence } from '../src/routes/essenzen/[slug]/+page.js';
import { load as loadGin } from '../src/routes/gins/[slug]/+page.js';

function catchThrown(run: () => unknown): unknown {
	try {
		run();
	} catch (thrown) {
		return thrown;
	}
	throw new Error('Expected the load function to throw');
}

describe('essence route', () => {
	it('returns the essence for a known slug', () => {
		const data = loadEssence({ params: { slug: 'mandarine-geist' } } as never) as {
			essence: { slug: string };
		};
		expect(data.essence.slug).toBe('mandarine-geist');
	});

	it('redirects the old WordPress slug permanently', () => {
		const thrown = catchThrown(() => loadEssence({ params: { slug: '137-2' } } as never));
		expect(thrown).toMatchObject({ status: 308, location: '/essenzen/koriander-geist' });
	});

	it('404s for an unknown slug', () => {
		const thrown = catchThrown(() => loadEssence({ params: { slug: 'nope' } } as never));
		expect(thrown).toMatchObject({ status: 404 });
	});
});

describe('gin route', () => {
	it('returns the gin for a known slug', () => {
		const data = loadGin({ params: { slug: 'ginn' } } as never) as { gin: { slug: string } };
		expect(data.gin.slug).toBe('ginn');
	});

	it('redirects the old -2 bottle page to the main page', () => {
		const thrown = catchThrown(() => loadGin({ params: { slug: 'ginn-2' } } as never));
		expect(thrown).toMatchObject({ status: 308, location: '/gins/ginn' });
	});

	it('404s for an unknown slug', () => {
		const thrown = catchThrown(() => loadGin({ params: { slug: 'nope' } } as never));
		expect(thrown).toMatchObject({ status: 404 });
	});
});
