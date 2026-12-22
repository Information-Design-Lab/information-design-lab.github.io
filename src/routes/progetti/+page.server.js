import { caricaCorsi, perNome, persona, scheda } from '$lib/server/contenuti';
import { slugify } from '$lib/testo';

const chiave = (studente) => slugify(persona(studente));

export async function load() {
	const corsi = await caricaCorsi();
	// The same student can be in more courses. By surname, like the other lists.
	const studenti = new Map(
		corsi.flatMap((c) => c.progetti.flatMap((p) => p.studenti)).map((s) => [chiave(s), s])
	);
	return {
		corsi: corsi.map(({ titolo, slug }) => ({ titolo, slug })),
		studenti: [...studenti]
			.sort(([, a], [, b]) => perNome(a.cognome, b.cognome) || perNome(a.nome, b.nome))
			.map(([id, s]) => ({ id, testo: persona(s) })),
		// The most recent course first.
		progetti: corsi.flatMap(({ titolo, slug, progetti }) =>
			progetti.map((p) => ({
				...scheda(p),
				corso: { titolo, slug },
				chiavi: p.studenti.map(chiave)
			}))
		),
		meta: {
			titolo: 'Progetti',
			descrizione: 'Tutti i progetti degli studenti del laboratorio di Information Design.'
		}
	};
}
