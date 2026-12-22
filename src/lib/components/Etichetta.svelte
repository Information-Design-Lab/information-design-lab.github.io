<script>
	// The module tag glows in the course colour, the archive one stays neutral.
	const { testo, neutra = false } = $props();
</script>

<span class="etichetta" class:neutra>{testo}</span>

<style>
	.etichetta {
		display: inline-block;
		flex: none;
		padding: 5px 11px;
		border: 1px solid var(--corso);
		border-radius: 99px;
		box-shadow:
			inset 0 0 4px 1px var(--corso),
			0 0 4px 1px var(--corso);
		font-size: 13px;
		font-weight: 500;
		line-height: 1;
		white-space: nowrap;
		color: #fff;
	}
	.neutra {
		border-color: #6b6b6b;
		box-shadow: none;
	}
</style>
