<script>
	import { afterNavigate, replaceState } from '$app/navigation';
	import { stileCorso } from '$lib/colore';
	import { CHIAVI_MODULI, NOMI_MODULI } from '$lib/moduli';
	import Crediti from '$lib/components/Crediti.svelte';
	import Filtro from '$lib/components/Filtro.svelte';
	import SchedaProgetto from '$lib/components/SchedaProgetto.svelte';

	const { data } = $props();

	let modulo = $state(null);
	let corso = $state(null);

	const conModulo = (p, id) => !id || p.moduli.includes(id);
	const conCorso = (p, slug) => !slug || p.corso.slug === slug;
	const conta = (m, c) => data.progetti.filter((p) => conModulo(p, m) && conCorso(p, c)).length;

	const visibili = $derived(
		data.progetti.filter((p) => conModulo(p, modulo) && conCorso(p, corso))
	);
	// Each filter counts the projects it would show together with the other one.
	const moduli = $derived(
		Object.entries(NOMI_MODULI).map(([id, testo]) => ({ id, testo, quanti: conta(id, corso) }))
	);
	const corsi = $derived(
		data.corsi.map((c) => ({
			id: c.slug,
			testo: c.titolo,
			quanti: conta(modulo, c.slug),
			stile: stileCorso(c.colore)
		}))
	);

	// The filters are kept in the address, so they can be linked to and survive going back.
	afterNavigate(() => {
		const parametri = new URLSearchParams(location.search);
		const chiave = parametri.get('modulo');
		modulo = Object.keys(CHIAVI_MODULI).find((id) => CHIAVI_MODULI[id] === chiave) ?? null;
		corso = data.corsi.find((c) => c.slug === parametri.get('corso'))?.slug ?? null;
	});

	function filtra(nuovo) {
		if ('modulo' in nuovo) modulo = nuovo.modulo;
		if ('corso' in nuovo) corso = nuovo.corso;
		const parametri = new URLSearchParams();
		if (modulo) parametri.set('modulo', CHIAVI_MODULI[modulo]);
		if (corso) parametri.set('corso', corso);
		replaceState(parametri.size ? `?${parametri}` : location.pathname, {});
	}
</script>

<div class="pagina" style={stileCorso('#ffffff')}>
	<main>
		<h1 class="titolone">Progetti</h1>
		<div class="filtri">
			<Filtro
				nome="modulo"
				tutti={conta(null, corso)}
				opzioni={moduli}
				scelta={modulo}
				scegli={(id) => filtra({ modulo: id })}
			/>
			<Filtro
				nome="corso"
				tutti={conta(modulo, null)}
				opzioni={corsi}
				scelta={corso}
				scegli={(id) => filtra({ corso: id })}
			/>
		</div>
		<div class="griglia">
			{#each visibili as progetto (progetto.percorso)}
				<SchedaProgetto {progetto} livello="h2" />
			{/each}
		</div>
	</main>

	<Crediti testo={data.crediti} />
</div>

<style>
	main {
		padding: 40px var(--margine) 72px;
	}
	.filtri {
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin: 40px 0 48px;
	}
	/* The two rows of buttons start at the same point. */
	.filtri :global(.nome) {
		min-width: 56px;
	}
	.griglia {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr));
		gap: 48px 24px;
	}
	@media (max-width: 640px) {
		main {
			padding-top: 24px;
			padding-bottom: 48px;
		}
		.filtri {
			gap: 16px;
			margin: 24px 0 32px;
		}
		.griglia {
			row-gap: 24px;
		}
	}
</style>
