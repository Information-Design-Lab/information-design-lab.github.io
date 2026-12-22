<script>
	import { PortableText } from '@portabletext/svelte';

	const { info, crediti } = $props();
</script>

<footer>
	<div class="pannello griglia">
		{#each info as { titolo, testo }}
			<section>
				{#if titolo}<h2 class="spento">{titolo}</h2>{/if}
				<PortableText value={testo} />
			</section>
		{/each}
		<div><PortableText value={crediti} /></div>
	</div>
</footer>

<style>
	footer {
		padding: clamp(48px, 12vh, 120px) var(--margine) var(--margine);
	}
	.pannello {
		padding-block: 16px 20px;
		row-gap: 24px;
	}
</style>
