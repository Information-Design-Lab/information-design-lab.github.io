import { error, redirect } from '@sveltejs/kit';
import { base } from '$app/paths';
import { CHIAVI_MODULI } from '$lib/moduli';
import { caricaCorsi } from '$lib/server/contenuti';

// Groups no longer have a page: the old addresses lead to where their content is now.
export async function entries() {
	const slug = (await caricaCorsi()).flatMap((c) => c.gruppi.map((g) => g.slug));
	return [...new Set(slug)].filter(Boolean).map((slug) => ({ slug }));
}

export async function load({ params }) {
	// The oldest course first: a new group may have the same name as an old one.
	for (const corso of (await caricaCorsi()).toReversed()) {
		const gruppo = corso.gruppi.find((g) => g.slug === params.slug);
		if (!gruppo) continue;
		const pagina = `${base}/corsi/${corso.slug}`;
		if (gruppo.unito) redirect(308, `${pagina}/${gruppo.slug}`);
		const modulo = CHIAVI_MODULI[gruppo.modulo];
		redirect(308, modulo ? `${pagina}#${modulo}` : pagina);
	}
	error(404, 'Gruppo non trovato');
}
