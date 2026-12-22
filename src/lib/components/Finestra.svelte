<script>
	/**
	 * The window over the dimmed page where pictures and videos are seen larger. It
	 * closes with its button, with Esc or with a click outside the content.
	 */
	const { titolo, barra, children, onchiudi = null, ...resto } = $props();
	let dialogo;
	let aperto = $state(false);

	export function apri() {
		aperto = true;
		dialogo.showModal();
	}

	function clic(e) {
		if (!e.target.closest('.barra, img, video, button')) dialogo.close();
	}
	function chiuso() {
		aperto = false;
		onchiudi?.();
	}
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<dialog bind:this={dialogo} aria-label={titolo} onclick={clic} onclose={chiuso} {...resto}>
	<div class="barra">
		{@render barra()}
		<button type="button" class="pillola" onclick={() => dialogo.close()}>Chiudi</button>
	</div>
	{@render children()}
</dialog>

<svelte:head>
	{#if aperto}
		{@html '<style>html{overflow:hidden}</style>'}
	{/if}
</svelte:head>

<style>
	dialog {
		width: 100vw;
		height: 100dvh;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background: rgba(22, 20, 18, 0.88);
		backdrop-filter: blur(14px);
		color: var(--testo);
	}
	dialog[open] {
		display: flex;
		flex-direction: column;
	}
	dialog::backdrop {
		background: none;
	}
	.barra {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: var(--margine) var(--margine) var(--margine) 28px;
	}
	.barra > :global(span) {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.barra :global(button) {
		flex: none;
		width: auto;
		min-height: 44px;
		border-radius: 99px;
	}
	.barra :global(button:disabled) {
		opacity: 0.4;
	}
	@media (max-width: 640px) {
		.barra {
			padding-left: 16px;
		}
		.barra :global(button) {
			padding-inline: 12px;
		}
	}
</style>
