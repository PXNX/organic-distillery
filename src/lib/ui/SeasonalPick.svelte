<script lang="ts">
	import { onMount } from 'svelte';
	import * as m from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { essenceProduct, findEssence } from '#lib/content/catalog.js';
	import { basket } from '#lib/features/basket.svelte.js';
	import { flavorFamilies } from '#lib/features/flavor-wheel.js';
	import { seasonalPick, type Season } from '#lib/features/seasonal.js';
	import { trackEvent } from '#lib/features/telemetry.js';

	const seasonNames: Record<Season, () => string> = {
		winter: m.season_winter,
		spring: m.season_spring,
		summer: m.season_summer,
		autumn: m.season_autumn
	};

	// Set on mount so the prerendered HTML cannot disagree with the visitor's clock.
	let month = $state<number | null>(null);

	onMount(() => {
		month = new Date().getMonth() + 1;
		trackEvent('seasonal_pick_view', { season: seasonalPick(month).season });
	});

	const pick = $derived(month === null ? null : seasonalPick(month));
	const essence = $derived(pick ? findEssence(pick.slug) : undefined);
	const accent = $derived(
		essence
			? (flavorFamilies.find((family) => family.name === essence.family)?.color ?? '#b08d57')
			: '#b08d57'
	);
	const note = $derived(pick?.note[getLocale() === 'en' ? 'en' : 'de'] ?? '');

	function add() {
		if (essence) basket.add(essenceProduct(essence), '50ml');
	}
</script>

{#if pick && essence}
	<section class="season" style={`--accent: ${accent}`} aria-labelledby="season-title">
		<div class="season__stage">
			<span class="season__halo" aria-hidden="true"></span>
			<img src={essence.bottle} alt={`${essence.name} Flasche`} loading="lazy" decoding="async" />
		</div>
		<div class="season__body">
			<p class="season__eyebrow">
				<span aria-hidden="true">◇</span>
				{m.season_eyebrow()} · {seasonNames[pick.season]()}
			</p>
			<h2 id="season-title">{essence.name}</h2>
			<p class="season__note">{note}</p>
			<div class="season__actions">
				<a class="mystic-btn" href={`/essenzen/${essence.slug}`}>{m.season_discover()}</a>
				<button type="button" class="mystic-btn mystic-btn--solid" onclick={add}>
					{m.season_add()} · 50 ml
				</button>
			</div>
		</div>
	</section>
{/if}

<style>
	.season {
		display: grid;
		grid-template-columns: minmax(0, 0.85fr) minmax(0, 1fr);
		align-items: center;
		gap: clamp(1.5rem, 5vw, 4rem);
		max-width: 72rem;
		margin: 4rem auto;
		padding: clamp(1.5rem, 4vw, 3rem);
		box-sizing: border-box;
		background: var(--panel-bg);
		border: 1px solid var(--mystic-gold);
		outline: 1px solid color-mix(in srgb, var(--accent) 50%, transparent);
		outline-offset: -7px;
	}

	.season__stage {
		position: relative;
		display: grid;
		place-items: center;
		min-height: 20rem;
	}

	.season__halo {
		position: absolute;
		width: min(22rem, 90%);
		aspect-ratio: 1;
		border: 1px solid color-mix(in srgb, var(--accent) 55%, transparent);
		border-radius: 50%;
		box-shadow: inset 0 0 60px color-mix(in srgb, var(--accent) 18%, transparent);
	}

	.season__stage img {
		position: relative;
		width: auto;
		max-width: 100%;
		max-height: 24rem;
		filter: drop-shadow(0 22px 26px var(--shadow));
	}

	.season__eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0 0 0.75rem;
		color: var(--accent);
		font-size: 0.7rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.season h2 {
		margin: 0 0 1rem;
		font-size: clamp(2rem, 5vw, 3.25rem);
	}

	.season__note {
		max-width: 34rem;
		margin: 0 0 2rem;
		color: var(--muted);
		font-size: 1.05rem;
		line-height: 1.7;
	}

	.season__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.season__actions .mystic-btn {
		margin: 0;
	}

	@media (max-width: 760px) {
		.season {
			grid-template-columns: 1fr;
		}

		.season__stage {
			min-height: 16rem;
		}

		.season__stage img {
			max-height: 17rem;
		}
	}
</style>
