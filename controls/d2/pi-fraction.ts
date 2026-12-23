/**
 * @project-metadata
 * @path ./controls/d2/pi-fraction.ts
 * @module controls/d2/pi-fraction
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Kąt jako współczynnik przy π zapisany ułamkiem zwykłym: [licznik, mianownik].
 */

/**
 * Kąt jako ułamek zwykły przy π: `[1, 12]` to π/12, `[3, 2]` to 3π/2.
 * Ułamek jest zawsze skrócony, mianownik dodatni, a kąt sprowadzony do [0, 2π).
 *
 * @module
 */

/** Kąt: [licznik, mianownik] współczynnika przy π. */
export type PiFraction = readonly [ num: number, den: number ];

const gcd = ( a: number, b: number ): number => b === 0 ? Math.abs( a ) : gcd( b, a % b );

/** Skraca ułamek i sprowadza kąt do [0, 2π). */
export function piFraction( num: number, den: number ): PiFraction {
	if ( !Number.isInteger( num ) || !Number.isInteger( den ) || den === 0 ) {
		throw new RangeError( `kąt ${num}/${den}·π: licznik i mianownik muszą być liczbami całkowitymi, mianownik różny od 0` );
	}
	const sign = den < 0 ? -1 : 1;
	const full = 2 * Math.abs( den );
	const n = ( ( sign * num ) % full + full ) % full; // [0, 2π)
	const d = gcd( n, Math.abs( den ) ) || 1;
	return [ n / d, Math.abs( den ) / d ];
}

/** Suma dwóch kątów. */
export function addPi( [ an, ad ]: PiFraction, [ bn, bd ]: PiFraction ): PiFraction {
	return piFraction( an * bd + bn * ad, ad * bd );
}

/** Kąt w radianach (do rysowania). */
export function piRadians( [ num, den ]: PiFraction ): number {
	return num * Math.PI / den;
}

/** Zapis kąta, np. "0", "π/12", "3π/2". */
export function piText( [ num, den ]: PiFraction ): string {
	if ( num === 0 ) return "0";
	return `${num === 1 ? "" : num}π${den === 1 ? "" : `/${den}`}`;
}
