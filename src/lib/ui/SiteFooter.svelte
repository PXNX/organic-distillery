<script lang="ts">
	import { onMount } from 'svelte';
	import * as m from '#lib/paraglide/messages.js';
	import { trackEvent } from '#lib/features/telemetry.js';
	import { applyTheme, nextTheme, storedTheme, type Theme } from '#lib/features/theme.js';

	const year = new Date().getFullYear();

	const productLinks: { href: string; label: () => string }[] = [
		{ href: '/organic-distillery', label: m.nav_distillery },
		{ href: '/ginn-ginnie', label: m.nav_gins },
		{ href: '/essenzen', label: m.nav_essences },
		{ href: '/brand-geist', label: m.nav_brand }
	];
	const serviceLinks: { href: string; label: () => string }[] = [
		{ href: '/bezug', label: m.footer_shop },
		{ href: '/kontakt', label: m.nav_contact },
		{ href: '/ueber-uns', label: m.nav_about }
	];
	const legalLinks: { href: string; label: () => string }[] = [
		{ href: '/agb', label: () => 'AGB' },
		{ href: '/impressum', label: () => 'Impressum' },
		{ href: '/datenschutz', label: () => 'Datenschutz' }
	];

	let theme = $state<Theme>('light');

	onMount(() => {
		const media = window.matchMedia('(prefers-color-scheme: dark)');
		const sync = () => {
			const saved = storedTheme();
			theme = saved === 'light' || saved === 'dark' ? saved : media.matches ? 'dark' : 'light';
			applyTheme(theme, false);
		};
		sync();
		media.addEventListener('change', sync);
		return () => media.removeEventListener('change', sync);
	});

	function toggleTheme() {
		theme = nextTheme(theme);
		applyTheme(theme);
		trackEvent('theme_change', { theme });
	}
</script>

<footer class="site-footer">
	<div class="container footer">
		<div class="footer__brand">
			<span class="footer__mark" aria-hidden="true">◇</span>
			<a class="footer__wordmark" href="/">Organic Distillery</a>
			<p>{m.footer_tagline_1()}<br />{m.footer_tagline_2()}</p>
			<p class="footer__address">Dornierstr. 139<br />88048 Friedrichshafen<br />Deutschland</p>
			<a class="footer__mail" href="mailto:contact@organic-distillery.com">
				contact@organic-distillery.com
			</a>
		</div>

		<nav class="footer__column" aria-label={m.footer_products()}>
			<h2>{m.footer_products()}</h2>
			<ul>
				{#each productLinks as link (link.href)}
					<li><a href={link.href}>{link.label()}</a></li>
				{/each}
			</ul>
		</nav>

		<nav class="footer__column" aria-label={m.footer_service()}>
			<h2>{m.footer_service()}</h2>
			<ul>
				{#each serviceLinks as link (link.href)}
					<li><a href={link.href}>{link.label()}</a></li>
				{/each}
			</ul>
		</nav>

		<nav class="footer__column" aria-label={m.footer_legal()}>
			<h2>{m.footer_legal()}</h2>
			<ul>
				{#each legalLinks as link (link.href)}
					<li><a href={link.href}>{link.label()}</a></li>
				{/each}
			</ul>
		</nav>

		<div class="footer__column footer__follow">
			<h2>{m.footer_follow()}</h2>
			<ul>
				<li>
					<a
						href="https://www.facebook.com/Organic-Distillery-298807533647030/"
						target="_blank"
						rel="noopener noreferrer">Facebook</a
					>
				</li>
				<li>
					<a
						href="https://www.instagram.com/organic_distillery/"
						target="_blank"
						rel="noopener noreferrer">Instagram</a
					>
				</li>
			</ul>
			<p class="footer__visit">{m.footer_visit()}</p>
		</div>
	</div>

	<div class="footer__seals" aria-label="Zertifizierungen">
		<img
			src="/icons/seal-bio.svg"
			alt="Biologisch zertifiziert"
			width="72"
			height="72"
			loading="lazy"
		/>
		<img
			src="/icons/seal-demeter.svg"
			alt="Demeter biodynamisch"
			width="72"
			height="72"
			loading="lazy"
		/>
	</div>

	<div class="footer__bottom container">
		<span>© {year} Organic Distillery GmbH</span>
		<span>Bodensee · Germany</span>
		<button
			type="button"
			class="btn gap-2 border border-primary btn-ghost px-2 text-primary btn-sm"
			onclick={toggleTheme}
			aria-label={theme === 'dark' ? m.footer_theme_light() : m.footer_theme_dark()}
		>
			{#key theme}
				<span class="footer__theme-icon" aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
			{/key}
			{theme === 'dark' ? m.footer_light() : m.footer_dark()}
		</button>
	</div>
</footer>
