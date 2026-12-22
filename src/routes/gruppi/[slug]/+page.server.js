import { error, redirect } from '@sveltejs/kit';
import { base } from '$app/paths';
import { CHIAVI_MODULI } from '$lib/moduli';
import { caricaCorsi } from '$lib/server/contenuti';

// Groups no longer have a page: the old addresses lead to where their content is now.
export async function entries() {
	const slug = (await caricaCorsi()).flatMap((c) => c.note.map((n) => n.slug));
	return [...new Set(slug)].filter(Boolean).map((slug) => ({ slug }));
}

export async function load({ params }) {
	// The oldest course first: a new group may have the same name as an old one.
	for (const corso of (await caricaCorsi()).toReversed()) {
		const nota = corso.note.find((n) => n.slug === params.slug);
		if (!nota) continue;
		const pagina = `${base}/corsi/${corso.slug}`;
		if (corso.tipo === 'progetto') redirect(308, `${pagina}/${nota.slug}`);
		redirect(308, `${pagina}#${CHIAVI_MODULI[nota.modulo] ?? nota.slug}`);
	}
	error(404, 'Gruppo non trovato');
}
