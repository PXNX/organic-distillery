<script lang="ts">
	import { onMount } from 'svelte';
	import * as m from '#lib/paraglide/messages.js';
	import {
		NEWSLETTER_STORAGE_KEY,
		buildNewsletterMailto,
		rememberNewsletterEmail,
		validateNewsletterEmail
	} from '#lib/features/newsletter.js';
	import { trackEvent } from '#lib/features/telemetry.js';

	let email = $state('');
	let error = $state<string | null>(null);
	let registered = $state(false);

	const mailto = $derived(buildNewsletterMailto(email));

	onMount(() => {
		try {
			const saved = localStorage.getItem(NEWSLETTER_STORAGE_KEY);
			if (saved) {
				email = saved;
				registered = true;
			}
		} catch {
			// Ignore unavailable storage.
		}
	});

	function onSubmit(event: SubmitEvent) {
		event.preventDefault();
		error = validateNewsletterEmail(email);
		if (!error) {
			trackEvent('newsletter_signup');
			registered = true;
			rememberNewsletterEmail(email);
		}
	}
</script>

<section class="newsletter" aria-labelledby="newsletter-title">
	<span class="newsletter__ornament" aria-hidden="true">◇</span>
	<h2 id="newsletter-title">{m.newsletter_title()}</h2>
	<p>{m.newsletter_text()}</p>

	{#if registered}
		<p class="newsletter__confirmation" role="status">
			{m.newsletter_ready()}
			<a class="mystic-btn" href={mailto}>{m.newsletter_send()}</a>
		</p>
	{:else}
		<form class="newsletter__form" onsubmit={onSubmit} novalidate>
			<label class="sr-only" for="newsletter-email">{m.newsletter_email_label()}</label>
			<input
				id="newsletter-email"
				type="email"
				name="email"
				placeholder={m.newsletter_placeholder()}
				maxlength="400"
				bind:value={email}
				aria-invalid={Boolean(error)}
				aria-describedby={error ? 'newsletter-error' : undefined}
			/>
			<button class="mystic-btn" type="submit">{m.newsletter_submit()}</button>
		</form>
		{#if error}<span class="newsletter__error" id="newsletter-error">{error}</span>{/if}
	{/if}
</section>
