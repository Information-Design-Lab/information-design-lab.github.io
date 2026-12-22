import { error } from '@sveltejs/kit';
import { caricaCorsi, riassunto, scheda, stessiStudenti } from '$lib/server/contenuti';

export async function load({ params }) {
	const corsi = await caricaCorsi();
	const corso = corsi.find((c) => c.slug === params.slug);
	const indice = corso?.progetti.findIndex((p) => p.slug === params.progetto) ?? -1;
	if (indice < 0) error(404, 'Progetto non trovato');

	const progetto = corso.progetti[indice];
	const vicino = (i) => (corso.progetti[i] ? scheda(corso.progetti[i]) : null);

	return {
		corso: { titolo: corso.titolo, anno: corso.anno, slug: corso.slug, colore: corso.colore },
		progetto: { ...scheda(progetto), testo: progetto.testo, parti: progetto.parti },
		// In the courses where the group is the project, its text is already the main one.
		nota: corso.tipo === 'progetto' ? null : corso.note.find((n) => n.id === progetto.gruppo),
		altri: stessiStudenti(corsi, progetto).map(scheda),
		precedente: vicino(indice - 1),
		successivo: vicino(indice + 1),
		meta: {
			titolo: progetto.titolo,
			descrizione: riassunto(progetto.testo.apertura),
			immagine: progetto.copertina?.src
		}
	};
}
