<script lang="ts">
	import IconMail from '~icons/lucide/mail';
	import IconCart from '~icons/lucide/shopping-bag';
	import IconSearch from '~icons/lucide/search';
	import IconMapPin from '~icons/lucide/map-pin';
	import DownloadButton from '#lib/ui/DownloadButton.svelte';
	import PageHead from '#lib/ui/PageHead.svelte';
	import RetailerMap from '#lib/ui/RetailerMap.svelte';
	import RetailerMapCredit from '#lib/ui/RetailerMapCredit.svelte';
	import RetailerMapLink from '#lib/ui/RetailerMapLink.svelte';
	import Teaser from '#lib/ui/blocks/Teaser.svelte';
	import * as m from '#lib/paraglide/messages.js';
	import { openBasket } from '#lib/features/basket.svelte.js';
	import {
		allRetailerHits,
		findRetailers,
		retailerCities,
		retailersNear,
		type RetailerHit
	} from '#lib/features/retailer-search.js';
	import { retailerPdf, retailerSections } from '#lib/content/retailers.js';
	import { contact } from '#lib/content/site.js';
	import { trackEvent } from '#lib/features/telemetry.js';

	let query = $state('');
	let nearby = $state<RetailerHit[] | null>(null);
	let locating = $state(false);
	let geoError = $state('');

	const filtered = $derived(query.trim() ? findRetailers(query) : nearby);
	const isFiltered = $derived(query.trim().length > 0 || nearby !== null);
	const mapRetailers = $derived(
		filtered ? filtered.map((hit) => hit.retailer) : allRetailerHits.map((hit) => hit.retailer)
	);

	function reset() {
		query = '';
		nearby = null;
		geoError = '';
	}

	function searchCity(city: string) {
		query = city;
		nearby = null;
		geoError = '';
	}

	function locate() {
		geoError = '';
		if (!navigator.geolocation) {
			geoError = m.retailer_geo_error();
			return;
		}
		locating = true;
		navigator.geolocation.getCurrentPosition(
			({ coords }) => {
				nearby = retailersNear(coords.latitude, coords.longitude);
				query = '';
				locating = false;
				trackEvent('retailer_near_me', { count: nearby.length });
			},
			() => {
				locating = false;
				geoError = m.retailer_geo_error();
			},
			{ timeout: 10000, maximumAge: 600000 }
		);
	}
</script>

<PageHead
	title="Bezug"
	description="Unsere Produkte sind in über 50 Geschäften erhältlich – oder direkt bei uns."
/>

<Teaser
	title="Bezugsquellen"
	level={1}
	body={[
		[
			'Unsere Produkte sind in über 50 Geschäften erhältlich. Im Folgenden finden Sie eine Liste unserer Händler.'
		]
	]}
/>

<div class="buy container">
	<section class="buy__direct" aria-labelledby="direct-title">
		<h2 id="direct-title">Direkt bei uns bestellen</h2>
		<p>Mit Postversand – über den Warenkorb oder per E-Mail.</p>
		<div class="buy__actions">
			<button type="button" class="mystic-btn mystic-btn--solid" onclick={() => openBasket()}>
				<IconCart aria-hidden="true" />
				{m.basket_open()}
			</button>
			<a class="mystic-btn" href={`mailto:${contact.email}`}
				><IconMail aria-hidden="true" /> Per E-Mail</a
			>
		</div>
	</section>

	<section class="buy__search" aria-label={m.retailer_search_label()}>
		<div class="buy__search-row">
			<label class="sr-only" for="retailer-query">{m.retailer_search_label()}</label>
			<div class="buy__search-field">
				<IconSearch aria-hidden="true" />
				<input
					id="retailer-query"
					type="search"
					bind:value={query}
					placeholder={m.retailer_search_placeholder()}
					autocomplete="off"
				/>
				{#if query}
					<button type="button" onclick={reset} aria-label={m.retailer_clear()}>×</button>
				{/if}
			</div>
			<button type="button" class="mystic-btn buy__near" onclick={locate} disabled={locating}>
				<IconMapPin aria-hidden="true" />
				{locating ? m.retailer_locating() : m.retailer_near_me()}
			</button>
		</div>

		{#if geoError}<p class="buy__geo-error" role="alert">{geoError}</p>{/if}

		<div class="buy__cities" aria-label="Städte">
			{#each retailerCities as city (city)}
				<button
					type="button"
					class:is-active={query.trim() === city}
					onclick={() => searchCity(city)}
				>
					{city}
				</button>
			{/each}
		</div>

		{#if isFiltered}
			<p class="buy__count">{m.retailer_results({ count: filtered?.length ?? 0 })}</p>
			{#if !filtered || filtered.length === 0}
				<p class="buy__empty">{m.retailer_empty()}</p>
			{:else}
				<ul class="buy__results">
					{#each filtered as hit (hit.retailer.name + hit.retailer.street)}
						<li>
							<span class="buy__city">{hit.retailer.city}</span>
							<span class="buy__result-name">
								<strong>{hit.retailer.name}</strong>
								<span>{hit.retailer.street}</span>
								<span>{hit.retailer.zip}</span>
							</span>
							<span class="buy__group">{hit.group}</span>
							<RetailerMapLink retailer={hit.retailer} />
						</li>
					{/each}
				</ul>
			{/if}
		{:else}
			{#each retailerSections as section (section.title)}
				<section class="buy__section" aria-labelledby={`section-${section.title}`}>
					<h2 id={`section-${section.title}`} class="ornate">{section.title}</h2>
					{#each section.groups as group (group.label)}
						<details class="buy__country" open>
							<summary>
								<span>{group.label}</span>
								<small>{group.retailers.length}</small>
							</summary>
							<ul>
								{#each group.retailers as retailer (retailer.name + retailer.street)}
									<li>
										<span class="buy__city">{retailer.city}</span>
										<strong>{retailer.name}</strong>
										<span>{retailer.street}</span>
										<span>{retailer.zip}</span>
										<RetailerMapLink {retailer} />
									</li>
								{/each}
							</ul>
						</details>
					{/each}
				</section>
			{/each}
		{/if}
		<RetailerMapCredit />
	</section>

	<RetailerMap retailers={mapRetailers} />

	<div class="buy__download">
		<DownloadButton
			href={retailerPdf}
			title="Bezugsquellen DACH"
			meta="PDF · Händler & Preisliste"
		/>
	</div>
</div>

<style>
	.buy {
		padding-block: 3rem 1rem;
	}

	.buy__direct {
		margin-bottom: 3rem;
		padding: 1.75rem;
		border: 1px solid var(--mystic-gold);
		background: var(--plate-bg);
		text-align: center;
	}

	.buy__direct h2 {
		margin-bottom: 0.25rem;
	}

	.buy__actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
	}

	.buy__search {
		padding: 1.5rem;
		background: var(--panel-bg);
		border: 1px solid var(--hairline);
	}

	.buy__search-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.buy__search-field {
		display: flex;
		flex: 1 1 18rem;
		min-width: 0;
		align-items: center;
		gap: 0.6rem;
		height: 2.9rem;
		padding: 0 0.8rem;
		box-sizing: border-box;
		background: var(--page-bg);
		border: 1px solid var(--hairline);
	}

	.buy__search-field:focus-within {
		border-color: var(--mystic-gold);
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--mystic-gold) 20%, transparent);
	}

	.buy__search-field :global(svg) {
		flex: none;
		width: 1.1rem;
		color: var(--mystic-gold);
	}

	.buy__search-field input {
		flex: 1;
		min-width: 0;
		height: 100%;
		font: inherit;
		font-size: 0.95rem;
		color: var(--text);
		background: none;
		border: 0;
		outline: 0;
	}

	.buy__search-field button {
		padding: 0 0.3rem;
		background: none;
		border: 0;
		color: var(--muted);
		font: inherit;
		font-size: 1.4rem;
		line-height: 1;
		cursor: pointer;
	}

	.buy__near {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		height: 2.9rem;
		margin: 0;
		padding: 0 1rem;
	}

	.buy__near :global(svg) {
		width: 1.05rem;
	}

	.buy__near:disabled {
		opacity: 0.6;
		cursor: progress;
	}

	.buy__geo-error {
		margin: 0.75rem 0 0;
		color: #b4453a;
		font-size: 0.85rem;
	}

	.buy__cities {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 1.25rem;
	}

	.buy__cities button {
		padding: 0.3rem 0.65rem;
		background: none;
		border: 1px solid var(--hairline);
		color: var(--muted);
		font: inherit;
		font-size: 0.75rem;
		cursor: pointer;
		transition:
			border-color 0.2s ease,
			color 0.2s ease;
	}

	.buy__cities button:hover,
	.buy__cities button.is-active {
		border-color: var(--mystic-gold);
		color: var(--text);
	}

	.buy__count {
		margin: 1.5rem 0 0.5rem;
		color: var(--muted);
		font-size: 0.75rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	.buy__empty {
		padding: 1.5rem 0;
		color: var(--muted);
		text-align: center;
	}

	.buy__results {
		display: grid;
		gap: 0;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.buy__results li {
		display: grid;
		grid-template-columns: 9rem 2fr 1.2fr auto;
		gap: 0.25rem 1rem;
		padding: 0.65rem 0;
		border-bottom: 1px solid var(--hairline);
	}

	.buy__result-name {
		display: grid;
		gap: 0.1rem;
	}

	.buy__result-name strong {
		font-weight: 500;
	}

	.buy__group {
		color: var(--muted);
		font-size: 0.75rem;
	}

	.buy__section + .buy__section {
		margin-top: 3rem;
	}

	.buy__section > h2 {
		text-align: center;
	}

	.buy__country {
		border-top: 2px solid var(--text);
	}

	.buy__country + .buy__country {
		margin-top: 1.75rem;
	}

	summary {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		padding: 0.6rem 0;
		border-bottom: 1px solid var(--hairline);
		font-weight: 600;
		cursor: pointer;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary small {
		color: var(--muted);
		font-weight: 400;
	}

	.buy__country ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.buy__country li {
		display: grid;
		grid-template-columns: 9rem 2fr 1.4fr 1.2fr auto;
		gap: 0.25rem 1rem;
		padding: 0.55rem 0;
		border-bottom: 1px solid var(--hairline);
	}

	.buy__country li strong {
		font-weight: 500;
	}

	.buy__city {
		color: var(--mystic-gold);
	}

	.buy__download {
		display: flex;
		justify-content: center;
		margin-top: 3rem;
	}

	@media (max-width: 760px) {
		.buy__country li,
		.buy__results li {
			grid-template-columns: 1fr;
		}

		.buy__city {
			font-size: 0.75rem;
			letter-spacing: 0.14em;
			text-transform: uppercase;
		}
	}
</style>
