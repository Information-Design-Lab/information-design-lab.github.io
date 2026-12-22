import { caricaCorsi, scheda } from '$lib/server/contenuti';
import { caricaHome } from '$lib/server/home';

export async function load() {
	const [corsi, { crediti }] = await Promise.all([caricaCorsi(), caricaHome()]);
	return {
		corsi: corsi.map(({ titolo, slug, colore }) => ({ titolo, slug, colore })),
		// The most recent course first. Here the card says the course instead of the archive.
		progetti: corsi.flatMap(({ titolo, slug, colore, progetti }) =>
			progetti.map((p) => ({ ...scheda(p), archivio: null, corso: { titolo, slug, colore } }))
		),
		crediti,
		meta: {
			titolo: 'Progetti',
			descrizione: 'Tutti i progetti degli studenti del laboratorio di Information Design.'
		}
	};
}
