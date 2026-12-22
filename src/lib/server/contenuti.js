import { dev } from '$app/environment';
import { client, urlFor, getVideoUrl } from '$lib/sanityClient';
import { getContenuti } from '$lib/sanityQueries';
import { CHIAVI_MODULI } from '$lib/moduli';
import { conApertura, daStringa, separa, slugify, testoDi } from './testo';

const LARGHEZZE = [400, 800, 1200, 1600, 2400];
// Projects whose usual cover is a logo, an empty screen or a work in progress:
// position, from 0, of the image to use instead.
const COPERTINE = { microbioma: 1, landsview: 3, ilcosmo: 2, 'tra-cielo-e-cemento': 3 };

// In some courses the group is the team's project, and its documents in Sanity
// only have the name of the module as title.
const TITOLI_GENERICI = ['data visualization', 'information design', 'information experience'];

const perNome = (a, b) => a.localeCompare(b, 'it', { sensitivity: 'base', numeric: true });
const persona = (s) => `${s.nome} ${s.cognome}`.replace(/\s+/g, ' ').trim();

function preparaImmagine(immagine, alt) {
	if (!immagine?.asset) return null;
	const { width = 1600, height = 1600 } = immagine.dimensioni ?? {};
	const { left = 0, right = 0, top = 0, bottom = 0 } = immagine.crop ?? {};
	const w = Math.round(width * (1 - left - right));
	const h = Math.round(height * (1 - top - bottom));
	const url = (n) => urlFor(immagine).width(n).fit('max').auto('format').quality(80).url();
	const misure = [...LARGHEZZE.filter((n) => n < w), Math.min(w, 2400)];
	return {
		src: url(Math.min(w, 1200)),
		srcset: [...new Set(misure)].map((n) => `${url(n)} ${n}w`).join(', '),
		w,
		h,
		alt
	};
}

const orizzontale = (i) => i.w / i.h >= 1.3 && i.w >= 1000;

function preparaLink(url) {
	if (!url) return null;
	return { url, etichetta: /instagram\.com/.test(url) ? 'Vedi su Instagram' : 'Apri il progetto' };
}

/** One module's worth of material: images, video and link of a Sanity project. */
function preparaParte(doc, titolo, slug) {
	const immagini = (doc.immagini ?? [])
		.map((img, i) => preparaImmagine(img, `${titolo}, immagine ${i + 1}`))
		.filter(Boolean);
	const scelta = immagini[COPERTINE[slug]];
	if (scelta) immagini.sort((a, b) => (b === scelta) - (a === scelta));
	// For installations the wide picture is the last one, for the others the first.
	const larghe = immagini.filter(orizzontale);
	const abituale = doc.modulo === 'experience' ? larghe.at(-1) : larghe[0];
	const principale = (scelta ? larghe.find((i) => i === scelta) : abituale) ?? null;
	return {
		modulo: doc.modulo,
		tipologia: doc.tipologia?.trim() ?? null,
		descrizione: daStringa(doc.descrizione),
		principale,
		immagini: immagini.filter((i) => i !== principale),
		video: getVideoUrl(doc.video),
		link: preparaLink(doc.link)
	};
}

function creaProgetto({ titolo, slug, docs, corso, gruppo, archivio, testo }) {
	const parti = docs
		.map((d) => preparaParte(d, titolo, slug))
		.sort((a, b) => a.modulo.localeCompare(b.modulo));
	const studenti = new Map(docs.flatMap((d) => d.studenti ?? []).map((s) => [s._id, s]));
	const copertina = parti.findLast((p) => p.principale)?.principale ?? parti[0].immagini[0] ?? null;
	return {
		titolo,
		slug,
		corso: corso.slug,
		gruppo: gruppo._id,
		anno: corso.anno,
		moduli: parti.map((p) => p.modulo),
		archivio: archivio ? { nome: gruppo.nome, slug: gruppo.slug } : null,
		tipologia: [...new Set(parti.map((p) => p.tipologia).filter(Boolean))].join(', '),
		studenti: [...studenti.values()].sort((a, b) => perNome(a.cognome, b.cognome)),
		copertina,
		testo,
		parti
	};
}

/**
 * What a group stands for changes from course to course:
 * - "progetto": the group is a team, and its documents are the parts of one project
 * - "modulo": the group is one of the course's modules
 * - "archivio": the group is the archive its projects start from
 */
function tipoGruppi(gruppi) {
	const docs = gruppi.flatMap((g) => g.progetti);
	if (docs.every((d) => TITOLI_GENERICI.includes(d.titolo?.trim().toLowerCase())))
		return 'progetto';
	const moduli = gruppi.map((g) => new Set(g.progetti.map((p) => p.modulo)));
	const unici = new Set(moduli.flatMap((m) => [...m]));
	if (moduli.every((m) => m.size === 1) && unici.size === gruppi.length) return 'modulo';
	return 'archivio';
}

/** Gives every project of a course its own address, even when two share the title. */
function assegnaSlug(progetti) {
	const conta = Map.groupBy(progetti, (p) => p.slug);
	for (const [slug, uguali] of conta) {
		if (uguali.length === 1) continue;
		uguali.forEach((p) => (p.slug = `${slug}-${CHIAVI_MODULI[p.moduli[0]]}`));
		if (new Set(uguali.map((p) => p.slug)).size < uguali.length)
			throw new Error(`Più progetti con lo stesso indirizzo: ${slug}`);
	}
}

function preparaCorso(doc) {
	const gruppi = doc.gruppi.filter((g) => g.progetti.length > 0);
	const tipo = tipoGruppi(gruppi);
	const corso = { titolo: doc.titolo, anno: doc.anno, slug: doc.slug, colore: `#${doc.colore}` };

	const progetti = gruppi.flatMap((gruppo) => {
		if (tipo === 'progetto') {
			return creaProgetto({
				titolo: gruppo.nome,
				slug: gruppo.slug,
				docs: gruppo.progetti,
				corso,
				gruppo,
				testo: conApertura(separa(gruppo.descrizione).testo)
			});
		}
		return gruppo.progetti.map((d) =>
			creaProgetto({
				titolo: d.titolo.trim(),
				slug: d.slug || slugify(d.titolo),
				docs: [d],
				corso,
				gruppo,
				archivio: tipo === 'archivio',
				testo: conApertura(daStringa(d.descrizione))
			})
		);
	});
	assegnaSlug(progetti);

	progetti.sort((a, b) => perNome(a.titolo, b.titolo));

	const { testo, grazie } = separa(doc.descrizione);
	const giaRingraziati = grazie.map(testoDi);
	const note = gruppi.map((g) => {
		const parti = separa(g.descrizione);
		return {
			id: g._id,
			slug: g.slug,
			nome: g.nome,
			modulo: tipo === 'modulo' ? g.progetti[0].modulo : null,
			testo: parti.testo,
			crediti: parti.crediti,
			// The course page already shows the course's own thanks.
			grazie: parti.grazie.filter((b) => !giaRingraziati.includes(testoDi(b)))
		};
	});

	const studenti = new Map(gruppi.flatMap((g) => g.studenti ?? []).map((s) => [s._id, s]));
	return {
		...corso,
		tipo,
		descrizione: conApertura(testo),
		grazie,
		note,
		studenti: [...studenti.values()].sort((a, b) => perNome(a.cognome, b.cognome)).map(persona),
		progetti
	};
}

let cache;
export function caricaCorsi() {
	// While building, all pages share one request. In dev, every reload is fresh.
	if (dev || !cache) {
		cache = client.fetch(getContenuti()).then((corsi) => corsi.map(preparaCorso));
	}
	return cache;
}

/** The part of a project that a card needs. */
export const scheda = (p) => ({
	titolo: p.titolo,
	percorso: `/corsi/${p.corso}/${p.slug}`,
	anno: p.anno,
	moduli: p.moduli,
	archivio: p.archivio,
	tipologia: p.tipologia,
	studenti: p.studenti.map(persona),
	copertina: p.copertina
});

export const stessiStudenti = (corsi, progetto) => {
	const ids = new Set(progetto.studenti.map((s) => s._id));
	return corsi
		.flatMap((c) => c.progetti)
		.filter((p) => p !== progetto && p.studenti.some((s) => ids.has(s._id)));
};

export const riassunto = (blocks) => {
	const t = blocks.map(testoDi).join(' ').trim();
	return t.length > 200 ? `${t.slice(0, 197).replace(/\s+\S*$/, '')}…` : t;
};
