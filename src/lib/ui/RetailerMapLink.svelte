<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import type { Retailer } from '#lib/content/types.js';
	import { retailerPosition } from '#lib/features/retailer-search.js';

	let { retailer }: { retailer: Retailer } = $props();

	const href = $derived.by(() => {
		const position = retailerPosition(retailer);
		if (!position) return undefined;
		const [lat, lon] = position;
		return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}`;
	});
</script>

{#if href}
	<a class="buy__map" {href} target="_blank" rel="noopener noreferrer">
		{m.retailer_map()} <span aria-hidden="true">↗</span>
	</a>
{/if}

<style>
	.buy__map {
		align-self: start;
		color: var(--mystic-gold);
		font-size: 0.75rem;
		white-space: nowrap;
	}

	.buy__map:hover {
		text-decoration: underline;
	}
</style>
