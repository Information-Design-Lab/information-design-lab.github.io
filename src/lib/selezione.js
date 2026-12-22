// The projects on the home page: a few, different every time the page is opened.
export const QUANTI = 12;

const CHIAVE = 'selezione';

function mescola(lista) {
	const out = [...lista];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

/** Chooses at random, with at least one project for each course. */
export function estrai(progetti) {
	const mescolati = mescola(progetti);
	const unoPerCorso = mescolati.filter(
		(p, i) => mescolati.findIndex((q) => q.corso === p.corso) === i
	);
	const altri = mescolati.filter((p) => !unoPerCorso.includes(p));
	return mescola([...unoPerCorso, ...altri].slice(0, QUANTI));
}

// The last choice is kept while the browser's tab is open, to find it again when going back.
let ultima = null;
export const precedente = () => ultima;

export function ricorda(scelti) {
	ultima = scelti;
	try {
		sessionStorage.setItem(CHIAVE, JSON.stringify(scelti.map((p) => p.percorso)));
	} catch {
		// Without storage, going back after leaving the site shows a new choice.
	}
	return scelti;
}

/** The last choice, also after leaving the site. Null when some of it is no longer there. */
export function ritrova(progetti) {
	if (ultima) return ultima;
	try {
		const percorsi = JSON.parse(sessionStorage.getItem(CHIAVE)) ?? [];
		const scelti = percorsi.map((v) => progetti.find((p) => p.percorso === v));
		return scelti.length && scelti.every(Boolean) ? scelti : null;
	} catch {
		return null;
	}
}
