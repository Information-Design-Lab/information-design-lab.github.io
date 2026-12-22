import { error } from '@sveltejs/kit';
import { caricaCorsi, riassunto, scheda } from '$lib/server/contenuti';

export async function load({ params }) {
	const corsi = await caricaCorsi();
	const corso = corsi.find((c) => c.slug === params.slug);
	const indice = corso?.progetti.findIndex((p) => p.slug === params.progetto) ?? -1;
	if (indice < 0) error(404, 'Progetto non trovato');

	const progetto = corso.progetti[indice];
	const vicino = (i) => (corso.progetti[i] ? scheda(corso.progetti[i]) : null);

	return {
		corso: { titolo: corso.titolo, anno: corso.anno, slug: corso.slug },
		progetto: {
			...scheda(progetto),
			tipologia: progetto.tipologia,
			gruppo: progetto.gruppo,
			parti: progetto.parti
		},
		precedente: vicino(indice - 1),
		successivo: vicino(indice + 1),
		meta: {
			titolo: progetto.titolo,
			descrizione: riassunto(progetto.parti.flatMap((p) => p.descrizione)),
			immagine: progetto.copertina?.src
		}
	};
}
