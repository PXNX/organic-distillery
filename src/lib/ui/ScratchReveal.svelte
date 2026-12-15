<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import { trackEvent } from '#lib/features/telemetry.js';

	let { text, label = 'aroma' }: { text: string; label?: string } = $props();

	let pinned = $state(false);
	let hovering = $state(false);
	const revealed = $derived(pinned || hovering);

	function toggle() {
		pinned = !pinned;
		trackEvent('aroma_reveal', { label, revealed: pinned });
	}
</script>

<div
	class="scratch"
	role="group"
	aria-label={m.product_aroma()}
	class:is-revealed={revealed}
	onpointerenter={() => (hovering = true)}
	onpointerleave={() => (hovering = false)}
>
	<p class="scratch__text">{text}</p>
	<span class="scratch__veil" aria-hidden="true">
		<span class="scratch__hint">
			<svg viewBox="0 0 24 24" aria-hidden="true"
				><path
					d="M12 2c0 0-6 7.2-6 11a6 6 0 0 0 12 0c0-3.8-6-11-6-11Zm-3.4 10.6c.9-1.4 2-2.9 2-2.9m1.4 4.1c.9-1.4 2-2.9 2-2.9"
				/></svg
			>
			{m.aroma_hint()}
		</span>
	</span>
</div>

<button type="button" class="scratch__toggle" aria-pressed={pinned} onclick={toggle}>
	<span aria-hidden="true">{pinned ? '✧' : '◇'}</span>
	{pinned ? m.aroma_hide() : m.aroma_reveal()}
</button>

<style>
	.scratch {
		position: relative;
	}

	.scratch__text {
		margin: 0;
		filter: blur(7px);
		opacity: 0.75;
		user-select: none;
		transition:
			filter 0.55s ease,
			opacity 0.55s ease;
	}

	.scratch.is-revealed .scratch__text {
		filter: none;
		opacity: 1;
		user-select: auto;
	}

	.scratch__veil {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		background: linear-gradient(
			100deg,
			color-mix(in srgb, var(--panel-bg) 88%, transparent),
			color-mix(in srgb, var(--mystic-gold) 14%, var(--panel-bg)),
			color-mix(in srgb, var(--panel-bg) 88%, transparent)
		);
		opacity: 1;
		pointer-events: none;
		transition: opacity 0.45s ease;
	}

	.scratch.is-revealed .scratch__veil {
		opacity: 0;
	}

	.scratch__hint {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4rem 0.8rem;
		background: var(--panel-bg);
		border: 1px solid var(--mystic-gold);
		color: var(--mystic-gold);
		font-size: 0.7rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.scratch__hint svg {
		width: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
	}

	.scratch__hint {
		max-width: 100%;
		box-sizing: border-box;
	}

	.scratch__hint svg {
		flex: none;
	}

	@media (max-width: 480px) {
		.scratch__hint {
			white-space: normal;
			text-align: center;
		}
	}

	.scratch__toggle {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-top: 0.85rem;
		padding: 0;
		background: none;
		border: 0;
		color: var(--mystic-gold);
		font: inherit;
		font-size: 0.75rem;
		letter-spacing: 0.1em;
		cursor: pointer;
	}

	.scratch__toggle:hover {
		text-decoration: underline;
	}

	@media (prefers-reduced-motion: reduce) {
		.scratch__text,
		.scratch__veil {
			transition: none;
		}
	}
</style>
