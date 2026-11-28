<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import { getLocale, locales, setLocale, type Locale } from '#lib/paraglide/runtime.js';
	import { trackEvent } from '#lib/features/telemetry.js';

	let current = $state<Locale>(getLocale());

	function choose(locale: Locale) {
		if (locale === current) return;
		trackEvent('locale_change', { locale });
		// A full navigation makes the statically prerendered pages pick up the
		// new locale cookie before anything is painted.
		setLocale(locale);
		current = locale;
	}
</script>

<div class="locale-switch" role="group" aria-label={m.locale_label()}>
	{#each locales as locale (locale)}
		<button
			type="button"
			class:is-current={current === locale}
			lang={locale}
			aria-pressed={current === locale}
			aria-label={locale === 'de' ? 'Deutsch' : 'English'}
			onclick={() => choose(locale)}
		>
			{locale.toUpperCase()}
		</button>
	{/each}
</div>
