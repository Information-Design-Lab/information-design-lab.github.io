<script>
	/**
	 * A menu to choose one option, like the ones in the bar at the top. Closed, it shows
	 * the choice or, without one, what it filters. "Tutti" removes the choice.
	 */
	import { tick } from 'svelte';
	import { slugify } from '$lib/testo';

	const { nome, opzioni, scelta, scegli, tutti } = $props();

	const id = $derived(`filtro-${nome}`);
	const corrente = $derived(opzioni.find((o) => o.id === scelta));
	// Only the choices that show something, together with the other filters.
	const possibili = $derived(opzioni.filter((o) => o.quanti > 0));
	// Long lists can be searched.
	const lunga = $derived(opzioni.length > 12);

	let aperto = $state(false);
	let cerca = $state('');
	const chiave = $derived(slugify(cerca));
	const trovate = $derived(
		chiave ? possibili.filter((o) => `-${slugify(o.testo)}`.includes(`-${chiave}`)) : possibili
	);

	let filtro;
	let pulsante;
	let menu = $state(null);

	const righe = () => [...menu.querySelectorAll('li button')];

	async function apri() {
		cerca = '';
		aperto = true;
		await tick();
		menu.scrollIntoView({ block: 'nearest' });
		// On a touch screen it would open the keyboard over the list.
		if (matchMedia('(hover: hover)').matches)
			menu.querySelector('input')?.focus({ preventScroll: true });
	}
	function chiudi() {
		aperto = false;
		pulsante.focus({ preventScroll: true });
	}
	function prendi(valore) {
		scegli(valore);
		chiudi();
	}

	async function tasti(event) {
		if (event.key === 'Escape' && aperto) return chiudi();
		if (event.key === 'Enter' && event.target.matches('input')) {
			event.preventDefault();
			if (chiave && trovate.length) prendi(trovate[0].id);
			return;
		}
		const passo = { ArrowDown: 1, ArrowUp: -1 }[event.key];
		if (!passo) return;
		event.preventDefault();
		if (!aperto) await apri();
		const tutte = righe();
		const qui = tutte.indexOf(document.activeElement);
		tutte[Math.min(Math.max(qui + passo, 0), tutte.length - 1)]?.focus();
	}
	function fuori(event) {
		if (aperto && !filtro.contains(event.target)) aperto = false;
	}
	function uscita(event) {
		if (event.relatedTarget && !filtro.contains(event.relatedTarget)) aperto = false;
	}
</script>

<svelte:window onclick={fuori} />

{#snippet riga(valore, testo, quanti)}
	<li>
		<button
			type="button"
			class="riga"
			aria-current={(scelta ?? null) === valore ? 'true' : null}
			onclick={() => prendi(valore)}
		>
			<span>{testo}</span>
			<span class="spento"
				>{quanti}<span class="visually-hidden">
					{quanti === 1 ? 'progetto' : 'progetti'}</span
				></span
			>
		</button>
	</li>
{/snippet}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="filtro" bind:this={filtro} onkeydown={tasti} onfocusout={uscita}>
	<button
		type="button"
		class="pillola"
		class:chiara={corrente}
		aria-expanded={aperto}
		aria-controls={id}
		bind:this={pulsante}
		onclick={() => (aperto ? chiudi() : apri())}
	>
		<span class="valore">
			{#if corrente}<span class="visually-hidden">{nome}: </span>{corrente.testo}{:else}{nome}{/if}
		</span>
		<svg class="freccia" aria-hidden="true" width="10" height="7" viewBox="0 0 10 7"
			><path d="M0 0h10L5 7z" /></svg
		>
	</button>
	<div {id} class="pannello tendina" hidden={!aperto} bind:this={menu}>
		{#if lunga}
			<input
				type="text"
				placeholder="Cerca"
				aria-label="Cerca {nome}"
				autocomplete="off"
				spellcheck="false"
				bind:value={cerca}
			/>
		{/if}
		<ul>
			{#if !chiave}{@render riga(null, 'Tutti', tutti)}{/if}
			{#each trovate as { id, testo, quanti } (id)}
				{@render riga(id, testo, quanti)}
			{/each}
		</ul>
		{#if !trovate.length}<p class="spento" role="status">Nessun risultato</p>{/if}
	</div>
</div>

<style>
	.filtro {
		position: relative;
		min-width: 0;
	}
	.valore {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.valore::first-letter {
		text-transform: uppercase;
	}
	.tendina {
		z-index: 5;
		max-height: min(60dvh, 440px);
		padding-bottom: 0;
		scroll-margin-block: var(--testata) var(--margine);
	}
	.riga {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--spazio);
		width: 100%;
		min-height: var(--altezza);
		padding: 0;
		border: 0;
		border-bottom: 1px solid var(--riga);
		background: none;
		color: inherit;
		text-align: left;
	}
	li:last-child .riga {
		border-bottom: 0;
	}
	.riga:hover {
		color: var(--spento);
	}
	.riga:focus-visible {
		outline-offset: -2px;
	}
	.riga[aria-current] > :first-child {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	input {
		position: sticky;
		top: 0;
		z-index: 1;
		display: block;
		width: calc(100% + var(--lato) * 2);
		min-height: var(--altezza);
		margin-inline: calc(var(--lato) * -1);
		padding: 0 var(--lato);
		border: 0;
		border-bottom: 1px solid var(--riga);
		border-radius: 0;
		background: var(--barra);
		color: inherit;
	}
	input::placeholder {
		color: var(--spento);
		opacity: 1;
	}
	input:focus-visible {
		outline: 0;
	}
	p {
		margin: 0;
		line-height: var(--altezza);
	}
	@media (max-width: 1000px) {
		/* Smaller text makes phones zoom in on the field. */
		input {
			font-size: var(--corpo-grande);
		}
	}
	@media (max-width: 640px) {
		/* The list is as wide as the page, whichever column its button is in. */
		.tendina {
			right: auto;
			width: calc(100vw - var(--margine) * 2);
		}
		.filtro:nth-child(even) .tendina {
			right: 0;
			left: auto;
		}
	}
</style>
