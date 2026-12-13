<script lang="ts">
	import IconChevronDown from '~icons/lucide/chevron-down';
	import * as m from '#lib/paraglide/messages.js';
	import { getLocale, locales, setLocale, type Locale } from '#lib/paraglide/runtime.js';
	import { trackEvent } from '#lib/features/telemetry.js';

	let current = $state<Locale>(getLocale());
	let menu = $state<HTMLDetailsElement | null>(null);

	function choose(locale: Locale) {
		menu?.removeAttribute('open');
		if (locale === current) return;
		trackEvent('locale_change', { locale });
		// A full navigation makes the statically prerendered pages pick up the
		// new locale cookie before anything is painted.
		setLocale(locale);
		current = locale;
	}
</script>

<details class="dropdown dropdown-top" bind:this={menu}>
	<summary class="btn btn-ghost btn-sm gap-1" aria-label={m.locale_label()}>
		<span lang={current}>{current.toUpperCase()}</span>
		<IconChevronDown aria-hidden="true" />
	</summary>
	<ul
		class="dropdown-content menu rounded-box border-base-300 bg-base-100 z-50 w-40 border p-2 shadow-lg"
	>
		{#each locales as locale (locale)}
			<li>
				<button
					type="button"
					lang={locale}
					class:menu-active={current === locale}
					aria-current={current === locale ? 'true' : undefined}
					onclick={() => choose(locale)}
				>
					{locale === 'de' ? 'Deutsch' : 'English'}
				</button>
			</li>
		{/each}
	</ul>
</details>
