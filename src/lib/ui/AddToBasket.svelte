<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import { basket, openBasket } from '#lib/features/basket.svelte.js';
	import { formatEuro, type Product } from '#lib/features/basket.js';
	import { trackEvent } from '#lib/features/telemetry.js';

	let { product }: { product: Product } = $props();

	let selected = $state('');
	let variantId = $derived(selected || product.variants[0]?.id || '');
	let quantity = $state(1);
	let added = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	let variant = $derived(product.variants.find((entry) => entry.id === variantId));

	function add() {
		quantity = Math.min(99, Math.max(1, Math.round(Number(quantity) || 1)));
		basket.add(product, variantId, quantity);
		added = true;
		trackEvent('basket_add', { product: product.id, variant: variantId, quantity });
		clearTimeout(timer);
		timer = setTimeout(() => (added = false), 1800);
	}
</script>

<section class="add-to-basket" aria-label={`${product.name} bestellen`}>
	<div class="add-to-basket__controls">
		{#if product.variants.length > 1}
			<label>
				<span>{m.shop_size()}</span>
				<select
					class="select-bordered select min-w-28 select-sm"
					value={variantId}
					onchange={(event) => (selected = event.currentTarget.value)}
				>
					{#each product.variants as option (option.id)}
						<option value={option.id}>{option.label}</option>
					{/each}
				</select>
			</label>
		{/if}
		<label>
			<span>{m.shop_quantity()}</span>
			<input
				class="input-bordered input w-20 input-sm"
				type="number"
				min="1"
				max="99"
				bind:value={quantity}
			/>
		</label>
	</div>

	<button
		type="button"
		class="mystic-btn add-to-basket__button"
		class:is-added={added}
		onclick={add}
		disabled={!variant || quantity < 1}
	>
		{#if added}
			<span class="add-to-basket__tick" aria-hidden="true">✓</span> {m.shop_added()}
		{:else}
			{m.shop_add()} · {variant ? formatEuro(variant.price * Math.max(1, quantity || 1)) : ''}
		{/if}
	</button>
	{#if basket.count > 0}
		<button type="button" class="add-to-basket__view" onclick={() => openBasket()}>
			{m.basket_view()} ({basket.count})
		</button>
	{/if}
</section>
