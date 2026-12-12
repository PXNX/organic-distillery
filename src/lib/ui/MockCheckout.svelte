<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import { basket } from '#lib/features/basket.svelte.js';
	import {
		isoDate,
		placeMockOrder,
		type MockOrderErrors,
		type MockOrderResult
	} from '#lib/features/shop/mock.js';
	import Calendar from './Calendar.svelte';

	let { onClose }: { onClose: () => void } = $props();

	let name = $state('');
	let email = $state('');
	let pickupDate = $state(isoDate());
	let note = $state('');
	let errors = $state<MockOrderErrors>({});
	let placed = $state<MockOrderResult | null>(null);
	let copied = $state(false);

	function submit(event: SubmitEvent) {
		event.preventDefault();
		const outcome = placeMockOrder(basket.items, { name, email, pickupDate, note });
		if (outcome.ok) {
			placed = outcome.order;
			errors = {};
			basket.clear();
			return;
		}
		errors = outcome.errors;
	}

	async function copyReceipt() {
		if (!placed) return;
		try {
			await navigator.clipboard.writeText(placed.receipt);
			copied = true;
		} catch {
			copied = false;
		}
	}
</script>

<svelte:window
	onkeydown={(event) => {
		if (event.key === 'Escape') onClose();
	}}
/>

<div class="modal-open modal" role="dialog" aria-modal="true" aria-labelledby="mock-checkout-title">
	<div class="modal-box max-w-2xl">
		<header class="mb-4 flex items-start justify-between gap-4">
			<div>
				<h2 id="mock-checkout-title" class="m-0">{m.mock_checkout_title()}</h2>
				<p class="mt-1 mb-0 text-sm opacity-70">{m.mock_checkout_intro()}</p>
			</div>
			<button
				type="button"
				class="btn btn-circle btn-ghost btn-sm"
				onclick={onClose}
				aria-label={m.mock_checkout_close()}
			>
				✕
			</button>
		</header>

		{#if placed}
			<section class="flex flex-col gap-4">
				<div class="alert alert-success" role="status">
					<span>{m.mock_checkout_done()}</span>
				</div>
				<div class="flex flex-wrap gap-x-6 gap-y-1 text-sm">
					<span><strong>{m.mock_checkout_reference()}:</strong> {placed.reference}</span>
					<span><strong>{m.mock_checkout_total()}:</strong> {placed.totalLabel}</span>
				</div>
				<pre
					class="mock-receipt m-0 overflow-auto rounded-box bg-base-200 p-4 text-xs whitespace-pre-wrap">{placed.receipt}</pre>
				<div class="modal-action mt-0">
					<button type="button" class="btn" onclick={copyReceipt}>
						{copied ? m.mock_checkout_copied() : m.mock_checkout_copy()}
					</button>
					<button type="button" class="btn btn-primary" onclick={onClose}>
						{m.mock_checkout_close()}
					</button>
				</div>
			</section>
		{:else}
			<form class="grid gap-4" onsubmit={submit} novalidate>
				<div class="grid gap-4 sm:grid-cols-2">
					<label class="fieldset">
						<span class="label">{m.mock_checkout_name()}</span>
						<input
							class="input-bordered input w-full"
							bind:value={name}
							autocomplete="name"
							aria-invalid={errors.name ? 'true' : undefined}
						/>
						{#if errors.name}<span class="text-sm text-error">{errors.name}</span>{/if}
					</label>
					<label class="fieldset">
						<span class="label">{m.mock_checkout_email()}</span>
						<input
							class="input-bordered input w-full"
							type="email"
							bind:value={email}
							autocomplete="email"
							aria-invalid={errors.email ? 'true' : undefined}
						/>
						{#if errors.email}<span class="text-sm text-error">{errors.email}</span>{/if}
					</label>
				</div>

				<Calendar bind:value={pickupDate} min={isoDate()} label={m.mock_checkout_date()} />

				<label class="fieldset">
					<span class="label">{m.mock_checkout_note()}</span>
					<textarea class="textarea-bordered textarea w-full" rows="3" bind:value={note}></textarea>
				</label>

				{#if Object.keys(errors).length > 0}
					<p class="m-0 text-sm text-error" role="alert">{m.mock_checkout_error()}</p>
				{/if}

				<div class="modal-action mt-0">
					<button type="button" class="btn btn-ghost" onclick={onClose}>
						{m.mock_checkout_cancel()}
					</button>
					<button type="submit" class="btn btn-primary" disabled={basket.items.length === 0}>
						{m.mock_checkout_submit()}
					</button>
				</div>
			</form>
		{/if}
	</div>
	<button
		type="button"
		class="modal-backdrop"
		onclick={onClose}
		aria-label={m.mock_checkout_close()}
	></button>
</div>
