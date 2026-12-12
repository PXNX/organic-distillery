<script lang="ts">
	import { onMount } from 'svelte';

	let {
		value = $bindable(''),
		min = '',
		max = '',
		locale = 'de-DE',
		label = 'Datum',
		onSelect
	}: {
		value?: string;
		min?: string;
		max?: string;
		locale?: string;
		label?: string;
		onSelect?: (value: string) => void;
	} = $props();

	let ready = $state(false);

	// Cally registers web components that touch HTMLElement at import time,
	// so it can only be loaded in the browser, after hydration.
	onMount(() => {
		let active = true;
		import('cally')
			.then(() => {
				if (active) ready = true;
			})
			.catch(() => {
				// The native date input below remains usable without the web components.
			});
		return () => {
			active = false;
		};
	});

	function handleChange(event: Event) {
		const target = event.currentTarget as HTMLElement & { value: string };
		value = target.value;
		onSelect?.(value);
	}
</script>

<div class="calendar-field flex flex-col gap-2">
	<span class="eyebrow">{label}</span>
	{#if ready}
		<calendar-date class="cally w-full" {min} {max} {locale} {value} onchange={handleChange}>
			<calendar-month></calendar-month>
		</calendar-date>
	{:else}
		<input
			type="date"
			class="input-bordered input w-full"
			aria-label={label}
			{min}
			{max}
			bind:value
			onchange={() => onSelect?.(value)}
		/>
	{/if}
</div>
