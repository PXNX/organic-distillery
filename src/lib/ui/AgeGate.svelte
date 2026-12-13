<script lang="ts">
	import '../../styles/age-gate.css';
	import { onMount } from 'svelte';
	import * as m from '#lib/paraglide/messages.js';
	import { attachAgeGate } from '#lib/features/age-gate.js';

	let gate: HTMLElement;

	// The answer buttons are wired by a tiny inline script in app.html, so they work
	// before hydration; here we only keep focus and assistive tech inside the dialog.
	onMount(() => attachAgeGate(gate));
</script>

<div
	class="age-gate"
	bind:this={gate}
	role="dialog"
	aria-modal="true"
	aria-labelledby="age-gate-title"
	aria-describedby="age-gate-text"
>
	<div class="age-gate__backdrop" aria-hidden="true"></div>
	<div class="age-gate__card">
		<span class="age-gate__frame" aria-hidden="true"></span>
		<img class="age-gate__mark" src="/icons/brand-mark.svg" alt="" width="64" height="64" />
		<p class="age-gate__eyebrow">Organic Distillery · Bodensee</p>

		<div class="age-gate__ask">
			<h2 id="age-gate-title">{m.age_title()}</h2>
			<p id="age-gate-text">{m.age_text()}</p>
			<div class="age-gate__actions">
				<button type="button" class="age-gate__yes" data-age-answer="yes">
					{m.age_yes()}
				</button>
				<button type="button" class="age-gate__no" data-age-answer="no">{m.age_no()}</button>
			</div>
		</div>

		<div class="age-gate__declined" aria-live="polite">
			<h2>{m.age_goodbye()}</h2>
			<p>{m.age_goodbye_text()}</p>
			<button type="button" class="age-gate__no" data-age-answer="retry">{m.age_retry()}</button>
		</div>

		<p class="age-gate__note">{m.age_note()}</p>
	</div>
</div>
