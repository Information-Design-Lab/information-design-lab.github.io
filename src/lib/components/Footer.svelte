<script>
	import { PortableText } from '@portabletext/svelte';

	const { elenchi, righe, crediti } = $props();
</script>

<footer>
	<div class="pannello">
		{#each elenchi as { titolo, testo }}
			<section>
				{#if titolo}<h2>{titolo}</h2>{/if}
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
		color: var(--spento);
	}
	.pannello :global(:is(a:hover, a:focus-visible)) {
		color: var(--testo);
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
	/* Three groups with one thing per line: side by side, then one under the other. */
	@media (max-width: 1000px) {
		footer {
			padding-top: 120px;
		}
		.pannello {
			display: grid;
			grid-template-columns: repeat(3, auto);
			padding-block: 8px;
			/* Tall lines, to tap the links easily. */
			line-height: 30px;
		}
		section,
		section :global(ul),
		.righe :global(p) {
			display: block;
		}
		section :global(li:not(:last-child))::after,
		.righe :global(p + p)::before {
			content: none;
		}
		.righe :global(p) {
			margin: 0;
		}
	}
	@media (max-width: 760px) {
		.pannello {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
			padding-block: 0;
		}
		.pannello > * {
			padding-block: 8px;
		}
		.pannello > * + * {
			border-top: 1px solid var(--riga);
		}
	}
</style>
