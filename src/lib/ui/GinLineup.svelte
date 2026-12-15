<script lang="ts">
	import { GIN_VARIANTS } from '#lib/features/basket.js';
	import { ginPath } from '#lib/content/catalog.js';
	import { gins } from '#lib/content/products.js';

	const focus = { ginn: 'Für Gaumenmenschen', ginnie: 'Für Nasenmenschen' } as const;
</script>

<section class="gin-lineup container" aria-label="Unsere Gins">
	{#each gins as gin (gin.slug)}
		<a class="gin-card" href={ginPath(gin)}>
			<span class="gin-card__stage">
				<img src={gin.bottles['500ml']} alt="" loading="lazy" decoding="async" />
			</span>
			<span class="gin-card__text">
				<span class="eyebrow">{focus[gin.slug]}</span>
				<strong>{gin.name}</strong>
				<small>Organic unfiltered Dry Gin · {gin.abv} % Vol.</small>
				<span class="gin-card__sizes">
					{#each GIN_VARIANTS as variant (variant.id)}
						<span>{variant.label}</span>
					{/each}
				</span>
			</span>
		</a>
	{/each}
</section>

<style>
	.gin-lineup {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
		gap: 1.5rem;
		padding-block: 3rem;
	}

	.gin-card {
		display: grid;
		grid-template-columns: 8rem minmax(0, 1fr);
		align-items: center;
		gap: 1.5rem;
		padding: 1.5rem;
		overflow: hidden;
		border: 1px solid var(--mystic-gold);
		background: var(--plate-bg);
		transition: box-shadow 0.3s ease;
	}

	.gin-card:hover {
		box-shadow: 0 18px 40px var(--shadow);
	}

	.gin-card__stage {
		position: relative;
		display: grid;
		place-items: center;
		height: 13rem;
		background: radial-gradient(circle at 50% 55%, rgb(201 168 106 / 22%), transparent 65%);
	}

	/*
	 * The bottle stays at its full, generous size and is deliberately cropped by
	 * the card's bottom edge instead of being shrunk to fit the stage.
	 */
	.gin-card__stage img {
		position: absolute;
		inset: 0 0 auto;
		width: 100%;
		height: auto;
		max-width: none;
		transition: transform 0.5s cubic-bezier(0.2, 0.9, 0.25, 1.2);
	}

	.gin-card:hover .gin-card__stage img {
		transform: translateY(-6px) rotate(-2deg);
	}

	.gin-card__text {
		display: grid;
		gap: 0.3rem;
		min-width: 0;
	}

	.gin-card__text .eyebrow {
		margin: 0;
	}

	strong {
		font-family: var(--font-display);
		font-size: 2rem;
		font-weight: 400;
	}

	small {
		color: var(--muted);
	}

	.gin-card__sizes {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 0.5rem;
	}

	.gin-card__sizes span {
		padding: 0.2rem 0.6rem;
		border: 1px solid var(--hairline);
		font-size: 0.8rem;
	}

	@media (max-width: 380px) {
		.gin-card {
			grid-template-columns: 5.5rem minmax(0, 1fr);
		}
	}
</style>
