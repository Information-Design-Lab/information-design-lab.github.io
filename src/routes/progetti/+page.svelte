<script>
	import { afterNavigate, replaceState } from '$app/navigation';
	import { CHIAVI_MODULI, NOMI_MODULI } from '$lib/moduli';
	import FiltroMenu from '$lib/components/FiltroMenu.svelte';
	import SchedaProgetto from '$lib/components/SchedaProgetto.svelte';

	const { data } = $props();

	const NESSUNA = { modulo: null, corso: null, studente: null };
	let scelte = $state.raw(NESSUNA);

	const filtra = ({ modulo, corso, studente }) =>
		data.progetti.filter(
			(p) =>
				(!modulo || p.moduli.includes(modulo)) &&
				(!corso || p.corso.slug === corso) &&
				(!studente || p.chiavi.includes(studente))
		);
	const visibili = $derived(filtra(scelte));

	const voci = $derived({
		modulo: Object.entries(NOMI_MODULI).map(([id, testo]) => ({ id, testo })),
		corso: data.corsi.map((c) => ({ id: c.slug, testo: c.titolo })),
		studente: data.studenti
	});
	// Each filter counts the projects it would show together with the others.
	const filtri = $derived(
		Object.entries(voci).map(([nome, opzioni]) => {
			const conta = (id) => filtra({ ...scelte, [nome]: id }).length;
			return {
				nome,
				tutti: conta(null),
				opzioni: opzioni.map((o) => ({ ...o, quanti: conta(o.id) }))
			};
		})
	);

	// The filters are kept in the address, so they can be linked to and survive going back.
	afterNavigate(() => {
		const parametri = new URLSearchParams(location.search);
		const trova = (nome, chiave = (id) => id) =>
			voci[nome].find(({ id }) => chiave(id) === parametri.get(nome))?.id ?? null;
		const lette = {
			modulo: trova('modulo', (id) => CHIAVI_MODULI[id]),
			corso: trova('corso'),
			studente: trova('studente')
		};
		// An old address may ask for projects that are no longer there.
		scelte = filtra(lette).length ? lette : NESSUNA;
	});

	function scegli(nome, id) {
		scelte = { ...scelte, [nome]: id };
		const parametri = new URLSearchParams();
		for (const [nome, id] of Object.entries(scelte)) {
			if (id) parametri.set(nome, nome === 'modulo' ? CHIAVI_MODULI[id] : id);
		}
		replaceState(parametri.size ? `?${parametri}` : location.pathname, {});
	}
</script>

<main class="respiro">
	<div class="griglia testata">
		<h1 class="pillola">Progetti <span class="spento">{visibili.length}</span></h1>
		{#each filtri as { nome, tutti, opzioni } (nome)}
			<FiltroMenu
				{nome}
				{tutti}
				{opzioni}
				scelta={scelte[nome]}
				scegli={(id) => scegli(nome, id)}
			/>
		{/each}
	</div>
	<div class="griglia">
		{#each visibili as progetto, i (progetto.percorso)}
			<SchedaProgetto {progetto} livello="h2" eager={i < 4} />
		{/each}
	</div>
</main>

<style>
	.testata {
		margin-bottom: var(--spazio);
	}
</style>
