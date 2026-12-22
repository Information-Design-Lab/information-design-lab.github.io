<script>
	// A line of information: its name on the left, the content on the right.
	const { titolo, children } = $props();
</script>

<section>
	<h2>{titolo}</h2>
	<div>{@render children()}</div>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		gap: 4px var(--spazio);
		padding: 10px 0 12px;
		border-bottom: 1px solid var(--riga);
	}
	section:last-child {
		border-bottom: 0;
	}
	h2 {
		color: var(--spento);
	}
	@media (max-width: 640px) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
