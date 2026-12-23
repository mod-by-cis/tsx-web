/**
 * @project-metadata
 * @path ./core/routes/guidebar.tsx
 * @module core/routes/guidebar
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Nawigacja (guidebar): RoutesGuide, drzewo stron, belki nawigacji i przełącznik motywu.
 */

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

/**
 * Nawigacja (guidebar): miejsce strony w pasku nawigacji, sprawdzane przez kompilator.
 *
 * Strona eksportuje `guide`; silnik buduje z tych eksportów nawigację każdej strony.
 *
 * ```tsx
 * import { RoutesGuide } from "@cis/tsx-web/routes/guidebar";
 *
 * export const guide = RoutesGuide( { pos: "A1", name: "Wzory", tag: "1.1" } );
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Nawigacja-RoutesGuide | Nawigacja RoutesGuide} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Navigation-RoutesGuide | Navigation RoutesGuide} (EN)
 *
 * @module
 */
import { Fragment, h } from "../preact/bridge.ts";
import type { VNode } from "../preact/types.ts";
import { THEME_TOGGLE_ATTR } from "../page/theme-mode.ts";
import type { GuideBarAxis } from "../config/project.ts";

/**
 * Nawigacja (guidebar) każdej strony, budowana automatycznie z eksportów `guide` w plikach web/routes/…/index.tsx.
 *
 *   export const guide = RoutesGuide( { pos: "B1", name: "O LOCI", tag: "1.5" } );
 *
 *   pos  — miejsce w nawigacji (wymagane). Człony to ciągi znaków jednego rodzaju: wielkie litery,
 *          potem na zmianę cyfry i małe litery: "A1a2a3" → A › 1 › a › 2 › a › 3, "A12" → A › 12.
 *          Wspólny początek grupuje: "B1" i "B2" leżą w grupie "B".
 *   name — wyświetlana nazwa; bez niej adres strony.
 *   tag  — kod rozdziału przed nazwą, dowolny napis: "1.5" → "1.5:. O LOCI", "A-sub" → "A-sub:. O LOCI";
 *          kod zakończony kropką sam oddziela nazwę: "0." → "0. Start".
 *
 * Strona bez `guide` działa, ale w nawigacji jej nie ma. Grupa bez własnej strony (są "B1", nie ma "B")
 * nie ma linku; jej napis to pozycja. Każdy poziom to osobna belka pod spodem; serwer otwiera
 * gałąź bieżącej strony, a mały skrypt przełącza belki po kliknięciu grupy bez linku.
 */

// ——— typy: pozycja i numer sprawdzane przez kompilator ———

/** Wielka litera A–Z. */
export type Upper =
	| "A"
	| "B"
	| "C"
	| "D"
	| "E"
	| "F"
	| "G"
	| "H"
	| "I"
	| "J"
	| "K"
	| "L"
	| "M"
	| "N"
	| "O"
	| "P"
	| "Q"
	| "R"
	| "S"
	| "T"
	| "U"
	| "V"
	| "W"
	| "X"
	| "Y"
	| "Z";
/** Mała litera a–z. */
export type Lower = Lowercase<Upper>;
/** Cyfra 0–9. */
export type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

/** Reszta pozycji po pierwszej wielkiej literze; `T` — rodzaj bieżącego ciągu: W (wielkie), C (cyfry), M (małe). */
export type PositionRest<S extends string, T extends "W" | "C" | "M"> = S extends "" ? true
	: S extends `${infer Z}${infer R}` ? Z extends Upper ? T extends "W" ? PositionRest<R, "W"> : false
		: Z extends Digit ? PositionRest<R, "C">
		: Z extends Lower ? T extends "W" ? false : PositionRest<R, "M">
		: false
	: false;

/** `S`, jeśli to poprawna pozycja; inaczej opis błędu, który kompilator pokaże przy `pos`. */
export type Position<S extends string> = S extends `${Upper}${infer R}` ? PositionRest<R, "W"> extends true ? S : PositionError : PositionError;
/** Komunikat błędu `pos`, który kompilator pokazuje zamiast typu. */
export type PositionError = "❌ pos: wielkie litery, potem na zmianę cyfry i małe litery, np. A, B1, A1a2a3";

/** Miejsce strony w nawigacji (to, co eksportuje index.tsx jako `guide`). */
export interface RoutesGuide {
	/** miejsce w nawigacji: wielkie litery, potem na zmianę cyfry i małe litery, np. "A", "B1", "A1a2" */
	readonly pos: string;
	/** napis w nawigacji; domyślnie adres strony */
	readonly name?: string;
	/** kod rozdziału przed napisem, dowolny napis, np. "1.5", "0.", "A-sub" */
	readonly tag?: string;
}

/**
 * Miejsce strony w nawigacji, ze sprawdzeniem `pos` przez kompilator (`tag` to dowolny kod rozdziału):
 *   export const guide = RoutesGuide( { pos: "A", name: "Wzory", tag: "1.0" } );
 */
export function RoutesGuide<const P extends string>( guide: { pos: Position<P>; name?: string; tag?: string } ): RoutesGuide {
	return guide;
}

/** Nazwa grupy, która nie jest stroną (to, co eksportuje _cluster.ts jako `cluster`). */
export interface RoutesCluster {
	/** pozycja grupy w nawigacji, np. "B" — ta sama, od której zaczynają się `pos` jej stron ("B1", "B2") */
	readonly pos: string;
	/** napis grupy w nawigacji zamiast samej pozycji */
	readonly name: string;
	/** kod rozdziału przed napisem, dowolny napis, np. "2", "B.", "A-sub" */
	readonly tag?: string;
}

/**
 * Nazwa grupy bez własnej strony, ze sprawdzeniem `pos` przez kompilator (`tag` to dowolny kod rozdziału). Plik `_cluster.ts` w dowolnym folderze web/routes/:
 *   export const cluster = RoutesCluster( { pos: "B", name: "Elementy", tag: "2" } );
 * Grupa zostaje bez linku. Grupa ze stroną na tej pozycji bierze napis z `guide` strony, więc `cluster` dla niej to błąd.
 */
export function RoutesCluster<const P extends string>( cluster: { pos: Position<P>; name: string; tag?: string } ): RoutesCluster {
	return cluster;
}

// ——— drzewo nawigacji (raz, przy starcie serwera) ———

/** Węzeł nawigacji: pozycja, strona [adres, napis] (grupa bez strony jej nie ma) i dzieci w kolejności pozycji. */
export interface GuideNode {
	/** pozycja węzła, np. "A1" */
	readonly pos: string;
	/** strona na tej pozycji: [adres, napis]; grupa bez własnej strony jej nie ma */
	page?: readonly [ address: string, label: string ];
	/** napis grupy bez strony z _cluster.ts (z numerem `tag`); bez niego grupa pokazuje pozycję */
	cluster?: string;
	/** węzły o jeden poziom głębiej */
	readonly children: GuideNode[];
}

/** Nawigacja całego serwisu: korzeń, węzeł każdej strony z `guide` i adresy wszystkich stron (do rozpoznania 404). */
export interface SiteGuide {
	/** korzeń drzewa (pozycja "") */
	readonly root: GuideNode;
	/** węzeł strony według jej adresu */
	readonly byAddress: ReadonlyMap<string, GuideNode>;
	/** adresy wszystkich stron, także tych bez `guide` */
	readonly pages: ReadonlySet<string>;
}

const POSITION_PATTERN = /^[A-Z]+(?:[0-9]+[a-z]+)*[0-9]*$/;

/** Napis z kodem rozdziału (dowolnym): "1.5" + "O LOCI" → "1.5:. O LOCI"; kod zakończony kropką sam oddziela napis: "0." + "Start" → "0. Start". */
const tagged = ( tag: string | undefined, text: string ): string => tag === undefined ? text : tag.endsWith( "." ) ? `${tag} ${text}` : `${tag}:. ${text}`;
const SEGMENT = /[A-Z]+|[0-9]+|[a-z]+/g;

/** Człony pozycji: "A12b" → ["A", "12", "b"]. */
const segments = ( pos: string ): string[] => pos.match( SEGMENT ) ?? [];

/** Kolejność rodzeństwa: cyfry liczbowo (2 przed 10), litery alfabetycznie. */
function compare( a: GuideNode, b: GuideNode ): number {
	const [ x = "", y = "" ] = [ segments( a.pos ).at( -1 ), segments( b.pos ).at( -1 ) ];
	return /^[0-9]/.test( x ) && /^[0-9]/.test( y ) ? Number( x ) - Number( y ) : x < y ? -1 : x > y ? 1 : 0;
}

/**
 * Drzewo nawigacji z wpisów [adres, guide, plik] stron. Błędy zatrzymują serwer przy starcie:
 * zła pozycja (gdy ktoś ominął `RoutesGuide`) i dwie strony na tej samej pozycji.
 * Z `warn` (w dev, gdy `warn-only` ma "guide") błąd nie zatrzymuje startu: trafia do `warn`, a strony nie ma w nawigacji.
 * `clusters`: [cluster, plik] z plików _cluster.ts — nazwy grup bez stron; błąd to zła pozycja, dwie nazwy jednej
 * grupy, nazwa grupy, która ma stronę, i nazwa grupy bez żadnej strony pod nią.
 */
export function buildSiteGuide(
	entries: readonly (readonly [ address: string, guide: RoutesGuide, file: string ])[],
	allAddresses: readonly string[],
	warn?: ( message: string ) => void,
	clusters: readonly (readonly [ cluster: RoutesCluster, file: string ])[] = [],
): SiteGuide {
	const root: GuideNode = { pos: "", children: [] };
	const nodes = new Map<string, GuideNode>( [ [ "", root ] ] );
	const files = new Map<string, string>();
	const byAddress = new Map<string, GuideNode>();
	/** Węzeł pozycji; brakujące grupy po drodze powstają same. */
	const nodeAt = ( pos: string ): GuideNode => {
		const existingNode = nodes.get( pos );
		if ( existingNode ) return existingNode;
		const c = segments( pos );
		const created: GuideNode = { pos, children: [] };
		nodeAt( c.slice( 0, -1 ).join( "" ) ).children.push( created );
		nodes.set( pos, created );
		return created;
	};
	for ( const [ address, { pos, name, tag }, file ] of entries ) {
		const previous = files.get( pos );
		const problem = !POSITION_PATTERN.test( pos )
			? `${file}: guide.pos "${pos}" — wielkie litery, potem na zmianę cyfry i małe litery, np. A, B1, A1a2a3`
			: previous !== undefined
			? `guide.pos "${pos}" jest w dwóch stronach: ${previous} i ${file}`
			: undefined;
		if ( problem !== undefined ) {
			if ( warn === undefined ) throw new Error( problem );
			warn( problem );
			continue;
		}
		files.set( pos, file );
		const w = nodeAt( pos );
		const labelText = name ?? address;
		w.page = [ address, tagged( tag, labelText ) ];
		byAddress.set( address, w );
	}
	const clusterFiles = new Map<string, string>();
	for ( const [ { pos, name, tag }, file ] of clusters ) {
		const previous = clusterFiles.get( pos );
		const node = nodes.get( pos );
		const problem = !POSITION_PATTERN.test( pos )
			? `${file}: cluster.pos "${pos}" — wielkie litery, potem na zmianę cyfry i małe litery, np. A, B1, A1a2a3`
			: previous !== undefined
			? `cluster.pos "${pos}" jest w dwóch plikach: ${previous} i ${file}`
			: node?.page !== undefined
			? `${file}: grupa "${pos}" ma stronę (${node.page[0]}) — napis bierze się z jej guide.name`
			: node === undefined || node.children.length === 0
			? `${file}: grupa "${pos}" nie ma żadnej strony pod sobą`
			: undefined;
		if ( problem !== undefined ) {
			if ( warn === undefined ) throw new Error( problem );
			warn( problem );
			continue;
		}
		clusterFiles.set( pos, file );
		node!.cluster = tagged( tag, name );
	}
	for ( const w of nodes.values() ) w.children.sort( compare );
	return { root, byAddress, pages: new Set( allAddresses ) };
}

// ——— widok ———

/** Pozycje od korzenia do `pos` włącznie: "A1a" → ["A", "A1", "A1a"]. */
function path( pos: string ): string[] {
	const c = segments( pos );
	return c.map( ( _, i ) => c.slice( 0, i + 1 ).join( "" ) );
}

/** Węzły z dziećmi, w głąb (rodzic przed dziećmi) — w tej kolejności belki stoją jedna pod drugą. */
function withChildren( w: GuideNode, depth: number ): (readonly [ nodeAt: GuideNode, depth: number ])[] {
	return w.children.length === 0 ? [] : [ [ w, depth ], ...w.children.flatMap( ( d ) => withChildren( d, depth + 1 ) ) ];
}

/** Dane paska nawigacji. */
export interface GuidebarShellProps {
	/** nawigacja całego serwisu */
	guide: SiteGuide;
	/** adres bieżącego żądania: strona otwiera swoją gałąź; adres spoza stron (404) zaznacza „?” */
	address: string;
	/** układ: "Row" — belki u góry (domyślnie), "Col" — kolumna z lewej otwierana przyciskiem (GuideBarAxis w ConfigTSXWEB.toml) */
	axis?: GuideBarAxis;
	/** przy "Col": kolumna przypięta na starcie (GuideBarColPinned w ConfigTSXWEB.toml); pinezka w kolumnie zmienia to w przeglądarce */
	pinned?: boolean;
}

/** Nawigacja w układzie z ConfigTSXWEB.toml: belki u góry ("Row") albo kolumna z lewej ("Col"). */
export function GuidebarShell( { guide, address, axis = "Row", pinned = false }: GuidebarShellProps ): VNode {
	return axis === "Col" ? <GuidebarColumn guide={guide} address={address} pinned={pinned} /> : <GuidebarRow guide={guide} address={address} />;
}

/** Nawigacja na górze strony: belka główna i belki otwartej gałęzi pod nią (data-sticky-bar="top" — patrz core/page/sticky-bars.ts). */
function GuidebarRow( { guide, address }: GuidebarShellProps ): VNode {
	const currentNode = guide.byAddress.get( address );
	const openPositions = new Set( currentNode ? path( currentNode.pos ) : [] );
	// belka główna jest zawsze (choćby z samym „?”), pod nią belki grup
	const bars = [ [ guide.root, 0 ] as const, ...guide.root.children.flatMap( ( d ) => withChildren( d, 1 ) ) ];
	/** Węzeł jest otwarty, gdy leży na ścieżce i ma pod sobą belkę. */
	const isOpen = ( w: GuideNode ) => openPositions.has( w.pos ) && w.children.length > 0;
	return (
		<>
			<nav class="guidebar" aria-label="Nawigacja po stronach" data-sticky-bar="top">
				{bars.map( ( [ bar, depth ] ) => (
					<div class="guidebar-bar" data-group={bar.pos} style={`--guidebar-depth: ${depth}`} hidden={depth > 0 && !openPositions.has( bar.pos )}>
						{depth === 0 && (
							<a href="/404" class="guidebar-sitemap" title="Mapa stron" aria-current={guide.pages.has( address ) ? undefined : "page"}>
								?
							</a>
						)}
						{bar.children.map( ( w ) =>
							w.page
								? (
									<a href={w.page[0]} data-pos={w.pos} class={isOpen( w ) ? "guidebar-open" : undefined} aria-current={w === currentNode ? "page" : undefined}>
										{w.page[1]}
									</a>
								)
								: (
									<button type="button" data-pos={w.pos} class={isOpen( w ) ? "guidebar-open" : undefined} aria-expanded={isOpen( w ) ? "true" : "false"}>
										{w.cluster ?? w.pos}
									</button>
								)
						)}
						{depth === 0 && <ThemeToggle />}
					</div>
				) )}
			</nav>
			<script dangerouslySetInnerHTML={{ __html: TOGGLE_SCRIPT }} />
		</>
	);
}

/** Id panelu kolumny: przycisk menu wskazuje go w `aria-controls`. */
const COLUMN_PANEL_ID = "guidebar-panel";

/**
 * Nawigacja w kolumnie z lewej. W prawym górnym rogu pływają dwa przyciski: menu (otwiera i zamyka kolumnę) i motyw.
 * W kolumnie jest drzewo stron: grupy to <details> (otwarte na ścieżce bieżącej strony), strony to linki.
 * Kolumna leży nad treścią i nie przesuwa jej, więc działa tak samo na szerokim i na wąskim ekranie.
 * Przyciski są wyspą przypiętą w rogu okna i nie zabierają paska u góry. Nic nie chowa się pod nimi:
 * - zwykła treść strony opływa wyspę jak tekst obrazek (pusty element .guidebar-float-slot z float: right);
 * - Cockpit, który zaczyna się u góry (opływać nie może, bo jest flexem), odsuwa od wyspy treść górnej strony.
 * Wymiary wyspy z odstępem od rogu skrypt zapisuje w --guidebar-float-inline i --guidebar-float-block.
 * Przypięta (pinezka w prawym górnym rogu kolumny albo GuideBarColPinned) stoi stale i na szerokim ekranie odsuwa treść w prawo;
 * wybór z pinezki przeglądarka pamięta w localStorage.
 * Nie ma data-sticky-bar: nie zabiera miejsca u góry, więc wiersze "fill…" w Table i przyklejone nagłówki zaczynają się od górnej krawędzi.
 */
function GuidebarColumn( { guide, address, pinned = false }: GuidebarShellProps ): VNode {
	const currentNode = guide.byAddress.get( address );
	const openPositions = new Set( currentNode ? path( currentNode.pos ) : [] );
	/** Gałąź drzewa: dzieci węzła jako lista; grupa z dziećmi to <details>, otwarte na ścieżce bieżącej strony. */
	const branch = ( node: GuideNode ): VNode => (
		<ul class="guidebar-tree">
			{node.children.map( ( w ) => {
				const label = w.page
					? (
						<a href={w.page[0]} aria-current={w === currentNode ? "page" : undefined}>
							{w.page[1]}
						</a>
					)
					: <span class="guidebar-tree-group">{w.cluster ?? w.pos}</span>;
				return (
					<li>
						{w.children.length === 0 ? label : (
							<details open={openPositions.has( w.pos )}>
								<summary>{label}</summary>
								{branch( w )}
							</details>
						)}
					</li>
				);
			} )}
		</ul>
	);
	return (
		<>
			<div class="guidebar-float">
				<button type="button" class="guidebar-menu" aria-controls={COLUMN_PANEL_ID} aria-expanded="false" aria-label="Nawigacja po stronach" title="Nawigacja po stronach">
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M4 6.5h16M4 12h16M4 17.5h16" />
					</svg>
				</button>
				<ThemeToggle />
			</div>
			<nav id={COLUMN_PANEL_ID} class="guidebar-column" aria-label="Nawigacja po stronach" hidden={!pinned} data-pinned={pinned ? "" : undefined}>
				<div class="guidebar-column-head">
					<a href="/404" class="guidebar-sitemap" title="Mapa stron" aria-current={guide.pages.has( address ) ? undefined : "page"}>
						? Mapa stron
					</a>
					<button type="button" class="guidebar-pin" aria-pressed={pinned ? "true" : "false"} aria-label="Przypnij nawigację" title="Przypnij nawigację">
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<path d="M9 3.5h6l-1 6.5 3.5 3.5h-11L10 10z" />
							<path d="M12 13.5V21" />
						</svg>
					</button>
				</div>
				{branch( guide.root )}
			</nav>
			<script dangerouslySetInnerHTML={{ __html: COLUMN_SCRIPT }} />
			<div class="guidebar-float-slot" aria-hidden="true" />
		</>
	);
}

/** Klucz w localStorage z wyborem pinezki: "1" przypięta, "0" nie; brak — jak GuideBarColPinned. */
const PINNED_STORAGE_KEY = "tsx-web-guidebar-pinned";

/**
 * Skrypt dla przeglądarki (bez Preact): przycisk menu otwiera i zamyka kolumnę; Escape zamyka nieprzypiętą.
 * Pinezka przypina i odpina kolumnę (data-pinned na <nav>) i zapamiętuje wybór; wybór z localStorage stosuje od razu.
 * Stoi tuż za <nav> kolumny, przed treścią strony; przycisk menu jest w .guidebar-float przed nią.
 * Mierzy wyspę z przyciskami: szerokość i wysokość razem z odstępem od rogu → --guidebar-float-inline, --guidebar-float-block.
 */
const COLUMN_SCRIPT =
	`(()=>{const nav=document.currentScript.previousElementSibling;const btn=nav.previousElementSibling.querySelector(".guidebar-menu");const pin=nav.querySelector(".guidebar-pin");const K=${
		JSON.stringify( PINNED_STORAGE_KEY )
	};const set=o=>{nav.hidden=!o;btn.setAttribute("aria-expanded",String(o));};const setPin=p=>{if(p)nav.dataset.pinned="";else delete nav.dataset.pinned;pin.setAttribute("aria-pressed",String(p));set(p);};try{const v=localStorage.getItem(K);if(v==="1"||v==="0")setPin(v==="1");}catch{}btn.addEventListener("click",()=>set(nav.hidden));pin.addEventListener("click",()=>{const p=nav.dataset.pinned===undefined;setPin(p);try{localStorage.setItem(K,p?"1":"0");}catch{}});addEventListener("keydown",e=>{if(e.key==="Escape"&&!nav.hidden&&nav.dataset.pinned===undefined){set(false);btn.focus();}});const fl=btn.parentElement;const R=document.documentElement;const measure=()=>{const r=fl.getBoundingClientRect();R.style.setProperty("--guidebar-float-inline",(R.clientWidth-r.left+(R.clientWidth-r.right))+"px");R.style.setProperty("--guidebar-float-block",(r.bottom+r.top)+"px");};new ResizeObserver(measure).observe(fl);addEventListener("resize",measure);measure();})();`;

/**
 * Przełącznik motywu na końcu belki głównej: słońce w motywie ciemnym (klik → jasny), księżyc w jasnym (klik → ciemny).
 * Którą ikonę widać, wybiera CSS (core/routes/guidebar.css); klik obsługuje skrypt z core/page/theme-mode.ts.
 */
function ThemeToggle(): VNode {
	return (
		<button type="button" class="guidebar-theme" {...{ [THEME_TOGGLE_ATTR]: "" }} aria-label="Motyw jasny albo ciemny" title="Motyw jasny albo ciemny">
			<svg class="guidebar-theme-sun" viewBox="0 0 24 24" aria-hidden="true">
				<circle cx="12" cy="12" r="4.5" />
				<path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
			</svg>
			<svg class="guidebar-theme-moon" viewBox="0 0 24 24" aria-hidden="true">
				<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
			</svg>
		</button>
	);
}

/**
 * Skrypt dla przeglądarki (bez Preact): klik w grupę bez linku otwiera jej gałąź, a ponowny klik ją zamyka.
 * Grupa, w której leży bieżąca strona, otwiera się aż do niej. Linki przenoszą na swoją stronę, a ta otwiera
 * gałąź już na serwerze. Skrypt stoi tuż za <nav>.
 */
const TOGGLE_SCRIPT =
	`(()=>{const nav=document.currentScript.previousElementSibling;const segments=p=>p.match(/[A-Z]+|[0-9]+|[a-z]+/g)||[];const openPos=p=>{const c=segments(p);const s=new Set(c.map((_,i)=>c.slice(0,i+1).join("")));for(const b of nav.querySelectorAll(".guidebar-bar"))b.hidden=b.dataset.group!==""&&!s.has(b.dataset.group);for(const e of nav.querySelectorAll("[data-pos]")){const o=s.has(e.dataset.pos)&&nav.querySelector('.guidebar-bar[data-group="'+e.dataset.pos+'"]')!==null;e.classList.toggle("guidebar-open",o);if(e.localName==="button")e.setAttribute("aria-expanded",String(o));}};const current=nav.querySelector('[aria-current="page"][data-pos]')?.dataset.pos??"";nav.addEventListener("click",e=>{const b=e.target.closest("button[data-pos]");if(!b)return;const p=b.dataset.pos;const c=segments(current);const inGroup=c.some((_,i)=>c.slice(0,i+1).join("")===p);openPos(b.classList.contains("guidebar-open")?segments(p).slice(0,-1).join(""):inGroup?current:p);});})();`;
