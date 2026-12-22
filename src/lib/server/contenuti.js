import { dev } from '$app/environment';
import { client, urlFor, getVideoUrl } from '$lib/sanityClient';
import { getContenuti } from '$lib/sanityQueries';
import { CHIAVI_MODULI, NOMI_MODULI } from '$lib/moduli';
import { daStringa, pieni, slugify, testoDi } from './testo';

const LARGHEZZE = [400, 800, 1200, 1600, 2400];
// Projects whose usual cover is a logo, an empty screen or a work in progress:
// position, from 0, of the image to use instead.
const COPERTINE = { microbioma: 1, landsview: 3, ilcosmo: 2, 'tra-cielo-e-cemento': 3 };

// What a course shows, one page for each:
// - "progetti": its projects. This is what every course does unless told otherwise
// - "gruppi": its groups, each with the name and the text of the group and the images,
//   videos and links of all its projects
// The choice comes from the field "mostra" of the course in Sanity. For the courses
// that don't have it, it is made here, with the course's slug.
const MOSTRA = { tracce: 'gruppi' };
const mostraGruppi = (corso) => (corso.mostra || MOSTRA[corso.slug]) === 'gruppi';

// Projects that only have the name of their module as title, like those of 2023.
const TITOLI_GENERICI = ['data visualization', 'information design', 'information experience'];
const generico = (doc) => TITOLI_GENERICI.includes(doc.titolo.trim().toLowerCase());
const nomeDi = (doc) => (generico(doc) && NOMI_MODULI[doc.modulo]) || doc.titolo.trim();

const perNome = (a, b) =>
	(a ?? '').localeCompare(b ?? '', 'it', { sensitivity: 'base', numeric: true });
const persona = (s) => `${s.nome ?? ''} ${s.cognome ?? ''}`.replace(/\s+/g, ' ').trim();

// A student deleted in Sanity can still be in a list, as an empty entry.
const personeDi = (docs) =>
	docs.flatMap((d) => (d.studenti ?? []).filter(Boolean)).map((s) => [s._id, s]);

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
		piccola: url(240),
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
		// The name of this part, in a page that joins more projects.
		nome: nomeDi(doc),
		modulo: doc.modulo ?? null,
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
		.sort((a, b) => (a.modulo ?? '').localeCompare(b.modulo ?? ''));
	const studenti = new Map(personeDi(docs));
	const copertina = parti.findLast((p) => p.principale)?.principale ?? parti[0].immagini[0] ?? null;
	return {
		titolo,
		slug,
		corso: corso.slug,
		gruppo: gruppo._id,
		anno: corso.anno,
		moduli: [...new Set(parti.map((p) => p.modulo).filter(Boolean))],
		archivio: archivio ? { nome: gruppo.nome, slug: gruppo.slug } : null,
		tipologia: [...new Set(parti.map((p) => p.tipologia).filter(Boolean))].join(', '),
		studenti: [...studenti.values()].sort((a, b) => perNome(a.cognome, b.cognome)),
		copertina,
		testo,
		parti
	};
}

/**
 * What a group stands for, in a course that shows its projects:
 * - "modulo": the group is one of the course's modules
 * - "archivio": the group is the archive its projects start from
 */
function tipoGruppi(gruppi) {
	const moduli = gruppi.map((g) => new Set(g.progetti.map((p) => p.modulo)));
	const unici = new Set(moduli.flatMap((m) => [...m]));
	if (moduli.every((m) => m.size === 1) && unici.size === gruppi.length) return 'modulo';
	return 'archivio';
}

/** Gives every project of a course its own address, even when some share the title. */
function assegnaSlug(progetti) {
	const uguali = (slug) => progetti.filter((p) => p.slug === slug);
	const ripetuti = progetti.filter((p) => uguali(p.slug).length > 1);
	ripetuti.forEach((p) => (p.slug += `-${CHIAVI_MODULI[p.moduli[0]] ?? 'progetto'}`));
	for (const p of ripetuti) {
		const base = p.slug;
		for (let n = 2; uguali(p.slug).length > 1; n++) p.slug = `${base}-${n}`;
	}
}

function preparaCorso(doc) {
	const gruppi = doc.gruppi
		.map((g) => ({
			...g,
			nome: g.nome?.trim() ?? '',
			slug: g.slug || slugify(g.nome ?? ''),
			// A project without a title is still being written.
			progetti: g.progetti.filter((p) => p.titolo?.trim())
		}))
		.filter((g) => g.progetti.length > 0);
	// "progetto" means that each group is shown as one project.
	const tipo = mostraGruppi(doc) ? 'progetto' : tipoGruppi(gruppi);
	const corso = { titolo: doc.titolo, anno: doc.anno, slug: doc.slug || slugify(doc.titolo) };

	const progetti = gruppi.flatMap((gruppo) => {
		if (tipo === 'progetto') {
			return creaProgetto({
				titolo: gruppo.nome,
				slug: gruppo.slug,
				docs: gruppo.progetti,
				corso,
				gruppo,
				testo: pieni(gruppo.descrizione)
			});
		}
		return gruppo.progetti.map((d) => {
			// Without a title of its own, a project takes the name of its group too.
			const titolo = generico(d) ? `${gruppo.nome}, ${nomeDi(d)}` : nomeDi(d);
			return creaProgetto({
				titolo,
				slug: (!generico(d) && d.slug) || slugify(titolo),
				docs: [d],
				corso,
				gruppo,
				archivio: tipo === 'archivio',
				testo: daStringa(d.descrizione)
			});
		});
	});
	assegnaSlug(progetti);

	progetti.sort((a, b) => perNome(a.titolo, b.titolo));

	const note = gruppi.map((g) => ({
		id: g._id,
		slug: g.slug,
		nome: g.nome,
		modulo: tipo === 'modulo' ? g.progetti[0].modulo : null,
		testo: pieni(g.descrizione)
	}));

	const studenti = new Map(personeDi(gruppi));
	return {
		...corso,
		tipo,
		descrizione: pieni(doc.descrizione),
		note,
		studenti: [...studenti.values()].sort((a, b) => perNome(a.cognome, b.cognome)).map(persona),
		progetti
	};
}

let cache;
export function caricaCorsi() {
	// While building, all pages share one request. In dev, every reload is fresh.
	if (dev || !cache) {
		cache = client
			.fetch(getContenuti())
			.then((corsi) => corsi.filter((c) => c.titolo).map(preparaCorso));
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

export const riassunto = (blocks) => {
	const t = blocks.map(testoDi).join(' ').trim();
	return t.length > 200 ? `${t.slice(0, 197).replace(/\s+\S*$/, '')}…` : t;
};
