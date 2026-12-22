/** Black or white, whichever is easier to read on the given hex colour. */
export function inchiostro(hex) {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const v = parseInt(hex.slice(i, i + 2), 16) / 255;
		return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000' : '#fff';
}

export const stileCorso = (colore) => `--corso: ${colore}; --corso-testo: ${inchiostro(colore)}`;
