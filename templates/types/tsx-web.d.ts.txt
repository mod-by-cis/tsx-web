// Typy paczki @cis/tsx-web dla edytora: te same nazwy i opisy co w paczce z JSR.
// Deno w edytorze znajduje je sam przez deno.json; ten plik jest dla TypeScriptu bez Deno (tsconfig.json).
// Typy Preacta: types/preact.d.ts. Przy zmianie API paczki ten plik trzeba poprawić razem z nią.

/** Uruchomienie strony projektu: `start` w pliku `start.ts`. Tylko Deno. */
declare module "@cis/tsx-web" {
  import type { ComponentChild, ComponentChildren, Context, FunctionComponent, VNode } from "preact";

  export type { ComponentChild, ComponentChildren, Context, FunctionComponent, VNode };

  /** Dowolna funkcja: silnik przekazuje ją dalej, nie zagląda w jej typ. */
  // deno-lint-ignore no-explicit-any
  export type AnyFunction = ( ...args: any[] ) => any;

  /** To, czego silnik potrzebuje z modułu "preact" (wystarczy `import * as preact from "preact"`). */
  export interface ProvidedPreact {
    /** tworzy węzeł JSX: `h( znacznik, właściwości, …dzieci )` */
    readonly h: AnyFunction;
    /** tworzy kontekst (np. dla kotwic nagłówków) */
    readonly createContext: AnyFunction;
    /** ożywia HTML z serwera w przeglądarce */
    readonly hydrate: AnyFunction;
    /** klasa komponentu — do granicy błędów */
    // deno-lint-ignore no-explicit-any
    readonly Component: new ( ...args: any[] ) => any;
    /** ustawienia Preacta; silnik włącza `errorBoundaries`, żeby granice błędów działały też w renderToString */
    readonly options: { errorBoundaries?: boolean };
  }

  /** To, czego Tec potrzebuje z "highlight.js/lib/common". */
  export interface ProvidedHljs {
    /** koloruje kod; `value` to HTML z klasami hljs */
    highlight( code: string, options: { language: string; ignoreIllegals?: boolean } ): { value: string };
  }

  /** To, czego Tex potrzebuje z "katex". */
  export interface ProvidedKatex {
    /** rysuje wzór LaTeX jako HTML */
    renderToString( formula: string, options?: { displayMode?: boolean; throwOnError?: boolean } ): string;
  }

  /** Biblioteki, które projekt podaje silnikowi w pliku startowym. */
  export interface Provided {
    /** `import * as preact from "preact"` */
    readonly preact: ProvidedPreact;
    /** `import { renderToString } from "preact-render-to-string"` */
    // deno-lint-ignore no-explicit-any
    readonly renderToString: ( node: any ) => string;
    /** `import hljs from "highlight.js/lib/common"` — potrzebne, gdy strona używa Tec z kolorami */
    readonly hljs?: ProvidedHljs;
    /** `import katex from "katex"` — potrzebne, gdy strona używa Tex */
    readonly katex?: ProvidedKatex;
  }

  /** Serwer strony: domyślny eksport pliku startowego, dla `deno serve`. */
  export interface Server {
    /** odpowiedź na żądanie przeglądarki */
    readonly fetch: ( request: Request ) => Response | Promise<Response>;
    /** wywoływane przez `deno serve` po otwarciu portu */
    readonly onListen: ( address: Deno.Addr ) => void;
  }

  /**
   * Uruchamia stronę projektu.
   *
   *   export default await start( import.meta.url, { preact, renderToString, hljs, katex } );
   *
   *   deno serve -A start.ts         → serwer
   *   deno run -A start.ts ghpages   → eksport statyczny do dist/
   *   deno run -A start.ts routes    → mapa stron w terminalu
   *   deno run -A start.ts doctor    → sprawdzenie projektu
   */
  export function start( startFile: string, provided: Provided ): Promise<Server>;
}

/** Ożywianie (hydration): komponent narysowany na serwerze, który ożywa w przeglądarce. Plik komponentu: `*.hydration.tsx`. */
declare module "@cis/tsx-web/page/hydration" {
  import type { FunctionComponent } from "preact";

  /** Oznacza dzieci komponentu narysowane na serwerze. */
  export const SLOT_ATTR: "data-hydration-slot";

  /**
   * Komponent, który ożywa w przeglądarce. W pliku *.hydration.tsx w katalogu projektu (poza web/assets/):
   *
   *   export default hydrate( import.meta.url, function Licznik( props ) { … } );
   *
   * Dane wejściowe muszą dać się zapisać jako JSON. Wyjątkiem są `children`: serwer zamienia je na HTML,
   * a komponent ich nie rysuje od nowa.
   */
  export function hydrate<P extends object>( moduleUrl: string, Component: FunctionComponent<P> ): FunctionComponent<P>;
  /**
   * Wersja z `prepare`: na serwerze zamienia dane wejściowe W na dane komponentu P, zanim powstanie JSON
   * (dla funkcji i JSX w atrybutach, których JSON nie uniesie). Moduł `prepare` trafia też do przeglądarki.
   */
  export function hydrate<W extends object, P extends object>(
    moduleUrl: string,
    Component: FunctionComponent<P>,
    prepare: ( input: W ) => P,
  ): FunctionComponent<W>;
}

/** Stan gałęzi stron: sygnał, którego wartość przetrwa przejście na inną stronę (sessionStorage). Plik: `web/routes/…/_state.ts`. */
declare module "@cis/tsx-web/page/state" {
  /** Wartość, którą da się zapisać jako JSON. */
  export type Json = string | number | boolean | null | readonly Json[] | { readonly [key: string]: Json };

  /** To, czego potrzeba z sygnału @preact/signals: wartość i powiadamianie o jej zmianie. */
  export interface StoredSignal<T extends Json> {
    /** bieżąca wartość */
    value: T;
    /** woła `fn` przy każdej zmianie; zwraca funkcję, która to kończy */
    subscribe( fn: ( value: T ) => void ): () => void;
  }

  /**
   * Sygnał, którego wartość przetrwa przejście na inną stronę: zapisana w sessionStorage, do zamknięcia karty.
   *
   *   import { signal } from "@cis/tsx-web/remap/@preact/signals";
   *   export const counter = sessionState( import.meta.url, "counter", signal( 0 ) );
   *
   * Na serwerze zwraca sygnał bez zmian: serwer rysuje wartość początkową, a przeglądarka po ożywieniu pokazuje zapisaną.
   */
  export function sessionState<S extends StoredSignal<Json>>( moduleUrl: string, name: string, signal: S ): S;
}

/** Osłona błędów: `ErrorBoundary` zamyka błąd wybranego miejsca strony, a reszta strony się rysuje. */
declare module "@cis/tsx-web/page/error-boundary" {
  import type { ComponentChildren, FunctionComponent, VNode } from "preact";
  import type { ProvidedPreact } from "@cis/tsx-web";

  /** Granica błędów: dziecko i to, co pokazać, gdy dziecko rzuci błąd. */
  export interface HydrationBoundaryProps {
    /** adres pliku komponentu — do komunikatu w konsoli */
    readonly src: string;
    /** HTML narysowany przez serwer: zostaje na stronie, gdy komponent w przeglądarce zawiedzie */
    readonly serverHtml: string;
    /** ożywiany komponent */
    readonly children?: ComponentChildren;
  }

  /** Granica błędów wokół każdego ożywianego komponentu; używa jej silnik. */
  export function hydrationBoundary( preact: ProvidedPreact ): FunctionComponent<HydrationBoundaryProps>;

  /** Właściwości ErrorBoundary: nazwa do komunikatu i osłaniane dzieci. */
  export interface ErrorBoundaryProps {
    /** nazwa miejsca w komunikacie, np. "wykres 3D" */
    readonly name: string;
    /** osłaniane miejsce strony */
    readonly children?: ComponentChildren;
  }

  /**
   * Osłona wybranego miejsca strony: gdy coś w środku rzuci błąd, wysypuje się tylko to miejsce,
   * a reszta strony się rysuje — na serwerze i w przeglądarce.
   *
   *   <ErrorBoundary name="wykres 3D"><Wykres3D /></ErrorBoundary>
   *
   * W trybie dev w miejscu dzieci jest czerwona ramka z nazwą i komunikatem; poza nim — puste miejsce.
   */
  export function ErrorBoundary( props: ErrorBoundaryProps ): VNode;
}

/** Nawigacja (guidebar): miejsce strony w pasku nawigacji, sprawdzane przez kompilator. Tylko serwer. */
declare module "@cis/tsx-web/routes/guidebar" {
  import type { VNode } from "preact";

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

  /** Reszta numeru; `T` — K (po kropce albo na początku: musi być cyfra), D (po cyfrze). */
  export type TagNumberRest<S extends string, T extends "K" | "D"> = S extends "" ? T extends "D" ? true : false
    : S extends `${infer Z}${infer R}` ? Z extends Digit ? TagNumberRest<R, "D"> : Z extends "." ? T extends "D" ? TagNumberRest<R, "K"> : false : false
    : false;

  /** `S`, jeśli to poprawny numer rozdziału (cyfry rozdzielone kropkami); inaczej opis błędu. */
  export type TagNumber<S extends string> = TagNumberRest<S, "K"> extends true ? S : "❌ tag: cyfry rozdzielone kropkami, np. 1, 1.5, 2.0.1";

  /** Miejsce strony w nawigacji (to, co eksportuje index.tsx jako `guide`). */
  export interface RoutesGuide {
    /** miejsce w nawigacji: wielkie litery, potem na zmianę cyfry i małe litery, np. "A", "B1", "A1a2" */
    readonly pos: string;
    /** napis w nawigacji; domyślnie adres strony */
    readonly name?: string;
    /** numer rozdziału przed napisem, np. "1.5" */
    readonly tag?: string;
  }

  /**
   * Miejsce strony w nawigacji, ze sprawdzeniem `pos` i `tag` przez kompilator:
   *   export const guide = RoutesGuide( { pos: "A", name: "Wzory", tag: "1.0" } );
   */
  export function RoutesGuide<const P extends string, const T extends string = never>(
    guide: { pos: Position<P>; name?: string; tag?: TagNumber<T> },
  ): RoutesGuide;

  /** Węzeł nawigacji: pozycja, strona [adres, napis] (grupa bez strony jej nie ma) i dzieci w kolejności pozycji. */
  export interface GuideNode {
    /** pozycja węzła, np. "A1" */
    readonly pos: string;
    /** strona na tej pozycji: [adres, napis]; grupa bez własnej strony jej nie ma */
    page?: readonly [ address: string, label: string ];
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

  /** Drzewo nawigacji z wpisów [adres, guide, plik] stron; używa go silnik. */
  export function buildSiteGuide(
    entries: readonly (readonly [ address: string, guide: RoutesGuide, file: string ])[],
    allAddresses: readonly string[],
    warn?: ( message: string ) => void,
  ): SiteGuide;

  /** Dane paska nawigacji. */
  export interface GuidebarShellProps {
    /** nawigacja całego serwisu */
    guide: SiteGuide;
    /** adres bieżącego żądania: strona otwiera swoją gałąź; adres spoza stron (404) zaznacza „?” */
    address: string;
  }

  /** Nawigacja na górze strony: belka główna i belki otwartej gałęzi pod nią. */
  export function GuidebarShell( props: GuidebarShellProps ): VNode;
}

/** Nagłówek z kotwicą (`Title`): po najechaniu pokazuje „#”, który prowadzi dokładnie do niego. */
declare module "@cis/tsx-web/routes/bindtitle" {
  import type { ComponentChildren, VNode } from "preact";

  /** Długość CSS w dozwolonej jednostce, np. "1.5rem", "24px", "2em". */
  export type TitleSize = `${number}${"rem" | "em" | "px"}`;

  /** Poziom nagłówka; taki znacznik powstaje na stronie. */
  export type TitleLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

  /** Właściwości `Title`. */
  export interface TitleProps {
    /** tekst nagłówka */
    children: ComponentChildren;
    /** Krótkie oznaczenie przed tekstem, np. "1.1" albo "a1". */
    prefix?: string | undefined;
    /** Wielkość czcionki całego nagłówka; oznaczenie skaluje się razem z nim (em). */
    size?: TitleSize | undefined;
    /** Poziom nagłówka. Domyślnie "h2". */
    level?: TitleLevel | undefined;
    /** Dodatkowe klasy oznaczenia (prefix). */
    prefixClass?: string | undefined;
    /** Dodatkowe klasy tekstu. */
    textClass?: string | undefined;
    /**
     * Id kotwicy (link …#id). Domyślnie z prefiksu i tekstu, np. "1.0-lektura-o-dot-gener";
     * podaj własne, gdy link ma przetrwać zmianę treści nagłówka.
     */
    id?: string | undefined;
  }

  /**
   * Nagłówek z opcjonalnym oznaczeniem i kotwicą (#id), jak w markdown:
   *
   *   <Title prefix="1.1" level="h3" size="1.25rem">{nazwa}</Title>
   *   <Title id="wzory">Wzory</Title>   → …#wzory
   */
  export function Title( props: TitleProps ): VNode;
}

/** Rura Tec: kod pokazany dosłownie, z kolorami składni albo bez. */
declare module "@cis/tsx-web/pipes/tec" {
  import type { VNode } from "preact";

  /** Nazwy i aliasy języków (wg definicji highlight.js 11.12.0). */
  export type TecLanguage =
    | "bash"
    | "css"
    | "javascript"
    | "json"
    | "rust"
    | "typescript"
    | "xml"
    | "ts"
    | "tsx"
    | "mts"
    | "cts"
    | "js"
    | "jsx"
    | "mjs"
    | "cjs"
    | "jsonc"
    | "json5"
    | "html"
    | "sh"
    | "zsh"
    | "rs";

  /** Szerokość bloku dla `widthTrim`, np. "50%", "40rem", "80ch". */
  export type Width = `${number}${"%" | "rem" | "em" | "ch" | "px"}`;

  /** Wspólne właściwości `Tec`. */
  export interface TecCommon {
    /** kod do pokazania dosłownie */
    children: string;
    /** język do kolorowania składni, np. "typescript" albo "ts"; bez niego — zwykły tekst */
    lang?: TecLanguage;
  }

  /** Właściwości `Tec`: kod w linii albo blok, z szerokością tylko dla bloku. */
  export type TecProps =
    & TecCommon
    & (
      | {
        /** blok wielolinijkowy (<pre>) zamiast kodu w linii (<code>) */
        block: true;
        /**
         * szerokość bloku, np. "50%"; blok z widthTrim staje w rzędzie obok sąsiednich bloków z widthTrim.
         * Odstęp między blokami jest wliczony w szerokość, więc 2 × "50%" (albo "60%" + "40%") mieści się w jednym rzędzie.
         */
        widthTrim?: Width;
      }
      | { block?: false; widthTrim?: never }
    );

  /** Kod pokazany dosłownie: w linii (<code>) albo w bloku (<pre>), z kolorami, gdy podasz `lang`. */
  export function Tec( props: TecProps ): VNode;

  /** Funkcja-tag szablonu: `` tag`…` `` daje węzeł JSX. */
  export type TemplateTag = ( s: TemplateStringsArray, ...w: unknown[] ) => VNode;

  /** Kod w linii: {tec`…`} albo z kolorami {tec("ts")`…`}. */
  export function tec( lang: TecLanguage ): TemplateTag;
  /** Kod w linii bez kolorów: {tec`…`}. */
  export function tec( s: TemplateStringsArray, ...w: unknown[] ): VNode;

  /** Wynik `tec`: węzeł JSX albo tag, gdy podano język. */
  export type OutTec = VNode | TemplateTag;

  /** Opcje bloku dla {tecs({ … })`…`}: język i szerokość. */
  export interface TecsOptions {
    /** język do kolorowania składni */
    lang?: TecLanguage;
    /** szerokość bloku, np. "50%" */
    widthTrim?: Width;
  }

  /**
   * Kod wielolinijkowy: {tecs`…`}, {tecs("typescript")`…`} albo {tecs({ lang: "typescript", widthTrim: "50%" })`…`}
   * — bez pierwszej/ostatniej pustej linii i bez wspólnego wcięcia.
   */
  export function tecs( options: TecLanguage | TecsOptions ): TemplateTag;
  /** Kod wielolinijkowy bez kolorów: {tecs`…`}. */
  export function tecs( s: TemplateStringsArray, ...w: unknown[] ): VNode;

  /** Treść szablonu dosłownie; \` → ` i \${ → ${ (inne ukośniki zostają, np. /\d+/). */
  export function verbatim( s: TemplateStringsArray, w: readonly unknown[] ): string;

  /**
   * Usuwa pustą pierwszą i ostatnią linię (te przy backtickach) oraz wcięcie wspólne
   * dla wszystkich niepustych linii — kod może być wcięty razem z otaczającym TSX.
   */
  export function dedent( text: string ): string;
}

/** Rura Tex: wzory w LaTeX, rysowane przez KaTeX na serwerze. Tylko serwer. */
declare module "@cis/tsx-web/pipes/tex" {
  import type { VNode } from "preact";

  /**
   * Wzór KaTeX renderowany na serwerze: do przeglądarki idzie gotowy HTML, bez JS.
   * W ożywianym komponencie nie zadziała. Błąd składni nie przerywa renderowania: KaTeX pokazuje go na czerwono.
   */
  export function Tex( props: { children: string; display?: boolean } ): VNode;

  /** Wzór w linii jako szablon: {tex`\Psi_{10_{sosa}}`}. Treść jest brana dosłownie; `${…}` to wstawka JavaScriptu. */
  export const tex: ( s: TemplateStringsArray, ...w: unknown[] ) => VNode;

  /** Wzór blokowy (wyśrodkowany, w osobnej linii): {texBlock`…`}. */
  export const texBlock: ( s: TemplateStringsArray, ...w: unknown[] ) => VNode;
}

/** Element Table: siatka CSS do układania części strony, z obszarami `Box`, `Row` i `Col`. */
declare module "@cis/tsx-web/elements/table" {
  import type { ComponentChildren, VNode } from "preact";

  /** Długość CSS: "12px", "1.5rem", "40%", "60ch" … */
  export type CssLength = `${number}${"px" | "rem" | "em" | "ch" | "ex" | "%" | "vw" | "vh"}`;

  /** Rozmiar „auto, ale nie mniejszy niż min i/lub nie większy niż max” (co najmniej jedna granica). */
  export type SizeBounds = { readonly min: CssLength; readonly max?: CssLength } | { readonly min?: CssLength; readonly max: CssLength };

  /**
   * Rozmiar wiersza:
   *   "auto"            — według treści
   *   "20px", "30%" …   — stały (% liczy się od height tabeli; bez height działa jak "auto")
   *   { min, max }      — auto w granicach
   *   "min"             — minimalny wymagany (min-content)
   *   "fill1"           — wysokość ekranu między listwami; "fill2" — dwa takie ekrany, "fill0.5" — pół
   */
  export type RowSize = "auto" | "min" | CssLength | SizeBounds | Fill;

  /** Wielokrotność wysokości ekranu między listwami — tylko dla wierszy. */
  export type Fill = `fill${number}`;

  /**
   * Rozmiar kolumny — jak wiersza, a do tego:
   *   "max"             — cała reszta szerokości (dzielona po równo z innymi "max")
   *   "2fr", "0.5fr" …  — jak "max", ale z wagą
   */
  export type ColumnSize = Exclude<RowSize, Fill> | "max" | `${number}fr`;

  /** Co najmniej jeden element. */
  export type NonEmpty<T> = readonly [ T, ...T[] ];

  /**
   * `n` jednakowych rozmiarów — do cols i rows:
   *   cols={repeat(12, "max")}                  ← 12 równych kolumn
   *   cols={["12rem", ...repeat(3, "max")]}     ← stała + 3 równe
   */
  export function repeat<const R extends ColumnSize | RowSize>( n: number, size: R ): NonEmpty<R>;

  /** Właściwości `Table`. */
  export interface TableProps {
    /** kolumny siatki: ich liczba i rozmiary */
    cols: NonEmpty<ColumnSize>;
    /** wiersze siatki: ich liczba i rozmiary */
    rows: NonEmpty<RowSize>;
    /** szerokość siatki; domyślnie "100%", większa → przewijanie w poziomie */
    width?: CssLength;
    /** wysokość okna; bez niej tabela ma wysokość treści, z nią → przewijanie w pionie */
    height?: CssLength;
    /** odstęp poziomy (między kolumnami) */
    gapX?: CssLength;
    /** odstęp pionowy (między wierszami) */
    gapY?: CssLength;
    /** dodatkowe klasy okna (.tabela) */
    class?: string;
    /** obszary siatki: Box, Row, Col */
    children?: ComponentChildren;
  }

  /** Siatka CSS do układania części strony; obszary w niej to Box, Row i Col. */
  export function Table( props: TableProps ): VNode;

  /** Strona, po której stoi nagłówek: N (góra), S (dół), E (prawo), W (lewo). */
  export type Side = "N" | "S" | "E" | "W";
  /** Położenie nagłówka wzdłuż jego krawędzi. */
  export type Alignment = "start" | "center" | "end";
  /** Obrót napisu: 0 (poziomo), 90 (o 90° w prawo), -90 (o 90° w lewo). */
  export type Rotation = 0 | 90 | -90;
  /** "center" albo ["center", -90]; domyślnie ["start", 0]. */
  export type HeaderDisplay = Alignment | readonly [ alignment: Alignment, rotation: Rotation ];

  /** Nagłówek obszaru: albo bez nagłówka, albo headerShow + headerLabel (oba wymagane). */
  export type TableHeader =
    | { headerShow?: never; headerLabel?: never; headerDisplay?: never; headerClass?: never }
    | {
      /** po której stronie obszaru stoi nagłówek */
      headerShow: Side;
      /** treść nagłówka (tekst albo np. <strong>…</strong>) */
      headerLabel: ComponentChildren;
      /** położenie (start/center/end) i obrót (0/90/-90) */
      headerDisplay?: HeaderDisplay;
      /** dodatkowe klasy nagłówka */
      headerClass?: string;
    };

  /** Właściwości wspólne dla Box, Row i Col. */
  export interface CommonProps {
    /** dodatkowe klasy obszaru (.tabela-box) */
    class?: string;
    /** treść obszaru */
    children?: ComponentChildren;
  }

  /** Komórka siatki: [kolumna, wiersz], liczone od 1. */
  export type Cell = readonly [ column: number, row: number ];
  /** Jeden numer albo zakres [pierwszy, ostatni] (włącznie). */
  export type CellRange = number | readonly [ first: number, last: number ];

  /**
   * Obszar od komórki `start` do komórki `end` (włącznie). Bez `end` — jedna komórka;
   * bez `start` — przeglądarka kładzie obszar w następnej wolnej komórce.
   */
  export type BoxProps = CommonProps & TableHeader & ({ start?: never; end?: never } | { start: Cell; end?: Cell });
  /** Cały wiersz (albo kilka: row={[2, 3]}) na pełną szerokość siatki. */
  export type RowProps = CommonProps & TableHeader & { row: CellRange };
  /** Cała kolumna (albo kilka: col={[1, 2]}) na pełną wysokość siatki. */
  export type ColProps = CommonProps & TableHeader & { col: CellRange };

  /** Obszar siatki od komórki `start` do `end`. */
  export function Box( props: BoxProps ): VNode;
  /** Cały wiersz siatki (albo kilka). */
  export function Row( props: RowProps ): VNode;
  /** Cała kolumna siatki (albo kilka). */
  export function Col( props: ColProps ): VNode;
}

/** Elementy TitleSection i TitleArticle: nagłówek z kotwicą razem z treścią w `<section>` albo `<article>`. */
declare module "@cis/tsx-web/elements/title" {
  import type { ComponentChildren, VNode } from "preact";
  import type { TitleLevel, TitleSize } from "@cis/tsx-web/routes/bindtitle";

  /** Nagłówek wspólny dla TitleSection i TitleArticle; pokazuje go Title. */
  export interface Heading {
    /** treść pod nagłówkiem */
    children: ComponentChildren;
    /** Krótkie oznaczenie przed tekstem, np. "1.1" albo "a1". */
    prefix?: string;
    /** Tekst nagłówka. */
    title: ComponentChildren;
    /** Wielkość czcionki całego nagłówka; oznaczenie skaluje się razem z nim (em). */
    titleSize?: TitleSize;
    /** Poziom nagłówka. Domyślnie "h2". */
    titleLevel?: TitleLevel;
    /** Dodatkowe klasy oznaczenia (prefix). */
    prefixClass?: string;
    /** Dodatkowe klasy tekstu. */
    titleClass?: string;
    /** Id kotwicy (link …#id); domyślnie z prefiksu i tekstu. */
    id?: string;
  }

  /** Właściwości `TitleSection`. */
  export interface TitleSectionProps extends Heading {
    /** Dodatkowe klasy treści. */
    sectionClass?: string;
    /** Linia tytułu zwija i rozwija treść. Domyślnie false (bez przełącznika). */
    collapsible?: boolean;
    /** Przy collapsible: start zwinięty. Domyślnie false, czyli rozwinięty. */
    collapsed?: boolean;
  }

  /** Nagłówek z treścią w <section>: rozdział, który ma sens jako część strony. */
  export function TitleSection( props: TitleSectionProps ): VNode;

  /** Właściwości `TitleArticle`. */
  export interface TitleArticleProps extends Heading {
    /** Dodatkowe klasy treści. */
    articleClass?: string;
  }

  /** Nagłówek z treścią w <article>: całość, którą można pokazać osobno. */
  export function TitleArticle( props: TitleArticleProps ): VNode;
}
