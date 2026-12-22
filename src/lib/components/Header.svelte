<script>
	import { base } from '$app/paths';
	import { page } from '$app/stores';
	import { afterNavigate } from '$app/navigation';
	import { menu } from '$lib/menu.svelte.js';
	import Laboratorio from './Laboratorio.svelte';
	import Logo from './Logo.svelte';

	const { corsi, laboratorio } = $props();

	const totale = $derived(corsi.reduce((n, c) => n + c.progetti, 0));
	const voci = $derived([
		{ titolo: 'Tutti', via: '/progetti', progetti: totale, anno: '' },
		...corsi.map((c) => ({ ...c, via: `/corsi/${c.slug}` }))
	]);

	let testata;
	const pulsanti = {};
	// The picture that follows the mouse over the list of courses.
	let anteprima = $state(null);

	const apri = (nome) => (menu.aperto = menu.aperto === nome ? null : nome);
	afterNavigate(() => (menu.aperto = null));

	function tasti(event) {
		if (event.key !== 'Escape' || !menu.aperto) return;
		pulsanti[menu.aperto].focus();
		menu.aperto = null;
	}
	function fuori(event) {
		// The links that open a menu from the page cancel their navigation.
		if (!event.defaultPrevented && !testata.contains(event.target)) menu.aperto = null;
	}
	function uscita(event) {
		if (event.relatedTarget && !testata.contains(event.relatedTarget)) menu.aperto = null;
	}
	function segui(event, voce) {
		anteprima =
			event.pointerType === 'mouse' && voce.immagine
				? { src: voce.immagine, x: event.clientX, y: event.clientY }
				: null;
	}
	$effect(() => {
		if (!menu.aperto) anteprima = null;
	});
</script>

<svelte:window onkeydown={tasti} onclick={fuori} />

{#snippet pulsante(nome, testo)}
	<button
		type="button"
		class="pillola"
		aria-expanded={menu.aperto === nome}
		aria-controls="menu-{nome}"
		bind:this={pulsanti[nome]}
		onclick={() => apri(nome)}
	>
		{testo}
		<svg aria-hidden="true" width="10" height="7" viewBox="0 0 10 7" fill="currentColor"
			><path d="M0 0h10L5 7z" /></svg
		>
	</button>
{/snippet}

<header bind:this={testata} class="griglia" onfocusout={uscita}>
	<a class="pillola mezza nome" href="{base}/">Information design lab</a>
	<nav aria-label="Principale" class="mezza">
		{@render pulsante('progetti', 'Progetti')}
		{@render pulsante('laboratorio', 'Il laboratorio')}
		<div class="logo"><Logo /></div>

		<div id="menu-progetti" class="pannello menu" hidden={menu.aperto !== 'progetti'}>
			<div class="riga intestazione" aria-hidden="true">
				<span>Corso</span><span>Progetti</span><span>Anno</span>
			</div>
			<ul onpointerleave={() => (anteprima = null)}>
				{#each voci as voce (voce.via)}
					<li>
						<a
							class="riga"
							href="{base}{voce.via}"
							aria-current={$page.url.pathname === base + voce.via ? 'page' : null}
							onpointermove={(e) => segui(e, voce)}
						>
							<span>{voce.titolo}</span>
							<span>{voce.progetti}<span class="visually-hidden"> progetti</span></span>
							<span>{voce.anno}</span>
						</a>
					</li>
				{/each}
			</ul>
		</div>
		<div id="menu-laboratorio" class="pannello menu" hidden={menu.aperto !== 'laboratorio'}>
			<Laboratorio {laboratorio} />
		</div>
	</nav>
</header>

{#if anteprima}
	<img
		class="anteprima"
		src={anteprima.src}
		alt=""
		style="translate: {anteprima.x}px {anteprima.y}px"
	/>
{/if}

<style>
	header {
		position: sticky;
		top: 0;
		z-index: 10;
		padding: var(--margine);
		/* Only the bars take the clicks, not the space around them. */
		pointer-events: none;
	}
	header > *,
	nav > * {
		pointer-events: auto;
	}
	nav {
		position: relative;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr)) auto;
		gap: var(--spazio);
		pointer-events: none;
	}
	.nome {
		font-weight: 600;
	}
	.nome,
	button {
		background: rgba(37, 33, 30, 0.82);
		backdrop-filter: blur(24px);
	}
	button[aria-expanded='true'] {
		background: var(--barra-attiva);
	}
	svg {
		flex: none;
		color: var(--spento);
		transition: rotate 0.2s;
	}
	button[aria-expanded='true'] svg {
		rotate: 180deg;
		color: var(--testo);
	}
	.menu {
		position: absolute;
		top: calc(100% + var(--spazio));
		right: 0;
		left: 0;
		max-height: calc(100dvh - var(--testata) - var(--margine));
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		background: rgba(37, 33, 30, 0.86);
		backdrop-filter: blur(36px) brightness(0.55);
	}
	.menu:not([hidden]) {
		animation: apri 0.2s ease-out;
	}
	@keyframes apri {
		from {
			opacity: 0;
			translate: 0 -6px;
		}
	}
	.riga {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 80px 48px;
		gap: var(--spazio);
		align-items: center;
		min-height: var(--altezza);
		border-bottom: 1px solid var(--riga);
		text-decoration: none;
	}
	li:last-child .riga {
		border-bottom: 0;
	}
	.intestazione {
		color: var(--spento);
	}
	a.riga:hover {
		color: var(--spento);
	}
	a.riga[aria-current] > :first-child {
		text-decoration: underline;
	}
	.anteprima {
		position: fixed;
		top: 16px;
		left: 16px;
		z-index: 11;
		width: 120px;
		height: 120px;
		border-radius: 28px;
		object-fit: cover;
		pointer-events: none;
	}
	/* The menus take a second row: the logo goes on the first one, over the name's bar. */
	@media (max-width: 1000px) {
		nav {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.logo {
			position: absolute;
			right: 0;
			bottom: calc(100% + var(--spazio));
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.menu:not([hidden]) {
			animation: none;
		}
		svg {
			transition: none;
		}
		.anteprima {
			display: none;
		}
	}
</style>
