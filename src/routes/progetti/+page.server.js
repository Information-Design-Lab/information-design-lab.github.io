import { caricaCorsi, scheda } from '$lib/server/contenuti';

export async function load() {
	const corsi = await caricaCorsi();
	return {
		corsi: corsi.map(({ titolo, slug }) => ({ titolo, slug })),
		// The most recent course first. Here the card says the course instead of the archive.
		progetti: corsi.flatMap(({ titolo, slug, progetti }) =>
			progetti.map((p) => ({ ...scheda(p), corso: { titolo, slug } }))
		),
		meta: {
			titolo: 'Progetti',
			descrizione: 'Tutti i progetti degli studenti del laboratorio di Information Design.'
		}
	};
}
