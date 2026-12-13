<script lang="ts">
	import IconMap from '~icons/lucide/map';
	import * as m from '#lib/paraglide/messages.js';
	import type { Retailer } from '#lib/content/types.js';
	import type { GeoJSONSource, Map as MapLibreMap } from 'maplibre-gl';
	import {
		fitBoundsFor,
		MAP_LAYER_ID,
		MAP_SOURCE_ID,
		MAP_STYLE_URL,
		pointsGeoJson,
		retailerPoints
	} from '#lib/features/retailer-map.js';
	import { trackEvent } from '#lib/features/telemetry.js';

	let { retailers }: { retailers: Retailer[] } = $props();

	let open = $state(false);
	let loading = $state(false);
	let failed = $state(false);
	let host = $state<HTMLDivElement | null>(null);
	let map = $state<MapLibreMap | null>(null);

	const points = $derived(retailerPoints(retailers));

	function toggle() {
		open = !open;
		if (open) trackEvent('retailer_map_open', { count: points.length });
	}

	// MapLibre (and its stylesheet) is a large dependency, so it is only
	// fetched after the visitor actually asks for the map.
	$effect(() => {
		if (!open || !host) return;
		let cancelled = false;
		loading = true;
		failed = false;
		let loaded = false;
		let cleanupTimer = () => {};

		void (async () => {
			try {
				const [{ Map, NavigationControl, Popup }] = await Promise.all([
					import('maplibre-gl'),
					import('maplibre-gl/dist/maplibre-gl.css')
				]);
				if (cancelled || !host) return;

				const instance = new Map({
					container: host,
					style: MAP_STYLE_URL,
					center: [10.2, 47.8],
					zoom: 7
				});
				instance.addControl(new NavigationControl({ showCompass: false }), 'top-right');

				// If the style never arrives, replace the spinner with a message
				// instead of leaving the panel loading forever.
				const failTimer = setTimeout(() => {
					if (cancelled || loaded) return;
					failed = true;
					loading = false;
				}, 15000);
				cleanupTimer = () => clearTimeout(failTimer);

				// `style.load` arrives as soon as sources can be added; `load` waits
				// for the first complete render, which can be stuck behind slow tiles.
				instance.on('style.load', () => {
					if (cancelled || instance.getSource(MAP_SOURCE_ID)) return;
					clearTimeout(failTimer);
					instance.addSource(MAP_SOURCE_ID, {
						type: 'geojson',
						data: pointsGeoJson(points)
					});
					instance.addLayer({
						id: MAP_LAYER_ID,
						type: 'circle',
						source: MAP_SOURCE_ID,
						paint: {
							'circle-radius': 7,
							'circle-color': '#9a7640',
							'circle-stroke-width': 2,
							'circle-stroke-color': '#f4f0e6'
						}
					});

					const bounds = fitBoundsFor(points);
					if (bounds) instance.fitBounds(bounds, { padding: 48, maxZoom: 13 });

					instance.on('click', MAP_LAYER_ID, (event) => {
						const feature = event.features?.[0];
						if (!feature || feature.geometry.type !== 'Point') return;
						const props = feature.properties ?? {};
						const content = document.createElement('div');
						const name = document.createElement('strong');
						name.textContent = String(props.name ?? '');
						const address = document.createElement('span');
						address.textContent = `${String(props.street ?? '')}, ${String(props.city ?? '')}`;
						content.append(name, document.createElement('br'), address);
						new Popup({ offset: 12 })
							.setLngLat(feature.geometry.coordinates as [number, number])
							.setDOMContent(content)
							.addTo(instance);
					});
					instance.on('mouseenter', MAP_LAYER_ID, () => {
						instance.getCanvas().style.cursor = 'pointer';
					});
					instance.on('mouseleave', MAP_LAYER_ID, () => {
						instance.getCanvas().style.cursor = '';
					});

					loaded = true;
					failed = false;
					loading = false;
					map = instance;
				});
			} catch {
				if (cancelled) return;
				failed = true;
				loading = false;
			}
		})();

		return () => {
			cancelled = true;
			cleanupTimer();
			map?.remove();
			map = null;
			loading = false;
		};
	});

	// Keep the markers in sync with the search/filter while the map is open.
	$effect(() => {
		const data = pointsGeoJson(points);
		const instance = map;
		if (!instance) return;
		const source = instance.getSource(MAP_SOURCE_ID) as GeoJSONSource | undefined;
		source?.setData(data);
	});
</script>

<section class="buy__map-panel mt-12" aria-labelledby="retailer-map-title">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<h2 id="retailer-map-title" class="ornate m-0">{m.retailer_map_title()}</h2>
		<button
			type="button"
			class="btn btn-outline btn-sm gap-2"
			aria-expanded={open}
			aria-controls="retailer-map"
			onclick={toggle}
		>
			<IconMap aria-hidden="true" />
			{open ? m.retailer_map_hide() : m.retailer_map_show()}
		</button>
	</div>

	{#if open}
		<div
			class="rounded-box border-base-300 bg-base-200 relative mt-4 overflow-hidden border"
			aria-busy={loading}
		>
			<div
				id="retailer-map"
				class="h-[420px] w-full"
				role="region"
				aria-label={m.retailer_map_title()}
				data-map-ready={map ? 'true' : 'false'}
				data-map-points={points.length}
				bind:this={host}
			></div>
			{#if loading}
				<div class="bg-base-100/70 absolute inset-0 grid place-items-center">
					<span class="loading loading-lg loading-spinner" aria-hidden="true"></span>
					<span class="sr-only">{m.retailer_map_loading()}</span>
				</div>
			{/if}
			{#if failed}
				<p class="alert alert-error absolute inset-x-4 bottom-4 z-10 m-0">
					{m.retailer_map_error()}
				</p>
			{/if}
		</div>
		<p class="mt-2 mb-0 text-xs opacity-70">
			{m.retailer_map_count({ count: points.length })} · MapLibre · © OpenStreetMap contributors
		</p>
	{/if}
</section>
