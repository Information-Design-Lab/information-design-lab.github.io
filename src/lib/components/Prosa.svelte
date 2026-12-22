<script>
	import { PortableText } from '@portabletext/svelte';

	const { apertura = [], testo = [] } = $props();
</script>

<div class="prosa">
	{#if apertura.length}
		<div class="apertura"><PortableText value={apertura} /></div>
	{/if}
	{#if testo.length}
		<PortableText value={testo} />
	{/if}
</div>

<style>
	.prosa {
		max-width: 680px;
	}
	.prosa :global(p) {
		margin: 0 0 18px;
		font-size: 17px;
		line-height: 1.45;
		text-wrap: pretty;
		overflow-wrap: break-word;
	}
	.prosa .apertura :global(p) {
		font-size: 24px;
		font-weight: 600;
		line-height: 1.3;
	}
	.prosa > :global(p:last-child) {
		margin-bottom: 0;
	}
	@media (max-width: 640px) {
		.prosa :global(p) {
			font-size: 16px;
		}
		.prosa .apertura :global(p) {
			font-size: 20px;
		}
	}
</style>
