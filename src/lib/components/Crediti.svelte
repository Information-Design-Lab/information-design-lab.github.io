<script>
	import { PortableText } from '@portabletext/svelte';

	const { testo } = $props();
</script>

{#if testo.length}
	<footer><PortableText value={testo} /></footer>
{/if}

<style>
	footer {
		padding: 24px var(--margine) 40px;
		border-top: 1px solid #4a4a4a;
	}
	footer :global(h6) {
		margin: 0;
		font-size: 15px;
		font-weight: 400;
		color: #ababab;
	}
	footer :global(a) {
		color: #fff;
	}
	footer :global(a:hover) {
		color: #ababab;
	}
</style>
