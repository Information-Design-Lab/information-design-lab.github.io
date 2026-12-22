import { caricaCorsi, scheda } from '$lib/server/contenuti';
import { caricaHome } from '$lib/server/home';

export async function load() {
	const [{ breve }, corsi] = await Promise.all([caricaHome(), caricaCorsi()]);
	const progetti = corsi.flatMap((c) => c.progetti.map((p) => ({ ...scheda(p), corso: c.slug })));
	return {
		breve,
		totale: progetti.length,
		// All those with a picture: the page shows a few, chosen in the visitor's browser.
		progetti: progetti.filter((p) => p.copertina)
	};
}
