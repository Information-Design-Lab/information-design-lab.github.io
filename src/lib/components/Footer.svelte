<script>
	import { PortableText } from '@portabletext/svelte';

	const { elenchi, righe, crediti } = $props();
</script>

<footer>
	<div class="pannello">
		{#each elenchi as { titolo, testo }}
			<section>
				{#if titolo}<h2 class="spento">{titolo}</h2>{/if}
				<PortableText value={testo} />
			</section>
		{/each}
		<div class="righe"><PortableText value={righe} /></div>
		<div><PortableText value={crediti} /></div>
	</div>
</footer>

<style>
	footer {
		padding: clamp(120px, 24vh, 240px) var(--margine) var(--margine);
	}
	/* One line, as tall as the bar at the top. When it doesn't fit, it wraps. */
	.pannello {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 2px 16px;
		padding-block: 7px;
	}
	section {
		display: flex;
		gap: 10px;
	}
	h2 {
		flex: none;
	}
	section :global(ul) {
		display: flex;
		flex-wrap: wrap;
		column-gap: 0.35em;
	}
	section :global(li:not(:last-child))::after {
		content: ',';
	}
	.righe :global(p) {
		display: inline;
	}
	.righe :global(p + p)::before {
		content: ' · ';
	}
	@media (max-width: 1000px) {
		footer {
			padding-top: 120px;
		}
		.pannello {
			display: grid;
			gap: 4px;
			padding-block: 12px;
		}
		section {
			display: grid;
			grid-template-columns: auto minmax(0, 1fr);
		}
		section :global(ul) {
			display: block;
		}
		section :global(li:not(:last-child))::after {
			content: none;
		}
	}
</style>
