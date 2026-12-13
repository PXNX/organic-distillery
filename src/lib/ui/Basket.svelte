<script lang="ts">
	import '../../styles/basket.css';
	import { flip } from 'svelte/animate';
	import { fade, fly } from 'svelte/transition';
	import * as m from '#lib/paraglide/messages.js';
	import { basket, basketUi } from '#lib/features/basket.svelte.js';
	import { buildOrderMailto, formatEuro, shippingProgress } from '#lib/features/basket.js';
	import { shopMockMode } from '#lib/features/shop/config.js';
	import { trackEvent } from '#lib/features/telemetry.js';
	import MockCheckout from './MockCheckout.svelte';

	const mailto = $derived(buildOrderMailto(basket.items));
	const shipping = $derived(shippingProgress(basket.total));
	const reduceMotion =
		typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const motion = (duration: number) => (reduceMotion ? 0 : duration);

	let closeButton = $state<HTMLButtonElement | null>(null);
	let mockCheckout = $state(false);

	function close() {
		basketUi.open = false;
	}

	function onKeydown(event: KeyboardEvent) {
		if (basketUi.open && event.key === 'Escape') close();
	}

	$effect(() => {
		if (!basketUi.open) return;
		const root = document.documentElement;
		const previous = root.style.overflow;
		root.style.overflow = 'hidden';
		const focusTarget = document.activeElement as HTMLElement | null;
		queueMicrotask(() => closeButton?.focus());
		return () => {
			root.style.overflow = previous;
			focusTarget?.focus?.({ preventScroll: true });
		};
	});
</script>

<svelte:window onkeydown={onKeydown} />

{#if basketUi.open}
	<div
		class="basket-overlay"
		role="presentation"
		onclick={close}
		transition:fade={{ duration: motion(200) }}
	></div>
	<div
		class="basket"
		role="dialog"
		aria-modal="true"
		aria-labelledby="basket-title"
		transition:fly={{ x: 420, duration: motion(320), opacity: 1 }}
	>
		<header class="basket__header">
			<span class="basket__ornament" aria-hidden="true">◇</span>
			<h2 id="basket-title">{m.basket_title()}</h2>
			<button
				type="button"
				class="basket__close"
				onclick={close}
				aria-label={m.basket_close()}
				bind:this={closeButton}
			>
				×
			</button>
		</header>

		{#if basket.items.length === 0}
			<div class="basket__empty" in:fade={{ duration: motion(180) }}>
				<span class="basket__empty-ornament" aria-hidden="true">◇</span>
				<p>{m.basket_empty()}<br />{m.basket_empty_extra()}</p>
				<p class="basket__shipping-hint">
					<svg viewBox="0 0 24 24" aria-hidden="true"
						><path
							d="M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"
						/></svg
					>
					{m.basket_free_shipping({ amount: formatEuro(shipping.threshold) })}
				</p>
				<div class="basket__empty-links">
					<a class="mystic-btn" href="/ginn-ginnie/" onclick={close}>Ginn &amp; Ginnie</a>
					<a class="mystic-btn" href="/essenzen/" onclick={close}>Essenzen</a>
				</div>
			</div>
		{:else}
			<div class="basket__shipping" class:is-reached={shipping.reached}>
				<p>
					{#if shipping.reached}
						<span aria-hidden="true">✧</span> {m.basket_free_reached()}
					{:else}
						{m.basket_free_remaining({ amount: formatEuro(shipping.remaining) })}
					{/if}
				</p>
				<div
					class="basket__shipping-track"
					role="progressbar"
					aria-label={m.basket_free_progress()}
					aria-valuenow={Math.round(shipping.percent)}
					aria-valuemin="0"
					aria-valuemax="100"
				>
					<span style={`width: ${shipping.percent}%`}></span>
				</div>
			</div>

			<ul class="basket__items" in:fade={{ duration: motion(180) }}>
				{#each basket.items as item, index (item.productId + item.variantId)}
					<li
						animate:flip={{ duration: motion(220) }}
						out:fly={{ x: 60, duration: motion(200) }}
						in:fly={{ y: -8, duration: motion(220) }}
					>
						<div class="basket__item-info">
							<strong>{item.name}</strong>
							<span>{item.label} · {formatEuro(item.price)}</span>
						</div>
						<div class="basket__quantity join">
							<button
								type="button"
								class="join-item"
								onclick={() => basket.setQuantity(index, item.quantity - 1)}
								aria-label="Menge verringern">−</button
							>
							{#key item.quantity}
								<span class="basket__qty join-item" in:fly={{ y: -6, duration: motion(160) }}
									>{item.quantity}</span
								>
							{/key}
							<button
								type="button"
								class="join-item"
								onclick={() => basket.setQuantity(index, item.quantity + 1)}
								aria-label="Menge erhöhen">+</button
							>
						</div>
						<strong class="basket__line-total">{formatEuro(item.price * item.quantity)}</strong>
						<button
							type="button"
							class="basket__remove"
							onclick={() => basket.remove(index)}
							aria-label={`${item.name} entfernen`}>×</button
						>
					</li>
				{/each}
			</ul>

			<div class="basket__footer">
				<div class="basket__total">
					<span>{m.basket_total()}</span>
					{#key basket.total}
						<strong in:fade={{ duration: motion(200) }}>{formatEuro(basket.total)}</strong>
					{/key}
				</div>
				<p class="basket__note">{m.basket_note()}</p>
				{#if shopMockMode}
					<p class="basket__mock">Mock-Modus – es wird keine echte Bestellung versendet.</p>
					<button
						type="button"
						class="mystic-btn basket__checkout"
						onclick={() => {
							mockCheckout = true;
							trackEvent('basket_checkout', { items: basket.count, mock: true });
						}}>{m.basket_checkout()}</button
					>
				{:else}
					<a
						class="mystic-btn basket__checkout"
						href={mailto}
						onclick={() => trackEvent('basket_checkout', { items: basket.count })}
						>{m.basket_checkout()}</a
					>
				{/if}
				<button type="button" class="basket__clear" onclick={() => basket.clear()}
					>{m.basket_clear()}</button
				>
			</div>
		{/if}
	</div>
{/if}

{#if mockCheckout}
	<MockCheckout onClose={() => (mockCheckout = false)} />
{/if}
