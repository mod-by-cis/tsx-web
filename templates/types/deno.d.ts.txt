// Copyright 2018-2026 the Deno authors. MIT license.

/**
 * Deno dodaje do `import.meta` dodatkowe właściwości. Są zadeklarowane tutaj,
 * aby pozostały dostępne także wtedy, gdy przestrzeń nazw Deno jest używana
 * razem z innymi bibliotekami typów, np. `dom`.
 *
 * @category Platform
 */
interface ImportMeta {
  /**
   * Tekstowa postać pełnego adresu URL modułu. Gdy moduł jest wczytany
   * lokalnie, wartością jest adres pliku (np. `file:///path/module.ts`).
   *
   * Ten tekst można też rozłożyć jako URL, żeby dowiedzieć się więcej o tym,
   * jak bieżący moduł został wczytany. Na przykład, żeby sprawdzić, czy moduł
   * był lokalny:
   *
   * ```ts
   * const url = new URL(import.meta.url);
   * if (url.protocol === "file:") {
   *   console.log("this module was loaded locally");
   * }
   * ```
   */
  url: string;

  /**
   * Ścieżka bezwzględna bieżącego modułu.
   *
   * Ta właściwość istnieje tylko dla modułów lokalnych (czyli z adresami
   * `file://`).
   *
   * Przykład:
   * ```
   * // Unix
   * console.log(import.meta.filename); // /home/alice/my_module.ts
   *
   * // Windows
   * console.log(import.meta.filename); // C:\alice\my_module.ts
   * ```
   */
  filename?: string;

  /**
   * Ścieżka bezwzględna katalogu, w którym leży bieżący moduł.
   *
   * Ta właściwość istnieje tylko dla modułów lokalnych (czyli z adresami
   * `file://`).
   *
   * * Przykład:
   * ```
   * // Unix
   * console.log(import.meta.dirname); // /home/alice
   *
   * // Windows
   * console.log(import.meta.dirname); // C:\alice
   * ```
   */
  dirname?: string;

  /**
   * Flaga mówiąca, czy bieżący moduł jest modułem głównym, wywołanym przy
   * uruchamianiu programu w Deno.
   *
   * ```ts
   * if (import.meta.main) {
   *   // this was loaded as the main module, maybe do some bootstrapping
   * }
   * ```
   */
  main: boolean;

  /**
   * Funkcja zwracająca rozwiązany specyfikator, tak jakby był importowany przez
   * `import(specifier)`.
   *
   * ```ts
   * console.log(import.meta.resolve("./foo.js"));
   * // file:///dev/foo.js
   * ```
   */
  resolve(specifier: string): string;
}

/**
 * Deno obsługuje [User Timing Level 3](https://w3c.github.io/user-timing),
 * które w innych środowiskach uruchomieniowych nie jest jeszcze szeroko
 * obsługiwane.
 *
 * Więcej o używaniu tego API znajdziesz w dokumentacji [Performance API](https://developer.mozilla.org/en-US/docs/Web/API/Performance)
 * na MDN.
 *
 * @category Performance
 */
interface Performance {
  /** Zapisuje znacznik czasu pod podaną nazwą (tzw. „mark”). */
  mark(markName: string, options?: PerformanceMarkOptions): PerformanceMark;

  /**
   * Zapisuje czas trwania `DOMHighResTimeStamp` między dwoma znacznikami pod
   * podaną nazwą (tzw. „measure”).
   */
  measure(
    measureName: string,
    options?: PerformanceMeasureOptions,
  ): PerformanceMeasure;
}

/**
 * Opcje używane razem z `performance.mark`. Szczegóły w dokumentacji MDN
 * [`performance.mark()`](https://developer.mozilla.org/en-US/docs/Web/API/Performance/mark#markoptions).
 *
 * @category Performance
 */
interface PerformanceMarkOptions {
  /** Metadane dołączane do znacznika. */
  // deno-lint-ignore no-explicit-any
  detail?: any;

  /** Znacznik czasu użyty jako czas znacznika. */
  startTime?: number;
}

/**
 * Opcje używane razem z `performance.measure`. Szczegóły w dokumentacji MDN
 * [`performance.mark()`](https://developer.mozilla.org/en-US/docs/Web/API/Performance/measure#measureoptions).
 *
 * @category Performance
 */
interface PerformanceMeasureOptions {
  /** Metadane dołączane do pomiaru. */
  // deno-lint-ignore no-explicit-any
  detail?: any;

  /**
   * Znacznik czasu użyty jako czas początku albo tekst — nazwa znacznika
   * początkowego.
   */
  start?: string | number;

  /** Czas trwania między czasem początku i końca. */
  duration?: number;

  /**
   * Znacznik czasu użyty jako czas końca albo tekst — nazwa znacznika
   * końcowego.
   */
  end?: string | number;
}

/**
 * Globalna przestrzeń nazw, w której są niestandardowe API specyficzne dla
 * Deno.
 */
declare namespace Deno {
  /**
   * Zestaw konstruktorów błędów rzucanych przez API Deno.
   *
   * Pozwala dokładniej obsługiwać niepowodzenia w kodzie korzystającym z API
   * Deno. Na przykład obsługa próby otwarcia pliku, który nie istnieje:
   *
   * ```ts
   * try {
   *   const file = await Deno.open("./some/file.txt");
   * } catch (error) {
   *   if (error instanceof Deno.errors.NotFound) {
   *     console.error("the file was not found");
   *   } else {
   *     // otherwise re-throw
   *     throw error;
   *   }
   * }
   * ```
   *
   * @category Errors
   */
  export namespace errors {
    /**
     * Rzucany, gdy system operacyjny zgłasza, że nie znaleziono pliku.
     *
     * @category Errors
     */
    export class NotFound extends Error {}
    /**
     * Rzucany, gdy system operacyjny zgłasza, że bieżący użytkownik, na którym
     * działa proces Deno, nie ma odpowiednich uprawnień do pliku lub zasobu.
     *
     * Przed Deno 2.0 ten błąd był rzucany, gdy użytkownik _nie podał_ wymaganej
     * flagi `--allow-*`. Od Deno 2.0 ten przypadek obsługuje błąd {@link NotCapable}.
     *
     * @category Errors
     */
    export class PermissionDenied extends Error {}
    /**
     * Rzucany, gdy system operacyjny zgłasza, że połączenie z zasobem zostało
     * odrzucone.
     *
     * @category Errors
     */
    export class ConnectionRefused extends Error {}
    /**
     * Rzucany, gdy system operacyjny zgłasza, że połączenie zostało
     * zresetowane. Przy serwerach sieciowych może to być _zwykła_ sytuacja, gdy
     * klient przerywa połączenie zamiast je poprawnie zamknąć.
     *
     * @category Errors
     */
    export class ConnectionReset extends Error {}
    /**
     * Rzucany, gdy system operacyjny zgłasza błąd `ECONNABORTED`.
     *
     * @category Errors
     */
    export class ConnectionAborted extends Error {}
    /**
     * Rzucany, gdy system operacyjny zgłasza błąd `ENOTCONN`.
     *
     * @category Errors
     */
    export class NotConnected extends Error {}
    /**
     * Rzucany przy próbie uruchomienia nasłuchiwania serwera na adresie i
     * porcie, na których już ktoś nasłuchuje.
     *
     * @category Errors
     */
    export class AddrInUse extends Error {}
    /**
     * Rzucany, gdy system operacyjny zgłasza błąd `EADDRNOTAVAIL`.
     *
     * @category Errors
     */
    export class AddrNotAvailable extends Error {}
    /**
     * Rzucany, gdy przy zapisie do zasobu wystąpi błąd przerwanego potoku
     * (broken pipe). Może się to zdarzyć przy zapisie wprost do `stdout` lub
     * `stderr`, gdy system operacyjny nie może przekazać wyjścia z powodu
     * niezależnego od środowiska Deno.
     *
     * @category Errors
     */
    export class BrokenPipe extends Error {}
    /**
     * Rzucany przy próbie utworzenia zasobu, np. pliku, który już istnieje.
     *
     * @category Errors
     */
    export class AlreadyExists extends Error {}
    /**
     * Rzucany, gdy operacja zwraca dane nieprawidłowe dla wykonywanej operacji.
     *
     * @category Errors
     */
    export class InvalidData extends Error {}
    /**
     * Rzucany, gdy system operacyjny zgłasza przekroczenie czasu operacji
     * wejścia/wyjścia (`ETIMEDOUT`).
     *
     * @category Errors
     */
    export class TimedOut extends Error {}
    /**
     * Rzucany, gdy system operacyjny zgłasza błąd `EINTR`. W wielu przypadkach
     * ten błąd wejścia/wyjścia jest obsługiwany wewnątrz Deno albo kończy się
     * zamiast niego błędem {@link BadResource}.
     *
     * @category Errors
     */
    export class Interrupted extends Error {}
    /**
     * Rzucany, gdy system operacyjny musiałby zablokować wykonanie, żeby
     * dokończyć operację, a użyto API asynchronicznego (nieblokującego).
     *
     * @category Errors
     */
    export class WouldBlock extends Error {}
    /**
     * Rzucany, gdy przy oczekiwanym zapisie do bufora wejścia/wyjścia zapisano
     * zero bajtów.
     *
     * @category Errors
     */
    export class WriteZero extends Error {}
    /**
     * Rzucany, gdy przy odczycie bajtów z zasobu niespodziewanie napotkano
     * koniec danych (EOF).
     *
     * @category Errors
     */
    export class UnexpectedEof extends Error {}
    /**
     * Zasób wejścia/wyjścia jest nieprawidłowy albo zamknięty, więc operacji
     * nie dało się wykonać.
     *
     * @category Errors
     */
    export class BadResource extends Error {}
    /**
     * Rzucany, gdy przy wczytywaniu dynamicznego importu napotkano zbyt wiele
     * przekierowań.
     *
     * @category Errors
     */
    export class Http extends Error {}
    /**
     * Rzucany, gdy zasób wejścia/wyjścia jest niedostępny, bo w innym miejscu
     * kodu trwa na niego oczekiwanie (await).
     *
     * @category Errors
     */
    export class Busy extends Error {}
    /**
     * Rzucany, gdy API Deno ma wykonać działanie, które obecnie nie jest
     * obsługiwane.
     *
     * @category Errors
     */
    export class NotSupported extends Error {}
    /**
     * Rzucany, gdy przy rozwiązywaniu nazwy pliku napotkano zbyt wiele dowiązań
     * symbolicznych.
     *
     * @category Errors
     */
    export class FilesystemLoop extends Error {}
    /**
     * Rzucany przy próbie otwarcia, utworzenia lub zapisu katalogu.
     *
     * @category Errors
     */
    export class IsADirectory extends Error {}
    /**
     * Rzucany, gdy przy operacji na gnieździe zdalny host jest nieosiągalny.
     *
     * @category Errors
     */
    export class NetworkUnreachable extends Error {}
    /**
     * Rzucany przy próbie wykonania operacji na ścieżce, która nie jest
     * katalogiem, gdy katalog jest wymagany.
     *
     * @category Errors
     */
    export class NotADirectory extends Error {}

    /**
     * Rzucany przy próbie wykonania operacji, gdy odpowiednie uprawnienie Deno
     * (np. `--allow-read`) nie zostało przyznane.
     *
     * Przed Deno 2.0 ten przypadek obsługiwał błąd {@link PermissionDenied}.
     *
     * @category Errors
     */
    export class NotCapable extends Error {}

    export {}; // eksportuj tylko to, co jawnie wyeksportowano
  }

  /**
   * Identyfikator bieżącego procesu tej instancji Deno CLI.
   *
   * ```ts
   * console.log(Deno.pid);
   * ```
   *
   * @category Runtime
   */
  export const pid: number;

  /**
   * Identyfikator procesu nadrzędnego tej instancji Deno CLI.
   *
   * ```ts
   * console.log(Deno.ppid);
   * ```
   *
   * @category Runtime
   */
  export const ppid: number;

  /** @category Runtime */
  export interface MemoryUsage {
    /**
     * Liczba bajtów zbioru rezydentnego (RSS) bieżącego procesu Deno, czyli
     * ilość pamięci zajmowanej w pamięci głównej (RAM).
     */
    rss: number;
    /** Całkowity rozmiar sterty V8, w bajtach. */
    heapTotal: number;
    /** Ilość używanej sterty V8, w bajtach. */
    heapUsed: number;
    /**
     * Pamięć w bajtach związana z obiektami JavaScript spoza izolatu
     * JavaScript.
     */
    external: number;
  }

  /**
   * Zwraca obiekt opisujący zużycie pamięci przez proces Deno i podsystem V8, w
   * bajtach.
   *
   * @category Runtime
   */
  export function memoryUsage(): MemoryUsage;

  /**
   * Zwraca nazwę hosta (`hostname`) maszyny, na której działa proces Deno.
   *
   * ```ts
   * console.log(Deno.hostname());
   * ```
   *
   * Wymaga uprawnienia `allow-sys`.
   *
   * @tags allow-sys
   * @category Runtime
   */
  export function hostname(): string;

  /**
   * Zwraca tablicę ze średnim obciążeniem z 1, 5 i 15 minut. Średnie obciążenie
   * mierzy wykorzystanie procesora i wejścia/wyjścia w ostatnich jednej, pięciu
   * i piętnastu minutach, jako liczbę ułamkową. Zero oznacza brak obciążenia.
   * Na Windows wszystkie trzy wartości są zawsze takie same i oznaczają bieżące
   * obciążenie, a nie średnie z 1, 5 i 15 minut.
   *
   * ```ts
   * console.log(Deno.loadavg());  // e.g. [ 0.71, 0.44, 0.44 ]
   * ```
   *
   * Wymaga uprawnienia `allow-sys`.
   *
   * Na Windows nie ma API, które udostępnia tę informację, więc ta metoda
   * zwraca `[ 0, 0, 0 ]`.
   *
   * @tags allow-sys
   * @category Runtime
   */
  export function loadavg(): number[];

  /**
   * Informacje o interfejsie sieciowym zwracane przez {@linkcode Deno.networkInterfaces}.
   *
   * @category Network
   */
  export interface NetworkInterfaceInfo {
    /** Nazwa interfejsu sieciowego. */
    name: string;
    /** Wersja protokołu IP. */
    family: "IPv4" | "IPv6";
    /** Adres IP przypisany do interfejsu. */
    address: string;
    /** Maska sieci ustawiona na interfejsie. */
    netmask: string;
    /** Identyfikator zakresu (scope id) IPv6 albo `null`. */
    scopeid: number | null;
    /** Zakres CIDR. */
    cidr: string;
    /** Adres MAC. */
    mac: string;
  }

  /**
   * Zwraca tablicę z informacjami o interfejsach sieciowych.
   *
   * ```ts
   * console.log(Deno.networkInterfaces());
   * ```
   *
   * Wymaga uprawnienia `allow-sys`.
   *
   * @tags allow-sys
   * @category Network
   */
  export function networkInterfaces(): NetworkInterfaceInfo[];

  /**
   * Pokazuje całkowitą ilość wolnej i zajętej pamięci fizycznej i wymiany
   * (swap) w systemie oraz bufory i pamięć podręczną używane przez jądro.
   *
   * Działa podobnie do polecenia `free` w Linuksie.
   *
   * ```ts
   * console.log(Deno.systemMemoryInfo());
   * ```
   *
   * Wymaga uprawnienia `allow-sys`.
   *
   * @tags allow-sys
   * @category Runtime
   */
  export function systemMemoryInfo(): SystemMemoryInfo;

  /**
   * Informacje zwracane przez {@linkcode Deno.systemMemoryInfo}.
   *
   * @category Runtime
   */
  export interface SystemMemoryInfo {
    /** Całkowita zainstalowana pamięć w bajtach. */
    total: number;
    /** Nieużywana pamięć w bajtach. */
    free: number;
    /**
     * Szacunek, ile pamięci (w bajtach) jest dostępne na uruchomienie nowych
     * aplikacji bez użycia pamięci wymiany. W odróżnieniu od pól cache i free
     * to pole uwzględnia pamięć podręczną stron oraz to, że nie cała pamięć
     * możliwa do odzyskania zostanie odzyskana, bo część jest w użyciu.
     */
    available: number;
    /** Pamięć używana przez bufory jądra. */
    buffers: number;
    /** Pamięć używana przez pamięć podręczną stron i płyty (slabs). */
    cached: number;
    /** Całkowita pamięć wymiany (swap). */
    swapTotal: number;
    /** Nieużywana pamięć wymiany (swap). */
    swapFree: number;
  }

  /**
   * Odzwierciedla zmienną środowiskową `NO_COLOR` w chwili uruchomienia
   * programu.
   *
   * Gdy wartość to `true`, Deno CLI stara się nie wysyłać kodów kolorów do
   * `stderr` ani `stdout`, a inne programy wiersza poleceń też powinny tę
   * wartość uwzględniać.
   *
   * Zobacz: https://no-color.org/
   *
   * @category Runtime
   */
  export const noColor: boolean;

  /**
   * Zwraca wersję wydania systemu operacyjnego.
   *
   * ```ts
   * console.log(Deno.osRelease());
   * ```
   *
   * Wymaga uprawnienia `allow-sys`.
   * Rozważane jest przeniesienie tego do Deno.build lub Deno.versions oraz to,
   * czy ma zależeć od sys-info, co może być niepożądane.
   *
   * @tags allow-sys
   * @category Runtime
   */
  export function osRelease(): string;

  /**
   * Zwraca czas działania systemu operacyjnego w sekundach.
   *
   * ```ts
   * console.log(Deno.osUptime());
   * ```
   *
   * Wymaga uprawnienia `allow-sys`.
   *
   * @tags allow-sys
   * @category Runtime
   */
  export function osUptime(): number;

  /**
   * Opcje określające uprawnienia w kontekście testu albo wątku roboczego
   * (worker).
   *
   * `"inherit"` sprawia, że do kontekstu testu trafiają wszystkie uprawnienia
   * procesu nadrzędnego. `"none"` sprawia, że kontekst testu nie ma żadnych
   * uprawnień. Obiekt `PermissionOptionsObject` pozwala nadać kontekstowi testu
   * dokładniej określony zestaw uprawnień.
   *
   * @category Permissions
   */
  export type PermissionOptions = "inherit" | "none" | PermissionOptionsObject;

  /**
   * Zestaw opcji, który bardzo szczegółowo określa uprawnienia w kontekście
   * testu albo wątku roboczego.
   *
   * @category Permissions
   */
  export interface PermissionOptionsObject {
    /**
     * Określa, czy uprawnienie `env` ma zostać zażądane, czy odebrane.
     * Przy `"inherit"` bieżące uprawnienie `env` zostanie odziedziczone.
     * Przy `true` zostanie zażądane globalne uprawnienie `env`.
     * Przy `false` globalne uprawnienie `env` zostanie odebrane.
     *
     * @default {false}
     */
    env?: "inherit" | boolean | string[];

    /**
     * Określa, czy uprawnienie `ffi` ma zostać zażądane, czy odebrane.
     * Przy `"inherit"` bieżące uprawnienie `ffi` zostanie odziedziczone.
     * Przy `true` zostanie zażądane globalne uprawnienie `ffi`.
     * Przy `false` globalne uprawnienie `ffi` zostanie odebrane.
     *
     * @default {false}
     */
    ffi?: "inherit" | boolean | Array<string | URL>;

    /**
     * Określa, czy uprawnienie `import` ma zostać zażądane, czy odebrane.
     * Przy `"inherit"` bieżące uprawnienie `import` zostanie odziedziczone.
     * Przy `true` zostanie zażądane globalne uprawnienie `import`.
     * Przy `false` globalne uprawnienie `import` zostanie odebrane.
     * Przy `Array<string>` uprawnienia `import` zostaną zażądane dla podanych
     * domen.
     */
    import?: "inherit" | boolean | Array<string>;

    /**
     * Określa, czy uprawnienie `net` ma zostać zażądane, czy odebrane.
     * Przy `"inherit"` bieżące uprawnienie `net` zostanie odziedziczone.
     * Przy `true` zostanie zażądane globalne uprawnienie `net`.
     * Przy `false` globalne uprawnienie `net` zostanie odebrane.
     * Przy `string[]` uprawnienie `net` zostanie zażądane dla podanych hostów,
     * w formacie `"<host>[:<port>]`.
     *
     * @default {false}
     *
     * Przykłady:
     *
     * ```ts
     * import { assertEquals } from "jsr:@std/assert";
     *
     * Deno.test({
     *   name: "inherit",
     *   permissions: {
     *     net: "inherit",
     *   },
     *   async fn() {
     *     const status = await Deno.permissions.query({ name: "net" })
     *     assertEquals(status.state, "granted");
     *   },
     * });
     * ```
     *
     * ```ts
     * import { assertEquals } from "jsr:@std/assert";
     *
     * Deno.test({
     *   name: "true",
     *   permissions: {
     *     net: true,
     *   },
     *   async fn() {
     *     const status = await Deno.permissions.query({ name: "net" });
     *     assertEquals(status.state, "granted");
     *   },
     * });
     * ```
     *
     * ```ts
     * import { assertEquals } from "jsr:@std/assert";
     *
     * Deno.test({
     *   name: "false",
     *   permissions: {
     *     net: false,
     *   },
     *   async fn() {
     *     const status = await Deno.permissions.query({ name: "net" });
     *     assertEquals(status.state, "denied");
     *   },
     * });
     * ```
     *
     * ```ts
     * import { assertEquals } from "jsr:@std/assert";
     *
     * Deno.test({
     *   name: "localhost:8080",
     *   permissions: {
     *     net: ["localhost:8080"],
     *   },
     *   async fn() {
     *     const status = await Deno.permissions.query({ name: "net", host: "localhost:8080" });
     *     assertEquals(status.state, "granted");
     *   },
     * });
     * ```
     */
    net?: "inherit" | boolean | string[];

    /**
     * Określa, czy uprawnienie `read` ma zostać zażądane, czy odebrane.
     * Przy `"inherit"` bieżące uprawnienie `read` zostanie odziedziczone.
     * Przy `true` zostanie zażądane globalne uprawnienie `read`.
     * Przy `false` globalne uprawnienie `read` zostanie odebrane.
     * Przy `Array<string | URL>` uprawnienie `read` zostanie zażądane dla
     * podanych ścieżek plików.
     *
     * @default {false}
     */
    read?: "inherit" | boolean | Array<string | URL>;

    /**
     * Określa, czy uprawnienie `run` ma zostać zażądane, czy odebrane.
     * Przy `"inherit"` bieżące uprawnienie `run` zostanie odziedziczone.
     * Przy `true` zostanie zażądane globalne uprawnienie `run`.
     * Przy `false` globalne uprawnienie `run` zostanie odebrane.
     *
     * @default {false}
     */
    run?: "inherit" | boolean | Array<string | URL>;

    /**
     * Określa, czy uprawnienie `sys` ma zostać zażądane, czy odebrane.
     * Przy `"inherit"` bieżące uprawnienie `sys` zostanie odziedziczone.
     * Przy `true` zostanie zażądane globalne uprawnienie `sys`.
     * Przy `false` globalne uprawnienie `sys` zostanie odebrane.
     *
     * @default {false}
     */
    sys?: "inherit" | boolean | string[];

    /**
     * Określa, czy uprawnienie `write` ma zostać zażądane, czy odebrane.
     * Przy `"inherit"` bieżące uprawnienie `write` zostanie odziedziczone.
     * Przy `true` zostanie zażądane globalne uprawnienie `write`.
     * Przy `false` globalne uprawnienie `write` zostanie odebrane.
     * Przy `Array<string | URL>` uprawnienie `write` zostanie zażądane dla
     * podanych ścieżek plików.
     *
     * @default {false}
     */
    write?: "inherit" | boolean | Array<string | URL>;
  }

  /**
   * Kontekst przekazywany do funkcji testowej. Pozwala uzyskać informacje o
   * bieżącym teście albo zarejestrować w nim dodatkowe kroki.
   *
   * @category Testing
   */
  export interface TestContext {
    /** Nazwa bieżącego testu. */
    name: string;
    /** Adres URL (jako tekst) bieżącego testu. */
    origin: string;
    /**
     * Jeśli bieżący test jest krokiem innego testu, tutaj jest kontekst testu
     * nadrzędnego.
     */
    parent?: TestContext;

    /**
     * Uruchamia krok podrzędny testu lub kroku nadrzędnego. Zwraca obietnicę
     * (Promise), która rozwiązuje się wartością logiczną mówiącą, czy krok
     * zakończył się powodzeniem.
     *
     * Zwrócona obietnica nigdy nie jest odrzucana, chyba że argumenty są
     * nieprawidłowe.
     *
     * Jeśli test został pominięty, obietnica zwraca `false`.
     *
     * ```ts
     * Deno.test({
     *   name: "a parent test",
     *   async fn(t) {
     *     console.log("before the step");
     *     await t.step({
     *       name: "step 1",
     *       fn(t) {
     *         console.log("current step:", t.name);
     *       }
     *     });
     *     console.log("after the step");
     *   }
     * });
     * ```
     */
    step(definition: TestStepDefinition): Promise<boolean>;

    /**
     * Uruchamia krok podrzędny testu lub kroku nadrzędnego. Zwraca obietnicę
     * (Promise), która rozwiązuje się wartością logiczną mówiącą, czy krok
     * zakończył się powodzeniem.
     *
     * Zwrócona obietnica nigdy nie jest odrzucana, chyba że argumenty są
     * nieprawidłowe.
     *
     * Jeśli test został pominięty, obietnica zwraca `false`.
     *
     * ```ts
     * Deno.test(
     *   "a parent test",
     *   async (t) => {
     *     console.log("before the step");
     *     await t.step(
     *       "step 1",
     *       (t) => {
     *         console.log("current step:", t.name);
     *       }
     *     );
     *     console.log("after the step");
     *   }
     * );
     * ```
     */
    step(
      name: string,
      fn: (t: TestContext) => void | Promise<void>,
    ): Promise<boolean>;

    /**
     * Uruchamia krok podrzędny testu lub kroku nadrzędnego. Zwraca obietnicę
     * (Promise), która rozwiązuje się wartością logiczną mówiącą, czy krok
     * zakończył się powodzeniem.
     *
     * Zwrócona obietnica nigdy nie jest odrzucana, chyba że argumenty są
     * nieprawidłowe.
     *
     * Jeśli test został pominięty, obietnica zwraca `false`.
     *
     * ```ts
     * Deno.test(async function aParentTest(t) {
     *   console.log("before the step");
     *   await t.step(function step1(t) {
     *     console.log("current step:", t.name);
     *   });
     *   console.log("after the step");
     * });
     * ```
     */
    step(fn: (t: TestContext) => void | Promise<void>): Promise<boolean>;

    /**
     * Sprawdza, czy `actual` zgadza się z migawką (snapshot) zapisaną w pliku
     * migawek.
     *
     * Migawka jest zapisywana w `__snapshots__/<test file name>.snap` obok
     * pliku testu, pod kluczem utworzonym z nazwy testu (i kroku). Przy
     * pierwszym uruchomieniu plik migawek tworzy się, uruchamiając testy z
     * flagą `--update-snapshots`; plik trzeba zatwierdzić razem z testem. Przy
     * kolejnych uruchomieniach sprawdzenie kończy się niepowodzeniem, jeśli
     * zserializowana wartość nie zgadza się już z zapisaną migawką. Aby celowo
     * zmienić migawki, uruchom testy ponownie z `--update-snapshots`.
     *
     * Dla plików migawek w domyślnym miejscu nie są potrzebne uprawnienia
     * odczytu ani zapisu; własne `dir` lub `path` ich wymaga.
     *
     * Format pliku migawek jest zgodny z `assertSnapshot` z
     * [`@std/testing/snapshot`](https://jsr.io/@std/testing/doc/snapshot).
     *
     * ```ts
     * Deno.test("matches snapshot", async (t) => {
     *   await t.assertSnapshot({ hello: "world", example: 123 });
     * });
     * ```
     */
    assertSnapshot<T>(
      actual: T,
      options?: TestSnapshotOptions<T>,
    ): Promise<void>;

    /**
     * Sprawdza, czy `actual` zgadza się z migawką zapisaną w pliku migawek;
     * jeśli nie, używa `message` jako komunikatu błędu.
     *
     * ```ts
     * Deno.test("matches snapshot", async (t) => {
     *   await t.assertSnapshot(2 + 3, "should be five");
     * });
     * ```
     */
    assertSnapshot<T>(actual: T, message?: string): Promise<void>;
  }

  /**
   * Opcje, które można ustawić przy wywołaniu {@linkcode Deno.TestContext.assertSnapshot}.
   *
   * @category Testing
   */
  export interface TestSnapshotOptions<T = unknown> {
    /**
     * Katalog wyjściowy migawek, względny wobec katalogu pliku testu (albo
     * bezwzględny). Pliki migawek trafiają do tego katalogu zamiast do
     * domyślnego `__snapshots__`. Wymaga uprawnienia odczytu (a przy
     * `--update-snapshots` także zapisu) do tego katalogu.
     *
     * Jeśli podano i `dir`, i `path`, `dir` jest pomijane.
     */
    dir?: string;
    /**
     * Ścieżka wyjściowa migawki, względna wobec katalogu pliku testu (albo
     * bezwzględna). Migawka jest zapisywana w tym pliku zamiast w domyślnym
     * `__snapshots__/<test file name>.snap`. Wymaga uprawnienia odczytu (a przy
     * `--update-snapshots` także zapisu) do tego pliku.
     *
     * Jeśli podano i `dir`, i `path`, `dir` jest pomijane.
     */
    path?: string;
    /**
     * Nazwa migawki w pliku migawek, używana zamiast nazwy utworzonej z nazw
     * testu i kroku.
     */
    name?: string;
    /**
     * Komunikat błędu używany, gdy sprawdzenie się nie powiedzie, zamiast
     * wygenerowanego opisu różnic.
     */
    msg?: string;
    /**
     * Funkcja zamieniająca wartość na tekst przed porównaniem z zapisaną
     * migawką. Domyślnie serializator oparty na `Deno.inspect()`.
     */
    serializer?: (actual: T) => string;
  }

  /** @category Testing */
  export interface TestStepDefinition {
    /**
     * Funkcja testowa wykonywana po uruchomieniu tego kroku. Może przyjąć
     * argument z informacjami o kontekście bieżącego kroku.
     */
    fn: (t: TestContext) => void | Promise<void>;
    /** Nazwa kroku. */
    name: string;
    /**
     * Jeśli wartość jest prawdziwa (truthy), bieżący krok testu zostanie
     * pominięty.
     *
     * To szybki sposób na pominięcie kroku, ale można go też użyć do logiki
     * warunkowej, np. sprawdzenia, czy dostępna jest jakaś funkcja środowiska.
     */
    ignore?: boolean;
    /**
     * Sprawdza, czy po kroku testu liczba zakończonych operacji
     * asynchronicznych jest równa liczbie rozpoczętych. Dzięki temu testowany
     * kod nie zaczyna operacji asynchronicznych, na które potem nie czeka.
     * Pomaga to unikać błędów logiki i wycieków pamięci w kodzie aplikacji.
     *
     * Domyślnie przyjmuje wartość z testu lub kroku nadrzędnego.
     */
    sanitizeOps?: boolean;
    /**
     * Pilnuje, żeby krok testu nie „wyciekał” zasobów — np. otwartych plików
     * czy połączeń sieciowych — sprawdzając, czy zasoby otwarte na początku
     * kroku zgadzają się z otwartymi na jego końcu.
     *
     * Domyślnie przyjmuje wartość z testu lub kroku nadrzędnego.
     */
    sanitizeResources?: boolean;
    /**
     * Pilnuje, żeby krok testu nie zakończył przedwcześnie procesu, np. przez
     * wywołanie {@linkcode Deno.exit}.
     *
     * Domyślnie przyjmuje wartość z testu lub kroku nadrzędnego.
     */
    sanitizeExit?: boolean;
  }

  /** @category Testing */
  export interface TestDefinition {
    fn: (t: TestContext) => void | Promise<void>;
    /** Nazwa testu. */
    name: string;
    /**
     * Jeśli wartość jest prawdziwa (truthy), bieżący krok testu zostanie
     * pominięty.
     *
     * To szybki sposób na pominięcie kroku, ale można go też użyć do logiki
     * warunkowej, np. sprawdzenia, czy dostępna jest jakaś funkcja środowiska.
     */
    ignore?: boolean;
    /**
     * Jeśli przynajmniej jeden test ma `only` ustawione na `true`, uruchamiane
     * są tylko testy z `only` ustawionym na `true`, a cały zestaw testów kończy
     * się niepowodzeniem.
     */
    only?: boolean;
    /**
     * Sprawdza, czy po kroku testu liczba zakończonych operacji
     * asynchronicznych jest równa liczbie rozpoczętych. Dzięki temu testowany
     * kod nie zaczyna operacji asynchronicznych, na które potem nie czeka.
     * Pomaga to unikać błędów logiki i wycieków pamięci w kodzie aplikacji.
     *
     * Można to też włączyć globalnie flagą CLI `--sanitize-ops`, zmienną
     * środowiskową `DENO_TEST_SANITIZE_OPS=1` albo opcją `test.sanitizeOps` w
     * `deno.json`. Dla pojedynczego modułu można to ustawić przez {@linkcode Deno.test.sanitizer}.
     *
     * @default {false}
     */
    sanitizeOps?: boolean;
    /**
     * Pilnuje, żeby krok testu nie „wyciekał” zasobów — np. otwartych plików
     * czy połączeń sieciowych — sprawdzając, czy zasoby otwarte na początku
     * testu zgadzają się z otwartymi na jego końcu.
     *
     * Można to też włączyć globalnie flagą CLI `--sanitize-resources`, zmienną
     * środowiskową `DENO_TEST_SANITIZE_RESOURCES=1` albo opcją
     * `test.sanitizeResources` w `deno.json`. Dla pojedynczego modułu można to
     * ustawić przez {@linkcode Deno.test.sanitizer}.
     *
     * @default {false}
     */
    sanitizeResources?: boolean;
    /**
     * Pilnuje, żeby przypadek testowy nie zakończył przedwcześnie procesu, np.
     * przez wywołanie {@linkcode Deno.exit}.
     *
     * @default {true}
     */
    sanitizeExit?: boolean;
    /**
     * Określa uprawnienia, z którymi ma zostać uruchomiony test.
     *
     * Ustaw "inherit", żeby zachować uprawnienia wywołującego środowiska,
     * "none", żeby odebrać wszystkie uprawnienia, albo podaj dokładniejszy
     * zestaw uprawnień przez {@linkcode PermissionOptionsObject}.
     *
     * @default {"inherit"}
     */
    permissions?: PermissionOptions;
    /**
     * Maksymalny czas w milisekundach, przez jaki test może działać, zanim
     * zostanie oznaczony jako nieudany. Wykrywane są zarówno zawieszenia
     * asynchroniczne, jak i synchroniczne pętle zajmujące procesor.
     *
     * Jeśli nie ustawiono albo ustawiono `0`, test działa bez limitu czasu.
     */
    timeout?: number;
    /**
     * Ile razy ponownie uruchomić test, jeśli się nie powiedzie. Test uznaje
     * się za zaliczony, jeśli zaliczy dowolna próba. Przydatne przy testach
     * niestabilnych (flaky).
     *
     * Gdy ustawione, ma pierwszeństwo przed flagą `--retry`, także jawne `0`,
     * które wyłącza dla tego testu wartość domyślną z flagi.
     *
     * @default {0}
     */
    retry?: number;
    /**
     * Ile dodatkowych razy uruchomić test. Każde powtórzenie musi się powieść,
     * żeby test był zaliczony. Przydatne do wykrywania testów niestabilnych.
     * Razem z {@linkcode TestDefinition.retry} każde powtórzenie może być samo
     * ponawiane.
     *
     * Gdy ustawione, ma pierwszeństwo przed flagą `--repeats`, także jawne `0`,
     * które wyłącza dla tego testu wartość domyślną z flagi.
     *
     * @default {0}
     */
    repeats?: number;
  }

  /**
   * Rejestruje test, który zostanie uruchomiony, gdy w wierszu poleceń użyto
   * `deno test`, a moduł zawierający wygląda na moduł testowy.
   *
   * `fn` może być w razie potrzeby asynchroniczna.
   *
   * Testy są wykrywane przed ich wykonaniem, więc rejestracja musi nastąpić w
   * czasie wczytywania modułu.
   * Zagnieżdżone wywołania `Deno.test()` nie są obsługiwane.
   * Do testów zagnieżdżonych użyj `t.step()`.
   *
   * ```ts
   * import { assertEquals } from "jsr:@std/assert";
   *
   * Deno.test({
   *   name: "example test",
   *   fn() {
   *     assertEquals("world", "world");
   *   },
   * });
   *
   * Deno.test({
   *   name: "example ignored test",
   *   ignore: Deno.build.os === "windows",
   *   fn() {
   *     // This test is ignored only on Windows machines
   *   },
   * });
   *
   * Deno.test({
   *   name: "example async test",
   *   async fn() {
   *     const decoder = new TextDecoder("utf-8");
   *     const data = await Deno.readFile("hello_world.txt");
   *     assertEquals(decoder.decode(data), "Hello world");
   *   }
   * });
   * ```
   *
   * @category Testing
   */
  export const test: DenoTest;

  /**
   * @category Testing
   */
  export interface DenoTest {
    /**
     * Rejestruje test, który zostanie uruchomiony, gdy w wierszu poleceń użyto
     * `deno test`, a moduł zawierający wygląda na moduł testowy.
     *
     * `fn` może być w razie potrzeby asynchroniczna.
     *
     * ```ts
     * import { assertEquals } from "jsr:@std/assert";
     *
     * Deno.test({
     *   name: "example test",
     *   fn() {
     *     assertEquals("world", "world");
     *   },
     * });
     *
     * Deno.test({
     *   name: "example ignored test",
     *   ignore: Deno.build.os === "windows",
     *   fn() {
     *     // This test is ignored only on Windows machines
     *   },
     * });
     *
     * Deno.test({
     *   name: "example async test",
     *   async fn() {
     *     const decoder = new TextDecoder("utf-8");
     *     const data = await Deno.readFile("hello_world.txt");
     *     assertEquals(decoder.decode(data), "Hello world");
     *   }
     * });
     * ```
     *
     * @category Testing
     */
    (t: TestDefinition): void;

    /**
     * Rejestruje test, który zostanie uruchomiony, gdy w wierszu poleceń użyto
     * `deno test`, a moduł zawierający wygląda na moduł testowy.
     *
     * `fn` może być w razie potrzeby asynchroniczna.
     *
     * ```ts
     * import { assertEquals } from "jsr:@std/assert";
     *
     * Deno.test("My test description", () => {
     *   assertEquals("hello", "hello");
     * });
     *
     * Deno.test("My async test description", async () => {
     *   const decoder = new TextDecoder("utf-8");
     *   const data = await Deno.readFile("hello_world.txt");
     *   assertEquals(decoder.decode(data), "Hello world");
     * });
     * ```
     *
     * @category Testing
     */
    (name: string, fn: (t: TestContext) => void | Promise<void>): void;

    /**
     * Rejestruje test, który zostanie uruchomiony, gdy w wierszu poleceń użyto
     * `deno test`, a moduł zawierający wygląda na moduł testowy.
     *
     * `fn` może być w razie potrzeby asynchroniczna. Zadeklarowana funkcja musi
     * mieć nazwę.
     *
     * ```ts
     * import { assertEquals } from "jsr:@std/assert";
     *
     * Deno.test(function myTestName() {
     *   assertEquals("hello", "hello");
     * });
     *
     * Deno.test(async function myOtherTestName() {
     *   const decoder = new TextDecoder("utf-8");
     *   const data = await Deno.readFile("hello_world.txt");
     *   assertEquals(decoder.decode(data), "Hello world");
     * });
     * ```
     *
     * @category Testing
     */
    (fn: (t: TestContext) => void | Promise<void>): void;

    /**
     * Rejestruje test, który zostanie uruchomiony, gdy w wierszu poleceń użyto
     * `deno test`, a moduł zawierający wygląda na moduł testowy.
     *
     * `fn` może być w razie potrzeby asynchroniczna.
     *
     * ```ts
     * import { assert, fail, assertEquals } from "jsr:@std/assert";
     *
     * Deno.test("My test description", { permissions: { read: true } }, (): void => {
     *   assertEquals("hello", "hello");
     * });
     *
     * Deno.test("My async test description", { permissions: { read: false } }, async (): Promise<void> => {
     *   const decoder = new TextDecoder("utf-8");
     *   const data = await Deno.readFile("hello_world.txt");
     *   assertEquals(decoder.decode(data), "Hello world");
     * });
     * ```
     *
     * @category Testing
     */
    (
      name: string,
      options: Omit<TestDefinition, "fn" | "name">,
      fn: (t: TestContext) => void | Promise<void>,
    ): void;

    /**
     * Rejestruje test, który zostanie uruchomiony, gdy w wierszu poleceń użyto
     * `deno test`, a moduł zawierający wygląda na moduł testowy.
     *
     * `fn` może być w razie potrzeby asynchroniczna.
     *
     * ```ts
     * import { assertEquals } from "jsr:@std/assert";
     *
     * Deno.test(
     *   {
     *     name: "My test description",
     *     permissions: { read: true },
     *   },
     *   () => {
     *     assertEquals("hello", "hello");
     *   },
     * );
     *
     * Deno.test(
     *   {
     *     name: "My async test description",
     *     permissions: { read: false },
     *   },
     *   async () => {
     *     const decoder = new TextDecoder("utf-8");
     *     const data = await Deno.readFile("hello_world.txt");
     *     assertEquals(decoder.decode(data), "Hello world");
     *   },
     * );
     * ```
     *
     * @category Testing
     */
    (
      options: Omit<TestDefinition, "fn" | "name">,
      fn: (t: TestContext) => void | Promise<void>,
    ): void;

    /**
     * Rejestruje test, który zostanie uruchomiony, gdy w wierszu poleceń użyto
     * `deno test`, a moduł zawierający wygląda na moduł testowy.
     *
     * `fn` może być w razie potrzeby asynchroniczna. Zadeklarowana funkcja musi
     * mieć nazwę.
     *
     * ```ts
     * import { assertEquals } from "jsr:@std/assert";
     *
     * Deno.test(
     *   { permissions: { read: true } },
     *   function myTestName() {
     *     assertEquals("hello", "hello");
     *   },
     * );
     *
     * Deno.test(
     *   { permissions: { read: false } },
     *   async function myOtherTestName() {
     *     const decoder = new TextDecoder("utf-8");
     *     const data = await Deno.readFile("hello_world.txt");
     *     assertEquals(decoder.decode(data), "Hello world");
     *   },
     * );
     * ```
     *
     * @category Testing
     */
    (
      options: Omit<TestDefinition, "fn">,
      fn: (t: TestContext) => void | Promise<void>,
    ): void;

    /**
     * Rejestruje sparametryzowaną grupę testów, po jednym na każdy przypadek z
     * `cases`.
     *
     * Zwraca funkcję, która przyjmuje szablon nazwy i funkcję testową. Dla
     * każdego przypadku szablon nazwy jest wypełniany, a funkcja testowa
     * wywoływana z wartością (wartościami) przypadku, a po nich z {@linkcode TestContext}.
     *
     * Przypadki-tablice są rozkładane na kolejne argumenty; przypadki-obiekty
     * (lub wartości proste) są przekazywane jako jeden argument.
     *
     * Szablon nazwy obsługuje znaczniki w stylu `printf`, które po kolei
     * pobierają wartości przypadku (`%s`, `%d`/`%i`, `%f`, `%j`, `%o`/`%O`),
     * `%#` dla numeru przypadku liczonego od zera oraz `%%` dla samego znaku
     * `%`. Dla przypadków-obiektów `$key` (i `$key.nested`) wstawia odpowiednią
     * właściwość.
     *
     * ```ts
     * import { assertEquals } from "jsr:@std/assert";
     *
     * Deno.test.each([
     *   [1, 1, 2],
     *   [1, 2, 3],
     *   [2, 1, 3],
     * ])("add(%i, %i) = %i", (a, b, expected) => {
     *   assertEquals(a + b, expected);
     * });
     *
     * Deno.test.each([
     *   { a: 1, b: 1, sum: 2 },
     *   { a: 1, b: 2, sum: 3 },
     * ])("$a + $b = $sum", ({ a, b, sum }) => {
     *   assertEquals(a + b, sum);
     * });
     * ```
     *
     * @category Testing
     */
    each: TestEach;

    /** Skrótowa właściwość do pominięcia określonego przypadku testowego. */
    ignore: TestIgnore;

    /**
     * Skrótowa właściwość do uruchomienia wyłącznie określonego przypadku
     * testowego.
     */
    only: TestOnly;

    /**
     * Rejestruje funkcję wywoływaną przed wszystkimi testami w bieżącym
     * zakresie.
     *
     * Te funkcje są uruchamiane w kolejności FIFO (pierwsza dodana, pierwsza
     * wykonana).
     *
     * Jeśli podczas wykonywania tej funkcji zostanie rzucony wyjątek, pozostałe
     * funkcje `beforeAll` nie zostaną uruchomione.
     *
     * ```ts
     * Deno.test.beforeAll(() => {
     *   // Setup code that runs once before all tests
     *   console.log("Setting up test suite");
     * });
     * ```
     *
     * @category Testing
     */
    beforeAll(
      fn: () => void | Promise<void>,
    ): void;

    /**
     * Rejestruje funkcję wywoływaną przed każdym testem w bieżącym zakresie.
     *
     * Te funkcje są uruchamiane w kolejności FIFO (pierwsza dodana, pierwsza
     * wykonana).
     *
     * Jeśli podczas wykonywania tej funkcji zostanie rzucony wyjątek, pozostałe
     * funkcje nie zostaną uruchomione, a bieżący przypadek testowy zostanie
     * oznaczony jako nieudany.
     *
     * ```ts
     * Deno.test.beforeEach(() => {
     *   // Setup code that runs before each test
     *   console.log("Setting up test");
     * });
     * ```
     *
     * @category Testing
     */
    beforeEach(fn: () => void | Promise<void>): void;

    /**
     * Rejestruje funkcję wywoływaną po każdym teście w bieżącym zakresie.
     *
     * Te funkcje są uruchamiane w kolejności LIFO (ostatnia dodana, pierwsza
     * wykonana).
     *
     * Jeśli podczas wykonywania tej funkcji zostanie rzucony wyjątek, pozostałe
     * funkcje nie zostaną uruchomione, a bieżący przypadek testowy zostanie
     * oznaczony jako nieudany.
     *
     * ```ts
     * Deno.test.afterEach(() => {
     *   // Cleanup code that runs after each test
     *   console.log("Cleaning up test");
     * });
     * ```
     *
     * @category Testing
     */
    afterEach(fn: () => void | Promise<void>): void;

    /**
     * Rejestruje funkcję wywoływaną po zakończeniu wszystkich testów w bieżącym
     * zakresie.
     *
     * Te funkcje są uruchamiane w kolejności LIFO (ostatnia dodana, pierwsza
     * wykonana).
     *
     * Jeśli podczas wykonywania tej funkcji zostanie rzucony wyjątek, pozostałe
     * funkcje `afterAll` nie zostaną uruchomione.
     *
     * ```ts
     * Deno.test.afterAll(() => {
     *   // Cleanup code that runs once after all tests
     *   console.log("Cleaning up test suite");
     * });
     * ```
     *
     * @category Testing
     */
    afterAll(fn: () => void | Promise<void>): void;

    /**
     * Ustawia sprawdzanie (sanitizery) na poziomie modułu. Zastępuje flagi CLI
     * i ustawienia z pliku konfiguracyjnego, ale nadal może być zastąpione dla
     * pojedynczego testu przez `sanitizeOps` / `sanitizeResources` w opcjach
     * testu.
     *
     * Należy wywołać na początku modułu, przed rejestracją jakiegokolwiek
     * `Deno.test()` — każde wywołanie ustawia wartości domyślne dziedziczone
     * przez testy rejestrowane później, więc testy zarejestrowane przed
     * wywołaniem używają poprzednich wartości domyślnych.
     *
     * ```ts
     * // Enable both sanitizers for all tests in this file
     * Deno.test.sanitizer({ ops: true, resources: true });
     *
     * Deno.test("my test", () => {
     *   // This test will have ops and resources sanitizers enabled
     * });
     *
     * Deno.test({
     *   name: "override per-test",
     *   sanitizeOps: false,
     *   fn() {
     *     // This test opts out of ops sanitizer
     *   },
     * });
     * ```
     *
     * @category Testing
     */
    sanitizer(options: {
      /**
       * Włącza lub wyłącza sprawdzanie operacji (ops sanitizer) dla wszystkich
       * testów w tym module.
       */
      ops?: boolean;
      /**
       * Włącza lub wyłącza sprawdzanie zasobów (resources sanitizer) dla
       * wszystkich testów w tym module.
       */
      resources?: boolean;
    }): void;
  }

  /**
   * Rejestruje sparametryzowaną grupę testów. Zobacz {@linkcode DenoTest.each}.
   *
   * Pierwsze przeciążenie obsługuje przypadki-tablice (ich wartości są
   * rozkładane na kolejne argumenty); drugie obsługuje przypadki-obiekty lub
   * wartości proste (każdy przekazywany jako jeden argument, a po nim
   * {@linkcode TestContext}).
   *
   * {@linkcode TestContext} jest w czasie działania przekazywany też jako
   * ostatni argument do funkcji przypadków-tablic, ale nie widać tego w typach
   * ich parametrów, żeby wartości przypadków miały poprawne typy.
   *
   * @category Testing
   */
  export interface TestEach {
    <const T extends readonly unknown[]>(
      cases: readonly T[],
    ): {
      (
        name: string,
        fn: (...args: [...T]) => void | Promise<void>,
      ): void;
      (
        name: string,
        options: Omit<TestDefinition, "fn" | "name">,
        fn: (...args: [...T]) => void | Promise<void>,
      ): void;
    };
    <const T>(
      cases: readonly T[],
    ): {
      (
        name: string,
        fn: (value: T, t: TestContext) => void | Promise<void>,
      ): void;
      (
        name: string,
        options: Omit<TestDefinition, "fn" | "name">,
        fn: (value: T, t: TestContext) => void | Promise<void>,
      ): void;
    };
  }

  /**
   * Skrótowa właściwość do pominięcia określonego przypadku testowego. Zobacz
   * {@linkcode DenoTest.ignore}.
   *
   * @category Testing
   */
  export interface TestIgnore {
    (t: Omit<TestDefinition, "ignore">): void;
    (name: string, fn: (t: TestContext) => void | Promise<void>): void;
    (fn: (t: TestContext) => void | Promise<void>): void;
    (
      name: string,
      options: Omit<TestDefinition, "fn" | "name" | "ignore">,
      fn: (t: TestContext) => void | Promise<void>,
    ): void;
    (
      options: Omit<TestDefinition, "fn" | "name" | "ignore">,
      fn: (t: TestContext) => void | Promise<void>,
    ): void;
    (
      options: Omit<TestDefinition, "fn" | "ignore">,
      fn: (t: TestContext) => void | Promise<void>,
    ): void;
    /**
     * Rejestruje sparametryzowaną grupę pomijanych testów. Zobacz {@linkcode DenoTest.each}.
     */
    each: TestEach;
  }

  /**
   * Skrótowa właściwość do uruchomienia wyłącznie określonego przypadku
   * testowego. Zobacz {@linkcode DenoTest.only}.
   *
   * @category Testing
   */
  export interface TestOnly {
    (t: Omit<TestDefinition, "only">): void;
    (name: string, fn: (t: TestContext) => void | Promise<void>): void;
    (fn: (t: TestContext) => void | Promise<void>): void;
    (
      name: string,
      options: Omit<TestDefinition, "fn" | "name" | "only">,
      fn: (t: TestContext) => void | Promise<void>,
    ): void;
    (
      options: Omit<TestDefinition, "fn" | "name" | "only">,
      fn: (t: TestContext) => void | Promise<void>,
    ): void;
    (
      options: Omit<TestDefinition, "fn" | "only">,
      fn: (t: TestContext) => void | Promise<void>,
    ): void;
    /**
     * Rejestruje sparametryzowaną grupę testów uruchamianych wyłącznie (only).
     * Zobacz {@linkcode DenoTest.each}.
     */
    each: TestEach;
  }

  /**
   * Kontekst przekazywany do mierzonej funkcji (benchmark). Ta sama instancja
   * jest współdzielona przez kolejne iteracje pomiaru. Jej metody pozwalają np.
   * zmienić mierzony fragment funkcji.
   *
   * @category Testing
   */
  export interface BenchContext {
    /** Nazwa bieżącego pomiaru. */
    name: string;
    /** Adres URL (jako tekst) bieżącego pomiaru. */
    origin: string;

    /**
     * Uruchamia od nowa licznik czasu pomiaru. Należy wywołać po
     * przygotowaniach, które nie powinny być mierzone.
     *
     * Uwaga: tej metody nie należy używać w pomiarach, w których iteracja trwa
     * średnio krócej niż 10μs. Wtedy zostanie wyłączona, ale samo wywołanie i
     * tak zauważalnie wydłuży czas, co skończy się ostrzeżeniem.
     *
     * ```ts
     * Deno.bench("foo", async (t) => {
     *   const data = await Deno.readFile("data.txt");
     *   t.start();
     *   // some operation on `data`...
     * });
     * ```
     */
    start(): void;

    /**
     * Wcześniej zatrzymuje licznik czasu pomiaru. Należy wywołać przed
     * sprzątaniem, które nie powinno być mierzone.
     *
     * Uwaga: tej metody nie należy używać w pomiarach, w których iteracja trwa
     * średnio krócej niż 10μs. Wtedy zostanie wyłączona, ale samo wywołanie i
     * tak zauważalnie wydłuży czas, co skończy się ostrzeżeniem.
     *
     * ```ts
     * Deno.bench("foo", async (t) => {
     *   using file = await Deno.open("data.txt");
     *   t.start();
     *   // some operation on `file`...
     *   t.end();
     * });
     * ```
     */
    end(): void;
  }

  /**
   * Interfejs do definiowania pomiaru (benchmark) przez {@linkcode Deno.bench}.
   *
   * @category Testing
   */
  export interface BenchDefinition {
    /** Funkcja testowa, której czas będzie mierzony. */
    fn: (b: BenchContext) => void | Promise<void>;
    /** Nazwa testu, używana przy wyświetlaniu wyników. */
    name: string;
    /** Jeśli wartość jest prawdziwa (truthy), pomiar zostanie pominięty. */
    ignore?: boolean;
    /**
     * Nazwa grupy pomiaru.
     *
     * Pomiary w grupie dają podsumowanie czasu grupy, w którym porównywana jest
     * różnica wydajności między poszczególnymi testami grupy.
     */
    group?: string;
    /**
     * Ten pomiar ma być punktem odniesienia dla innych pomiarów.
     *
     * Jeśli w grupie jest kilka punktów odniesienia, używany jest pierwszy.
     */
    baseline?: boolean;
    /**
     * Jeśli przynajmniej jeden pomiar ma `only` ustawione na true, uruchamiane
     * są tylko pomiary z `only` ustawionym na `true`, a cały zestaw pomiarów
     * kończy się niepowodzeniem.
     */
    only?: boolean;
    /**
     * Liczba iteracji do wykonania.
     * @remarks Gdy pomiar jest bardzo szybki, ta liczba jest tylko sugestią,
     * żeby uzyskać dokładniejszy wynik.
     */
    n?: number;
    /**
     * Liczba przebiegów rozgrzewkowych przed pomiarem.
     * @remarks Rozgrzewka jest wykonywana zawsze, nawet przy `0`, żeby ustalić
     * szybkość pomiaru i poprawić wynik. Gdy pomiar jest bardzo szybki, ta
     * liczba jest tylko sugestią.
     */
    warmup?: number;
    /**
     * Pilnuje, żeby przypadek pomiaru nie zakończył przedwcześnie procesu, np.
     * przez wywołanie {@linkcode Deno.exit}.
     *
     * @default {true}
     */
    sanitizeExit?: boolean;
    /**
     * Określa uprawnienia, z którymi ma zostać uruchomiony pomiar.
     *
     * Ustaw `"inherit"`, żeby zachować uprawnienia wywołującego wątku.
     *
     * Ustaw `"none"`, żeby odebrać wszystkie uprawnienia.
     *
     * @default {"inherit"}
     */
    permissions?: PermissionOptions;
  }

  /**
   * Rejestruje pomiar (benchmark), który zostanie uruchomiony, gdy w wierszu
   * poleceń użyto `deno bench`, a moduł zawierający wygląda na moduł pomiarowy.
   *
   * Moduł „wygląda na moduł pomiarowy”, gdy `deno bench` wybierze go do
   * wykonania. Pliki podane wprost jako ścieżki do `deno bench` są uruchamiane
   * zawsze. Gdy `deno bench` uruchomiono bez ścieżek, przeszukuje katalog w
   * poszukiwaniu plików, których nazwa (bez rozszerzenia) kończy się na
   * `_bench` lub `.bench` albo brzmi dokładnie `bench`. Przykłady:
   * `foo_bench.ts`, `foo.bench.js`, `bench.ts`. Obsługiwane rozszerzenia są
   * takie same jak dla testów (`.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.mts`,
   * `.cjs`, `.cts`).
   *
   * Jeśli funkcja testowa (`fn`) zwraca obietnicę albo jest asynchroniczna,
   * narzędzie uruchamiające testy czeka na jej rozwiązanie, zanim uzna test za
   * zakończony.
   *
   * ```ts
   * import { assertEquals } from "jsr:@std/assert";
   *
   * Deno.bench({
   *   name: "example test",
   *   fn() {
   *     assertEquals("world", "world");
   *   },
   * });
   *
   * Deno.bench({
   *   name: "example ignored test",
   *   ignore: Deno.build.os === "windows",
   *   fn() {
   *     // This test is ignored only on Windows machines
   *   },
   * });
   *
   * Deno.bench({
   *   name: "example async test",
   *   async fn() {
   *     const decoder = new TextDecoder("utf-8");
   *     const data = await Deno.readFile("hello_world.txt");
   *     assertEquals(decoder.decode(data), "Hello world");
   *   }
   * });
   * ```
   *
   * @category Testing
   */
  export function bench(b: BenchDefinition): void;

  /**
   * Rejestruje pomiar (benchmark), który zostanie uruchomiony, gdy w wierszu
   * poleceń użyto `deno bench`, a moduł zawierający wygląda na moduł pomiarowy.
   *
   * Jeśli funkcja testowa (`fn`) zwraca obietnicę albo jest asynchroniczna,
   * narzędzie uruchamiające testy czeka na jej rozwiązanie, zanim uzna test za
   * zakończony.
   *
   * ```ts
   * import { assertEquals } from "jsr:@std/assert";
   *
   * Deno.bench("My test description", () => {
   *   assertEquals("hello", "hello");
   * });
   *
   * Deno.bench("My async test description", async () => {
   *   const decoder = new TextDecoder("utf-8");
   *   const data = await Deno.readFile("hello_world.txt");
   *   assertEquals(decoder.decode(data), "Hello world");
   * });
   * ```
   *
   * @category Testing
   */
  export function bench(
    name: string,
    fn: (b: BenchContext) => void | Promise<void>,
  ): void;

  /**
   * Rejestruje pomiar (benchmark), który zostanie uruchomiony, gdy w wierszu
   * poleceń użyto `deno bench`, a moduł zawierający wygląda na moduł pomiarowy.
   *
   * Jeśli funkcja testowa (`fn`) zwraca obietnicę albo jest asynchroniczna,
   * narzędzie uruchamiające testy czeka na jej rozwiązanie, zanim uzna test za
   * zakończony.
   *
   * ```ts
   * import { assertEquals } from "jsr:@std/assert";
   *
   * Deno.bench(function myTestName() {
   *   assertEquals("hello", "hello");
   * });
   *
   * Deno.bench(async function myOtherTestName() {
   *   const decoder = new TextDecoder("utf-8");
   *   const data = await Deno.readFile("hello_world.txt");
   *   assertEquals(decoder.decode(data), "Hello world");
   * });
   * ```
   *
   * @category Testing
   */
  export function bench(fn: (b: BenchContext) => void | Promise<void>): void;

  /**
   * Rejestruje pomiar (benchmark), który zostanie uruchomiony, gdy w wierszu
   * poleceń użyto `deno bench`, a moduł zawierający wygląda na moduł pomiarowy.
   *
   * Jeśli funkcja testowa (`fn`) zwraca obietnicę albo jest asynchroniczna,
   * narzędzie uruchamiające testy czeka na jej rozwiązanie, zanim uzna test za
   * zakończony.
   *
   * ```ts
   * import { assertEquals } from "jsr:@std/assert";
   *
   * Deno.bench(
   *   "My test description",
   *   { permissions: { read: true } },
   *   () => {
   *    assertEquals("hello", "hello");
   *   }
   * );
   *
   * Deno.bench(
   *   "My async test description",
   *   { permissions: { read: false } },
   *   async () => {
   *     const decoder = new TextDecoder("utf-8");
   *     const data = await Deno.readFile("hello_world.txt");
   *     assertEquals(decoder.decode(data), "Hello world");
   *   }
   * );
   * ```
   *
   * @category Testing
   */
  export function bench(
    name: string,
    options: Omit<BenchDefinition, "fn" | "name">,
    fn: (b: BenchContext) => void | Promise<void>,
  ): void;

  /**
   * Rejestruje pomiar (benchmark), który zostanie uruchomiony, gdy w wierszu
   * poleceń użyto `deno bench`, a moduł zawierający wygląda na moduł pomiarowy.
   *
   * Jeśli funkcja testowa (`fn`) zwraca obietnicę albo jest asynchroniczna,
   * narzędzie uruchamiające testy czeka na jej rozwiązanie, zanim uzna test za
   * zakończony.
   *
   * ```ts
   * import { assertEquals } from "jsr:@std/assert";
   *
   * Deno.bench(
   *   { name: "My test description", permissions: { read: true } },
   *   () => {
   *     assertEquals("hello", "hello");
   *   }
   * );
   *
   * Deno.bench(
   *   { name: "My async test description", permissions: { read: false } },
   *   async () => {
   *     const decoder = new TextDecoder("utf-8");
   *     const data = await Deno.readFile("hello_world.txt");
   *     assertEquals(decoder.decode(data), "Hello world");
   *   }
   * );
   * ```
   *
   * @category Testing
   */
  export function bench(
    options: Omit<BenchDefinition, "fn">,
    fn: (b: BenchContext) => void | Promise<void>,
  ): void;

  /**
   * Rejestruje pomiar (benchmark), który zostanie uruchomiony, gdy w wierszu
   * poleceń użyto `deno bench`, a moduł zawierający wygląda na moduł pomiarowy.
   *
   * Jeśli funkcja testowa (`fn`) zwraca obietnicę albo jest asynchroniczna,
   * narzędzie uruchamiające testy czeka na jej rozwiązanie, zanim uzna test za
   * zakończony.
   *
   * ```ts
   * import { assertEquals } from "jsr:@std/assert";
   *
   * Deno.bench(
   *   { permissions: { read: true } },
   *   function myTestName() {
   *     assertEquals("hello", "hello");
   *   }
   * );
   *
   * Deno.bench(
   *   { permissions: { read: false } },
   *   async function myOtherTestName() {
   *     const decoder = new TextDecoder("utf-8");
   *     const data = await Deno.readFile("hello_world.txt");
   *     assertEquals(decoder.decode(data), "Hello world");
   *   }
   * );
   * ```
   *
   * @category Testing
   */
  export function bench(
    options: Omit<BenchDefinition, "fn" | "name">,
    fn: (b: BenchContext) => void | Promise<void>,
  ): void;

  /**
   * Kończy proces Deno z opcjonalnym kodem wyjścia.
   *
   * Jeśli nie podano kodu wyjścia, Deno kończy działanie z kodem `0`.
   *
   * W kontekście wątku roboczego (worker) zamyka bieżący wątek przez wewnętrzną
   * operację zamykania wątków Deno. Nie wywołuje bieżącej właściwości
   * `self.close`.
   *
   * ```ts
   * Deno.exit(5);
   * ```
   *
   * @category Runtime
   */
  export function exit(code?: number): never;

  /**
   * Kod wyjścia procesu Deno.
   *
   * Jeśli nie podano kodu wyjścia, Deno przyjmuje kod `0`.
   *
   * Przy ustawianiu kodu wyjścia trzeba podać liczbę albo tekst, który nie daje
   * NaN; inaczej zostanie rzucony TypeError.
   *
   * ```ts
   * console.log(Deno.exitCode); //-> 0
   * Deno.exitCode = 1;
   * console.log(Deno.exitCode); //-> 1
   * ```
   *
   * @category Runtime
   */
  export var exitCode: number;

  /**
   * Interfejs z metodami do obsługi zmiennych środowiskowych procesu.
   *
   * Zmienne środowiskowe można też wczytać z pliku `.env`, używając flagi
   * `--env-file` przy uruchamianiu programu Deno:
   *
   * ```sh
   * deno run --env-file=.env --allow-env main.ts
   * ```
   *
   * Jeśli `--env-file` podano bez wartości, domyślnie wczytywany jest `.env` z
   * bieżącego katalogu roboczego:
   *
   * ```sh
   * deno run --env-file --allow-env main.ts
   * ```
   *
   * Więcej w [dokumentacji Deno](https://docs.deno.com/runtime/reference/env_variables/).
   *
   * @tags allow-env
   * @category Runtime
   */
  export interface Env {
    /**
     * Pobiera wartość zmiennej środowiskowej.
     *
     * Zwraca `undefined`, jeśli podana zmienna środowiskowa nie jest
     * zdefiniowana.
     *
     * ```ts
     * console.log(Deno.env.get("HOME"));  // e.g. outputs "/home/alice"
     * console.log(Deno.env.get("MADE_UP_VAR"));  // outputs undefined
     * ```
     *
     * Wymaga uprawnienia `allow-env`.
     *
     * @tags allow-env
     */
    get(key: string): string | undefined;

    /**
     * Ustawia wartość zmiennej środowiskowej.
     *
     * ```ts
     * Deno.env.set("SOME_VAR", "Value");
     * Deno.env.get("SOME_VAR");  // outputs "Value"
     * ```
     *
     * Wymaga uprawnienia `allow-env`.
     *
     * @tags allow-env
     */
    set(key: string, value: string): void;

    /**
     * Usuwa wartość zmiennej środowiskowej.
     *
     * ```ts
     * Deno.env.set("SOME_VAR", "Value");
     * Deno.env.delete("SOME_VAR");  // outputs "undefined"
     * ```
     *
     * Wymaga uprawnienia `allow-env`.
     *
     * @tags allow-env
     */
    delete(key: string): void;

    /**
     * Sprawdza, czy zmienna środowiskowa istnieje.
     *
     * ```ts
     * Deno.env.set("SOME_VAR", "Value");
     * Deno.env.has("SOME_VAR");  // outputs true
     * ```
     *
     * Wymaga uprawnienia `allow-env`.
     *
     * @tags allow-env
     */
    has(key: string): boolean;

    /**
     * Zwraca migawkę zmiennych środowiskowych z chwili wywołania jako zwykły
     * obiekt kluczy i wartości.
     *
     * ```ts
     * Deno.env.set("TEST_VAR", "A");
     * const myEnv = Deno.env.toObject();
     * console.log(myEnv.SHELL);
     * Deno.env.set("TEST_VAR", "B");
     * console.log(myEnv.TEST_VAR);  // outputs "A"
     * ```
     *
     * Wymaga uprawnienia `allow-env`.
     *
     * @tags allow-env
     */
    toObject(): { [index: string]: string };
  }

  /**
   * Interfejs z metodami do obsługi zmiennych środowiskowych procesu.
   *
   * @tags allow-env
   * @category Runtime
   */
  export const env: Env;

  /**
   * Zwraca ścieżkę do bieżącego pliku wykonywalnego deno.
   *
   * ```ts
   * console.log(Deno.execPath());  // e.g. "/home/alice/.local/bin/deno"
   * ```
   *
   * @category Runtime
   */
  export function execPath(): string;

  /**
   * Zmienia bieżący katalog roboczy na podaną ścieżkę.
   *
   * ```ts
   * Deno.chdir("/home/userA");
   * Deno.chdir("../userB");
   * Deno.chdir("C:\\Program Files (x86)\\Java");
   * ```
   *
   * Rzuca {@linkcode Deno.errors.NotFound}, jeśli nie znaleziono katalogu.
   *
   * Rzuca {@linkcode Deno.errors.PermissionDenied}, jeśli użytkownik nie ma w
   * systemie operacyjnym praw dostępu do plików.
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category Runtime
   */
  export function chdir(directory: string | URL): void;

  /**
   * Zwraca tekst z bieżącym katalogiem roboczym.
   *
   * Jeśli do bieżącego katalogu prowadzi kilka ścieżek (przez dowiązania
   * symboliczne), `cwd()` może zwrócić dowolną z nich.
   *
   * ```ts
   * const currentWorkingDirectory = Deno.cwd();
   * ```
   *
   * Rzuca {@linkcode Deno.errors.NotFound}, jeśli katalog jest niedostępny.
   *
   * @category Runtime
   */
  export function cwd(): string;

  /**
   * Tworzy `newpath` jako dowiązanie twarde (hard link) do `oldpath`.
   *
   * ```ts
   * await Deno.link("old/name", "new/name");
   * ```
   *
   * Wymaga uprawnień `allow-read` i `allow-write`.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function link(oldpath: string, newpath: string): Promise<void>;

  /**
   * Synchronicznie tworzy `newpath` jako dowiązanie twarde (hard link) do
   * `oldpath`.
   *
   * ```ts
   * Deno.linkSync("old/name", "new/name");
   * ```
   *
   * Wymaga uprawnień `allow-read` i `allow-write`.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function linkSync(oldpath: string, newpath: string): void;

  /**
   * Wyliczenie (enum) określające tryb przesuwania pozycji (seek) dla API
   * wejścia/wyjścia, które to obsługują.
   *
   * @category I/O
   */
  export enum SeekMode {
    /* Przesunięcie od początku pliku/zasobu. */
    Start = 0,
    /* Przesunięcie od bieżącej pozycji w pliku/zasobie. */
    Current = 1,
    /* Przesunięcie od końca bieżącego pliku/zasobu. */
    End = 2,
  }

  /**
   * Otwiera plik i rozwiązuje się instancją {@linkcode Deno.FsFile}. Przy
   * opcjach otwarcia `create` lub `createNew` plik nie musi wcześniej istnieć.
   * Jeśli zmienną z plikiem zadeklarujesz słowem `using`, środowisko
   * uruchomieniowe samo zamknie plik, gdy zmienna wyjdzie poza zakres.
   *
   * ```ts
   * using file = await Deno.open("/foo/bar.txt", { read: true, write: true });
   * // Do work with file
   * ```
   *
   * Można też zamknąć zasób ręcznie po zakończeniu pracy z nim.
   *
   * ```ts
   * const file = await Deno.open("/foo/bar.txt", { read: true, write: true });
   * // Do work with file
   * file.close();
   * ```
   *
   * Wymaga uprawnień `allow-read` i/lub `allow-write`, zależnie od opcji.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function open(
    path: string | URL,
    options?: OpenOptions,
  ): Promise<FsFile>;

  /**
   * Synchronicznie otwiera plik i zwraca instancję {@linkcode Deno.FsFile}.
   * Przy opcjach otwarcia `create` lub `createNew` plik nie musi wcześniej
   * istnieć. Jeśli zmienną z plikiem zadeklarujesz słowem `using`, środowisko
   * uruchomieniowe samo zamknie plik, gdy zmienna wyjdzie poza zakres.
   *
   * ```ts
   * using file = Deno.openSync("/foo/bar.txt", { read: true, write: true });
   * // Do work with file
   * ```
   *
   * Można też zamknąć zasób ręcznie po zakończeniu pracy z nim.
   *
   * ```ts
   * const file = Deno.openSync("/foo/bar.txt", { read: true, write: true });
   * // Do work with file
   * file.close();
   * ```
   *
   * Wymaga uprawnień `allow-read` i/lub `allow-write`, zależnie od opcji.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function openSync(path: string | URL, options?: OpenOptions): FsFile;

  /**
   * Tworzy plik, jeśli nie istnieje, albo obcina istniejący do zera, i
   * rozwiązuje się instancją {@linkcode Deno.FsFile}.
   *
   * ```ts
   * const file = await Deno.create("/foo/bar.txt");
   * ```
   *
   * Wymaga uprawnień `allow-read` i `allow-write`.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function create(path: string | URL): Promise<FsFile>;

  /**
   * Tworzy plik, jeśli nie istnieje, albo obcina istniejący do zera, i zwraca
   * instancję {@linkcode Deno.FsFile}.
   *
   * ```ts
   * const file = Deno.createSync("/foo/bar.txt");
   * ```
   *
   * Wymaga uprawnień `allow-read` i `allow-write`.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function createSync(path: string | URL): FsFile;

  /**
   * Abstrakcja Deno do odczytu i zapisu plików.
   *
   * To najprostszy sposób obsługi plików w Deno, zalecany zamiast osobnych
   * funkcji z przestrzeni nazw `Deno`.
   *
   * ```ts
   * using file = await Deno.open("/foo/bar.txt", { read: true });
   * const fileInfo = await file.stat();
   * if (fileInfo.isFile) {
   *   const buf = new Uint8Array(100);
   *   const numberOfBytesRead = await file.read(buf); // 11 bytes
   *   const text = new TextDecoder().decode(buf);  // "hello world"
   * }
   * ```
   *
   * @category File System
   */
  export class FsFile implements Disposable {
    /**
     * Instancja {@linkcode ReadableStream} z zawartością pliku (bajty). Ułatwia
     * współpracę z innymi API opartymi na strumieniach webowych.
     *
     * ```ts
     * using file = await Deno.open("my_file.txt", { read: true });
     * const decoder = new TextDecoder();
     * for await (const chunk of file.readable) {
     *   console.log(decoder.decode(chunk));
     * }
     * ```
     *
     * Strumień do odczytu *przejmuje plik na własność*: odczytanie strumienia
     * do końca (albo jego anulowanie) automatycznie zamyka plik, więc nie
     * zamykaj pliku samodzielnie, dopóki strumień jest jeszcze czytany.
     */
    readonly readable: ReadableStream<Uint8Array<ArrayBuffer>>;
    /**
     * Instancja {@linkcode WritableStream} do zapisu zawartości pliku. Ułatwia
     * współpracę z innymi API opartymi na strumieniach webowych.
     *
     * ```ts
     * const items = ["hello", "world"];
     * using file = await Deno.open("my_file.txt", { write: true });
     * const encoder = new TextEncoder();
     * const writer = file.writable.getWriter();
     * for (const item of items) {
     *   await writer.write(encoder.encode(item));
     * }
     * ```
     *
     * Strumień do zapisu *przejmuje plik na własność*: zamknięcie lub
     * przerwanie strumienia automatycznie zamyka plik, więc nie zamykaj pliku
     * samodzielnie, dopóki strumień jest jeszcze używany.
     */
    readonly writable: WritableStream<Uint8Array<ArrayBufferLike>>;
    /**
     * Zapisuje zawartość bufora (`p`) do pliku.
     *
     * Rozwiązuje się liczbą zapisanych bajtów.
     *
     * **Nie ma gwarancji, że cały bufor zostanie zapisany w jednym wywołaniu.**
     *
     * ```ts
     * const encoder = new TextEncoder();
     * const data = encoder.encode("Hello world");
     * using file = await Deno.open("/foo/bar.txt", { write: true });
     * const bytesWritten = await file.write(data); // 11
     * ```
     *
     * @category I/O
     */
    write(p: Uint8Array): Promise<number>;
    /**
     * Synchronicznie zapisuje zawartość bufora (`p`) do pliku.
     *
     * Zwraca liczbę zapisanych bajtów.
     *
     * **Nie ma gwarancji, że cały bufor zostanie zapisany w jednym wywołaniu.**
     *
     * ```ts
     * const encoder = new TextEncoder();
     * const data = encoder.encode("Hello world");
     * using file = Deno.openSync("/foo/bar.txt", { write: true });
     * const bytesWritten = file.writeSync(data); // 11
     * ```
     */
    writeSync(p: Uint8Array): number;
    /**
     * Obcina (albo wydłuża) plik do podanej długości `len`. Jeśli nie podano
     * `len`, cała zawartość pliku jest usuwana.
     *
     * ### Obcięcie całego pliku
     *
     * ```ts
     * using file = await Deno.open("my_file.txt", { write: true });
     * await file.truncate();
     * ```
     *
     * ### Obcięcie części pliku
     *
     * ```ts
     * // if "my_file.txt" contains the text "hello world":
     * using file = await Deno.open("my_file.txt", { write: true });
     * await file.truncate(7);
     * const buf = new Uint8Array(100);
     * await file.read(buf);
     * const text = new TextDecoder().decode(buf); // "hello w"
     * ```
     */
    truncate(len?: number): Promise<void>;
    /**
     * Synchronicznie obcina (albo wydłuża) plik do podanej długości `len`.
     * Jeśli nie podano `len`, cała zawartość pliku jest usuwana.
     *
     * ### Obcięcie całego pliku
     *
     * ```ts
     * using file = Deno.openSync("my_file.txt", { write: true });
     * file.truncateSync();
     * ```
     *
     * ### Obcięcie części pliku
     *
     * ```ts
     * // if "my_file.txt" contains the text "hello world":
     * using file = Deno.openSync("my_file.txt", { write: true });
     * file.truncateSync(7);
     * const buf = new Uint8Array(100);
     * file.readSync(buf);
     * const text = new TextDecoder().decode(buf); // "hello w"
     * ```
     */
    truncateSync(len?: number): void;
    /**
     * Wczytuje dane z pliku do bufora (`p`).
     *
     * Rozwiązuje się liczbą bajtów wczytanych podczas operacji albo końcem
     * danych EOF (`null`), jeśli nie było już nic do odczytu.
     *
     * Odczyt może się powieść i zwrócić `0` bajtów. Nie oznacza to EOF.
     *
     * **Nie ma gwarancji, że cały bufor zostanie wypełniony w jednym
     * wywołaniu.**
     *
     * ```ts
     * // if "/foo/bar.txt" contains the text "hello world":
     * using file = await Deno.open("/foo/bar.txt");
     * const buf = new Uint8Array(100);
     * const numberOfBytesRead = await file.read(buf); // 11 bytes
     * const text = new TextDecoder().decode(buf);  // "hello world"
     * ```
     */
    read(p: Uint8Array): Promise<number | null>;
    /**
     * Synchronicznie wczytuje dane z pliku do bufora (`p`).
     *
     * Zwraca liczbę bajtów wczytanych podczas operacji albo koniec danych EOF
     * (`null`), jeśli nie było już nic do odczytu.
     *
     * Odczyt może się powieść i zwrócić `0` bajtów. Nie oznacza to EOF.
     *
     * **Nie ma gwarancji, że cały bufor zostanie wypełniony w jednym
     * wywołaniu.**
     *
     * ```ts
     * // if "/foo/bar.txt" contains the text "hello world":
     * using file = Deno.openSync("/foo/bar.txt");
     * const buf = new Uint8Array(100);
     * const numberOfBytesRead = file.readSync(buf); // 11 bytes
     * const text = new TextDecoder().decode(buf);  // "hello world"
     * ```
     */
    readSync(p: Uint8Array): number | null;
    /**
     * Przesuwa pozycję o `offset` w trybie podanym w `whence`. Wywołanie
     * rozwiązuje się nową pozycją w zasobie (w bajtach od początku).
     *
     * ```ts
     * // Given the file contains "Hello world" text, which is 11 bytes long:
     * using file = await Deno.open(
     *   "hello.txt",
     *   { read: true, write: true, truncate: true, create: true },
     * );
     * await file.write(new TextEncoder().encode("Hello world"));
     *
     * // advance cursor 6 bytes
     * const cursorPosition = await file.seek(6, Deno.SeekMode.Start);
     * console.log(cursorPosition);  // 6
     * const buf = new Uint8Array(100);
     * await file.read(buf);
     * console.log(new TextDecoder().decode(buf)); // "world"
     * ```
     *
     * Tryby przesuwania działają tak:
     *
     * ```ts
     * // Given the file contains "Hello world" text, which is 11 bytes long:
     * const file = await Deno.open(
     *   "hello.txt",
     *   { read: true, write: true, truncate: true, create: true },
     * );
     * await file.write(new TextEncoder().encode("Hello world"));
     *
     * // Seek 6 bytes from the start of the file
     * console.log(await file.seek(6, Deno.SeekMode.Start)); // "6"
     * // Seek 2 more bytes from the current position
     * console.log(await file.seek(2, Deno.SeekMode.Current)); // "8"
     * // Seek backwards 2 bytes from the end of the file
     * console.log(await file.seek(-2, Deno.SeekMode.End)); // "9" (i.e. 11-2)
     * ```
     */
    seek(offset: number | bigint, whence: SeekMode): Promise<number>;
    /**
     * Synchronicznie przesuwa pozycję o `offset` w trybie podanym w `whence`.
     * Zwraca nową pozycję w zasobie (w bajtach od początku).
     *
     * ```ts
     * using file = Deno.openSync(
     *   "hello.txt",
     *   { read: true, write: true, truncate: true, create: true },
     * );
     * file.writeSync(new TextEncoder().encode("Hello world"));
     *
     * // advance cursor 6 bytes
     * const cursorPosition = file.seekSync(6, Deno.SeekMode.Start);
     * console.log(cursorPosition);  // 6
     * const buf = new Uint8Array(100);
     * file.readSync(buf);
     * console.log(new TextDecoder().decode(buf)); // "world"
     * ```
     *
     * Tryby przesuwania działają tak:
     *
     * ```ts
     * // Given the file contains "Hello world" text, which is 11 bytes long:
     * using file = Deno.openSync(
     *   "hello.txt",
     *   { read: true, write: true, truncate: true, create: true },
     * );
     * file.writeSync(new TextEncoder().encode("Hello world"));
     *
     * // Seek 6 bytes from the start of the file
     * console.log(file.seekSync(6, Deno.SeekMode.Start)); // "6"
     * // Seek 2 more bytes from the current position
     * console.log(file.seekSync(2, Deno.SeekMode.Current)); // "8"
     * // Seek backwards 2 bytes from the end of the file
     * console.log(file.seekSync(-2, Deno.SeekMode.End)); // "9" (i.e. 11-2)
     * ```
     */
    seekSync(offset: number | bigint, whence: SeekMode): number;
    /**
     * Rozwiązuje się obiektem {@linkcode Deno.FileInfo} dla tego pliku.
     *
     * ```ts
     * import { assert } from "jsr:@std/assert";
     *
     * using file = await Deno.open("hello.txt");
     * const fileInfo = await file.stat();
     * assert(fileInfo.isFile);
     * ```
     */
    stat(): Promise<FileInfo>;
    /**
     * Synchronicznie zwraca {@linkcode Deno.FileInfo} dla tego pliku.
     *
     * ```ts
     * import { assert } from "jsr:@std/assert";
     *
     * using file = Deno.openSync("hello.txt")
     * const fileInfo = file.statSync();
     * assert(fileInfo.isFile);
     * ```
     */
    statSync(): FileInfo;
    /**
     * Zapisuje na dysk wszystkie oczekujące operacje na danych i metadanych
     * podanego strumienia pliku.
     *
     * ```ts
     * const file = await Deno.open(
     *   "my_file.txt",
     *   { read: true, write: true, create: true },
     * );
     * await file.write(new TextEncoder().encode("Hello World"));
     * await file.truncate(1);
     * await file.sync();
     * console.log(await Deno.readTextFile("my_file.txt")); // H
     * ```
     *
     * @category I/O
     */
    sync(): Promise<void>;
    /**
     * Synchronicznie zapisuje na dysk wszystkie oczekujące operacje na danych i
     * metadanych podanego strumienia pliku.
     *
     * ```ts
     * const file = Deno.openSync(
     *   "my_file.txt",
     *   { read: true, write: true, create: true },
     * );
     * file.writeSync(new TextEncoder().encode("Hello World"));
     * file.truncateSync(1);
     * file.syncSync();
     * console.log(Deno.readTextFileSync("my_file.txt")); // H
     * ```
     *
     * @category I/O
     */
    syncSync(): void;
    /**
     * Zapisuje na dysk wszystkie oczekujące operacje na danych podanego
     * strumienia pliku.
     *  ```ts
     * using file = await Deno.open(
     *   "my_file.txt",
     *   { read: true, write: true, create: true },
     * );
     * await file.write(new TextEncoder().encode("Hello World"));
     * await file.syncData();
     * console.log(await Deno.readTextFile("my_file.txt")); // Hello World
     * ```
     *
     * @category I/O
     */
    syncData(): Promise<void>;
    /**
     * Synchronicznie zapisuje na dysk wszystkie oczekujące operacje na danych
     * podanego strumienia pliku.
     *
     *  ```ts
     * using file = Deno.openSync(
     *   "my_file.txt",
     *   { read: true, write: true, create: true },
     * );
     * file.writeSync(new TextEncoder().encode("Hello World"));
     * file.syncDataSync();
     * console.log(Deno.readTextFileSync("my_file.txt")); // Hello World
     * ```
     *
     * @category I/O
     */
    syncDataSync(): void;
    /**
     * Zmienia czas dostępu (`atime`) i modyfikacji (`mtime`) zasobu strumienia
     * pliku. Czasy podaje się w sekundach (czas UNIX od epoki) albo jako
     * obiekty `Date`.
     *
     * ```ts
     * using file = await Deno.open("file.txt", { create: true, write: true });
     * await file.utime(1556495550, new Date());
     * ```
     *
     * @category File System
     */
    utime(atime: number | Date, mtime: number | Date): Promise<void>;
    /**
     * Synchronicznie zmienia czas dostępu (`atime`) i modyfikacji (`mtime`)
     * zasobu strumienia pliku. Czasy podaje się w sekundach (czas UNIX od
     * epoki) albo jako obiekty `Date`.
     *
     * ```ts
     * using file = Deno.openSync("file.txt", { create: true, write: true });
     * file.utime(1556495550, new Date());
     * ```
     *
     * @category File System
     */
    utimeSync(atime: number | Date, mtime: number | Date): void;
    /**
     * Sprawdza, czy zasób pliku jest terminalem (TTY).
     *
     * ```ts
     * // This example is system and context specific
     * using file = await Deno.open("/dev/tty6");
     * file.isTerminal(); // true
     * ```
     */
    isTerminal(): boolean;
    /**
     * Włącza lub wyłącza tryb surowy (raw) terminala TTY. W trybie surowym
     * znaki są odczytywane i zwracane bez przetwarzania. Całe specjalne
     * przetwarzanie znaków przez terminal jest wyłączone, łącznie z
     * wyświetlaniem (echem) wpisywanych znaków. Odczyt z urządzenia TTY w
     * trybie surowym jest szybszy niż w trybie kanonicznym.
     *
     * ```ts
     * using file = await Deno.open("/dev/tty6");
     * file.setRaw(true, { cbreak: true });
     * ```
     */
    setRaw(mode: boolean, options?: SetRawOptions): void;
    /**
     * Zakłada na plik doradczą blokadę systemu plików.
     *
     * @param [exclusive=false]
     */
    lock(exclusive?: boolean): Promise<void>;
    /**
     * Synchronicznie zakłada na plik doradczą blokadę systemu plików.
     *
     * @param [exclusive=false]
     */
    lockSync(exclusive?: boolean): void;
    /**
     * Próbuje założyć na plik doradczą blokadę systemu plików. Zwraca `true`,
     * jeśli blokadę założono, i `false`, jeśli plik jest już zablokowany.
     *
     * W odróżnieniu od {@linkcode Deno.FsFile.lock} ta metoda nie czeka, gdy
     * blokady nie da się założyć.
     *
     * @param [exclusive=false]
     */
    tryLock(exclusive?: boolean): Promise<boolean>;
    /**
     * Synchronicznie próbuje założyć na plik doradczą blokadę systemu plików.
     * Zwraca `true`, jeśli blokadę założono, i `false`, jeśli plik jest już
     * zablokowany.
     *
     * W odróżnieniu od {@linkcode Deno.FsFile.lockSync} ta metoda nie czeka,
     * gdy blokady nie da się założyć.
     *
     * @param [exclusive=false]
     */
    tryLockSync(exclusive?: boolean): boolean;
    /**
     * Zdejmuje z pliku doradczą blokadę systemu plików.
     */
    unlock(): Promise<void>;
    /**
     * Synchronicznie zdejmuje z pliku doradczą blokadę systemu plików.
     */
    unlockSync(): void;
    /**
     * Zamyka plik. Zamykanie pliku po zakończeniu pracy z nim jest ważne, żeby
     * nie wyciekały zasoby.
     *
     * ```ts
     * using file = await Deno.open("my_file.txt");
     * // do work with "file" object
     * ```
     */
    close(): void;

    [Symbol.dispose](): void;
  }

  /**
   * Zwraca rozmiar konsoli w kolumnach i wierszach.
   *
   * ```ts
   * const { columns, rows } = Deno.consoleSize();
   * ```
   *
   * Zwraca rozmiar okna konsoli zgłaszany przez system operacyjny. Nie mówi,
   * ile znaków zmieści się w oknie konsoli, ale może być częścią takiego
   * obliczenia.
   *
   * Rzuca błąd, jeśli żaden ze strumieni stdin, stdout i stderr nie jest
   * podłączony do terminala (np. wszystkie są przekierowane albo idą przez
   * potok). Przed wywołaniem sprawdź to przez {@linkcode Deno.stdout.isTerminal}.
   *
   * @category I/O
   */
  export function consoleSize(): {
    columns: number;
    rows: number;
  };

  /** @category I/O */
  export interface SetRawOptions {
    /**
     * Opcja `cbreak` sprawia, że znaki odpowiadające sygnałom nadal są
     * generowane. Przy wyłączaniu trybu surowego ta opcja jest pomijana.
     * Obecnie działa tylko na Linuksie i macOS.
     */
    cbreak: boolean;
  }

  /**
   * Odwołanie do `stdin`, przez które można czytać wprost ze `stdin`.
   *
   * Implementuje specyficzne dla Deno interfejsy {@linkcode https://jsr.io/@std/io/doc/types/~/Reader | Reader},
   * {@linkcode https://jsr.io/@std/io/doc/types/~/ReaderSync | ReaderSync} i
   * {@linkcode https://jsr.io/@std/io/doc/types/~/Closer | Closer}, a także
   * udostępnia interfejs {@linkcode ReadableStream}.
   *
   * ### Odczyt porcji ze strumienia do odczytu
   *
   * ```ts
   * const decoder = new TextDecoder();
   * for await (const chunk of Deno.stdin.readable) {
   *   const text = decoder.decode(chunk);
   *   // do something with the text
   * }
   * ```
   *
   * @category I/O
   */
  export const stdin: {
    /**
     * Wczytuje dane przychodzące ze `stdin` do bufora (`p`).
     *
     * Rozwiązuje się liczbą bajtów wczytanych podczas operacji albo końcem
     * danych EOF (`null`), jeśli nie było już nic do odczytu.
     *
     * Odczyt może się powieść i zwrócić `0` bajtów. Nie oznacza to EOF.
     *
     * **Nie ma gwarancji, że cały bufor zostanie wypełniony w jednym
     * wywołaniu.**
     *
     * ```ts
     * // If the text "hello world" is piped into the script:
     * const buf = new Uint8Array(100);
     * const numberOfBytesRead = await Deno.stdin.read(buf); // 11 bytes
     * const text = new TextDecoder().decode(buf);  // "hello world"
     * ```
     *
     * @category I/O
     */
    read(p: Uint8Array): Promise<number | null>;
    /**
     * Synchronicznie wczytuje dane przychodzące ze `stdin` do bufora (`p`).
     *
     * Zwraca liczbę bajtów wczytanych podczas operacji albo koniec danych EOF
     * (`null`), jeśli nie było już nic do odczytu.
     *
     * Odczyt może się powieść i zwrócić `0` bajtów. Nie oznacza to EOF.
     *
     * **Nie ma gwarancji, że cały bufor zostanie wypełniony w jednym
     * wywołaniu.**
     *
     * ```ts
     * // If the text "hello world" is piped into the script:
     * const buf = new Uint8Array(100);
     * const numberOfBytesRead = Deno.stdin.readSync(buf); // 11 bytes
     * const text = new TextDecoder().decode(buf);  // "hello world"
     * ```
     *
     * @category I/O
     */
    readSync(p: Uint8Array): number | null;
    /**
     * Zamyka `stdin` i zwalnia zasób.
     *
     * ```ts
     * Deno.stdin.close();
     * ```
     */
    close(): void;
    /** Interfejs strumienia do odczytu dla `stdin`. */
    readonly readable: ReadableStream<Uint8Array<ArrayBuffer>>;
    /**
     * Włącza lub wyłącza tryb surowy (raw) terminala TTY. W trybie surowym
     * znaki są odczytywane i zwracane bez przetwarzania. Całe specjalne
     * przetwarzanie znaków przez terminal jest wyłączone, łącznie z
     * wyświetlaniem (echem) wpisywanych znaków. Odczyt z urządzenia TTY w
     * trybie surowym jest szybszy niż w trybie kanonicznym.
     *
     * ```ts
     * Deno.stdin.setRaw(true, { cbreak: true });
     * ```
     *
     * @category I/O
     */
    setRaw(mode: boolean, options?: SetRawOptions): void;
    /**
     * Sprawdza, czy `stdin` jest terminalem (TTY).
     *
     * ```ts
     * // This example is system and context specific
     * Deno.stdin.isTerminal(); // true
     * ```
     *
     * @category I/O
     */
    isTerminal(): boolean;
  };
  /**
   * Odwołanie do `stdout`, przez które można pisać wprost do `stdout`.
   * Implementuje specyficzne dla Deno interfejsy {@linkcode https://jsr.io/@std/io/doc/types/~/Writer | Writer},
   * {@linkcode https://jsr.io/@std/io/doc/types/~/WriterSync | WriterSync} i
   * {@linkcode https://jsr.io/@std/io/doc/types/~/Closer | Closer}, a także
   * udostępnia interfejs {@linkcode WritableStream}.
   *
   * To konstrukcje niskiego poziomu; interfejs {@linkcode console} jest
   * prostszym sposobem pracy ze `stdout` i `stderr`.
   *
   * @category I/O
   */
  export const stdout: {
    /**
     * Zapisuje zawartość bufora (`p`) do `stdout`.
     *
     * Rozwiązuje się liczbą zapisanych bajtów.
     *
     * **Nie ma gwarancji, że cały bufor zostanie zapisany w jednym wywołaniu.**
     *
     * ```ts
     * const encoder = new TextEncoder();
     * const data = encoder.encode("Hello world");
     * const bytesWritten = await Deno.stdout.write(data); // 11
     * ```
     *
     * @category I/O
     */
    write(p: Uint8Array): Promise<number>;
    /**
     * Synchronicznie zapisuje zawartość bufora (`p`) do `stdout`.
     *
     * Zwraca liczbę zapisanych bajtów.
     *
     * **Nie ma gwarancji, że cały bufor zostanie zapisany w jednym wywołaniu.**
     *
     * ```ts
     * const encoder = new TextEncoder();
     * const data = encoder.encode("Hello world");
     * const bytesWritten = Deno.stdout.writeSync(data); // 11
     * ```
     */
    writeSync(p: Uint8Array): number;
    /**
     * Zamyka `stdout` i zwalnia zasób.
     *
     * ```ts
     * Deno.stdout.close();
     * ```
     */
    close(): void;
    /** Interfejs strumienia do zapisu dla `stdout`. */
    readonly writable: WritableStream<Uint8Array<ArrayBufferLike>>;
    /**
     * Sprawdza, czy `stdout` jest terminalem (TTY).
     *
     * ```ts
     * // This example is system and context specific
     * Deno.stdout.isTerminal(); // true
     * ```
     *
     * @category I/O
     */
    isTerminal(): boolean;
  };
  /**
   * Odwołanie do `stderr`, przez które można pisać wprost do `stderr`.
   * Implementuje specyficzne dla Deno interfejsy {@linkcode https://jsr.io/@std/io/doc/types/~/Writer | Writer},
   * {@linkcode https://jsr.io/@std/io/doc/types/~/WriterSync | WriterSync} i
   * {@linkcode https://jsr.io/@std/io/doc/types/~/Closer | Closer}, a także
   * udostępnia interfejs {@linkcode WritableStream}.
   *
   * To konstrukcje niskiego poziomu; interfejs {@linkcode console} jest
   * prostszym sposobem pracy ze `stdout` i `stderr`.
   *
   * @category I/O
   */
  export const stderr: {
    /**
     * Zapisuje zawartość bufora (`p`) do `stderr`.
     *
     * Rozwiązuje się liczbą zapisanych bajtów.
     *
     * **Nie ma gwarancji, że cały bufor zostanie zapisany w jednym wywołaniu.**
     *
     * ```ts
     * const encoder = new TextEncoder();
     * const data = encoder.encode("Hello world");
     * const bytesWritten = await Deno.stderr.write(data); // 11
     * ```
     *
     * @category I/O
     */
    write(p: Uint8Array): Promise<number>;
    /**
     * Synchronicznie zapisuje zawartość bufora (`p`) do `stderr`.
     *
     * Zwraca liczbę zapisanych bajtów.
     *
     * **Nie ma gwarancji, że cały bufor zostanie zapisany w jednym wywołaniu.**
     *
     * ```ts
     * const encoder = new TextEncoder();
     * const data = encoder.encode("Hello world");
     * const bytesWritten = Deno.stderr.writeSync(data); // 11
     * ```
     */
    writeSync(p: Uint8Array): number;
    /**
     * Zamyka `stderr` i zwalnia zasób.
     *
     * ```ts
     * Deno.stderr.close();
     * ```
     */
    close(): void;
    /** Interfejs strumienia do zapisu dla `stderr`. */
    readonly writable: WritableStream<Uint8Array<ArrayBufferLike>>;
    /**
     * Sprawdza, czy `stderr` jest terminalem (TTY).
     *
     * ```ts
     * // This example is system and context specific
     * Deno.stderr.isTerminal(); // true
     * ```
     *
     * @category I/O
     */
    isTerminal(): boolean;
  };

  /**
   * Opcje, które można ustawić przy {@linkcode Deno.open} i {@linkcode Deno.openSync}.
   *
   * @category File System
   */
  export interface OpenOptions {
    /**
     * Ustawia dostęp do odczytu. Przy `true` otwarty plik ma być możliwy do
     * odczytu.
     *
     * @default {true}
     */
    read?: boolean;
    /**
     * Ustawia dostęp do zapisu. Przy `true` otwarty plik ma być możliwy do
     * zapisu. Jeśli plik już istnieje, każdy zapis nadpisuje jego zawartość,
     * domyślnie bez obcinania pliku.
     *
     * @default {false}
     */
    write?: boolean;
    /**
     * Ustawia tryb dopisywania. Przy `true` zapisy są dopisywane na końcu pliku
     * zamiast nadpisywać dotychczasową zawartość.
     *
     * Ustawienie `{ write: true, append: true }` działa tak samo jak samo `{ append: true }`.
     *
     * @default {false}
     */
    append?: boolean;
    /**
     * Ustawia obcinanie istniejącego pliku. Jeśli plik zostanie otwarty z tą
     * opcją, a już istnieje, zostanie obcięty do rozmiaru `0`. Żeby obcinanie
     * zadziałało, plik musi być otwarty z dostępem do zapisu.
     *
     * @default {false}
     */
    truncate?: boolean;
    /**
     * Pozwala utworzyć nowy plik, jeśli pod podaną ścieżką jeszcze go nie ma.
     * Wymaga dostępu do zapisu lub dopisywania.
     *
     * @default {false}
     */
    create?: boolean;
    /**
     * Przy `true` w miejscu docelowym nie może istnieć żaden plik, katalog ani
     * dowiązanie symboliczne. Wymaga dostępu do zapisu lub dopisywania. Gdy
     * createNew ma wartość `true`, opcje create i truncate są pomijane.
     *
     * @default {false}
     */
    createNew?: boolean;
    /**
     * Uprawnienia użyte przy tworzeniu pliku (domyślnie `0o666`, przed
     * zastosowaniem umask procesu).
     *
     * Pomijane na Windows.
     */
    mode?: number;
  }

  /**
   * Opcje, które można ustawić przy {@linkcode Deno.readFile} lub {@linkcode Deno.readFileSync}.
   *
   * @category File System
   */
  export interface ReadFileOptions {
    /**
     * Sygnał przerwania (abort signal), który pozwala anulować odczyt pliku.
     * Gdy sygnał zostanie przerwany, operacja readFile zostanie zatrzymana, a
     * zwrócona obietnica odrzucona błędem AbortError.
     */
    signal?: AbortSignal;
  }

  /**
   * Opcje, które można ustawić przy {@linkcode Deno.mkdir} i {@linkcode Deno.mkdirSync}.
   *
   * @category File System
   */
  export interface MkdirOptions {
    /**
     * Przy `true` tworzone są też wszystkie katalogi pośrednie (jak w poleceniu
     * powłoki `mkdir -p`).
     *
     * Katalogi pośrednie są tworzone z tymi samymi uprawnieniami.
     *
     * Gdy recursive ma wartość `true`, wywołanie kończy się bez błędu (i bez
     * zmiany uprawnień), jeśli pod ścieżką już jest katalog albo ścieżka jest
     * dowiązaniem symbolicznym do istniejącego katalogu.
     *
     * @default {false}
     */
    recursive?: boolean;
    /**
     * Uprawnienia użyte przy tworzeniu katalogu (domyślnie `0o777`, przed
     * zastosowaniem umask procesu).
     *
     * Pomijane na Windows.
     */
    mode?: number;
  }

  /**
   * Tworzy nowy katalog pod podaną ścieżką.
   *
   * ```ts
   * await Deno.mkdir("new_dir");
   * await Deno.mkdir("nested/directories", { recursive: true });
   * await Deno.mkdir("restricted_access_dir", { mode: 0o700 });
   * ```
   *
   * Rzuca błąd, jeśli katalog już istnieje, chyba że `recursive` ma wartość
   * `true`.
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  export function mkdir(
    path: string | URL,
    options?: MkdirOptions,
  ): Promise<void>;

  /**
   * Synchronicznie tworzy nowy katalog pod podaną ścieżką.
   *
   * ```ts
   * Deno.mkdirSync("new_dir");
   * Deno.mkdirSync("nested/directories", { recursive: true });
   * Deno.mkdirSync("restricted_access_dir", { mode: 0o700 });
   * ```
   *
   * Rzuca błąd, jeśli katalog już istnieje, chyba że `recursive` ma wartość
   * `true`.
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  export function mkdirSync(path: string | URL, options?: MkdirOptions): void;

  /**
   * Opcje, które można ustawić przy {@linkcode Deno.makeTempDir}, {@linkcode Deno.makeTempDirSync},
   * {@linkcode Deno.makeTempFile} i {@linkcode Deno.makeTempFileSync}.
   *
   * @category File System
   */
  export interface MakeTempOptions {
    /**
     * Katalog, w którym ma powstać katalog tymczasowy (domyślnie ze zmiennej
     * środowiskowej `TMPDIR` albo domyślny katalog systemu, zwykle `/tmp`).
     *
     * Jeśli podany `dir` jest względny, ścieżka zwracana przez `makeTempFile()`
     * i `makeTempDir()` też będzie względna. Pamiętaj o tym przy zmianie
     * katalogu roboczego.
     */
    dir?: string;
    /**
     * Tekst umieszczany przed losową częścią nazwy katalogu tymczasowego.
     */
    prefix?: string;
    /**
     * Tekst umieszczany po losowej części nazwy katalogu tymczasowego.
     */
    suffix?: string;
  }

  /**
   * Tworzy nowy katalog tymczasowy w domyślnym katalogu plików tymczasowych,
   * chyba że podano `dir`. Inne opcje pozwalają dodać do nazwy katalogu
   * przedrostek `prefix` i przyrostek `suffix`.
   *
   * Wywołanie rozwiązuje się pełną ścieżką nowo utworzonego katalogu.
   *
   * Wiele programów wywołujących tę funkcję jednocześnie utworzy różne
   * katalogi. Usunięcie katalogu, gdy nie jest już potrzebny, należy do
   * wywołującego.
   *
   * ```ts
   * const tempDirName0 = await Deno.makeTempDir();  // e.g. /tmp/2894ea76
   * const tempDirName1 = await Deno.makeTempDir({ prefix: 'my_temp' }); // e.g. /tmp/my_temp339c944d
   * ```
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  // TODO(ry) Nie sprawdza uprawnień.
  export function makeTempDir(options?: MakeTempOptions): Promise<string>;

  /**
   * Synchronicznie tworzy nowy katalog tymczasowy w domyślnym katalogu plików
   * tymczasowych, chyba że podano `dir`. Inne opcje pozwalają dodać do nazwy
   * katalogu przedrostek `prefix` i przyrostek `suffix`.
   *
   * Zwraca pełną ścieżkę nowo utworzonego katalogu.
   *
   * Wiele programów wywołujących tę funkcję jednocześnie utworzy różne
   * katalogi. Usunięcie katalogu, gdy nie jest już potrzebny, należy do
   * wywołującego.
   *
   * ```ts
   * const tempDirName0 = Deno.makeTempDirSync();  // e.g. /tmp/2894ea76
   * const tempDirName1 = Deno.makeTempDirSync({ prefix: 'my_temp' });  // e.g. /tmp/my_temp339c944d
   * ```
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  // TODO(ry) Nie sprawdza uprawnień.
  export function makeTempDirSync(options?: MakeTempOptions): string;

  /**
   * Tworzy nowy plik tymczasowy w domyślnym katalogu plików tymczasowych, chyba
   * że podano `dir`.
   *
   * Inne opcje pozwalają dodać do nazwy przedrostek `prefix` i przyrostek
   * `suffix`.
   *
   * Wywołanie rozwiązuje się pełną ścieżką nowo utworzonego pliku.
   *
   * Wiele programów wywołujących tę funkcję jednocześnie utworzy różne pliki.
   * Usunięcie pliku, gdy nie jest już potrzebny, należy do wywołującego.
   *
   * ```ts
   * const tmpFileName0 = await Deno.makeTempFile();  // e.g. /tmp/419e0bf2
   * const tmpFileName1 = await Deno.makeTempFile({ prefix: 'my_temp' });  // e.g. /tmp/my_temp754d3098
   * ```
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  export function makeTempFile(options?: MakeTempOptions): Promise<string>;

  /**
   * Synchronicznie tworzy nowy plik tymczasowy w domyślnym katalogu plików
   * tymczasowych, chyba że podano `dir`.
   *
   * Inne opcje pozwalają dodać do nazwy przedrostek `prefix` i przyrostek
   * `suffix`.
   *
   * Zwraca pełną ścieżkę nowo utworzonego pliku.
   *
   * Wiele programów wywołujących tę funkcję jednocześnie utworzy różne pliki.
   * Usunięcie pliku, gdy nie jest już potrzebny, należy do wywołującego.
   *
   * ```ts
   * const tempFileName0 = Deno.makeTempFileSync(); // e.g. /tmp/419e0bf2
   * const tempFileName1 = Deno.makeTempFileSync({ prefix: 'my_temp' });  // e.g. /tmp/my_temp754d3098
   * ```
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  export function makeTempFileSync(options?: MakeTempOptions): string;

  /**
   * Zmienia uprawnienia pliku lub katalogu pod podaną ścieżką. Pomija umask
   * procesu.
   *
   * ```ts
   * await Deno.chmod("/path/to/file", 0o666);
   * ```
   *
   * Tryb to ciąg 3 cyfr ósemkowych. Pierwsza (skrajnie lewa) określa
   * uprawnienia właściciela, druga — grupy, ostatnia (skrajnie prawa) —
   * pozostałych. Na przykład przy trybie 0o764 właściciel (7) może czytać,
   * zapisywać i wykonywać, grupa (6) może czytać i zapisywać, a wszyscy inni
   * (4) mogą tylko czytać.
   *
   * | Cyfra | Znaczenie |
   * | ----- | --------- |
   * | 7     | odczyt, zapis i wykonywanie |
   * | 6     | odczyt i zapis |
   * | 5     | odczyt i wykonywanie |
   * | 4     | tylko odczyt |
   * | 3     | zapis i wykonywanie |
   * | 2     | tylko zapis |
   * | 1     | tylko wykonywanie |
   * | 0     | brak uprawnień |
   *
   * Uwaga: na Windows można zmieniać tylko uprawnienia odczytu i zapisu.
   * Rozróżnienie na właściciela, grupę i pozostałych nie jest obsługiwane.
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  export function chmod(path: string | URL, mode: number): Promise<void>;

  /**
   * Synchronicznie zmienia uprawnienia pliku lub katalogu pod podaną ścieżką.
   * Pomija umask procesu.
   *
   * ```ts
   * Deno.chmodSync("/path/to/file", 0o666);
   * ```
   *
   * Pełny opis: {@linkcode Deno.chmod}.
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  export function chmodSync(path: string | URL, mode: number): void;

  /**
   * Zmienia właściciela zwykłego pliku lub katalogu.
   *
   * Ta funkcja nie jest dostępna na Windows.
   *
   * ```ts
   * await Deno.chown("myFile.txt", 1000, 1002);
   * ```
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * Na Windows rzuca Error (nie zaimplementowano).
   *
   * @tags allow-write
   * @category File System
   *
   * @param path ścieżka do pliku
   * @param uid identyfikator użytkownika (UID) nowego właściciela albo `null`,
   * żeby go nie zmieniać
   * @param gid identyfikator grupy (GID) nowego właściciela albo `null`, żeby
   * jej nie zmieniać
   */
  export function chown(
    path: string | URL,
    uid: number | null,
    gid: number | null,
  ): Promise<void>;

  /**
   * Synchronicznie zmienia właściciela zwykłego pliku lub katalogu.
   *
   * Ta funkcja nie jest dostępna na Windows.
   *
   * ```ts
   * Deno.chownSync("myFile.txt", 1000, 1002);
   * ```
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * Na Windows rzuca Error (nie zaimplementowano).
   *
   * @tags allow-write
   * @category File System
   *
   * @param path ścieżka do pliku
   * @param uid identyfikator użytkownika (UID) nowego właściciela albo `null`,
   * żeby go nie zmieniać
   * @param gid identyfikator grupy (GID) nowego właściciela albo `null`, żeby
   * jej nie zmieniać
   */
  export function chownSync(
    path: string | URL,
    uid: number | null,
    gid: number | null,
  ): void;

  /**
   * Opcje, które można ustawić przy {@linkcode Deno.remove} i {@linkcode Deno.removeSync}.
   *
   * @category File System
   */
  export interface RemoveOptions {
    /**
     * Przy `true` ścieżka zostanie usunięta, nawet jeśli jest niepustym
     * katalogiem.
     *
     * @default {false}
     */
    recursive?: boolean;
  }

  /**
   * Usuwa podany plik lub katalog.
   *
   * ```ts
   * await Deno.remove("/path/to/empty_dir/or/file");
   * await Deno.remove("/path/to/populated_dir/or/file", { recursive: true });
   * ```
   *
   * Rzuca błąd przy braku uprawnień, gdy ścieżki nie znaleziono albo gdy
   * ścieżka jest niepustym katalogiem, a opcja `recursive` nie ma wartości
   * `true`.
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  export function remove(
    path: string | URL,
    options?: RemoveOptions,
  ): Promise<void>;

  /**
   * Synchronicznie usuwa podany plik lub katalog.
   *
   * ```ts
   * Deno.removeSync("/path/to/empty_dir/or/file");
   * Deno.removeSync("/path/to/populated_dir/or/file", { recursive: true });
   * ```
   *
   * Rzuca błąd przy braku uprawnień, gdy ścieżki nie znaleziono albo gdy
   * ścieżka jest niepustym katalogiem, a opcja `recursive` nie ma wartości
   * `true`.
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  export function removeSync(path: string | URL, options?: RemoveOptions): void;

  /**
   * Synchronicznie zmienia nazwę (przenosi) `oldpath` na `newpath`. Ścieżki
   * mogą być plikami lub katalogami. Jeśli `newpath` już istnieje i nie jest
   * katalogiem, `renameSync()` go zastępuje. Gdy `oldpath` i `newpath` są w
   * różnych katalogach, mogą obowiązywać ograniczenia zależne od systemu
   * operacyjnego.
   *
   * ```ts
   * Deno.renameSync("old/path", "new/path");
   * ```
   *
   * W systemach uniksowych ta operacja nie podąża za dowiązaniami symbolicznymi
   * w żadnej ze ścieżek.
   *
   * To, kiedy operacja rzuca błędy i jakie, zależy od platformy. Zmiana nazwy
   * na niepusty katalog zawsze jest błędem.
   *
   * Wymaga uprawnień `allow-read` i `allow-write`.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function renameSync(
    oldpath: string | URL,
    newpath: string | URL,
  ): void;

  /**
   * Zmienia nazwę (przenosi) `oldpath` na `newpath`. Ścieżki mogą być plikami
   * lub katalogami. Jeśli `newpath` już istnieje i nie jest katalogiem,
   * `rename()` go zastępuje. Gdy `oldpath` i `newpath` są w różnych katalogach,
   * mogą obowiązywać ograniczenia zależne od systemu operacyjnego.
   *
   * ```ts
   * await Deno.rename("old/path", "new/path");
   * ```
   *
   * W systemach uniksowych ta operacja nie podąża za dowiązaniami symbolicznymi
   * w żadnej ze ścieżek.
   *
   * To, kiedy operacja rzuca błędy i jakie, zależy od platformy. Zmiana nazwy
   * na niepusty katalog zawsze jest błędem.
   *
   * Wymaga uprawnień `allow-read` i `allow-write`.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function rename(
    oldpath: string | URL,
    newpath: string | URL,
  ): Promise<void>;

  /**
   * Asynchronicznie wczytuje i zwraca całą zawartość pliku jako tekst
   * zdekodowany z UTF-8.
   *
   * ```ts
   * const data = await Deno.readTextFile("hello.txt");
   * console.log(data);
   * ```
   *
   * Zwrócona obietnica jest odrzucana, gdy operacja się nie powiedzie, np. z
   * {@linkcode Deno.errors.NotFound}, gdy plik nie istnieje, {@linkcode Deno.errors.IsADirectory},
   * gdy `path` wskazuje katalog, albo {@linkcode Deno.errors.PermissionDenied},
   * gdy nie przyznano wymaganego uprawnienia.
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function readTextFile(
    path: string | URL,
    options?: ReadFileOptions,
  ): Promise<string>;

  /**
   * Synchronicznie wczytuje i zwraca całą zawartość pliku jako tekst
   * zdekodowany z UTF-8.
   *
   * ```ts
   * const data = Deno.readTextFileSync("hello.txt");
   * console.log(data);
   * ```
   *
   * Rzuca błąd, gdy operacja się nie powiedzie, np. {@linkcode Deno.errors.NotFound},
   * gdy plik nie istnieje, {@linkcode Deno.errors.IsADirectory}, gdy `path`
   * wskazuje katalog, albo {@linkcode Deno.errors.PermissionDenied}, gdy nie
   * przyznano wymaganego uprawnienia.
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function readTextFileSync(path: string | URL): string;

  /**
   * Wczytuje całą zawartość pliku i rozwiązuje się nią jako tablicą bajtów. W
   * razie potrzeby bajty można zamienić na tekst przez `TextDecoder`. Przy
   * odczycie katalogu obietnica jest odrzucana z błędem.
   *
   * ```ts
   * const decoder = new TextDecoder("utf-8");
   * const data = await Deno.readFile("hello.txt");
   * console.log(decoder.decode(data));
   * ```
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function readFile(
    path: string | URL,
    options?: ReadFileOptions,
  ): Promise<Uint8Array<ArrayBuffer>>;

  /**
   * Synchronicznie wczytuje i zwraca całą zawartość pliku jako tablicę bajtów.
   * W razie potrzeby bajty można zamienić na tekst przez `TextDecoder`. Przy
   * odczycie katalogu rzuca błąd.
   *
   * ```ts
   * const decoder = new TextDecoder("utf-8");
   * const data = Deno.readFileSync("hello.txt");
   * console.log(decoder.decode(data));
   * ```
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function readFileSync(path: string | URL): Uint8Array<ArrayBuffer>;

  /**
   * Informacje o pliku, zwracane przez {@linkcode Deno.stat}, {@linkcode Deno.lstat},
   * {@linkcode Deno.statSync} i {@linkcode Deno.lstatSync} albo przez wywołanie
   * `stat()` i `statSync()` na instancji {@linkcode Deno.FsFile}.
   *
   * @category File System
   */
  export interface FileInfo {
    /**
     * Prawda, jeśli to informacje o zwykłym pliku. Wyklucza się wzajemnie z
     * `FileInfo.isDirectory` i `FileInfo.isSymlink`.
     */
    isFile: boolean;
    /**
     * Prawda, jeśli to informacje o zwykłym katalogu. Wyklucza się wzajemnie z
     * `FileInfo.isFile` i `FileInfo.isSymlink`.
     */
    isDirectory: boolean;
    /**
     * Prawda, jeśli to informacje o dowiązaniu symbolicznym. Wyklucza się
     * wzajemnie z `FileInfo.isFile` i `FileInfo.isDirectory`.
     */
    isSymlink: boolean;
    /** Rozmiar pliku w bajtach. */
    size: number;
    /**
     * Czas ostatniej modyfikacji pliku. Odpowiada polu `mtime` ze `stat` na
     * Linuksie/macOS i `ftLastWriteTime` na Windows. Może nie być dostępny na
     * wszystkich platformach.
     */
    mtime: Date | null;
    /**
     * Czas ostatniego dostępu do pliku. Odpowiada polu `atime` ze `stat` na
     * Uniksie i `ftLastAccessTime` na Windows. Może nie być dostępny na
     * wszystkich platformach.
     */
    atime: Date | null;
    /**
     * Czas utworzenia pliku. Odpowiada polu `birthtime` ze `stat` na macOS/BSD
     * i `ftCreationTime` na Windows. Może nie być dostępny na wszystkich
     * platformach.
     */
    birthtime: Date | null;
    /**
     * Czas ostatniej zmiany pliku. Odpowiada polu `ctime` ze `stat` na
     * macOS/BSD i `ChangeTime` na Windows. Może nie być dostępny na wszystkich
     * platformach.
     */
    ctime: Date | null;
    /** Identyfikator urządzenia, na którym jest plik. */
    dev: number;
    /**
     * W systemach uniksowych odpowiada numerowi i-węzła (inode). Na Windows to
     * numer indeksu pliku, unikalny w obrębie woluminu. Może nie być dostępny
     * na wszystkich platformach.
     */
    ino: number | null;
    /**
     * Surowe bity `st_mode` ze standardowymi uniksowymi uprawnieniami tego
     * pliku lub katalogu.
     */
    mode: number | null;
    /** Liczba dowiązań twardych wskazujących ten plik. */
    nlink: number | null;
    /**
     * Identyfikator użytkownika właściciela tego pliku.
     *
     * _Tylko Linux/macOS._
     */
    uid: number | null;
    /**
     * Identyfikator grupy właściciela tego pliku.
     *
     * _Tylko Linux/macOS._
     */
    gid: number | null;
    /**
     * Identyfikator urządzenia tego pliku.
     *
     * _Tylko Linux/macOS._
     */
    rdev: number | null;
    /**
     * Rozmiar bloku dla operacji wejścia/wyjścia systemu plików.
     *
     * _Tylko Linux/macOS._
     */
    blksize: number | null;
    /** Liczba bloków przydzielonych plikowi, w jednostkach po 512 bajtów. */
    blocks: number | null;
    /**
     * Prawda, jeśli to informacje o urządzeniu blokowym.
     *
     * _Tylko Linux/macOS._
     */
    isBlockDevice: boolean | null;
    /**
     * Prawda, jeśli to informacje o urządzeniu znakowym.
     *
     * _Tylko Linux/macOS._
     */
    isCharDevice: boolean | null;
    /**
     * Prawda, jeśli to informacje o kolejce FIFO.
     *
     * _Tylko Linux/macOS._
     */
    isFifo: boolean | null;
    /**
     * Prawda, jeśli to informacje o gnieździe.
     *
     * _Tylko Linux/macOS._
     */
    isSocket: boolean | null;
  }

  /**
   * Rozwiązuje się bezwzględną, znormalizowaną ścieżką, z rozwiązanymi
   * dowiązaniami symbolicznymi.
   *
   * ```ts
   * // e.g. given /home/alice/file.txt and current directory /home/alice
   * await Deno.symlink("file.txt", "symlink_file.txt");
   * const realPath = await Deno.realPath("./file.txt");
   * const realSymLinkPath = await Deno.realPath("./symlink_file.txt");
   * console.log(realPath);  // outputs "/home/alice/file.txt"
   * console.log(realSymLinkPath);  // outputs "/home/alice/file.txt"
   * ```
   *
   * Wymaga uprawnienia `allow-read` dla ścieżki docelowej.
   *
   * Jeśli ścieżka docelowa jest względna, wymaga też uprawnienia `allow-read`
   * dla bieżącego katalogu (`CWD`).
   *
   * @tags allow-read
   * @category File System
   */
  export function realPath(path: string | URL): Promise<string>;

  /**
   * Synchronicznie zwraca bezwzględną, znormalizowaną ścieżkę, z rozwiązanymi
   * dowiązaniami symbolicznymi.
   *
   * ```ts
   * // e.g. given /home/alice/file.txt and current directory /home/alice
   * Deno.symlinkSync("file.txt", "symlink_file.txt");
   * const realPath = Deno.realPathSync("./file.txt");
   * const realSymLinkPath = Deno.realPathSync("./symlink_file.txt");
   * console.log(realPath);  // outputs "/home/alice/file.txt"
   * console.log(realSymLinkPath);  // outputs "/home/alice/file.txt"
   * ```
   *
   * Wymaga uprawnienia `allow-read` dla ścieżki docelowej.
   *
   * Jeśli ścieżka docelowa jest względna, wymaga też uprawnienia `allow-read`
   * dla bieżącego katalogu (`CWD`).
   *
   * @tags allow-read
   * @category File System
   */
  export function realPathSync(path: string | URL): string;

  /**
   * Informacje o pozycji katalogu zwracane przez {@linkcode Deno.readDir} i
   * {@linkcode Deno.readDirSync}.
   *
   * @category File System
   */
  export interface DirEntry {
    /**
     * Nazwa pliku tej pozycji. To sama nazwa, bez pełnej ścieżki.
     */
    name: string;
    /**
     * Prawda, jeśli to informacje o zwykłym pliku. Wyklucza się wzajemnie z
     * `DirEntry.isDirectory` i `DirEntry.isSymlink`.
     */
    isFile: boolean;
    /**
     * Prawda, jeśli to informacje o zwykłym katalogu. Wyklucza się wzajemnie z
     * `DirEntry.isFile` i `DirEntry.isSymlink`.
     */
    isDirectory: boolean;
    /**
     * Prawda, jeśli to informacje o dowiązaniu symbolicznym. Wyklucza się
     * wzajemnie z `DirEntry.isFile` i `DirEntry.isDirectory`.
     */
    isSymlink: boolean;
  }

  /**
   * Czyta katalog podany w `path` i zwraca asynchroniczny obiekt iterowalny z
   * {@linkcode Deno.DirEntry}. Kolejność pozycji nie jest gwarantowana.
   *
   * ```ts
   * for await (const dirEntry of Deno.readDir("/")) {
   *   console.log(dirEntry.name);
   * }
   * ```
   *
   * Rzuca błąd, jeśli `path` nie jest katalogiem.
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function readDir(path: string | URL): AsyncIterable<DirEntry>;

  /**
   * Synchronicznie czyta katalog podany w `path` i zwraca obiekt iterowalny z
   * {@linkcode Deno.DirEntry}. Kolejność pozycji nie jest gwarantowana.
   *
   * ```ts
   * for (const dirEntry of Deno.readDirSync("/")) {
   *   console.log(dirEntry.name);
   * }
   * ```
   *
   * Rzuca błąd, jeśli `path` nie jest katalogiem.
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function readDirSync(path: string | URL): IteratorObject<DirEntry>;

  /**
   * Kopiuje zawartość i uprawnienia jednego pliku pod inną podaną ścieżkę;
   * domyślnie w razie potrzeby tworzy nowy plik, a w przeciwnym razie go
   * nadpisuje. Kończy się błędem, jeśli ścieżka docelowa jest katalogiem albo
   * nie da się do niej zapisać.
   *
   * ```ts
   * await Deno.copyFile("from.txt", "to.txt");
   * ```
   *
   * Wymaga uprawnienia `allow-read` dla `fromPath`.
   *
   * Wymaga uprawnienia `allow-write` dla `toPath`.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function copyFile(
    fromPath: string | URL,
    toPath: string | URL,
  ): Promise<void>;

  /**
   * Synchronicznie kopiuje zawartość i uprawnienia jednego pliku pod inną
   * podaną ścieżkę; domyślnie w razie potrzeby tworzy nowy plik, a w przeciwnym
   * razie go nadpisuje. Kończy się błędem, jeśli ścieżka docelowa jest
   * katalogiem albo nie da się do niej zapisać.
   *
   * ```ts
   * Deno.copyFileSync("from.txt", "to.txt");
   * ```
   *
   * Wymaga uprawnienia `allow-read` dla `fromPath`.
   *
   * Wymaga uprawnienia `allow-write` dla `toPath`.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function copyFileSync(
    fromPath: string | URL,
    toPath: string | URL,
  ): void;

  /**
   * Rozwiązuje się pełną ścieżką docelową podanego dowiązania symbolicznego.
   *
   * ```ts
   * await Deno.symlink("./test.txt", "./test_link.txt");
   * const target = await Deno.readLink("./test_link.txt"); // full path of ./test.txt
   * ```
   *
   * Rzuca TypeError przy wywołaniu z dowiązaniem twardym.
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function readLink(path: string | URL): Promise<string>;

  /**
   * Synchronicznie zwraca pełną ścieżkę docelową podanego dowiązania
   * symbolicznego.
   *
   * ```ts
   * Deno.symlinkSync("./test.txt", "./test_link.txt");
   * const target = Deno.readLinkSync("./test_link.txt"); // full path of ./test.txt
   * ```
   *
   * Rzuca TypeError przy wywołaniu z dowiązaniem twardym.
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function readLinkSync(path: string | URL): string;

  /**
   * Rozwiązuje się obiektem {@linkcode Deno.FileInfo} dla podanej ścieżki
   * `path`. Jeśli `path` jest dowiązaniem symbolicznym, zwracane są informacje
   * o samym dowiązaniu, a nie o tym, na co wskazuje.
   *
   * ```ts
   * import { assert } from "jsr:@std/assert";
   * const fileInfo = await Deno.lstat("hello.txt");
   * assert(fileInfo.isFile);
   * ```
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function lstat(path: string | URL): Promise<FileInfo>;

  /**
   * Synchronicznie zwraca {@linkcode Deno.FileInfo} dla podanej ścieżki `path`.
   * Jeśli `path` jest dowiązaniem symbolicznym, zwracane są informacje o samym
   * dowiązaniu, a nie o tym, na co wskazuje.
   *
   * ```ts
   * import { assert } from "jsr:@std/assert";
   * const fileInfo = Deno.lstatSync("hello.txt");
   * assert(fileInfo.isFile);
   * ```
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function lstatSync(path: string | URL): FileInfo;

  /**
   * Rozwiązuje się obiektem {@linkcode Deno.FileInfo} dla podanej ścieżki
   * `path`. Zawsze podąża za dowiązaniami symbolicznymi.
   *
   * ```ts
   * import { assert } from "jsr:@std/assert";
   * const fileInfo = await Deno.stat("hello.txt");
   * assert(fileInfo.isFile);
   * ```
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function stat(path: string | URL): Promise<FileInfo>;

  /**
   * Synchronicznie zwraca {@linkcode Deno.FileInfo} dla podanej ścieżki `path`.
   * Zawsze podąża za dowiązaniami symbolicznymi.
   *
   * ```ts
   * import { assert } from "jsr:@std/assert";
   * const fileInfo = Deno.statSync("hello.txt");
   * assert(fileInfo.isFile);
   * ```
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function statSync(path: string | URL): FileInfo;

  /**
   * Opcje zapisu do pliku.
   *
   * @category File System
   */
  export interface WriteFileOptions {
    /**
     * Przy `true` dane są dopisywane do pliku zamiast nadpisywać dotychczasową
     * zawartość.
     *
     * @default {false}
     */
    append?: boolean;
    /**
     * Pozwala utworzyć nowy plik, jeśli pod podaną ścieżką jeszcze go nie ma.
     *
     * @default {true}
     */
    create?: boolean;
    /**
     * Przy `true` w miejscu docelowym nie może istnieć żaden plik, katalog ani
     * dowiązanie symboliczne. Gdy createNew ma wartość `true`, opcja `create`
     * jest pomijana.
     *
     * @default {false}
     */
    createNew?: boolean;
    /** Uprawnienia zawsze nadawane plikowi. */
    mode?: number;
    /**
     * Sygnał przerwania (abort signal), który pozwala anulować zapis pliku.
     *
     * Gdy sygnał zostanie przerwany, operacja zapisu pliku zostanie zatrzymana,
     * a zwrócona obietnica odrzucona błędem {@linkcode AbortError}.
     */
    signal?: AbortSignal;
  }

  /**
   * Zapisuje `data` pod podaną ścieżką `path`; domyślnie w razie potrzeby
   * tworzy nowy plik, a w przeciwnym razie go nadpisuje.
   *
   * ```ts
   * const encoder = new TextEncoder();
   * const data = encoder.encode("Hello world\n");
   * await Deno.writeFile("hello1.txt", data);  // overwrite "hello1.txt" or create it
   * await Deno.writeFile("hello2.txt", data, { create: false });  // only works if "hello2.txt" exists
   * await Deno.writeFile("hello3.txt", data, { mode: 0o777 });  // set permissions on new file
   * await Deno.writeFile("hello4.txt", data, { append: true });  // add data to the end of the file
   * ```
   *
   * Wymaga uprawnienia `allow-write`, a gdy `options.create` ma wartość
   * `false`, także `allow-read`.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function writeFile(
    path: string | URL,
    data: Uint8Array | ReadableStream<Uint8Array>,
    options?: WriteFileOptions,
  ): Promise<void>;

  /**
   * Synchronicznie zapisuje `data` pod podaną ścieżką `path`; domyślnie w razie
   * potrzeby tworzy nowy plik, a w przeciwnym razie go nadpisuje.
   *
   * ```ts
   * const encoder = new TextEncoder();
   * const data = encoder.encode("Hello world\n");
   * Deno.writeFileSync("hello1.txt", data);  // overwrite "hello1.txt" or create it
   * Deno.writeFileSync("hello2.txt", data, { create: false });  // only works if "hello2.txt" exists
   * Deno.writeFileSync("hello3.txt", data, { mode: 0o777 });  // set permissions on new file
   * Deno.writeFileSync("hello4.txt", data, { append: true });  // add data to the end of the file
   * ```
   *
   * Wymaga uprawnienia `allow-write`, a gdy `options.create` ma wartość
   * `false`, także `allow-read`.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function writeFileSync(
    path: string | URL,
    data: Uint8Array,
    options?: WriteFileOptions,
  ): void;

  /**
   * Zapisuje tekst `data` pod podaną ścieżką `path`; domyślnie w razie potrzeby
   * tworzy nowy plik, a w przeciwnym razie go nadpisuje.
   *
   * ```ts
   * await Deno.writeTextFile("hello1.txt", "Hello world\n");  // overwrite "hello1.txt" or create it
   * ```
   *
   * Dane są zapisywane do pliku, a plik zamykany, ale nie gwarantuje to, że
   * zawartość została przeniesiona z buforów systemu operacyjnego na fizyczny
   * nośnik. Jeśli potrzebujesz takiej gwarancji trwałości (np. zanim zgłosisz,
   * że zapis został zatwierdzony), otwórz plik przez {@linkcode Deno.open} i
   * przed zamknięciem wywołaj {@linkcode Deno.FsFile.sync}.
   *
   * Wymaga uprawnienia `allow-write`, a gdy `options.create` ma wartość
   * `false`, także `allow-read`.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function writeTextFile(
    path: string | URL,
    data: string | ReadableStream<string>,
    options?: WriteFileOptions,
  ): Promise<void>;

  /**
   * Synchronicznie zapisuje tekst `data` pod podaną ścieżką `path`; domyślnie w
   * razie potrzeby tworzy nowy plik, a w przeciwnym razie go nadpisuje.
   *
   * ```ts
   * Deno.writeTextFileSync("hello1.txt", "Hello world\n");  // overwrite "hello1.txt" or create it
   * ```
   *
   * Tak jak w {@linkcode Deno.writeTextFile}, dane są zapisywane, a plik
   * zamykany, ale nie gwarantuje to, że zawartość została przeniesiona z
   * buforów systemu operacyjnego na fizyczny nośnik. Jeśli potrzebujesz takiej
   * gwarancji trwałości, otwórz plik przez {@linkcode Deno.openSync} i przed
   * zamknięciem wywołaj {@linkcode Deno.FsFile.syncSync}.
   *
   * Wymaga uprawnienia `allow-write`, a gdy `options.create` ma wartość
   * `false`, także `allow-read`.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function writeTextFileSync(
    path: string | URL,
    data: string,
    options?: WriteFileOptions,
  ): void;

  /**
   * Obcina (albo wydłuża) podany plik do długości `len`. Jeśli nie podano
   * `len`, cała zawartość pliku jest usuwana.
   *
   * ### Obcięcie całego pliku
   * ```ts
   * await Deno.truncate("my_file.txt");
   * ```
   *
   * ### Obcięcie części pliku
   *
   * ```ts
   * const file = await Deno.makeTempFile();
   * await Deno.writeTextFile(file, "Hello World");
   * await Deno.truncate(file, 7);
   * const data = await Deno.readFile(file);
   * console.log(new TextDecoder().decode(data));  // "Hello W"
   * ```
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  export function truncate(name: string, len?: number): Promise<void>;

  /**
   * Synchronicznie obcina (albo wydłuża) podany plik do długości `len`. Jeśli
   * nie podano `len`, cała zawartość pliku jest usuwana.
   *
   * ### Obcięcie całego pliku
   *
   * ```ts
   * Deno.truncateSync("my_file.txt");
   * ```
   *
   * ### Obcięcie części pliku
   *
   * ```ts
   * const file = Deno.makeTempFileSync();
   * Deno.writeFileSync(file, new TextEncoder().encode("Hello World"));
   * Deno.truncateSync(file, 7);
   * const data = Deno.readFileSync(file);
   * console.log(new TextDecoder().decode(data));
   * ```
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  export function truncateSync(name: string, len?: number): void;

  /**
   * Dodatkowe informacje dla obiektów FsEvent rodzaju "other".
   *
   * - `"rescan"`: komunikat o ponownym skanowaniu oznacza albo lukę w
   *   zdarzeniach, albo taką zmianę w systemie plików, że dotychczas otrzymanym
   *   zdarzeniom nie można już ufać jako opisowi obecnego stanu systemu plików.
   *   Aplikacji, która tylko reaguje na zmiany plików, może to nie obchodzić.
   *   Aplikacja, która trzyma w pamięci obraz systemu plików, musi to
   *   uwzględnić i odświeżyć ten obraz wprost z systemu plików.
   *
   * @category File System
   */
  export type FsEventFlag = "rescan";

  /**
   * Pojedyncze zdarzenie systemu plików zwracane przez {@linkcode Deno.FsWatcher}.
   *
   * @category File System
   */
  export interface FsEvent {
    /** Rodzaj (typ) zdarzenia systemu plików. */
    kind:
      | "any"
      | "access"
      | "create"
      | "modify"
      | "rename"
      | "remove"
      | "other";
    /** Tablica ścieżek związanych ze zdarzeniem systemu plików. */
    paths: string[];
    /** Dodatkowe flagi związane ze zdarzeniem. */
    flag?: FsEventFlag;
  }

  /**
   * Zwracany przez {@linkcode Deno.watchFs}. To asynchroniczny iterator
   * zwracający zdarzenia systemowe. Obserwowanie systemu plików kończy się
   * wywołaniem metody `.close()`.
   *
   * @category File System
   */
  export interface FsWatcher extends AsyncIterable<FsEvent>, Disposable {
    /** Kończy obserwowanie systemu plików i zamyka zasób obserwatora. */
    close(): void;
    /**
     * Kończy obserwowanie systemu plików i zamyka zasób obserwatora.
     */
    return?(value?: any): Promise<IteratorResult<FsEvent>>;
    [Symbol.asyncIterator](): AsyncIterableIterator<FsEvent>;
  }

  /**
   * Obserwuje zdarzenia systemu plików dla jednej lub wielu ścieżek `paths`,
   * które mogą być plikami lub katalogami. Te ścieżki muszą już istnieć. Jedna
   * czynność użytkownika (np. `touch test.file`) może wywołać kilka zdarzeń
   * systemu plików. Podobnie jedna czynność może dać kilka ścieżek w jednym
   * zdarzeniu (np. `mv old_name.txt new_name.txt`).
   *
   * Opcja recursive ma domyślnie wartość `true` i dla katalogów obserwuje
   * podany katalog oraz wszystkie podkatalogi.
   *
   * Dokładna kolejność zdarzeń może się różnić między systemami operacyjnymi.
   *
   * ```ts
   * const watcher = Deno.watchFs("/");
   * for await (const event of watcher) {
   *    console.log(">>>> event", event);
   *    // { kind: "create", paths: [ "/foo.txt" ] }
   * }
   * ```
   *
   * Opcja `ignore` pozwala odfiltrować zdarzenia dla jednej lub wielu ścieżek.
   * Ścieżka pasuje, gdy jest ścieżką pomijaną albo leży w jej wnętrzu, więc
   * pominięcie katalogu pomija wszystko pod nim. Ścieżki względne są liczone od
   * bieżącego katalogu roboczego. Ścieżki pomijane, tak jak obserwowane,
   * wymagają uprawnienia `allow-read`.
   *
   * ```ts
   * // Watch the project but skip the `.git` directory and `build` output.
   * const watcher = Deno.watchFs(".", { ignore: [".git", "build"] });
   * ```
   *
   * Wywołaj `watcher.close()`, żeby zakończyć obserwowanie.
   *
   * ```ts
   * const watcher = Deno.watchFs("/");
   *
   * setTimeout(() => {
   *   watcher.close();
   * }, 5000);
   *
   * for await (const event of watcher) {
   *    console.log(">>>> event", event);
   * }
   * ```
   *
   * Wymaga uprawnienia `allow-read`.
   *
   * @tags allow-read
   * @category File System
   */
  export function watchFs(
    paths: string | string[],
    options?: { recursive?: boolean; ignore?: string | string[] },
  ): FsWatcher;

  /**
   * Sygnały systemu operacyjnego, na które można nasłuchiwać albo wysyłać je do
   * podprocesów. To, jakie są sygnały i jak standardowo działają, zależy od
   * systemu operacyjnego.
   *
   * @category Runtime
   */
  export type Signal =
    | "SIGABRT"
    | "SIGALRM"
    | "SIGBREAK"
    | "SIGBUS"
    | "SIGCHLD"
    | "SIGCONT"
    | "SIGEMT"
    | "SIGFPE"
    | "SIGHUP"
    | "SIGILL"
    | "SIGINFO"
    | "SIGINT"
    | "SIGIO"
    | "SIGPOLL"
    | "SIGUNUSED"
    | "SIGKILL"
    | "SIGPIPE"
    | "SIGPROF"
    | "SIGPWR"
    | "SIGQUIT"
    | "SIGSEGV"
    | "SIGSTKFLT"
    | "SIGSTOP"
    | "SIGSYS"
    | "SIGTERM"
    | "SIGTRAP"
    | "SIGTSTP"
    | "SIGTTIN"
    | "SIGTTOU"
    | "SIGURG"
    | "SIGUSR1"
    | "SIGUSR2"
    | "SIGVTALRM"
    | "SIGWINCH"
    | "SIGXCPU"
    | "SIGXFSZ";

  /**
   * Rejestruje podaną funkcję jako odbiorcę (listener) podanego sygnału.
   *
   * ```ts
   * Deno.addSignalListener(
   *   "SIGTERM",
   *   () => {
   *     console.log("SIGTERM!")
   *   }
   * );
   * ```
   *
   * _Uwaga_: na Windows obsługiwane są tylko `"SIGINT"` (CTRL+C), `"SIGBREAK"`
   * (CTRL+Break), `"SIGTERM"`, `"SIGQUIT"`, `"SIGHUP"` i `"SIGWINCH"`.
   *
   * @category Runtime
   */
  export function addSignalListener(signal: Signal, handler: () => void): void;

  /**
   * Usuwa podanego odbiorcę sygnału zarejestrowanego przez {@linkcode Deno.addSignalListener}.
   *
   * ```ts
   * const listener = () => {
   *   console.log("SIGTERM!")
   * };
   * Deno.addSignalListener("SIGTERM", listener);
   * Deno.removeSignalListener("SIGTERM", listener);
   * ```
   *
   * _Uwaga_: na Windows obsługiwane są tylko `"SIGINT"` (CTRL+C), `"SIGBREAK"`
   * (CTRL+Break), `"SIGTERM"`, `"SIGQUIT"`, `"SIGHUP"` i `"SIGWINCH"`.
   *
   * @category Runtime
   */
  export function removeSignalListener(
    signal: Signal,
    handler: () => void,
  ): void;

  /**
   * Tworzy proces potomny.
   *
   * Jeśli któraś z opcji stdio nie ma wartości `"piped"`, dostęp do
   * odpowiadającego jej pola w `Command` lub jego `CommandOutput` rzuci
   * `TypeError`.
   *
   * Jeśli `stdin` ma wartość `"piped"`, strumień `stdin` ({@linkcode WritableStream})
   * trzeba zamknąć ręcznie.
   *
   * `Command` działa jak budowniczy (builder). Każde wywołanie {@linkcode Command.spawn}
   * lub {@linkcode Command.output} uruchamia nowy podproces.
   *
   * @example Uruchomienie podprocesu i przekierowanie jego wyjścia do pliku
   *
   * ```ts
   * const command = new Deno.Command(Deno.execPath(), {
   *   args: [
   *     "eval",
   *     "console.log('Hello World')",
   *   ],
   *   stdin: "piped",
   *   stdout: "piped",
   * });
   * const child = command.spawn();
   *
   * // open a file and pipe the subprocess output to it.
   * child.stdout.pipeTo(
   *   Deno.openSync("output", { write: true, create: true }).writable,
   * );
   *
   * // manually close stdin
   * child.stdin.close();
   * const status = await child.status;
   * ```
   *
   * @example Uruchomienie podprocesu i zebranie jego wyjścia
   *
   * ```ts
   * const command = new Deno.Command(Deno.execPath(), {
   *   args: [
   *     "eval",
   *     "console.log('hello'); console.error('world')",
   *   ],
   * });
   * const { code, stdout, stderr } = await command.output();
   * console.assert(code === 0);
   * console.assert("hello\n" === new TextDecoder().decode(stdout));
   * console.assert("world\n" === new TextDecoder().decode(stderr));
   * ```
   *
   * @example Uruchomienie podprocesu i synchroniczne zebranie jego wyjścia
   *
   * ```ts
   * const command = new Deno.Command(Deno.execPath(), {
   *   args: [
   *     "eval",
   *     "console.log('hello'); console.error('world')",
   *   ],
   * });
   * const { code, stdout, stderr } = command.outputSync();
   * console.assert(code === 0);
   * console.assert("hello\n" === new TextDecoder().decode(stdout));
   * console.assert("world\n" === new TextDecoder().decode(stderr));
   * ```
   *
   * @tags allow-run
   * @category Subprocess
   */
  export class Command {
    constructor(command: string | URL, options?: CommandOptions);
    /**
     * Wykonuje {@linkcode Deno.Command}, czeka na zakończenie i zbiera całe
     * jego wyjście.
     *
     * Rzuca błąd, jeśli ustawiono `stdin: "piped"`.
     *
     * Jeśli opcje `stdout` lub `stderr` nie mają wartości `"piped"`, dostęp do
     * odpowiadającego im pola w {@linkcode Deno.CommandOutput} rzuci
     * `TypeError`.
     */
    output(): Promise<CommandOutput>;
    /**
     * Synchronicznie wykonuje {@linkcode Deno.Command}, czeka na zakończenie i
     * zbiera całe jego wyjście.
     *
     * Rzuca błąd, jeśli ustawiono `stdin: "piped"`.
     *
     * Jeśli opcje `stdout` lub `stderr` nie mają wartości `"piped"`, dostęp do
     * odpowiadającego im pola w {@linkcode Deno.CommandOutput} rzuci
     * `TypeError`.
     */
    outputSync(): CommandOutput;
    /**
     * Uruchamia podproces ze strumieniami, co pozwala używać pozostałych metod.
     */
    spawn(): ChildProcess;
  }

  /**
   * Interfejs do obsługi procesu potomnego zwracanego przez {@linkcode Deno.Command.spawn}.
   *
   * @category Subprocess
   */
  export class ChildProcess implements AsyncDisposable {
    get stdin(): WritableStream<Uint8Array<ArrayBufferLike>>;
    get stdout(): SubprocessReadableStream;
    get stderr(): SubprocessReadableStream;
    readonly pid: number;
    /**
     * Obietnica, która rozwiązuje się po zakończeniu procesu potomnego, z jego
     * kodem wyjścia i sygnałem kończącym (jeśli był). Obietnica nigdy nie jest
     * odrzucana; dopóki proces działa, pozostaje w oczekiwaniu. Sam dostęp do
     * tej właściwości nie powstrzymuje procesu Deno przed zakończeniem — zobacz
     * {@linkcode ChildProcess.ref}.
     */
    readonly status: Promise<CommandStatus>;

    /**
     * Czeka na całkowite zakończenie procesu potomnego i zwraca całe jego
     * wyjście oraz status.
     */
    output(): Promise<CommandOutput>;
    /**
     * Zabija proces podanym sygnałem {@linkcode Deno.Signal} albo sygnałem
     * liczbowym.
     *
     * Gdy nie podano sygnału, domyślnie używa `SIGTERM`.
     *
     * @param [signo="SIGTERM"]
     */
    kill(signo?: Signal | number): void;

    /**
     * Sprawia, że stan procesu potomnego powstrzymuje proces Deno przed
     * zakończeniem.
     */
    ref(): void;
    /**
     * Sprawia, że stan procesu potomnego nie blokuje zakończenia procesu Deno.
     */
    unref(): void;

    [Symbol.asyncDispose](): Promise<void>;
  }

  /**
   * Interfejs strumieni stdout i stderr procesu potomnego zwracanego przez
   * {@linkcode Deno.Command.spawn}.
   *
   * @category Subprocess
   */
  export interface SubprocessReadableStream
    extends ReadableStream<Uint8Array<ArrayBuffer>> {
    /**
     * Czyta strumień do końca. Zwraca obietnicę, która rozwiązuje się obiektem
     * `ArrayBuffer`.
     */
    arrayBuffer(): Promise<ArrayBuffer>;
    /**
     * Czyta strumień do końca. Zwraca obietnicę, która rozwiązuje się obiektem
     * `Uint8Array`.
     */
    bytes(): Promise<Uint8Array<ArrayBuffer>>;
    /**
     * Czyta strumień do końca. Zwraca obietnicę, która rozwiązuje się wynikiem
     * parsowania treści jako JSON.
     */
    json(): Promise<any>;
    /**
     * Czyta strumień do końca. Zwraca obietnicę, która rozwiązuje się tekstem
     * `USVString`.
     */
    text(): Promise<string>;
  }

  /**
   * Opcje, które można ustawić przy wywołaniu {@linkcode Deno.Command}.
   *
   * @category Subprocess
   */
  export interface CommandOptions {
    /** Argumenty przekazywane do procesu. */
    args?: string[];
    /**
     * Katalog roboczy procesu.
     *
     * Jeśli nie podano, używany jest `cwd` procesu nadrzędnego.
     */
    cwd?: string | URL;
    /**
     * Czyści zmienne środowiskowe odziedziczone z procesu nadrzędnego.
     *
     * Nie gwarantuje, że obecne będą tylko zmienne z `env`, bo system
     * operacyjny może sam ustawiać procesom zmienne środowiskowe.
     *
     * @default {false}
     */
    clearEnv?: boolean;
    /** Zmienne środowiskowe przekazywane do podprocesu. */
    env?: Record<string, string>;
    /**
     * Ustawia identyfikator użytkownika procesu potomnego. W procesie potomnym
     * odpowiada to wywołaniu setuid. Niepowodzenie setuid powoduje
     * niepowodzenie uruchomienia.
     */
    uid?: number;
    /** Podobnie jak `uid`, ale ustawia identyfikator grupy procesu potomnego. */
    gid?: number;
    /**
     * {@linkcode AbortSignal}, który pozwala zamknąć proces przez odpowiedni
     * {@linkcode AbortController} — wysyła wtedy do procesu sygnał SIGTERM.
     *
     * Nieobsługiwane w {@linkcode Deno.Command.outputSync}.
     */
    signal?: AbortSignal;

    /**
     * Jak obsłużyć `stdin` uruchomionego procesu.
     *
     * Domyślnie `"inherit"` dla `output` i `outputSync` oraz `"inherit"` dla
     * `spawn`.
     */
    stdin?: "piped" | "inherit" | "null";
    /**
     * Jak obsłużyć `stdout` uruchomionego procesu.
     *
     * Domyślnie `"piped"` dla `output` i `outputSync` oraz `"inherit"` dla
     * `spawn`.
     */
    stdout?: "piped" | "inherit" | "null";
    /**
     * Jak obsłużyć `stderr` uruchomionego procesu.
     *
     * Domyślnie `"piped"` dla `output` i `outputSync` oraz `"inherit"` dla
     * `spawn`.
     */
    stderr?: "piped" | "inherit" | "null";

    /**
     * Na Windows pomija cytowanie i escapowanie argumentów. Na innych
     * platformach ta opcja jest pomijana.
     *
     * @default {false}
     */
    windowsRawArguments?: boolean;

    /**
     * Czy odłączyć uruchomiony proces od bieżącego procesu. Pozwala to
     * uruchomionemu procesowi działać dalej po zakończeniu bieżącego.
     *
     * Uwaga: żeby bieżący proces mógł się zakończyć, trzeba wywołać `unref()`
     * na procesie potomnym.
     *
     * Ponadto strumienie stdio — jeśli są dziedziczone albo idą przez potok —
     * mogą powstrzymywać bieżący proces przed zakończeniem, dopóki nie zostaną
     * zamknięte.
     *
     * @default {false}
     */
    detached?: boolean;
  }

  /**
   * @category Subprocess
   */
  export interface CommandStatus {
    /**
     * Jeśli proces potomny zakończy się kodem 0, `success` ma wartość `true`, w
     * przeciwnym razie `false`.
     */
    success: boolean;
    /** Kod wyjścia procesu potomnego. */
    code: number;
    /** Sygnał związany z procesem potomnym. */
    signal: Signal | null;
  }

  /**
   * Interfejs zwracany przez {@linkcode Deno.Command.output} lub {@linkcode Deno.Command.outputSync};
   * przedstawia wynik uruchomienia procesu potomnego.
   *
   * @category Subprocess
   */
  export interface CommandOutput extends CommandStatus {
    /** Zbuforowane wyjście `stdout` procesu potomnego. */
    readonly stdout: Uint8Array<ArrayBuffer>;
    /** Zbuforowane wyjście `stderr` procesu potomnego. */
    readonly stderr: Uint8Array<ArrayBuffer>;
  }

  /**
   * Uruchamia nowy podproces i zwraca uchwyt {@linkcode Deno.ChildProcess}.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * To skrót dla `new Deno.Command(command, options).spawn()`.
   *
   * Domyślnie `stdin`, `stdout` i `stderr` mają wartość `"inherit"`.
   *
   * @example Uruchomienie podprocesu
   *
   * ```ts
   * const child = Deno.spawn(Deno.execPath(), {
   *   args: ["eval", "console.log('hello')"],
   *   stdout: "piped",
   * });
   * const output = await child.stdout.text();
   * console.log(output); // "hello\n"
   * const status = await child.status;
   * ```
   *
   * @tags allow-run
   * @category Subprocess
   */
  export function spawn(
    command: string | URL,
    options?: CommandOptions,
  ): ChildProcess;
  /**
   * Uruchamia nowy podproces z podanymi argumentami i zwraca uchwyt {@linkcode Deno.ChildProcess}.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * To skrót dla `new Deno.Command(command, { ...options, args }).spawn()`.
   *
   * Domyślnie `stdin`, `stdout` i `stderr` mają wartość `"inherit"`.
   *
   * @example Uruchomienie podprocesu z argumentami
   *
   * ```ts
   * const child = Deno.spawn(Deno.execPath(), ["eval", "console.log('hello')"], {
   *   stdout: "piped",
   * });
   * const output = await child.stdout.text();
   * console.log(output); // "hello\n"
   * const status = await child.status;
   * ```
   *
   * @tags allow-run
   * @category Subprocess
   */
  export function spawn(
    command: string | URL,
    args: string[],
    options?: Omit<CommandOptions, "args">,
  ): ChildProcess;

  /**
   * Uruchamia podproces, czeka na jego zakończenie i zwraca wyjście.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * To skrót dla `new Deno.Command(command, options).output()`.
   *
   * Rzuca błąd, jeśli ustawiono `stdin: "piped"`.
   *
   * @example Uruchomienie i czekanie na wyjście
   *
   * ```ts
   * const { code, stdout, stderr } = await Deno.spawnAndWait(Deno.execPath(), {
   *   args: ["eval", "console.log('hello')"],
   * });
   * console.log(new TextDecoder().decode(stdout)); // "hello\n"
   * ```
   *
   * @tags allow-run
   * @category Subprocess
   */
  export function spawnAndWait(
    command: string | URL,
    options?: CommandOptions,
  ): Promise<CommandOutput>;
  /**
   * Uruchamia podproces z podanymi argumentami, czeka na jego zakończenie i
   * zwraca wyjście.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * To skrót dla `new Deno.Command(command, { ...options, args }).output()`.
   *
   * Rzuca błąd, jeśli ustawiono `stdin: "piped"`.
   *
   * @example Uruchomienie z argumentami i czekanie
   *
   * ```ts
   * const { code, stdout } = await Deno.spawnAndWait(
   *   Deno.execPath(),
   *   ["eval", "console.log('hello')"],
   * );
   * console.log(new TextDecoder().decode(stdout)); // "hello\n"
   * ```
   *
   * @tags allow-run
   * @category Subprocess
   */
  export function spawnAndWait(
    command: string | URL,
    args: string[],
    options?: Omit<CommandOptions, "args">,
  ): Promise<CommandOutput>;

  /**
   * Synchronicznie uruchamia podproces, czeka na jego zakończenie i zwraca
   * wyjście.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * To skrót dla `new Deno.Command(command, options).outputSync()`.
   *
   * Rzuca błąd, jeśli ustawiono `stdin: "piped"`.
   *
   * @example Synchroniczne uruchomienie i czekanie
   *
   * ```ts
   * const { code, stdout } = Deno.spawnAndWaitSync(Deno.execPath(), {
   *   args: ["eval", "console.log('hello')"],
   * });
   * console.log(new TextDecoder().decode(stdout)); // "hello\n"
   * ```
   *
   * @tags allow-run
   * @category Subprocess
   */
  export function spawnAndWaitSync(
    command: string | URL,
    options?: CommandOptions,
  ): CommandOutput;
  /**
   * Synchronicznie uruchamia podproces z podanymi argumentami, czeka na jego
   * zakończenie i zwraca wyjście.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * To skrót dla `new Deno.Command(command, { ...options, args }).outputSync()`.
   *
   * Rzuca błąd, jeśli ustawiono `stdin: "piped"`.
   *
   * @example Synchroniczne uruchomienie z argumentami i czekanie
   *
   * ```ts
   * const { code, stdout } = Deno.spawnAndWaitSync(
   *   Deno.execPath(),
   *   ["eval", "console.log('hello')"],
   * );
   * console.log(new TextDecoder().decode(stdout)); // "hello\n"
   * ```
   *
   * @tags allow-run
   * @category Subprocess
   */
  export function spawnAndWaitSync(
    command: string | URL,
    args: string[],
    options?: Omit<CommandOptions, "args">,
  ): CommandOutput;

  /**
   * Opcje, które można podać przy {@linkcode Deno.inspect}.
   *
   * @category I/O
   */
  export interface InspectOptions {
    /**
     * Koloruje wyjście kolorami ANSI.
     *
     * @default {false}
     */
    colors?: boolean;
    /**
     * Próbuje zmieścić więcej niż jeden element kolekcji w tym samym wierszu.
     *
     * @default {true}
     */
    compact?: boolean;
    /**
     * Głębokość przechodzenia zagnieżdżonych obiektów.
     *
     * @default {4}
     */
    depth?: number;
    /**
     * Maksymalna długość, przy której wynik inspekcji mieści się w jednym
     * wierszu.
     *
     * @default {80}
     */
    breakLength?: number;
    /**
     * Czy escapować sekwencje.
     *
     * @default {true}
     */
    escapeSequences?: boolean;
    /**
     * Maksymalna liczba wypisywanych elementów obiektu iterowalnego.
     *
     * @default {100}
     */
    iterableLimit?: number;
    /**
     * Pokazuje cel (target) i obsługę (handler) obiektu Proxy.
     *
     * @default {false}
     */
    showProxy?: boolean;
    /**
     * Sortuje elementy Object, Set i Map według klucza.
     *
     * @default {false}
     */
    sorted?: boolean;
    /**
     * Dodaje przecinek po ostatnim elemencie w kolekcjach wielowierszowych.
     *
     * @default {false}
     */
    trailingComma?: boolean;
    /**
     * Oblicza wynik wywołania getterów.
     *
     * @default {false}
     */
    getters?: boolean;
    /**
     * Pokazuje niewyliczalne (non-enumerable) właściwości obiektu.
     *
     * @default {false}
     */
    showHidden?: boolean;
    /**
     * Maksymalna długość tekstu, po której jest on ucinany i kończony
     * wielokropkiem.
     */
    strAbbreviateSize?: number;
  }

  /**
   * Zamienia dane wejściowe na tekst w takim samym formacie, w jakim wypisuje
   * je `console.log()`.
   *
   * ```ts
   * const obj = {
   *   a: 10,
   *   b: "hello",
   * };
   * const objAsString = Deno.inspect(obj); // { a: 10, b: "hello" }
   * console.log(obj);  // prints same value as objAsString, e.g. { a: 10, b: "hello" }
   * ```
   *
   * Na obiektach można zarejestrować własną funkcję inspekcji przez symbol
   * `Symbol.for("Deno.customInspect")`, żeby sterować wynikiem `inspect()` albo
   * logowania przez `console`:
   *
   * ```ts
   * class A {
   *   x = 10;
   *   y = "hello";
   *   [Symbol.for("Deno.customInspect")]() {
   *     return `x=${this.x}, y=${this.y}`;
   *   }
   * }
   *
   * const inStringFormat = Deno.inspect(new A()); // "x=10, y=hello"
   * console.log(inStringFormat);  // prints "x=10, y=hello"
   * ```
   *
   * Głębokość można podać opcją `depth`:
   *
   * ```ts
   * Deno.inspect({a: {b: {c: {d: 'hello'}}}}, {depth: 2}); // { a: { b: [Object] } }
   * ```
   *
   * @category I/O
   */
  export function inspect(value: unknown, options?: InspectOptions): string;

  /**
   * Nazwa uprzywilejowanej funkcji, która wymaga uprawnienia.
   *
   * @category Permissions
   */
  export type PermissionName =
    | "run"
    | "read"
    | "write"
    | "net"
    | "env"
    | "sys"
    | "ffi";

  /**
   * Bieżący stan uprawnienia:
   *
   * - `"granted"` — uprawnienie zostało przyznane.
   * - `"denied"` — uprawnienie zostało jawnie odmówione.
   * - `"prompt"` — uprawnienie nie zostało jawnie ani przyznane, ani odmówione.
   *
   * @category Permissions
   */
  export type PermissionState = "granted" | "denied" | "prompt";

  /**
   * Deskryptor uprawnień `allow-run` i `deny-run`, które określają, jakie
   * podprocesy Deno może uruchamiać. Opcja `command` pozwala zawęzić
   * uprawnienie do konkretnego pliku wykonywalnego.
   *
   * **Uwaga: w praktyce `allow-run` jest w zasadzie równoważne `allow-all`, bo
   * złośliwy kod mógłby wykonać na komputerze dowolny kod.**
   *
   * @category Permissions
   */
  export interface RunPermissionDescriptor {
    name: "run";
    /**
     * Uprawnienie `allow-run` lub `deny-run` można zawęzić do konkretnego pliku
     * wykonywalnego; ścieżka jest liczona względem katalogu roboczego (CWD) z
     * chwili uruchomienia Deno CLI.
     */
    command?: string | URL;
  }

  /**
   * Deskryptor uprawnień `allow-read` i `deny-read`, które określają dostęp do
   * odczytu zasobów lokalnego komputera. Opcja `path` pozwala zawęzić
   * uprawnienie do konkretnej ścieżki (a jeśli to katalog — także do wszystkich
   * ścieżek w nim).
   *
   * Uprawnienie `allow-read` pozwala tylko kodowi środowiska uruchomieniowego
   * spróbować odczytu; system operacyjny może nałożyć własne, dodatkowe
   * uprawnienia.
   *
   * @category Permissions
   */
  export interface ReadPermissionDescriptor {
    name: "read";
    /**
     * Uprawnienie `allow-read` lub `deny-read` można zawęzić do konkretnej
     * ścieżki (a jeśli to katalog — także do wszystkich ścieżek w nim).
     */
    path?: string | URL;
  }

  /**
   * Deskryptor uprawnień `allow-write` i `deny-write`, które określają dostęp
   * do zapisu zasobów lokalnego komputera. Opcja `path` pozwala zawęzić
   * uprawnienie do konkretnej ścieżki (a jeśli to katalog — także do wszystkich
   * ścieżek w nim).
   *
   * Uprawnienie `allow-write` pozwala tylko kodowi środowiska uruchomieniowego
   * spróbować zapisu; system operacyjny może nałożyć własne, dodatkowe
   * uprawnienia.
   *
   * @category Permissions
   */
  export interface WritePermissionDescriptor {
    name: "write";
    /**
     * Uprawnienie `allow-write` lub `deny-write` można zawęzić do konkretnej
     * ścieżki (a jeśli to katalog — także do wszystkich ścieżek w nim).
     */
    path?: string | URL;
  }

  /**
   * Deskryptor uprawnień `allow-net` i `deny-net`, które określają dostęp do
   * otwierania portów sieciowych i łączenia się przez sieć ze zdalnymi hostami.
   * Opcja `host` pozwala zawęzić uprawnienie dla połączeń wychodzących do
   * konkretnego hosta i portu.
   *
   * @category Permissions
   */
  export interface NetPermissionDescriptor {
    name: "net";
    /**
     * Opcjonalny tekst z hostem w postaci `"<hostname>[:<port>]"`. Przykłady:
     *
     *      "github.com"
     *      "deno.land:8080"
     */
    host?: string;
  }

  /**
   * Deskryptor uprawnień `allow-env` i `deny-env`, które określają dostęp do
   * odczytu i zapisu zmiennych środowiskowych procesu oraz do innych informacji
   * o środowisku. Opcja `variable` pozwala zawęzić uprawnienie do konkretnej
   * zmiennej środowiskowej.
   *
   * @category Permissions
   */
  export interface EnvPermissionDescriptor {
    name: "env";
    /** Opcjonalna nazwa zmiennej środowiskowej (np. `PATH`). */
    variable?: string;
  }

  /**
   * Deskryptor uprawnień `allow-sys` i `deny-sys`, które określają dostęp do
   * wrażliwych informacji o systemie komputera, które złośliwy kod mógłby
   * próbować wykorzystać. Opcja `kind` pozwala zawęzić uprawnienie do
   * konkretnej informacji.
   *
   * @category Permissions
   */
  export interface SysPermissionDescriptor {
    name: "sys";
    /** Konkretna informacja, do której zawęża się uprawnienie. */
    kind?:
      | "loadavg"
      | "hostname"
      | "systemMemoryInfo"
      | "networkInterfaces"
      | "osRelease"
      | "osUptime"
      | "uid"
      | "gid"
      | "username"
      | "cpus"
      | "homedir"
      | "statfs"
      | "getPriority"
      | "setPriority"
      | "ca"
      | "umask";
  }

  /**
   * Deskryptor uprawnień `allow-ffi` i `deny-ffi`, które określają dostęp do
   * wczytywania kodu _obcego_ (natywnego) i współpracy z nim przez dostępne w
   * Deno [API Foreign Function Interface](https://docs.deno.com/runtime/manual/runtime/ffi_api).
   * Opcja `path` pozwala zawęzić uprawnienie do konkretnej ścieżki na
   * komputerze.
   *
   * @category Permissions
   */
  export interface FfiPermissionDescriptor {
    name: "ffi";
    /**
     * Opcjonalna ścieżka na lokalnym komputerze, do której zawęża się
     * uprawnienie.
     */
    path?: string | URL;
  }

  /**
   * Deskryptor uprawnień `allow-import` i `deny-import`, które określają dostęp
   * do importowania ze zdalnych hostów przez sieć. Opcja `host` pozwala zawęzić
   * uprawnienie dla połączeń wychodzących do konkretnego hosta i portu.
   *
   * @category Permissions
   */
  export interface ImportPermissionDescriptor {
    name: "import";
    /**
     * Opcjonalny tekst z hostem w postaci `"<hostname>[:<port>]"`. Przykłady:
     *
     *      "github.com"
     *      "deno.land:8080"
     */
    host?: string;
  }

  /**
   * Deskryptory uprawnień, które określają uprawnienie i pozwalają je
   * sprawdzić, zażądać go albo je odebrać.
   *
   * Szczegóły każdego rodzaju uprawnienia są opisane przy poszczególnych
   * deskryptorach.
   *
   * @category Permissions
   */
  export type PermissionDescriptor =
    | RunPermissionDescriptor
    | ReadPermissionDescriptor
    | WritePermissionDescriptor
    | NetPermissionDescriptor
    | EnvPermissionDescriptor
    | SysPermissionDescriptor
    | FfiPermissionDescriptor
    | ImportPermissionDescriptor;

  /**
   * Interfejs określający, jakie typy zdarzeń obsługują instancje {@linkcode PermissionStatus}.
   *
   * @category Permissions
   */
  export interface PermissionStatusEventMap {
    change: Event;
  }

  /**
   * {@linkcode EventTarget} zwracany przez API {@linkcode Deno.permissions},
   * który może powiadamiać o każdej zmianie stanu uprawnienia.
   *
   * @category Permissions
   */
  export class PermissionStatus extends EventTarget {
    // deno-lint-ignore no-explicit-any
    onchange: ((this: PermissionStatus, ev: Event) => any) | null;
    readonly state: PermissionState;
    /**
     * Mówi, czy uprawnienie przyznano tylko częściowo, np. dostęp może być
     * przyznany do katalogu "/foo", ale odmówiony dla "/foo/bar". Wtedy przy
     * sprawdzaniu uprawnień odczytu katalogu "/foo" to pole ma wartość `true`.
     */
    readonly partial: boolean;
    addEventListener<K extends keyof PermissionStatusEventMap>(
      type: K,
      listener: (
        this: PermissionStatus,
        ev: PermissionStatusEventMap[K],
      ) => any,
      options?: boolean | AddEventListenerOptions,
    ): void;
    addEventListener(
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions,
    ): void;
    removeEventListener<K extends keyof PermissionStatusEventMap>(
      type: K,
      listener: (
        this: PermissionStatus,
        ev: PermissionStatusEventMap[K],
      ) => any,
      options?: boolean | EventListenerOptions,
    ): void;
    removeEventListener(
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | EventListenerOptions,
    ): void;
  }

  /**
   * API Deno do zarządzania uprawnieniami.
   *
   * Klasa udostępniająca interfejs globalnej instancji {@linkcode Deno.permissions}.
   * Opiera się na webowym [Permissions API](https://developer.mozilla.org/en-US/docs/Web/API/Permissions_API),
   * ale niektóre proponowane części tego API, przydatne po stronie serwera,
   * zostały w specyfikacji platformy webowej usunięte lub porzucone — dlatego
   * umieszczono je w przestrzeni nazw {@linkcode Deno}.
   *
   * Domyślnie, jeśli `stdin`/`stdout` Deno CLI to terminal TTY (czyli może
   * wysyłać i odbierać tekst), CLI pyta użytkownika o przyznanie uprawnienia,
   * gdy kod zażąda nieprzyznanego uprawnienia. To zachowanie można zmienić przy
   * starcie poleceniem `--no-prompt`. Pytając, CLI żąda możliwie najwęższego
   * uprawnienia, co bywa uciążliwe dla użytkownika. API uprawnień pozwala
   * autorowi kodu zażądać od razu szerszego zestawu uprawnień, żeby było
   * wygodniej.
   *
   * @category Permissions
   */
  export class Permissions {
    /**
     * Rozwiązuje się bieżącym stanem uprawnienia.
     *
     * Jeśli uprawnienie jest już przyznane, `request()` nie zapyta użytkownika
     * ponownie, więc `query()` jest potrzebne tylko wtedy, gdy chcesz inaczej
     * zareagować na istniejące uprawnienia, bez ich zmiany i bez proszenia
     * użytkownika o zmianę.
     *
     * ```ts
     * const status = await Deno.permissions.query({ name: "read", path: "/etc" });
     * console.log(status.state);
     * ```
     */
    query(desc: PermissionDescriptor): Promise<PermissionStatus>;

    /**
     * Zwraca bieżący stan uprawnienia.
     *
     * Jeśli uprawnienie jest już przyznane, `request()` nie zapyta użytkownika
     * ponownie, więc `querySync()` jest potrzebne tylko wtedy, gdy chcesz
     * inaczej zareagować na istniejące uprawnienia, bez ich zmiany i bez
     * proszenia użytkownika o zmianę.
     *
     * ```ts
     * const status = Deno.permissions.querySync({ name: "read", path: "/etc" });
     * console.log(status.state);
     * ```
     */
    querySync(desc: PermissionDescriptor): PermissionStatus;

    /**
     * Odbiera uprawnienie i rozwiązuje się jego stanem.
     *
     * ```ts
     * import { assert } from "jsr:@std/assert";
     *
     * const status = await Deno.permissions.revoke({ name: "run" });
     * assert(status.state !== "granted")
     * ```
     */
    revoke(desc: PermissionDescriptor): Promise<PermissionStatus>;

    /**
     * Odbiera uprawnienie i zwraca jego stan.
     *
     * ```ts
     * import { assert } from "jsr:@std/assert";
     *
     * const status = Deno.permissions.revokeSync({ name: "run" });
     * assert(status.state !== "granted")
     * ```
     */
    revokeSync(desc: PermissionDescriptor): PermissionStatus;

    /**
     * Żąda uprawnienia i rozwiązuje się jego stanem.
     *
     * Jeśli uprawnienie jest już przyznane, użytkownik nie zostanie zapytany
     * ponownie.
     *
     * ```ts
     * const status = await Deno.permissions.request({ name: "env" });
     * if (status.state === "granted") {
     *   console.log("'env' permission is granted.");
     * } else {
     *   console.log("'env' permission is denied.");
     * }
     * ```
     */
    request(desc: PermissionDescriptor): Promise<PermissionStatus>;

    /**
     * Żąda uprawnienia i zwraca jego stan.
     *
     * Jeśli uprawnienie jest już przyznane, użytkownik nie zostanie zapytany
     * ponownie.
     *
     * ```ts
     * const status = Deno.permissions.requestSync({ name: "env" });
     * if (status.state === "granted") {
     *   console.log("'env' permission is granted.");
     * } else {
     *   console.log("'env' permission is denied.");
     * }
     * ```
     */
    requestSync(desc: PermissionDescriptor): PermissionStatus;
  }

  /**
   * API Deno do zarządzania uprawnieniami.
   *
   * To jedyna (singleton) instancja obiektu {@linkcode Permissions}. Opiera się
   * na webowym [Permissions API](https://developer.mozilla.org/en-US/docs/Web/API/Permissions_API),
   * ale niektóre proponowane części tego API, przydatne po stronie serwera,
   * zostały w specyfikacji platformy webowej usunięte lub porzucone — dlatego
   * umieszczono je w przestrzeni nazw {@linkcode Deno}.
   *
   * Domyślnie, jeśli `stdin`/`stdout` Deno CLI to terminal TTY (czyli może
   * wysyłać i odbierać tekst), CLI pyta użytkownika o przyznanie uprawnienia,
   * gdy kod zażąda nieprzyznanego uprawnienia. To zachowanie można zmienić przy
   * starcie poleceniem `--no-prompt`. Pytając, CLI żąda możliwie najwęższego
   * uprawnienia, co bywa uciążliwe dla użytkownika. API uprawnień pozwala
   * autorowi kodu zażądać od razu szerszego zestawu uprawnień, żeby było
   * wygodniej.
   *
   * Żądanie uprawnienia, które jest już przyznane, nie wywoła pytania do
   * użytkownika i zwróci informację, że uprawnienie jest przyznane.
   *
   * ### Sprawdzanie
   *
   * ```ts
   * const status = await Deno.permissions.query({ name: "read", path: "/etc" });
   * console.log(status.state);
   * ```
   *
   * ```ts
   * const status = Deno.permissions.querySync({ name: "read", path: "/etc" });
   * console.log(status.state);
   * ```
   *
   * ### Odbieranie
   *
   * ```ts
   * import { assert } from "jsr:@std/assert";
   *
   * const status = await Deno.permissions.revoke({ name: "run" });
   * assert(status.state !== "granted")
   * ```
   *
   * ```ts
   * import { assert } from "jsr:@std/assert";
   *
   * const status = Deno.permissions.revokeSync({ name: "run" });
   * assert(status.state !== "granted")
   * ```
   *
   * ### Żądanie
   *
   * ```ts
   * const status = await Deno.permissions.request({ name: "env" });
   * if (status.state === "granted") {
   *   console.log("'env' permission is granted.");
   * } else {
   *   console.log("'env' permission is denied.");
   * }
   * ```
   *
   * ```ts
   * const status = Deno.permissions.requestSync({ name: "env" });
   * if (status.state === "granted") {
   *   console.log("'env' permission is granted.");
   * } else {
   *   console.log("'env' permission is denied.");
   * }
   * ```
   *
   * @category Permissions
   */
  export const permissions: Permissions;

  /**
   * Informacje o kompilacji (buildzie) bieżącego środowiska uruchomieniowego
   * Deno.
   *
   * Nie zaleca się rozgałęziania kodu na podstawie tych informacji, bo
   * założenia o tym, co jest dostępne w danym środowisku kompilacji, mogą się z
   * czasem zmienić. Programiści powinni wprost sprawdzać obecność funkcji,
   * których zamierzają użyć.
   *
   * Te informacje są przeznaczone do logowania i debugowania.
   *
   * @category Runtime
   */
  export const build: {
    /**
     * Docelowa trójka [LLVM](https://llvm.org/), czyli połączenie
     * `${arch}-${vendor}-${os}`, oznaczająca konkretny cel, dla którego
     * zbudowano bieżące środowisko uruchomieniowe.
     */
    target: string;
    /** Architektura zestawu instrukcji, dla której zbudowano Deno CLI. */
    arch: "x86_64" | "aarch64";
    /**
     * System operacyjny, dla którego zbudowano Deno CLI. `"darwin"` to inaczej
     * OSX lub macOS.
     */
    os:
      | "darwin"
      | "linux"
      | "android"
      | "windows"
      | "freebsd"
      | "netbsd"
      | "aix"
      | "solaris"
      | "illumos";
    standalone: boolean;
    /** Producent komputera, dla którego zbudowano Deno CLI. */
    vendor: string;
    /** Opcjonalne flagi środowiska ustawione dla tej kompilacji Deno CLI. */
    env?: string;
  };

  /**
   * Informacje o wersjach związane z bieżącym środowiskiem uruchomieniowym Deno
   * CLI.
   *
   * Nie zaleca się rozgałęziania kodu na podstawie tych informacji, bo
   * założenia o tym, co jest dostępne w danym środowisku kompilacji, mogą się z
   * czasem zmienić. Programiści powinni wprost sprawdzać obecność funkcji,
   * których zamierzają użyć.
   *
   * Te informacje są przeznaczone do logowania i debugowania.
   *
   * @category Runtime
   */
  export const version: {
    /** Wersja Deno CLI. Na przykład: `"1.26.0"`. */
    deno: string;
    /**
     * Wersja V8 używana przez Deno. Na przykład: `"10.7.100.0"`.
     *
     * V8 to silnik JavaScript, na którym zbudowano Deno.
     */
    v8: string;
    /**
     * Wersja TypeScript używana przez Deno. Na przykład: `"4.8.3"`.
     *
     * Deno CLI ma wbudowaną wersję modułu sprawdzania typów TypeScript i
     * serwera języka.
     */
    typescript: string;
  };

  /**
   * Zwraca argumenty skryptu przekazane do programu.
   *
   * Dla takiego wywołania Deno z wiersza poleceń:
   *
   * ```sh
   * deno eval "console.log(Deno.args)" Sushi Maguro Hamachi
   * ```
   *
   * `Deno.args` będzie zawierać:
   *
   * ```ts
   * [ "Sushi", "Maguro", "Hamachi" ]
   * ```
   *
   * Jeśli szukasz uporządkowanego sposobu parsowania argumentów, biblioteka
   * standardowa Deno ma
   * [`parseArgs()`](https://jsr.io/@std/cli/doc/parse-args/~/parseArgs).
   *
   * @category Runtime
   */
  export const args: string[];

  /**
   * Adres URL modułu wejściowego podanego w wierszu poleceń. Wymaga uprawnienia
   * odczytu bieżącego katalogu (CWD).
   *
   * Inne powiązane informacje: {@linkcode ImportMeta}.
   *
   * @tags allow-read
   * @category Runtime
   */
  export const mainModule: string;

  /**
   * Opcje, których można użyć z {@linkcode symlink} i {@linkcode symlinkSync}.
   *
   * @category File System
   */
  export interface SymlinkOptions {
    /**
     * Określa typ dowiązania symbolicznego: plik, katalog albo złącze NTFS
     * (junction). Ta opcja dotyczy tylko Windows; w innych systemach jest
     * pomijana.
     */
    type: "file" | "dir" | "junction";
  }

  /**
   * Tworzy `newpath` jako dowiązanie symboliczne do `oldpath`.
   *
   * Parametr `options.type` może mieć wartość `"file"`, `"dir"` lub
   * `"junction"`. Ten argument jest dostępny tylko na Windows; na innych
   * platformach jest pomijany.
   *
   * ```ts
   * await Deno.symlink("old/name", "new/name");
   * ```
   *
   * Wymaga uprawnień `allow-read` i `allow-write` przyznanych *bez* zawężenia
   * do ścieżki (czyli `--allow-read --allow-write`, a nie `--allow-read=./dir --allow-write=./dir`).
   * Cel dowiązania może być ścieżką względną, bezwzględną albo jeszcze
   * nieistniejącą, rozwiązywaną dopiero przy późniejszym przejściu przez
   * dowiązanie, więc przy tworzeniu nie da się go sprawdzić z listą dozwolonych
   * ścieżek. Dlatego uprawnienia zawężone do ścieżek są odrzucane.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function symlink(
    oldpath: string | URL,
    newpath: string | URL,
    options?: SymlinkOptions,
  ): Promise<void>;

  /**
   * Tworzy `newpath` jako dowiązanie symboliczne do `oldpath`.
   *
   * Parametr `options.type` może mieć wartość `"file"`, `"dir"` lub
   * `"junction"`. Ten argument jest dostępny tylko na Windows; na innych
   * platformach jest pomijany.
   *
   * ```ts
   * Deno.symlinkSync("old/name", "new/name");
   * ```
   *
   * Wymaga uprawnień `allow-read` i `allow-write` przyznanych *bez* zawężenia
   * do ścieżki (czyli `--allow-read --allow-write`, a nie `--allow-read=./dir --allow-write=./dir`).
   * Cel dowiązania może być ścieżką względną, bezwzględną albo jeszcze
   * nieistniejącą, rozwiązywaną dopiero przy późniejszym przejściu przez
   * dowiązanie, więc przy tworzeniu nie da się go sprawdzić z listą dozwolonych
   * ścieżek. Dlatego uprawnienia zawężone do ścieżek są odrzucane.
   *
   * @tags allow-read, allow-write
   * @category File System
   */
  export function symlinkSync(
    oldpath: string | URL,
    newpath: string | URL,
    options?: SymlinkOptions,
  ): void;

  /**
   * Synchronicznie zmienia czas dostępu (`atime`) i modyfikacji (`mtime`)
   * obiektu systemu plików wskazanego przez `path`. Czasy podaje się w
   * sekundach (czas UNIX od epoki) albo jako obiekty `Date`.
   *
   * ```ts
   * Deno.utimeSync("myfile.txt", 1556495550, new Date());
   * ```
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  export function utimeSync(
    path: string | URL,
    atime: number | Date,
    mtime: number | Date,
  ): void;

  /**
   * Zmienia czas dostępu (`atime`) i modyfikacji (`mtime`) obiektu systemu
   * plików wskazanego przez `path`. Czasy podaje się w sekundach (czas UNIX od
   * epoki) albo jako obiekty `Date`.
   *
   * ```ts
   * await Deno.utime("myfile.txt", 1556495550, new Date());
   * ```
   *
   * Wymaga uprawnienia `allow-write`.
   *
   * @tags allow-write
   * @category File System
   */
  export function utime(
    path: string | URL,
    atime: number | Date,
    mtime: number | Date,
  ): Promise<void>;

  /**
   * Pobiera umask procesu. Jeśli podano `mask`, ustawia umask procesu. Zawsze
   * zwraca wartość umask sprzed wywołania.
   *
   * ```ts
   * console.log(Deno.umask());  // e.g. 18 (0o022)
   * const prevUmaskValue = Deno.umask(0o077);  // e.g. 18 (0o022)
   * console.log(Deno.umask());  // e.g. 63 (0o077)
   * ```
   *
   * Wymaga uprawnienia `allow-sys="umask"`.
   *
   * *Uwaga*: to API nie jest zaimplementowane na Windows.
   *
   * @tags allow-sys
   * @category File System
   */
  export function umask(mask?: number): number;

  /**
   * Obiekt zwracany przez żądanie {@linkcode Deno.upgradeWebSocket}.
   *
   * @category WebSockets
   */
  export interface WebSocketUpgrade {
    /**
     * Obiekt odpowiedzi HTTP dla klienta; trzeba go przekazać do
     * `.respondWith()` w {@linkcode RequestEvent}, żeby przejście na WebSocket
     * się powiodło.
     */
    response: Response;
    /**
     * Interfejs {@linkcode WebSocket} do komunikacji z klientem przez gniazdo
     * webowe.
     */
    socket: WebSocket;
  }

  /**
   * Opcje, które można ustawić przy przejściu (upgrade) żądania {@linkcode Request}
   * na WebSocket przez {@linkcode Deno.upgradeWebSocket}
   *
   * @category WebSockets
   */
  export interface UpgradeWebSocketOptions {
    /**
     * Ustawia właściwość `.protocol` gniazda webowego po stronie klienta na
     * podaną tu wartość, która powinna być jednym z tekstów podanych w
     * parametrze `protocols` przy żądaniu gniazda. Pozwala to klientom i
     * serwerom określić podprotokoły, którymi będą się porozumiewać.
     */
    protocol?: string;
    /**
     * Jeśli klient nie odpowie na tę ramkę ramką `pong` w podanym czasie,
     * połączenie uznaje się za niesprawne i jest zamykane. Zostaną wyemitowane
     * zdarzenia `close` i `error`.
     *
     * Jednostką są sekundy, domyślnie 30. Ustaw `0`, żeby wyłączyć limity
     * czasu.
     */
    idleTimeout?: number;
    /**
     * Gniazdo `Socket` z `node:net`, pochodzące ze zdarzenia `"upgrade"`
     * serwera `node:http`. Gdy je podano, przejście na WebSocket odbywa się
     * przez to istniejące połączenie TCP zamiast przez wbudowany mechanizm
     * przejścia w `Deno.serve`. Odpowiedź 101 Switching Protocols jest
     * zapisywana automatycznie.
     *
     * ```ts ignore
     * import http from "node:http";
     *
     * const server = http.createServer();
     * server.on("upgrade", (req, socket, head) => {
     *   const { socket: ws } = Deno.upgradeWebSocket(
     *     new Request(`http://${req.headers.host}/`, {
     *       headers: req.headers as HeadersInit,
     *     }),
     *     { socket: socket as import("node:net").Socket, head },
     *   );
     *   ws.onmessage = (e) => ws.send(e.data);
     * });
     * ```
     */
    socket?: import("node:net").Socket;
    /**
     * Dodatkowe bajty już zbuforowane przez parser HTTP, które przyszły razem z
     * nagłówkami żądania przejścia. To `Buffer` `head` ze zdarzenia `"upgrade"`
     * serwera `node:http`; trzeba go przekazać dalej, żeby te bajty nie
     * zginęły.
     */
    head?: Uint8Array;
  }

  /**
   * Przełącza przychodzące żądanie HTTP na WebSocket.
   *
   * Dla podanego {@linkcode Request} zwraca parę instancji {@linkcode WebSocket}
   * i {@linkcode Response}. Na pierwotne żądanie trzeba odpowiedzieć zwróconą
   * odpowiedzią, żeby przejście na WebSocket się powiodło.
   *
   * ```ts
   * Deno.serve((req) => {
   *   if (req.headers.get("upgrade") !== "websocket") {
   *     return new Response(null, { status: 501 });
   *   }
   *   const { socket, response } = Deno.upgradeWebSocket(req);
   *   socket.addEventListener("open", () => {
   *     console.log("a client connected!");
   *   });
   *   socket.addEventListener("message", (event) => {
   *     if (event.data === "ping") {
   *       socket.send("pong");
   *     }
   *   });
   *   return response;
   * });
   * ```
   *
   * Jeśli treść żądania zostanie naruszona (odczytana) przed zakończeniem
   * przejścia, przejście się nie powiedzie.
   *
   * Ta operacja jeszcze nie zużywa żądania ani nie otwiera gniazda webowego.
   * Dzieje się to dopiero po przekazaniu zwróconej odpowiedzi do
   * `respondWith()`.
   *
   * @category WebSockets
   */
  export function upgradeWebSocket(
    request: Request,
    options?: UpgradeWebSocketOptions,
  ): WebSocketUpgrade;

  /**
   * Wysyła sygnał do procesu o podanym `pid`. Wartość i znaczenie sygnału
   * `signal` zależą od systemu operacyjnego i procesu. {@linkcode Signal}
   * zawiera najczęstsze sygnały. Domyślny sygnał to `"SIGTERM"`.
   *
   * Nazwa `kill` pochodzi od uniksowego polecenia `kill`, które też wysyła
   * sygnały do procesów.
   *
   * Jeśli `pid` jest ujemny, sygnał zostanie wysłany do grupy procesów o
   * identyfikatorze `pid`. Na Windows ujemny `pid` powoduje rzucenie błędu.
   *
   * ```ts
   * const command = new Deno.Command("sleep", { args: ["10000"] });
   * const child = command.spawn();
   *
   * Deno.kill(child.pid, "SIGINT");
   * ```
   *
   * W szczególnym przypadku sygnał 0 służy do sprawdzenia, czy proces istnieje.
   *
   * Wymaga uprawnienia `allow-run`.
   *
   * @tags allow-run
   * @category Subprocess
   */
  export function kill(pid: number, signo?: Signal | number): void;

  /**
   * Typ rekordu zasobu do rozwiązania przez DNS za pomocą {@linkcode Deno.resolveDns}.
   *
   * Obecnie obsługiwane są tylko wymienione typy.
   *
   * @category Network
   */
  export type RecordType =
    | "A"
    | "AAAA"
    | "ANAME"
    | "CAA"
    | "CNAME"
    | "MX"
    | "NAPTR"
    | "NS"
    | "PTR"
    | "SOA"
    | "SRV"
    | "TXT";

  /**
   * Opcje, które można ustawić przy {@linkcode Deno.resolveDns}.
   *
   * @category Network
   */
  export interface ResolveDnsOptions {
    /**
     * Serwer nazw używany do zapytań.
     *
     * Jeśli nie podano, używana jest konfiguracja systemu, np.
     * `/etc/resolv.conf` w systemach uniksowych.
     */
    nameServer?: {
      /** Adres IP serwera nazw. */
      ipAddr: string;
      /**
       * Numer portu, na który zostanie wysłane zapytanie.
       *
       * @default {53}
       */
      port?: number;
    };
    /**
     * Sygnał przerwania (abort signal), który pozwala anulować rozwiązywanie
     * DNS. Gdy sygnał zostanie przerwany, operacja resolveDns zostanie
     * zatrzymana, a zwrócona obietnica odrzucona błędem AbortError.
     */
    signal?: AbortSignal;
  }

  /**
   * Jeśli {@linkcode Deno.resolveDns} wywołano z typem rekordu `"CAA"`,
   * rozwiąże się tablicą obiektów o tym interfejsie.
   *
   * @category Network
   */
  export interface CaaRecord {
    /**
     * Przy `true` oznacza, że wystawca **musi** rozumieć dany znacznik
     * właściwości, żeby poprawnie zinterpretować znaczenie rekordu CAA.
     *
     * Wystawcy **nie mogą** wystawiać certyfikatów dla domeny, jeśli odpowiedni
     * zestaw rekordów CAA zawiera nieznane znaczniki właściwości z ustawionym
     * `critical`.
     */
    critical: boolean;
    /**
     * Tekst z identyfikatorem właściwości opisywanej przez rekord.
     */
    tag: string;
    /** Wartość związana ze znacznikiem. */
    value: string;
  }

  /**
   * Jeśli {@linkcode Deno.resolveDns} wywołano z typem rekordu `"MX"`, zwróci
   * tablicę obiektów o tym interfejsie.
   *
   * @category Network
   */
  export interface MxRecord {
    /**
     * Priorytet — wartość względna, porównywana z pozostałymi preferencjami
     * rekordów MX domeny.
     */
    preference: number;
    /** Serwer, do którego ma być dostarczana poczta. */
    exchange: string;
  }

  /**
   * Jeśli {@linkcode Deno.resolveDns} wywołano z typem rekordu `"NAPTR"`,
   * zwróci tablicę obiektów o tym interfejsie.
   *
   * @category Network
   */
  export interface NaptrRecord {
    order: number;
    preference: number;
    flags: string;
    services: string;
    regexp: string;
    replacement: string;
  }

  /**
   * Jeśli {@linkcode Deno.resolveDns} wywołano z typem rekordu `"SOA"`, zwróci
   * tablicę obiektów o tym interfejsie.
   *
   * @category Network
   */
  export interface SoaRecord {
    mname: string;
    rname: string;
    serial: number;
    refresh: number;
    retry: number;
    expire: number;
    minimum: number;
  }

  /**
   * Jeśli {@linkcode Deno.resolveDns} wywołano z typem rekordu `"SRV"`, zwróci
   * tablicę obiektów o tym interfejsie.
   *
   * @category Network
   */
  export interface SrvRecord {
    priority: number;
    weight: number;
    port: number;
    target: string;
  }

  /**
   * Wykonuje rozwiązywanie DNS dla podanego zapytania i zwraca rozwiązane
   * rekordy.
   *
   * Kończy się błędem m.in. gdy:
   *
   * - zapytanie ma niepoprawny format;
   * - opcje mają niepoprawny parametr, np. `nameServer.port` wykracza poza
   *   zakres 16-bitowej liczby całkowitej bez znaku;
   * - przekroczono czas oczekiwania na odpowiedź.
   *
   * Typy rekordów `"A"`, `"AAAA"`, `"ANAME"`, `"CNAME"`, `"NS"` i `"PTR"`
   * rozwiązują się tablicą tekstów.
   *
   * ```ts
   * const a = await Deno.resolveDns("example.com", "A");
   * // ["93.184.215.14"]
   *
   * const aaaa = await Deno.resolveDns("example.com", "AAAA", {
   *   nameServer: { ipAddr: "8.8.8.8", port: 53 },
   * });
   * // ["2606:2800:21f:cb07:6820:80da:af6b:8b2c"]
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function resolveDns(
    query: string,
    recordType: "A" | "AAAA" | "ANAME" | "CNAME" | "NS" | "PTR",
    options?: ResolveDnsOptions,
  ): Promise<string[]>;

  /**
   * Wykonuje rozwiązywanie DNS dla podanego zapytania i zwraca rozwiązane
   * rekordy.
   *
   * Kończy się błędem m.in. gdy:
   *
   * - zapytanie ma niepoprawny format;
   * - opcje mają niepoprawny parametr, np. `nameServer.port` wykracza poza
   *   zakres 16-bitowej liczby całkowitej bez znaku;
   * - przekroczono czas oczekiwania na odpowiedź.
   *
   * Typ rekordu `"CAA"` rozwiązuje się tablicą obiektów {@linkcode Deno.CaaRecord}.
   *
   * ```ts
   * const caa = await Deno.resolveDns("example.com", "CAA");
   * // [{ critical: false, tag: "issue", value: "letsencrypt.org" }]
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function resolveDns(
    query: string,
    recordType: "CAA",
    options?: ResolveDnsOptions,
  ): Promise<CaaRecord[]>;

  /**
   * Wykonuje rozwiązywanie DNS dla podanego zapytania i zwraca rozwiązane
   * rekordy.
   *
   * Kończy się błędem m.in. gdy:
   *
   * - zapytanie ma niepoprawny format;
   * - opcje mają niepoprawny parametr, np. `nameServer.port` wykracza poza
   *   zakres 16-bitowej liczby całkowitej bez znaku;
   * - przekroczono czas oczekiwania na odpowiedź.
   *
   * Typ rekordu `"MX"` rozwiązuje się tablicą obiektów {@linkcode Deno.MxRecord}.
   *
   * ```ts
   * const mx = await Deno.resolveDns("example.com", "MX");
   * // [{ preference: 10, exchange: "mail.example.com" }]
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function resolveDns(
    query: string,
    recordType: "MX",
    options?: ResolveDnsOptions,
  ): Promise<MxRecord[]>;

  /**
   * Wykonuje rozwiązywanie DNS dla podanego zapytania i zwraca rozwiązane
   * rekordy.
   *
   * Kończy się błędem m.in. gdy:
   *
   * - zapytanie ma niepoprawny format;
   * - opcje mają niepoprawny parametr, np. `nameServer.port` wykracza poza
   *   zakres 16-bitowej liczby całkowitej bez znaku;
   * - przekroczono czas oczekiwania na odpowiedź.
   *
   * Typ rekordu `"NAPTR"` rozwiązuje się tablicą obiektów {@linkcode Deno.NaptrRecord}.
   *
   * ```ts
   * const naptr = await Deno.resolveDns("example.com", "NAPTR");
   * // [{
   * //   order: 100,
   * //   preference: 10,
   * //   flags: "S",
   * //   services: "SIP+D2U",
   * //   regexp: "",
   * //   replacement: "_sip._udp.example.com",
   * // }]
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function resolveDns(
    query: string,
    recordType: "NAPTR",
    options?: ResolveDnsOptions,
  ): Promise<NaptrRecord[]>;

  /**
   * Wykonuje rozwiązywanie DNS dla podanego zapytania i zwraca rozwiązane
   * rekordy.
   *
   * Kończy się błędem m.in. gdy:
   *
   * - zapytanie ma niepoprawny format;
   * - opcje mają niepoprawny parametr, np. `nameServer.port` wykracza poza
   *   zakres 16-bitowej liczby całkowitej bez znaku;
   * - przekroczono czas oczekiwania na odpowiedź.
   *
   * Typ rekordu `"SOA"` rozwiązuje się tablicą obiektów {@linkcode Deno.SoaRecord}.
   *
   * ```ts
   * const soa = await Deno.resolveDns("example.com", "SOA");
   * // [{
   * //   mname: "ns.example.com",
   * //   rname: "hostmaster.example.com",
   * //   serial: 2024010101,
   * //   refresh: 7200,
   * //   retry: 3600,
   * //   expire: 1209600,
   * //   minimum: 3600,
   * // }]
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function resolveDns(
    query: string,
    recordType: "SOA",
    options?: ResolveDnsOptions,
  ): Promise<SoaRecord[]>;

  /**
   * Wykonuje rozwiązywanie DNS dla podanego zapytania i zwraca rozwiązane
   * rekordy.
   *
   * Kończy się błędem m.in. gdy:
   *
   * - zapytanie ma niepoprawny format;
   * - opcje mają niepoprawny parametr, np. `nameServer.port` wykracza poza
   *   zakres 16-bitowej liczby całkowitej bez znaku;
   * - przekroczono czas oczekiwania na odpowiedź.
   *
   * Typ rekordu `"SRV"` rozwiązuje się tablicą obiektów {@linkcode Deno.SrvRecord}.
   *
   * ```ts
   * const srv = await Deno.resolveDns("_sip._tcp.example.com", "SRV");
   * // [{ priority: 10, weight: 5, port: 5060, target: "sip.example.com" }]
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function resolveDns(
    query: string,
    recordType: "SRV",
    options?: ResolveDnsOptions,
  ): Promise<SrvRecord[]>;

  /**
   * Wykonuje rozwiązywanie DNS dla podanego zapytania i zwraca rozwiązane
   * rekordy.
   *
   * Kończy się błędem m.in. gdy:
   *
   * - zapytanie ma niepoprawny format;
   * - opcje mają niepoprawny parametr, np. `nameServer.port` wykracza poza
   *   zakres 16-bitowej liczby całkowitej bez znaku;
   * - przekroczono czas oczekiwania na odpowiedź.
   *
   * Typ rekordu `"TXT"` rozwiązuje się tablicą tablic tekstów, bo jeden rekord
   * TXT może być podzielony na kilka ciągów znaków.
   *
   * ```ts
   * const txt = await Deno.resolveDns("example.com", "TXT");
   * // [["v=spf1 include:_spf.example.com ~all"]]
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function resolveDns(
    query: string,
    recordType: "TXT",
    options?: ResolveDnsOptions,
  ): Promise<string[][]>;

  /**
   * Wykonuje rozwiązywanie DNS dla podanego zapytania i zwraca rozwiązane
   * rekordy.
   *
   * Kończy się błędem m.in. gdy:
   *
   * - zapytanie ma niepoprawny format;
   * - opcje mają niepoprawny parametr, np. `nameServer.port` wykracza poza
   *   zakres 16-bitowej liczby całkowitej bez znaku;
   * - przekroczono czas oczekiwania na odpowiedź.
   *
   * To przeciążenie jest wybierane, gdy typ rekordu jest znany dopiero w czasie
   * działania. Kształt każdego rozwiązanego rekordu zależy od żądanego
   * {@linkcode Deno.RecordType} — dokładny typ zwracany dla każdego typu
   * rekordu podają bardziej szczegółowe przeciążenia powyżej.
   *
   * ```ts
   * const recordType: Deno.RecordType = "A";
   * const records = await Deno.resolveDns("example.com", recordType, {
   *   nameServer: { ipAddr: "8.8.8.8", port: 53 },
   * });
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function resolveDns(
    query: string,
    recordType: RecordType,
    options?: ResolveDnsOptions,
  ): Promise<
    | string[]
    | CaaRecord[]
    | MxRecord[]
    | NaptrRecord[]
    | SoaRecord[]
    | SrvRecord[]
    | string[][]
  >;

  /**
   * Sprawia, że licznik czasu (timer) o podanym `id` blokuje zakończenie pętli
   * zdarzeń.
   *
   * @category Runtime
   */
  export function refTimer(id: number | NodeJS.Timeout): void;

  /**
   * Sprawia, że licznik czasu (timer) o podanym `id` nie blokuje zakończenia
   * pętli zdarzeń.
   *
   * @category Runtime
   */
  export function unrefTimer(id: number | NodeJS.Timeout): void;

  /**
   * Na platformach POSIX zwraca identyfikator użytkownika procesu. Na Windows
   * zwraca null.
   *
   * ```ts
   * console.log(Deno.uid());
   * ```
   *
   * Wymaga uprawnienia `allow-sys`.
   *
   * @tags allow-sys
   * @category Runtime
   */
  export function uid(): number | null;

  /**
   * Na platformach POSIX zwraca identyfikator grupy procesu. Na Windows zwraca
   * null.
   *
   * ```ts
   * console.log(Deno.gid());
   * ```
   *
   * Wymaga uprawnienia `allow-sys`.
   *
   * @tags allow-sys
   * @category Runtime
   */
  export function gid(): number | null;

  /**
   * Dodatkowe informacje o żądaniu HTTP i jego połączeniu.
   *
   * @category HTTP Server
   */
  export interface ServeHandlerInfo<Addr extends Deno.Addr = Deno.Addr> {
    /** Zdalny adres połączenia. */
    remoteAddr: Addr;
    /**
     * Obietnica, która się rozstrzyga, gdy żądanie zostało w pełni obsłużone, a
     * odpowiedź wysłana.
     *
     * Rozwiązuje się, gdy odpowiedź (razem z treścią) została w całości
     * dostarczona klientowi. Jest **odrzucana** błędem {@linkcode Deno.errors.Interrupted},
     * jeśli odpowiedzi nie udało się wysłać — np. gdy klient rozłączy się,
     * zanim treść odpowiedzi zostanie w całości zapisana. Jeśli chcesz
     * wychwycić te błędy, dodaj `.catch()` (albo obejmij `await` blokiem
     * `try`/`catch`).
     */
    completed: Promise<void>;
  }

  /**
   * Funkcja obsługi (handler) żądań HTTP. Przyjmuje żądanie i zwraca odpowiedź.
   *
   * Argument `request` to standardowy {@linkcode Request} platformy webowej, a
   * funkcja obsługi musi zwrócić standardowy {@linkcode Response} platformy
   * webowej (albo obietnicę, która się nim rozwiąże). To te same klasy
   * `Request` i `Response`, które są dostępne globalnie w Deno i w
   * przeglądarkach, więc z przychodzącego `Request` można odczytać treść,
   * nagłówki, URL i metodę.
   *
   * Jeśli funkcja obsługi rzuci błąd, wywołujący ją serwer uzna, że skutki
   * błędu dotyczą tylko tego jednego żądania. Przechwyci błąd i w razie
   * potrzeby zamknie połączenie.
   *
   * @category HTTP Server
   */
  export type ServeHandler<Addr extends Deno.Addr = Deno.Addr> = (
    request: Request,
    info: ServeHandlerInfo<Addr>,
  ) => Response | Promise<Response>;

  /**
   * Interfejs, który musi spełniać moduł uruchamiany podpoleceniem `deno serve`.
   *
   * Żeby typy kodu były poprawnie sprawdzane, dodaj `satisfies Deno.ServeDefaultExport`
   * do `export default { ... }`, tak jak tu:
   *
   * ```ts
   * export default {
   *   fetch(req) {
   *     return new Response("Hello world");
   *   }
   * } satisfies Deno.ServeDefaultExport;
   * ```
   *
   * @category HTTP Server
   */
  export interface ServeDefaultExport {
    /**
     * Funkcja obsługi (handler) żądań HTTP. Przyjmuje żądanie i zwraca
     * odpowiedź.
     *
     * Jeśli funkcja obsługi rzuci błąd, wywołujący ją serwer uzna, że skutki
     * błędu dotyczą tylko tego jednego żądania. Przechwyci błąd i w razie
     * potrzeby zamknie połączenie.
     *
     * @category HTTP Server
     */
    fetch: ServeHandler;
    /**
     * Funkcja zwrotna (callback) wywoływana, gdy serwer zaczyna nasłuchiwać.
     *
     * @category HTTP Server
     */
    onListen?: (localAddr: Deno.Addr) => void;
  }

  /**
   * Opcje, które można ustawić przy wywołaniu {@linkcode Deno.serve}.
   *
   * @category HTTP Server
   */
  export interface ServeOptions<Addr extends Deno.Addr = Deno.Addr> {
    /** {@linkcode AbortSignal} do zamknięcia serwera i wszystkich połączeń. */
    signal?: AbortSignal;

    /** Funkcja obsługi wywoływana, gdy funkcje obsługi tras rzucą błąd. */
    onError?: (error: unknown) => Response | Promise<Response>;

    /** Funkcja zwrotna (callback) wywoływana, gdy serwer zaczyna nasłuchiwać. */
    onListen?: (localAddr: Addr) => void;

    /**
     * Czy automatycznie kompresować treść odpowiedzi, gdy klient akceptuje
     * obsługiwane kodowanie, a odpowiedź da się skompresować.
     *
     * @default {false}
     */
    automaticCompression?: boolean;
  }

  /**
   * Opcje, które można przekazać do `Deno.serve`, żeby utworzyć serwer
   * nasłuchujący na porcie TCP.
   *
   * @category HTTP Server
   */
  export interface ServeTcpOptions extends ServeOptions<Deno.NetAddr> {
    /** Używany transport. */
    transport?: "tcp";

    /**
     * Port, na którym serwer nasłuchuje.
     *
     * Ustaw `0`, żeby nasłuchiwać na dowolnym wolnym porcie.
     *
     * @default {8000}
     */
    port?: number;

    /**
     * Dosłowny adres IP albo nazwa hosta, którą da się rozwiązać na adres IP.
     *
     * __Uwaga o `0.0.0.0`__ Nasłuchiwanie na `0.0.0.0` działa na wszystkich
     * platformach, ale przeglądarki na Windows nie działają z adresem
     * `0.0.0.0`. Jeśli program obsługuje Windows, pokazuj komunikat w stylu
     * `server running on localhost:8080` zamiast `server running on 0.0.0.0:8080`.
     *
     * @default {"0.0.0.0"}
     */
    hostname?: string;

    /** Ustawia `SO_REUSEPORT` w systemach POSIX. */
    reusePort?: boolean;

    /**
     * Maksymalna liczba oczekujących połączeń w kolejce nasłuchu.
     *
     * Ten parametr określa, ile połączeń przychodzących system operacyjny może
     * trzymać w kolejce, czekając, aż aplikacja je przyjmie. Połączenia, które
     * przyjdą przy pełnej kolejce, zostaną odrzucone.
     *
     * Jądro systemu może zmienić tę wartość (np. zaokrąglić w górę do następnej
     * potęgi 2 plus 1). Różne systemy operacyjne mają różne limity maksymalne.
     *
     * @default {511}
     */
    tcpBacklog?: number;
  }

  /**
   * Opcje, które można przekazać do `Deno.serve`, żeby utworzyć serwer
   * nasłuchujący na gnieździe domeny Unix.
   *
   * @category HTTP Server
   */
  export interface ServeUnixOptions extends ServeOptions<Deno.UnixAddr> {
    /** Używany transport. */
    transport?: "unix";

    /** Ścieżka gniazda domeny Unix, na którym serwer nasłuchuje. */
    path: string;
  }

  /**
   * Opcje, które można przekazać do `Deno.serve`, żeby utworzyć serwer
   * nasłuchujący na gnieździe VSOCK.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * @category HTTP Server
   */
  export interface ServeVsockOptions extends ServeOptions<Deno.VsockAddr> {
    /** Używany transport. */
    transport?: "vsock";

    /** Używany identyfikator kontekstu (cid). */
    cid: number;

    /** Używany port. */
    port: number;
  }

  /**
   * @category HTTP Server
   */
  export interface ServeInit<Addr extends Deno.Addr = Deno.Addr> {
    /** Funkcja obsługi wywoływana dla każdego przychodzącego żądania. */
    handler: ServeHandler<Addr>;
  }

  /**
   * Instancja serwera utworzonego przez API `Deno.serve()`.
   *
   * @category HTTP Server
   */
  export interface HttpServer<Addr extends Deno.Addr = Deno.Addr>
    extends AsyncDisposable {
    /**
     * Obietnica, która rozwiązuje się po zakończeniu pracy serwera — np. po
     * przerwaniu sygnałem przekazanym w {@linkcode ServeOptions.signal}.
     */
    finished: Promise<void>;

    /** Lokalny adres, na którym nasłuchuje ten serwer. */
    addr: Addr;

    /**
     * Sprawia, że serwer blokuje zakończenie pętli zdarzeń.
     *
     * Uwaga: domyślnie serwer blokuje zakończenie pętli zdarzeń. Ta metoda ma
     * sens dopiero po wywołaniu `.unref()`.
     */
    ref(): void;

    /** Sprawia, że serwer nie blokuje zakończenia pętli zdarzeń. */
    unref(): void;

    /**
     * Łagodnie zamyka serwer. Nowe połączenia nie będą już przyjmowane, a
     * trwające żądania mogą się dokończyć.
     */
    shutdown(): Promise<void>;
  }

  /**
   * Obsługuje żądania HTTP podaną funkcją obsługi.
   *
   * Poniższy przykład działa na porcie `8000` i hoście `"127.0.0.1"`.
   *
   * ```ts
   * Deno.serve((_req) => new Response("Hello, world"));
   * ```
   *
   * @category HTTP Server
   */
  export function serve(
    handler: ServeHandler<Deno.NetAddr>,
  ): HttpServer<Deno.NetAddr>;
  /**
   * Obsługuje żądania HTTP z podanym zestawem opcji i funkcją obsługi.
   *
   * Ścieżkę gniazda podaje się opcją `path`.
   *
   * ```ts
   * Deno.serve(
   *   { path: "path/to/socket" },
   *   (_req) => new Response("Hello, world")
   * );
   * ```
   *
   * Serwer można zatrzymać przez {@linkcode AbortSignal}. Sygnał przerwania
   * trzeba przekazać jako opcję `signal` w zestawie opcji. Serwer kończy pracę,
   * gdy sygnał zostanie przerwany. Żeby poczekać na zamknięcie serwera,
   * poczekaj (await) na obietnicę zwróconą przez API `Deno.serve`.
   *
   * ```ts
   * const ac = new AbortController();
   *
   * const server = Deno.serve(
   *    { signal: ac.signal, path: "path/to/socket" },
   *    (_req) => new Response("Hello, world")
   * );
   * server.finished.then(() => console.log("Server closed"));
   *
   * console.log("Closing server...");
   * ac.abort();
   * ```
   *
   * Domyślnie przy starcie nasłuchu `Deno.serve` wypisuje komunikat `Listening on path/to/socket`.
   * Jeśli chcesz to zmienić, podaj własną funkcję zwrotną `onListen`.
   *
   * ```ts
   * Deno.serve({
   *   onListen({ path }) {
   *     console.log(`Server started at ${path}`);
   *     // ... more info specific to your server ..
   *   },
   *   path: "path/to/socket",
   * }, (_req) => new Response("Hello, world"));
   * ```
   *
   * @category HTTP Server
   */
  export function serve(
    options: ServeUnixOptions,
    handler: ServeHandler<Deno.UnixAddr>,
  ): HttpServer<Deno.UnixAddr>;
  /**
   * Obsługuje żądania HTTP z podanym zestawem opcji i funkcją obsługi.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Dla interfejsu VSOCK można podać obiekt z opcjami cid i port.
   *
   * Rodzina adresów VSOCK służy do komunikacji między maszynami wirtualnymi a
   * komputerem gospodarzem, na którym działają:
   * https://man7.org/linux/man-pages/man7/vsock.7.html
   *
   * ```ts
   * Deno.serve(
   *   { cid: -1, port: 3000 },
   *   (_req) => new Response("Hello, world")
   * );
   * ```
   *
   * Serwer można zatrzymać przez {@linkcode AbortSignal}. Sygnał przerwania
   * trzeba przekazać jako opcję `signal` w zestawie opcji. Serwer kończy pracę,
   * gdy sygnał zostanie przerwany. Żeby poczekać na zamknięcie serwera,
   * poczekaj (await) na obietnicę zwróconą przez API `Deno.serve`.
   *
   * ```ts
   * const ac = new AbortController();
   *
   * const server = Deno.serve(
   *    { signal: ac.signal, cid: -1, port: 3000 },
   *    (_req) => new Response("Hello, world")
   * );
   * server.finished.then(() => console.log("Server closed"));
   *
   * console.log("Closing server...");
   * ac.abort();
   * ```
   *
   * Domyślnie `Deno.serve` wypisuje komunikat `Listening on cid:port`. Jeśli
   * chcesz to zmienić, podaj własną funkcję zwrotną `onListen`.
   *
   * ```ts
   * Deno.serve({
   *   onListen({ cid, port }) {
   *     console.log(`Server started at ${cid}:${port}`);
   *     // ... more info specific to your server ..
   *   },
   *   cid: -1,
   *   port: 3000,
   * }, (_req) => new Response("Hello, world"));
   * ```
   *
   * @category HTTP Server
   */
  export function serve(
    options: ServeVsockOptions,
    handler: ServeHandler<Deno.VsockAddr>,
  ): HttpServer<Deno.VsockAddr>;
  /**
   * Obsługuje żądania HTTP z podanym zestawem opcji i funkcją obsługi.
   *
   * Można podać obiekt z opcjami port i hostname, czyli adresem nasłuchu.
   * Domyślnie to port `8000` na hoście `"0.0.0.0"`.
   *
   * Adres nasłuchu zmienia się opcjami `hostname` i `port`. Poniższy przykład
   * działa na porcie `3000` i hoście `"127.0.0.1"`.
   *
   * ```ts
   * Deno.serve(
   *   { port: 3000, hostname: "127.0.0.1" },
   *   (_req) => new Response("Hello, world")
   * );
   * ```
   *
   * Serwer można zatrzymać przez {@linkcode AbortSignal}. Sygnał przerwania
   * trzeba przekazać jako opcję `signal` w zestawie opcji. Serwer kończy pracę,
   * gdy sygnał zostanie przerwany. Żeby poczekać na zamknięcie serwera,
   * poczekaj (await) na obietnicę zwróconą przez API `Deno.serve`.
   *
   * ```ts
   * const ac = new AbortController();
   *
   * const server = Deno.serve(
   *    { signal: ac.signal },
   *    (_req) => new Response("Hello, world")
   * );
   * server.finished.then(() => console.log("Server closed"));
   *
   * console.log("Closing server...");
   * ac.abort();
   * ```
   *
   * Domyślnie przy starcie nasłuchu `Deno.serve` wypisuje komunikat `Listening on http://<hostname>:<port>/`.
   * Jeśli chcesz to zmienić, podaj własną funkcję zwrotną `onListen`.
   *
   * ```ts
   * Deno.serve({
   *   onListen({ port, hostname }) {
   *     console.log(`Server started at http://${hostname}:${port}`);
   *     // ... more info specific to your server ..
   *   },
   * }, (_req) => new Response("Hello, world"));
   * ```
   *
   * Żeby włączyć TLS, trzeba podać opcje `key` i `cert`.
   *
   * ```ts
   * const cert = "-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----\n";
   * const key = "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n";
   * Deno.serve({ cert, key }, (_req) => new Response("Hello, world"));
   * ```
   *
   * @category HTTP Server
   */
  export function serve(
    options: ServeTcpOptions | (ServeTcpOptions & TlsCertifiedKeyPem),
    handler: ServeHandler<Deno.NetAddr>,
  ): HttpServer<Deno.NetAddr>;
  /**
   * Obsługuje żądania HTTP z podanym zestawem opcji.
   *
   * Można podać obiekt z opcją path, czyli gniazdem domeny Unix, na którym
   * serwer ma nasłuchiwać.
   *
   * ```ts
   * const ac = new AbortController();
   *
   * const server = Deno.serve({
   *   path: "path/to/socket",
   *   handler: (_req) => new Response("Hello, world"),
   *   signal: ac.signal,
   *   onListen({ path }) {
   *     console.log(`Server started at ${path}`);
   *   },
   * });
   * server.finished.then(() => console.log("Server closed"));
   *
   * console.log("Closing server...");
   * ac.abort();
   * ```
   *
   * @category HTTP Server
   */
  export function serve(
    options: ServeUnixOptions & ServeInit<Deno.UnixAddr>,
  ): HttpServer<Deno.UnixAddr>;
  /**
   * Obsługuje żądania HTTP z podanym zestawem opcji.
   *
   * Rodzina adresów VSOCK służy do komunikacji między maszynami wirtualnymi a
   * komputerem gospodarzem, na którym działają:
   * https://man7.org/linux/man-pages/man7/vsock.7.html
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Dla interfejsu VSOCK można podać obiekt z opcjami cid i port.
   *
   * ```ts
   * const ac = new AbortController();
   *
   * const server = Deno.serve({
   *   cid: -1,
   *   port: 3000,
   *   handler: (_req) => new Response("Hello, world"),
   *   signal: ac.signal,
   *   onListen({ cid, port }) {
   *     console.log(`Server started at ${cid}:${port}`);
   *   },
   * });
   * server.finished.then(() => console.log("Server closed"));
   *
   * console.log("Closing server...");
   * ac.abort();
   * ```
   *
   * @category HTTP Server
   */
  export function serve(
    options: ServeVsockOptions & ServeInit<Deno.VsockAddr>,
  ): HttpServer<Deno.VsockAddr>;
  /**
   * Obsługuje żądania HTTP z podanym zestawem opcji.
   *
   * Można podać obiekt z opcjami port i hostname, czyli adresem nasłuchu.
   * Domyślnie to port `8000` na hoście `"0.0.0.0"`.
   *
   * ```ts
   * const ac = new AbortController();
   *
   * const server = Deno.serve({
   *   port: 3000,
   *   hostname: "127.0.0.1",
   *   handler: (_req) => new Response("Hello, world"),
   *   signal: ac.signal,
   *   onListen({ port, hostname }) {
   *     console.log(`Server started at http://${hostname}:${port}`);
   *   },
   * });
   * server.finished.then(() => console.log("Server closed"));
   *
   * console.log("Closing server...");
   * ac.abort();
   * ```
   *
   * @category HTTP Server
   */
  export function serve(
    options:
      & (ServeTcpOptions | (ServeTcpOptions & TlsCertifiedKeyPem))
      & ServeInit<Deno.NetAddr>,
  ): HttpServer<Deno.NetAddr>;

  /**
   * Wszystkie zwykłe typy liczbowe do współpracy z funkcjami obcymi
   * (natywnymi).
   *
   * @category FFI
   */
  export type NativeNumberType =
    | "u8"
    | "i8"
    | "u16"
    | "i16"
    | "u32"
    | "i32"
    | "f32"
    | "f64";

  /**
   * Wszystkie typy liczbowe BigInt do współpracy z funkcjami obcymi.
   *
   * @category FFI
   */
  export type NativeBigIntType = "u64" | "i64" | "usize" | "isize";

  /**
   * Natywny typ logiczny (boolean) do współpracy z funkcjami obcymi.
   *
   * @category FFI
   */
  export type NativeBooleanType = "bool";

  /**
   * Natywny typ wskaźnika do współpracy z funkcjami obcymi.
   *
   * @category FFI
   */
  export type NativePointerType = "pointer";

  /**
   * Natywny typ bufora do współpracy z funkcjami obcymi.
   *
   * @category FFI
   */
  export type NativeBufferType = "buffer";

  /**
   * Natywny typ funkcji do współpracy z funkcjami obcymi.
   *
   * @category FFI
   */
  export type NativeFunctionType = "function";

  /**
   * Natywny typ void do współpracy z funkcjami obcymi.
   *
   * @category FFI
   */
  export type NativeVoidType = "void";

  /**
   * Natywny typ struktury (struct) do współpracy z funkcjami obcymi.
   *
   * @category FFI
   */
  export interface NativeStructType {
    readonly struct: readonly NativeType[];
  }

  /**
   * @category FFI
   */
  const brand: unique symbol;

  /**
   * @category FFI
   */
  export type NativeU8Enum<T extends number> = "u8" & { [brand]: T };
  /**
   * @category FFI
   */
  export type NativeI8Enum<T extends number> = "i8" & { [brand]: T };
  /**
   * @category FFI
   */
  export type NativeU16Enum<T extends number> = "u16" & { [brand]: T };
  /**
   * @category FFI
   */
  export type NativeI16Enum<T extends number> = "i16" & { [brand]: T };
  /**
   * @category FFI
   */
  export type NativeU32Enum<T extends number> = "u32" & { [brand]: T };
  /**
   * @category FFI
   */
  export type NativeI32Enum<T extends number> = "i32" & { [brand]: T };
  /**
   * @category FFI
   */
  export type NativeTypedPointer<T extends PointerObject> = "pointer" & {
    [brand]: T;
  };
  /**
   * @category FFI
   */
  export type NativeTypedFunction<T extends UnsafeCallbackDefinition> =
    & "function"
    & {
      [brand]: T;
    };

  /**
   * Wszystkie obsługiwane typy do współpracy z funkcjami obcymi.
   *
   * @category FFI
   */
  export type NativeType =
    | NativeNumberType
    | NativeBigIntType
    | NativeBooleanType
    | NativePointerType
    | NativeBufferType
    | NativeFunctionType
    | NativeStructType;

  /** @category FFI
   */
  export type NativeResultType = NativeType | NativeVoidType;

  /**
   * Przekształcenie typów dla parametrów symboli obcych i typów zwracanych
   * przez niebezpieczne funkcje zwrotne.
   *
   * @category FFI
   */
  export type ToNativeType<T extends NativeType = NativeType> = T extends
    NativeStructType ? AllowSharedBufferSource
    : T extends NativeNumberType ? T extends NativeU8Enum<infer U> ? U
      : T extends NativeI8Enum<infer U> ? U
      : T extends NativeU16Enum<infer U> ? U
      : T extends NativeI16Enum<infer U> ? U
      : T extends NativeU32Enum<infer U> ? U
      : T extends NativeI32Enum<infer U> ? U
      : number
    : T extends NativeBigIntType ? bigint
    : T extends NativeBooleanType ? boolean
    : T extends NativePointerType
      ? T extends NativeTypedPointer<infer U> ? U | null
      : PointerValue
    : T extends NativeFunctionType
      ? T extends NativeTypedFunction<infer U> ? PointerValue<U> | null
      : PointerValue
    : T extends NativeBufferType ? AllowSharedBufferSource | null
    : never;

  /**
   * Przekształcenie typów dla typów zwracanych przez niebezpieczne funkcje
   * zwrotne.
   *
   * @category FFI
   */
  export type ToNativeResultType<
    T extends NativeResultType = NativeResultType,
  > = T extends NativeStructType ? AllowSharedBufferSource
    : T extends NativeNumberType ? T extends NativeU8Enum<infer U> ? U
      : T extends NativeI8Enum<infer U> ? U
      : T extends NativeU16Enum<infer U> ? U
      : T extends NativeI16Enum<infer U> ? U
      : T extends NativeU32Enum<infer U> ? U
      : T extends NativeI32Enum<infer U> ? U
      : number
    : T extends NativeBigIntType ? bigint
    : T extends NativeBooleanType ? boolean
    : T extends NativePointerType
      ? T extends NativeTypedPointer<infer U> ? U | null
      : PointerValue
    : T extends NativeFunctionType
      ? T extends NativeTypedFunction<infer U> ? PointerObject<U> | null
      : PointerValue
    : T extends NativeBufferType ? AllowSharedBufferSource | null
    : T extends NativeVoidType ? void
    : never;

  /**
   * Typ pomocniczy do przekształcania typów parametrów funkcji obcych.
   *
   * @category FFI
   */
  export type ToNativeParameterTypes<T extends readonly NativeType[]> =
    //
    [T[number][]] extends [T] ? ToNativeType<T[number]>[]
      : [readonly T[number][]] extends [T] ? readonly ToNativeType<T[number]>[]
      : T extends readonly [...NativeType[]] ? {
          [K in keyof T]: ToNativeType<T[K]>;
        }
      : never;

  /**
   * Przekształcenie typów dla typów zwracanych przez symbole obce i parametrów
   * niebezpiecznych funkcji zwrotnych.
   *
   * @category FFI
   */
  export type FromNativeType<T extends NativeType = NativeType> = T extends
    NativeStructType ? Uint8Array<ArrayBuffer>
    : T extends NativeNumberType ? T extends NativeU8Enum<infer U> ? U
      : T extends NativeI8Enum<infer U> ? U
      : T extends NativeU16Enum<infer U> ? U
      : T extends NativeI16Enum<infer U> ? U
      : T extends NativeU32Enum<infer U> ? U
      : T extends NativeI32Enum<infer U> ? U
      : number
    : T extends NativeBigIntType ? bigint
    : T extends NativeBooleanType ? boolean
    : T extends NativePointerType
      ? T extends NativeTypedPointer<infer U> ? U | null
      : PointerValue
    : T extends NativeBufferType ? PointerValue
    : T extends NativeFunctionType
      ? T extends NativeTypedFunction<infer U> ? PointerObject<U> | null
      : PointerValue
    : never;

  /**
   * Przekształcenie typów dla typów zwracanych przez symbole obce.
   *
   * @category FFI
   */
  export type FromNativeResultType<
    T extends NativeResultType = NativeResultType,
  > = T extends NativeStructType ? Uint8Array<ArrayBuffer>
    : T extends NativeNumberType ? T extends NativeU8Enum<infer U> ? U
      : T extends NativeI8Enum<infer U> ? U
      : T extends NativeU16Enum<infer U> ? U
      : T extends NativeI16Enum<infer U> ? U
      : T extends NativeU32Enum<infer U> ? U
      : T extends NativeI32Enum<infer U> ? U
      : number
    : T extends NativeBigIntType ? bigint
    : T extends NativeBooleanType ? boolean
    : T extends NativePointerType
      ? T extends NativeTypedPointer<infer U> ? U | null
      : PointerValue
    : T extends NativeBufferType ? PointerValue
    : T extends NativeFunctionType
      ? T extends NativeTypedFunction<infer U> ? PointerObject<U> | null
      : PointerValue
    : T extends NativeVoidType ? void
    : never;

  /** @category FFI
   */
  export type FromNativeParameterTypes<T extends readonly NativeType[]> =
    //
    [T[number][]] extends [T] ? FromNativeType<T[number]>[]
      : [readonly T[number][]] extends [T]
        ? readonly FromNativeType<T[number]>[]
      : T extends readonly [...NativeType[]] ? {
          [K in keyof T]: FromNativeType<T[K]>;
        }
      : never;

  /**
   * Interfejs funkcji obcej, określony przez typy jej parametrów i wyniku.
   *
   * @category FFI
   */
  export interface ForeignFunction<
    Parameters extends readonly NativeType[] = readonly NativeType[],
    Result extends NativeResultType = NativeResultType,
    NonBlocking extends boolean = boolean,
  > {
    /**
     * Nazwa symbolu.
     *
     * Domyślnie nazwa klucza w obiekcie symbols.
     */
    name?: string;
    /** Parametry funkcji obcej. */
    parameters: Parameters;
    /** Wynik (wartość zwracana) funkcji obcej. */
    result: Result;
    /**
     * Przy `true` wywołania funkcji działają w osobnym wątku blokującym i
     * zwracają `Promise`, który rozwiązuje się wartością `result`.
     */
    nonblocking?: NonBlocking;
    /**
     * Przy `true` dlopen nie zakończy się błędem, gdy symbol nie zostanie
     * znaleziony. Zamiast tego symbol dostanie wartość `null`.
     *
     * @default {false}
     */
    optional?: boolean;
  }

  /** @category FFI
   */
  export interface ForeignStatic<Type extends NativeType = NativeType> {
    /** Nazwa symbolu; domyślnie nazwa klucza w obiekcie symbols. */
    name?: string;
    /** Typ obcej wartości statycznej. */
    type: Type;
    /**
     * Przy `true` dlopen nie zakończy się błędem, gdy symbol nie zostanie
     * znaleziony. Zamiast tego symbol dostanie wartość `null`.
     *
     * @default {false}
     */
    optional?: boolean;
  }

  /**
   * Deskryptor interfejsu biblioteki obcej.
   *
   * @category FFI
   */
  export interface ForeignLibraryInterface {
    [name: string]: ForeignFunction | ForeignStatic;
  }

  /**
   * Typ pomocniczy, który wyprowadza (inferuje) symbol obcy.
   *
   * @category FFI
   */
  export type StaticForeignSymbol<T extends ForeignFunction | ForeignStatic> =
    T extends ForeignFunction ? FromForeignFunction<T>
      : T extends ForeignStatic ? FromNativeType<T["type"]>
      : never;

  /**  @category FFI
   */
  export type FromForeignFunction<T extends ForeignFunction> =
    T["parameters"] extends readonly [] ? () => StaticForeignSymbolReturnType<T>
      : (
        ...args: ToNativeParameterTypes<T["parameters"]>
      ) => StaticForeignSymbolReturnType<T>;

  /** @category FFI
   */
  export type StaticForeignSymbolReturnType<T extends ForeignFunction> =
    ConditionalAsync<T["nonblocking"], FromNativeResultType<T["result"]>>;

  /** @category FFI
   */
  export type ConditionalAsync<
    IsAsync extends boolean | undefined,
    T,
  > = IsAsync extends true ? Promise<T> : T;

  /**
   * Typ pomocniczy, który wyprowadza (inferuje) interfejs biblioteki obcej.
   *
   * @category FFI
   */
  export type StaticForeignLibraryInterface<T extends ForeignLibraryInterface> =
    {
      [K in keyof T]: T[K]["optional"] extends true
        ? StaticForeignSymbol<T[K]> | null
        : StaticForeignSymbol<T[K]>;
    };

  /**
   * Niepusty (non-null) wskaźnik, w czasie działania przedstawiony jako obiekt.
   * Prototyp obiektu to `null` i nie można go zmienić. Do obiektu nie można też
   * nic przypisać, więc jest całkowicie tylko do odczytu.
   *
   * Do pracy z pamięcią przez wskaźnik służy klasa {@linkcode UnsafePointerView}.
   * Żeby utworzyć wskaźnik z adresu albo pobrać adres wskaźnika, użyj
   * statycznych metod klasy {@linkcode UnsafePointer}.
   *
   * @category FFI
   */
  export interface PointerObject<T = unknown> {
    [brand]: T;
  }

  /**
   * Wskaźniki są przedstawiane obiektem {@linkcode PointerObject} albo
   * wartością `null`, jeśli wskaźnik jest pusty.
   *
   * @category FFI
   */
  export type PointerValue<T = unknown> = null | PointerObject<T>;

  /**
   * Zbiór funkcji statycznych do pracy z obiektami wskaźników.
   *
   * @category FFI
   */
  export class UnsafePointer {
    /**
     * Tworzy wskaźnik z wartości liczbowej. To jest <i>naprawdę</i>
     * niebezpieczne!
     */
    static create<T = unknown>(value: bigint): PointerValue<T>;
    /** Zwraca `true`, jeśli oba wskaźniki wskazują ten sam adres. */
    static equals<T = unknown>(a: PointerValue<T>, b: PointerValue<T>): boolean;
    /** Zwraca bezpośredni wskaźnik pamięci do tablicy typowanej. */
    static of<T = unknown>(
      value: Deno.UnsafeCallback | AllowSharedBufferSource,
    ): PointerValue<T>;
    /** Zwraca nowy wskaźnik przesunięty względem pierwotnego o `offset` bajtów. */
    static offset<T = unknown>(
      value: PointerObject,
      offset: number,
    ): PointerValue<T>;
    /** Pobiera wartość liczbową wskaźnika */
    static value(value: PointerValue): bigint;
  }

  /**
   * Niebezpieczny widok na miejsce w pamięci wskazane wartością `pointer`. API
   * `UnsafePointerView` naśladuje standardowy wbudowany interfejs {@linkcode DataView}
   * do odczytu typów w danym miejscu pamięci (liczb, tekstów i surowych
   * bajtów).
   *
   * @category FFI
   */
  export class UnsafePointerView {
    constructor(pointer: PointerObject);

    pointer: PointerObject;

    /**
     * Pobiera wartość logiczną spod podanego przesunięcia (w bajtach) od
     * wskaźnika.
     */
    getBool(offset?: number): boolean;
    /**
     * Pobiera 8-bitową liczbę całkowitą bez znaku spod podanego przesunięcia (w
     * bajtach) od wskaźnika.
     */
    getUint8(offset?: number): number;
    /**
     * Pobiera 8-bitową liczbę całkowitą ze znakiem spod podanego przesunięcia
     * (w bajtach) od wskaźnika.
     */
    getInt8(offset?: number): number;
    /**
     * Pobiera 16-bitową liczbę całkowitą bez znaku spod podanego przesunięcia
     * (w bajtach) od wskaźnika.
     */
    getUint16(offset?: number): number;
    /**
     * Pobiera 16-bitową liczbę całkowitą ze znakiem spod podanego przesunięcia
     * (w bajtach) od wskaźnika.
     */
    getInt16(offset?: number): number;
    /**
     * Pobiera 32-bitową liczbę całkowitą bez znaku spod podanego przesunięcia
     * (w bajtach) od wskaźnika.
     */
    getUint32(offset?: number): number;
    /**
     * Pobiera 32-bitową liczbę całkowitą ze znakiem spod podanego przesunięcia
     * (w bajtach) od wskaźnika.
     */
    getInt32(offset?: number): number;
    /**
     * Pobiera 64-bitową liczbę całkowitą bez znaku spod podanego przesunięcia
     * (w bajtach) od wskaźnika.
     */
    getBigUint64(offset?: number): bigint;
    /**
     * Pobiera 64-bitową liczbę całkowitą ze znakiem spod podanego przesunięcia
     * (w bajtach) od wskaźnika.
     */
    getBigInt64(offset?: number): bigint;
    /**
     * Pobiera 32-bitową liczbę zmiennoprzecinkową ze znakiem spod podanego
     * przesunięcia (w bajtach) od wskaźnika.
     */
    getFloat32(offset?: number): number;
    /**
     * Pobiera 64-bitową liczbę zmiennoprzecinkową ze znakiem spod podanego
     * przesunięcia (w bajtach) od wskaźnika.
     */
    getFloat64(offset?: number): number;
    /** Pobiera wskaźnik spod podanego przesunięcia (w bajtach) od wskaźnika */
    getPointer<T = unknown>(offset?: number): PointerValue<T>;
    /**
     * Pobiera tekst w kodowaniu UTF-8 od podanego przesunięcia (w bajtach) aż
     * do bajtu 0.
     *
     * Zwrócony tekst nie zawiera znaku U+0000.
     *
     * Niepoprawne znaki UTF-8 są w zwróconym tekście zastępowane znakiem
     * U+FFFD.
     */
    getCString(offset?: number): string;
    /**
     * Pobiera tekst w kodowaniu UTF-8 od podanego przesunięcia (w bajtach)
     * względem podanego wskaźnika aż do bajtu 0.
     *
     * Zwrócony tekst nie zawiera znaku U+0000.
     *
     * Niepoprawne znaki UTF-8 są w zwróconym tekście zastępowane znakiem
     * U+FFFD.
     */
    static getCString(pointer: PointerObject, offset?: number): string;
    /**
     * Pobiera `ArrayBuffer` o długości `byteLength` spod podanego przesunięcia
     * (w bajtach) od wskaźnika.
     */
    getArrayBuffer(byteLength: number, offset?: number): ArrayBuffer;
    /**
     * Pobiera `ArrayBuffer` o długości `byteLength` spod podanego przesunięcia
     * (w bajtach) od podanego wskaźnika.
     */
    static getArrayBuffer(
      pointer: PointerObject,
      byteLength: number,
      offset?: number,
    ): ArrayBuffer;
    /**
     * Kopiuje pamięć spod wskaźnika do tablicy typowanej.
     *
     * Długość wynika z `byteLength` tablicy typowanej.
     *
     * Przyjmuje też opcjonalne przesunięcie (w bajtach) od wskaźnika.
     */
    copyInto(destination: AllowSharedBufferSource, offset?: number): void;
    /**
     * Kopiuje pamięć spod podanego wskaźnika do tablicy typowanej.
     *
     * Długość wynika z `byteLength` tablicy typowanej.
     *
     * Przyjmuje też opcjonalne przesunięcie (w bajtach) od wskaźnika.
     */
    static copyInto(
      pointer: PointerObject,
      destination: AllowSharedBufferSource,
      offset?: number,
    ): void;
  }

  /**
   * Niebezpieczny wskaźnik do funkcji, służący do wywoływania funkcji, które
   * nie są dostępne jako symbole.
   *
   * @category FFI
   */
  export class UnsafeFnPointer<const Fn extends ForeignFunction> {
    /** Wskaźnik do funkcji. */
    pointer: PointerObject<Fn>;
    /** Definicja funkcji. */
    definition: Fn;

    constructor(
      pointer: PointerObject<NoInfer<Omit<Fn, "nonblocking">>>,
      definition: Fn,
    );

    /** Wywołuje funkcję obcą. */
    call: FromForeignFunction<Fn>;
  }

  /**
   * Definicja niebezpiecznej funkcji zwrotnej.
   *
   * @category FFI
   */
  export interface UnsafeCallbackDefinition<
    Parameters extends readonly NativeType[] = readonly NativeType[],
    Result extends NativeResultType = NativeResultType,
  > {
    /** Parametry funkcji zwrotnych. */
    parameters: Parameters;
    /** Bieżący wynik funkcji zwrotnej. */
    result: Result;
  }

  /**
   * Niebezpieczna funkcja zwrotna.
   *
   * @category FFI
   */
  export type UnsafeCallbackFunction<
    Parameters extends readonly NativeType[] = readonly NativeType[],
    Result extends NativeResultType = NativeResultType,
  > = Parameters extends readonly [] ? () => ToNativeResultType<Result>
    : (
      ...args: FromNativeParameterTypes<Parameters>
    ) => ToNativeResultType<Result>;

  /**
   * Niebezpieczny wskaźnik do funkcji, służący do przekazywania funkcji
   * JavaScript jako wskaźników do funkcji C w wywołaniach funkcji obcych.
   *
   * Wskaźnik do funkcji pozostaje ważny do wywołania metody `close()`.
   *
   * Wszystkie `UnsafeCallback` są zawsze bezpieczne wątkowo w tym sensie, że
   * można je wywoływać z obcych wątków bez awarii. Domyślnie jednak nie budzą
   * pętli zdarzeń Deno.
   *
   * Jeśli funkcja zwrotna ma być wywoływana z obcych wątków, użyj statycznego
   * konstruktora `threadSafe()` albo jawnie wywołaj `ref()`, żeby funkcja
   * zwrotna budziła pętlę zdarzeń Deno przy wywołaniu z obcych wątków. To także
   * powstrzymuje proces Deno przed zakończeniem, dopóki funkcja zwrotna
   * istnieje i nie wywołano na niej unref.
   *
   * Potem użyj `deref()`, żeby pozwolić procesowi Deno się zakończyć. Wywołanie
   * `deref()` na funkcji zwrotnej z wykonanym ref nie powstrzymuje jej przed
   * budzeniem pętli zdarzeń Deno przy wywołaniu z obcych wątków.
   *
   * @category FFI
   */
  export class UnsafeCallback<
    const Definition extends UnsafeCallbackDefinition =
      UnsafeCallbackDefinition,
  > {
    constructor(
      definition: Definition,
      callback: UnsafeCallbackFunction<
        Definition["parameters"],
        Definition["result"]
      >,
    );

    /** Wskaźnik do niebezpiecznej funkcji zwrotnej. */
    readonly pointer: PointerObject<Definition>;
    /** Definicja niebezpiecznej funkcji zwrotnej. */
    readonly definition: Definition;
    /** Funkcja zwrotna. */
    readonly callback: UnsafeCallbackFunction<
      Definition["parameters"],
      Definition["result"]
    >;

    /**
     * Tworzy {@linkcode UnsafeCallback} i raz wywołuje `ref()`, żeby mogła
     * budzić pętlę zdarzeń Deno przy wywołaniu z obcych wątków.
     *
     * To także powstrzymuje proces Deno przed zakończeniem, dopóki funkcja
     * zwrotna istnieje i nie wywołano na niej unref.
     */
    static threadSafe<
      Definition extends UnsafeCallbackDefinition = UnsafeCallbackDefinition,
    >(
      definition: Definition,
      callback: UnsafeCallbackFunction<
        Definition["parameters"],
        Definition["result"]
      >,
    ): UnsafeCallback<Definition>;

    /**
     * Zwiększa licznik odwołań funkcji zwrotnej i zwraca jego nową wartość.
     *
     * Po wywołaniu `ref()` funkcja zwrotna zawsze budzi pętlę zdarzeń Deno przy
     * wywołaniu z obcych wątków.
     *
     * Jeśli licznik odwołań funkcji zwrotnej jest niezerowy, powstrzymuje ona
     * proces Deno przed zakończeniem.
     */
    ref(): number;

    /**
     * Zmniejsza licznik odwołań funkcji zwrotnej i zwraca jego nową wartość.
     *
     * Wywołanie `unref()` nie powstrzymuje funkcji zwrotnej przed budzeniem
     * pętli zdarzeń Deno przy wywołaniu z obcych wątków.
     *
     * Jeśli licznik odwołań funkcji zwrotnej jest zerowy, nie powstrzymuje ona
     * już procesu Deno przed zakończeniem.
     */
    unref(): number;

    /**
     * Usuwa wskaźnik do funkcji C związany z tą instancją.
     *
     * Dalsze używanie instancji albo wskaźnika do funkcji C po zamknięciu
     * `UnsafeCallback` prowadzi do błędów i awarii.
     *
     * Wywołanie tej metody zeruje licznik odwołań funkcji zwrotnej, sprawia, że
     * przestaje ona budzić pętlę zdarzeń Deno przy wywołaniu z obcych wątków, i
     * nie powstrzymuje już procesu Deno przed zakończeniem.
     */
    close(): void;
  }

  /**
   * Zasób biblioteki dynamicznej. Użyj {@linkcode Deno.dlopen}, żeby wczytać
   * bibliotekę dynamiczną i dostać ten interfejs.
   *
   * @category FFI
   */
  export interface DynamicLibrary<S extends ForeignLibraryInterface> {
    /** Wszystkie zarejestrowane biblioteki razem z funkcjami do ich wywoływania. */
    symbols: StaticForeignLibraryInterface<S>;
    /**
     * Usuwa wskaźniki związane z symbolami biblioteki.
     *
     * Dalsze używanie symboli należących do biblioteki prowadzi do błędów i
     * awarii.
     *
     * Wywołanie tej metody od razu zeruje też wszystkie odwołania i biblioteka
     * nie powstrzymuje już procesu Deno przed zakończeniem.
     */
    close(): void;
  }

  /**
   * Otwiera zewnętrzną bibliotekę dynamiczną i rejestruje symbole,
   * udostępniając funkcje obce do wywołania.
   *
   * Wymaga uprawnienia `allow-ffi`. Wczytywanie obcych bibliotek dynamicznych
   * teoretycznie pozwala obejść wszystkie uprawnienia piaskownicy. Choć to
   * osobne uprawnienie, użytkownicy powinni przyjąć, że w praktyce jest ono
   * równoważne uruchomieniu z uprawnieniem `allow-all`.
   *
   * @example Dla biblioteki C, która eksportuje funkcję obcą o nazwie `add()`
   *
   * ```ts
   * // Determine library extension based on
   * // your OS.
   * let libSuffix = "";
   * switch (Deno.build.os) {
   *   case "windows":
   *     libSuffix = "dll";
   *     break;
   *   case "darwin":
   *     libSuffix = "dylib";
   *     break;
   *   default:
   *     libSuffix = "so";
   *     break;
   * }
   *
   * const libName = `./libadd.${libSuffix}`;
   * // Open library and define exported symbols
   * const dylib = Deno.dlopen(
   *   libName,
   *   {
   *     "add": { parameters: ["isize", "isize"], result: "isize" },
   *   } as const,
   * );
   *
   * // Call the symbol `add`
   * const result = dylib.symbols.add(35n, 34n); // 69n
   *
   * console.log(`Result from external addition of 35 and 34: ${result}`);
   * ```
   *
   * @tags allow-ffi
   * @category FFI
   */
  export function dlopen<const S extends ForeignLibraryInterface>(
    filename: string | URL,
    symbols: S,
  ): DynamicLibrary<S>;

  /**
   * Własny `HttpClient` do użycia z funkcją {@linkcode fetch}. Pozwala używać w
   * `fetch()` własnych certyfikatów lub serwerów proxy.
   *
   * @example ```ts
   * const caCert = await Deno.readTextFile("./ca.pem");
   * const client = Deno.createHttpClient({ caCerts: [ caCert ] });
   * const req = await fetch("https://myserver.com", { client });
   * ```
   *
   * @category Fetch
   */
  export class HttpClient implements Disposable {
    /** Zamyka klienta HTTP. */
    close(): void;

    [Symbol.dispose](): void;
  }

  /**
   * Opcje używane przy tworzeniu {@linkcode Deno.HttpClient}.
   *
   * @category Fetch
   */
  export interface CreateHttpClientOptions {
    /**
     * Lista certyfikatów głównych, używanych oprócz domyślnych certyfikatów
     * głównych do weryfikacji certyfikatu drugiej strony.
     *
     * Muszą być w formacie PEM.
     */
    caCerts?: string[];
    /** Inny transport (proxy) używany dla nowych połączeń. */
    proxy?: Proxy;
    /**
     * Ustawia maksymalną liczbę bezczynnych połączeń na host dozwolonych w
     * puli.
     */
    poolMaxIdlePerHost?: number;
    /**
     * Ustawia opcjonalny limit czasu dla bezczynnych gniazd utrzymywanych przy
     * życiu (keep-alive). Ustaw false, żeby wyłączyć limit.
     */
    poolIdleTimeout?: number | false;
    /**
     * Czy HTTP/1.1 jest dozwolone.
     *
     * @default {true}
     */
    http1?: boolean;
    /**
     * Czy HTTP/2 jest dozwolone.
     *
     * @default {true}
     */
    http2?: boolean;
    /**
     * Czy ustawianie nagłówka host jest dozwolone.
     *
     * @default {false}
     */
    allowHost?: boolean;
    /** Ustawia lokalny adres, z którego gniazdo będzie się łączyć. */
    localAddress?: string;
    /**
     * Ustawia maksymalny rozmiar listy nagłówków HTTP/2 (w bajtach), który
     * klient przyjmie. Odpowiada ustawieniu HTTP/2
     * `SETTINGS_MAX_HEADER_LIST_SIZE`.
     *
     * Jeśli nie ustawiono, używana jest wartość domyślna biblioteki HTTP, na
     * której to działa.
     */
    http2MaxHeaderListSize?: number;
  }

  /**
   * Definicja innych transportów (lub serwerów proxy) w {@linkcode Deno.CreateHttpClientOptions}.
   *
   * Obsługiwane serwery proxy:
   * - proxy HTTP/HTTPS: tuneluje żądania HTTP przez przekazywanie (passthrough)
   *   albo żądania HTTPS przez HTTP CONNECT do innego serwera.
   * - proxy SOCKS5: tuneluje połączenia TCP przez inny serwer protokołem
   *   SOCKS5.
   * - gniazdo TCP: wysyła wszystkie żądania do podanego gniazda TCP.
   * - gniazdo domeny Unix: wysyła wszystkie żądania do lokalnego gniazda domeny
   *   Unix zamiast do gniazda TCP. *Nieobsługiwane na Windows.*
   * - gniazdo vsock: wysyła wszystkie żądania do lokalnego gniazda vsock.
   *   *Obsługiwane tylko na Linuksie i macOS.*
   *
   * @category Fetch
   */
  export type Proxy = {
    transport?: "http" | "https" | "socks5";
    /**
     * Adres URL (tekst) używanego serwera proxy.
     *
     * Dla transportów `http` i `https` adres musi zaczynać się odpowiednio od
     * `http://` lub `https://` albo być samą nazwą hosta.
     *
     * Dla transportu `socks` adres musi zaczynać się od `socks5://` lub
     * `socks5h://`.
     */
    url: string;
    /** Dane logowania basic auth do serwera proxy. */
    basicAuth?: BasicAuth;
  } | {
    transport: "tcp";
    /** Nazwa hosta serwera TCP, z którym trzeba się połączyć. */
    hostname: string;
    /** Port serwera TCP, z którym trzeba się połączyć. */
    port: number;
  } | {
    transport: "unix";
    /** Ścieżka używanego gniazda domeny Unix. */
    path: string;
  } | {
    transport: "vsock";
    /**
     * CID (identyfikator kontekstu) gniazda vsock, z którym trzeba się
     * połączyć.
     */
    cid: number;
    /** Port gniazda vsock, z którym trzeba się połączyć. */
    port: number;
  };

  /**
   * Dane logowania basic auth do serwera {@linkcode Deno.Proxy}, podawane w
   * {@linkcode Deno.CreateHttpClientOptions}.
   *
   * @category Fetch
   */
  export interface BasicAuth {
    /** Nazwa użytkownika do serwera proxy. */
    username: string;
    /** Hasło do serwera proxy. */
    password: string;
  }

  /**
   * Tworzy własnego klienta HttpClient do użycia z {@linkcode fetch}. To
   * rozszerzenie webowego Fetch API, które pozwala Deno używać w `fetch()`
   * własnych certyfikatów CA dla TLS i łączyć się przez proxy.
   *
   * Opcje `cert` i `key` pozwalają podać certyfikat i klucz klienta do łączenia
   * się z serwerem, który wymaga uwierzytelnienia klienta (wzajemny TLS, mTLS).
   * Opcje `cert` i `key` trzeba podać w formacie PEM.
   *
   * @example ```ts
   * const caCert = await Deno.readTextFile("./ca.pem");
   * const client = Deno.createHttpClient({ caCerts: [ caCert ] });
   * const response = await fetch("https://myserver.com", { client });
   * ```
   *
   * @example ```ts
   * const client = Deno.createHttpClient({
   *   proxy: { url: "http://myproxy.com:8080" }
   * });
   * const response = await fetch("https://myserver.com", { client });
   * ```
   *
   * @example ```ts
   * const key = "----BEGIN PRIVATE KEY----...";
   * const cert = "----BEGIN CERTIFICATE----...";
   * const client = Deno.createHttpClient({ key, cert });
   * const response = await fetch("https://myserver.com", { client });
   * ```
   *
   * @category Fetch
   */
  export function createHttpClient(
    options:
      | CreateHttpClientOptions
      | (CreateHttpClientOptions & TlsCertifiedKeyPem),
  ): HttpClient;

  /**
   * API do pracy z frameworkiem obserwowalności OpenTelemetry. Deno może
   * eksportować ślady (traces), metryki i logi do zgodnych z OpenTelemetry
   * systemów odbiorczych przez protokół OTLP.
   *
   * Deno samo instrumentuje środowisko uruchomieniowe śladami i metrykami
   * OpenTelemetry. Te dane są eksportowane przez OTLP do zgodnych z
   * OpenTelemetry systemów odbiorczych. Logi użytkownika z API `console` są
   * eksportowane przez OTLP jako logi OpenTelemetry.
   *
   * Kod użytkownika może też tworzyć własne ślady, metryki i logi przez API
   * OpenTelemetry. Służy do tego oficjalny pakiet OpenTelemetry dla JavaScript:
   * [`npm:@opentelemetry/api`](https://opentelemetry.io/docs/languages/js/).
   * Deno współpracuje z tym pakietem, zapewniając śledzenie, metryki i
   * przekazywanie kontekstu śladów między natywnymi API Deno (np. `Deno.serve`
   * czy `fetch`) a własnym kodem użytkownika. Deno samo rejestruje dostawców
   * (providers) w API OpenTelemetry, więc można od razu tworzyć własne ślady,
   * metryki i logi bez dodatkowej konfiguracji.
   *
   * @example Tworzenie własnych śladów przez API OpenTelemetry
   * ```ts,ignore
   * import { trace } from "npm:@opentelemetry/api@1";
   *
   * const tracer = trace.getTracer("example-tracer");
   *
   * async function doWork() {
   *   return tracer.startActiveSpan("doWork", async (span) => {
   *     span.setAttribute("key", "value");
   *     await new Promise((resolve) => setTimeout(resolve, 1000));
   *     span.end();
   *   });
   * }
   *
   * Deno.serve(async (req) => {
   *   await doWork();
   *   const resp = await fetch("https://example.com");
   *   return resp;
   * });
   * ```
   *
   * @category Telemetry
   */
  export namespace telemetry {
    /**
     * TracerProvider zgodny z OpenTelemetry.js
     * https://open-telemetry.github.io/opentelemetry-js/interfaces/_opentelemetry_api.TracerProvider.html
     *
     * To obiekt-singleton, który implementuje interfejs TracerProvider z
     * OpenTelemetry.
     *
     * @category Telemetry
     */
    // deno-lint-ignore no-explicit-any
    export const tracerProvider: any;

    /**
     * ContextManager zgodny z OpenTelemetry.js
     * https://open-telemetry.github.io/opentelemetry-js/interfaces/_opentelemetry_api.ContextManager.html
     *
     * To obiekt-singleton, który implementuje interfejs ContextManager z
     * OpenTelemetry.
     *
     * @category Telemetry
     */
    // deno-lint-ignore no-explicit-any
    export const contextManager: any;

    /**
     * MeterProvider zgodny z OpenTelemetry.js
     * https://open-telemetry.github.io/opentelemetry-js/interfaces/_opentelemetry_api.MeterProvider.html
     *
     * To obiekt-singleton, który implementuje interfejs MeterProvider z
     * OpenTelemetry.
     *
     * @category Telemetry
     */
    // deno-lint-ignore no-explicit-any
    export const meterProvider: any;

    export {}; // eksportuj tylko to, co jawnie wyeksportowano
  }

  export {}; // eksportuj tylko to, co jawnie wyeksportowano
}

// Copyright 2018-2026 the Deno authors. MIT license.

// deno-lint-ignore-file no-explicit-any

/**
 * Interfejs Console udostępnia metody do wypisywania informacji na konsolę oraz
 * inne metody pomocnicze do debugowania i badania kodu. Obejmuje logowanie,
 * debugowanie i mierzenie czasu.
 * @see https://developer.mozilla.org/en-US/docs/Web/API/console
 *
 * @category I/O
 */

interface Console {
  /**
   * Sprawdza, czy wyrażenie jest prawdziwe. Jeśli nie, wypisuje komunikat błędu
   * @param condition Wyrażenie sprawdzane pod kątem prawdziwości
   * @param data Dodatkowe argumenty wypisywane, gdy asercja się nie powiedzie
   * @example
   * ```ts
   * console.assert(1 === 1, "This won't show");
   * console.assert(1 === 2, "This will show an error");
   * ```
   */
  assert(condition?: boolean, ...data: any[]): void;

  /**
   * Czyści konsolę, jeśli środowisko na to pozwala
   * @example
   * ```ts
   * console.clear();
   * ```
   */
  clear(): void;

  /**
   * Prowadzi wewnętrzny licznik dla podanej etykiety i zwiększa go przy każdym
   * wywołaniu metody
   * @param label Etykieta do liczenia. Domyślnie 'default'
   * @example
   * ```ts
   * console.count('myCounter');
   * console.count('myCounter'); // Will show: myCounter: 2
   * ```
   */
  count(label?: string): void;

  /**
   * Zeruje licznik dla podanej etykiety
   * @param label Etykieta do wyzerowania. Domyślnie 'default'
   * @example
   * ```ts
   * console.count('myCounter');
   * console.countReset('myCounter'); // Resets to 0
   * ```
   */
  countReset(label?: string): void;

  /**
   * Wypisuje na konsolę komunikat debugowania
   * @param data Wartości do wypisania na konsolę
   * @example
   * ```ts
   * console.debug('Debug message', { detail: 'some data' });
   * ```
   */
  debug(...data: any[]): void;

  /**
   * Wyświetla listę właściwości podanego obiektu
   * @param item Obiekt do wyświetlenia
   * @param options Opcje formatowania
   * @example
   * ```ts
   * console.dir({ name: 'object', value: 42 }, { depth: 1 });
   * ```
   */
  dir(item?: any, options?: any): void;

  /**
   * @ignore
   */
  dirxml(...data: any[]): void;

  /**
   * Wypisuje na konsolę komunikat błędu. Ta metoda kieruje wyjście do stderr, w
   * odróżnieniu od innych metod konsoli, które kierują je do stdout.
   * @param data Wartości do wypisania na konsolę
   * @example
   * ```ts
   * console.error('Error occurred:', new Error('Something went wrong'));
   * ```
   */
  error(...data: any[]): void;

  /**
   * Tworzy na konsoli nową grupę wierszy i wcina kolejne komunikaty konsoli
   * @param data Etykiety grupy
   * @example
   * ```ts
   * console.group('Group 1');
   * console.log('Inside group 1');
   * console.groupEnd();
   * ```
   */
  group(...data: any[]): void;

  /**
   * Tworzy na konsoli nową grupę wierszy, początkowo zwiniętą
   * @param data Etykiety grupy
   * @example
   * ```ts
   * console.groupCollapsed('Details');
   * console.log('Hidden until expanded');
   * console.groupEnd();
   * ```
   */
  groupCollapsed(...data: any[]): void;

  /**
   * Kończy bieżącą grupę wierszy na konsoli
   * @example
   * ```ts
   * console.group('Group');
   * console.log('Grouped message');
   * console.groupEnd();
   * ```
   */
  groupEnd(): void;

  /**
   * Wypisuje na konsolę komunikat informacyjny
   * @param data Wartości do wypisania na konsolę
   * @example
   * ```ts
   * console.info('Application started', { version: '1.0.0' });
   * ```
   */
  info(...data: any[]): void;

  /**
   * Wypisuje komunikat na konsolę
   * @param data Wartości do wypisania na konsolę
   * @example
   * ```ts
   * console.log('Hello', 'World', 123);
   * ```
   */
  log(...data: any[]): void;

  /**
   * Wyświetla dane tabelaryczne jako tabelę
   * @param tabularData Dane do wyświetlenia w postaci tabeli
   * @param properties Tablica nazw właściwości do wyświetlenia
   * @example
   * ```ts
   * console.table([
   *   { name: 'John', age: 30 },
   *   { name: 'Jane', age: 25 }
   * ]);
   * ```
   */
  table(tabularData?: any, properties?: string[]): void;

  /**
   * Uruchamia licznik czasu do mierzenia, jak długo trwa operacja
   * @param label Etykieta licznika. Domyślnie 'default'
   * @example
   * ```ts
   * console.time('operation');
   * // ... some code
   * console.timeEnd('operation');
   * ```
   */
  time(label?: string): void;

  /**
   * Zatrzymuje wcześniej uruchomiony licznik czasu
   * @param label Etykieta licznika do zatrzymania. Domyślnie 'default'
   * @example
   * ```ts
   * console.time('operation');
   * // ... some code
   * console.timeEnd('operation'); // Prints: operation: 1234ms
   * ```
   */
  timeEnd(label?: string): void;

  /**
   * Wypisuje bieżącą wartość wcześniej uruchomionego licznika czasu
   * @param label Etykieta licznika
   * @param data Dodatkowe dane do wypisania
   * @example
   * ```ts
   * console.time('process');
   * // ... some code
   * console.timeLog('process', 'Checkpoint A');
   * ```
   */
  timeLog(label?: string, ...data: any[]): void;

  /**
   * Wypisuje na konsolę ślad stosu
   * @param data Wartości do wypisania na konsolę
   * @example
   * ```ts
   * console.trace('Trace message');
   * ```
   */
  trace(...data: any[]): void;

  /**
   * Wypisuje na konsolę ostrzeżenie
   * @param data Wartości do wypisania na konsolę
   * @example
   * ```ts
   * console.warn('Deprecated feature used');
   * ```
   */
  warn(...data: any[]): void;

  /**
   * Dodaje znacznik w panelu Performance narzędzi DevTools
   * @param label Etykieta znacznika czasu
   * @example
   * ```ts
   * console.timeStamp('Navigation Start');
   * ```
   */
  timeStamp(label?: string): void;

  /**
   * Zaczyna nagrywanie profilu wydajności
   * @param label Etykieta profilu
   * @example
   * ```ts
   * console.profile('Performance Profile');
   * // ... code to profile
   * console.profileEnd('Performance Profile');
   * ```
   */
  profile(label?: string): void;

  /**
   * Kończy nagrywanie profilu wydajności
   * @param label Etykieta profilu do zatrzymania
   * @example
   * ```ts
   * console.profile('Performance Profile');
   * // ... code to profile
   * console.profileEnd('Performance Profile');
   * ```
   */
  profileEnd(label?: string): void;
}

// Copyright 2018-2026 the Deno authors. MIT license.

// deno-lint-ignore-file no-explicit-any no-var

/**
 * Iterator klasy URLSearchParams, służący do przechodzenia po parach
 * klucz–wartość w parametrach zapytania.
 *
 * @example
 * ```ts
 * const url = new URL('https://example.org/path?a=1&b=2');
 * const queryString = url.search.substring(1); // Remove the leading '?'
 * const params = new URLSearchParams(queryString);
 * const iterator = params.entries();
 * console.log(iterator.next().value); // ['a', '1']
 * console.log(iterator.next().value); // ['b', '2']
 * ```
 *
 * @category URL
 */
interface URLSearchParamsIterator<T>
  extends IteratorObject<T, BuiltinIteratorReturn, unknown> {
  [Symbol.iterator](): URLSearchParamsIterator<T>;
}

/**
 * URLSearchParams udostępnia metody do pracy z częścią zapytania (query string)
 * adresu URL.
 *
 * Ten interfejs służy do:
 * - parsowania parametrów zapytania z adresów URL
 * - budowania i modyfikowania tekstów zapytań
 * - obsługi danych formularzy (razem z FormData)
 * - bezpiecznego kodowania i dekodowania wartości parametrów URL
 *
 * @category URL
 */
interface URLSearchParams {
  /**
   * Dodaje podaną parę klucz–wartość jako nowy parametr zapytania.
   *
   * ```ts
   * let searchParams = new URLSearchParams();
   * searchParams.append('name', 'first');
   * searchParams.append('name', 'second');
   * ```
   */
  append(name: string, value: string): void;

  /**
   * Usuwa z listy wszystkich parametrów zapytania te, które pasują do nazwy i
   * opcjonalnej wartości.
   *
   * ```ts
   * let searchParams = new URLSearchParams([['name', 'value']]);
   * searchParams.delete('name');
   * searchParams.delete('name', 'value');
   * ```
   */
  delete(name: string, value?: string): void;

  /**
   * Zwraca jako tablicę wszystkie wartości związane z podanym parametrem
   * zapytania.
   *
   * ```ts
   * searchParams.getAll('name');
   * ```
   */
  getAll(name: string): string[];

  /**
   * Zwraca pierwszą wartość związaną z podanym parametrem zapytania.
   *
   * ```ts
   * searchParams.get('name');
   * ```
   */
  get(name: string): string | null;

  /**
   * Zwraca wartość logiczną mówiącą, czy istnieje podany parametr albo para
   * parametr–wartość.
   *
   * ```ts
   * searchParams.has('name');
   * searchParams.has('name', 'value');
   * ```
   */
  has(name: string, value?: string): boolean;

  /**
   * Ustawia wartość podanego parametru zapytania. Jeśli było kilka pasujących
   * wartości, ta metoda usuwa pozostałe. Jeśli parametr nie istnieje, ta metoda
   * go tworzy.
   *
   * ```ts
   * searchParams.set('name', 'value');
   * ```
   */
  set(name: string, value: string): void;

  /**
   * Sortuje w miejscu wszystkie pary klucz–wartość tego obiektu i zwraca
   * undefined. Kolejność sortowania wynika z punktów kodowych Unicode kluczy.
   *
   * ```ts
   * searchParams.sort();
   * ```
   */
  sort(): void;

  /**
   * Wywołuje funkcję dla każdego elementu tego obiektu w miejscu i zwraca
   * undefined. Jako drugi argument może przyjąć obiekt używany jako this przy
   * wywołaniu funkcji zwrotnej.
   *
   * ```ts
   * const params = new URLSearchParams([["a", "b"], ["c", "d"]]);
   * params.forEach((value, key, parent) => {
   *   console.log(value, key, parent);
   * });
   * ```
   */
  forEach(
    callbackfn: (value: string, key: string, parent: this) => void,
    thisArg?: any,
  ): void;

  /**
   * Zwraca iterator pozwalający przejść po wszystkich kluczach tego obiektu.
   *
   * ```ts
   * const params = new URLSearchParams([["a", "b"], ["c", "d"]]);
   * for (const key of params.keys()) {
   *   console.log(key);
   * }
   * ```
   */
  keys(): URLSearchParamsIterator<string>;

  /**
   * Zwraca iterator pozwalający przejść po wszystkich wartościach tego obiektu.
   *
   * ```ts
   * const params = new URLSearchParams([["a", "b"], ["c", "d"]]);
   * for (const value of params.values()) {
   *   console.log(value);
   * }
   * ```
   */
  values(): URLSearchParamsIterator<string>;

  /**
   * Zwraca iterator pozwalający przejść po wszystkich parach klucz–wartość tego
   * obiektu.
   *
   * ```ts
   * const params = new URLSearchParams([["a", "b"], ["c", "d"]]);
   * for (const [key, value] of params.entries()) {
   *   console.log(key, value);
   * }
   * ```
   */
  entries(): URLSearchParamsIterator<[string, string]>;

  /**
   * Zwraca iterator pozwalający przejść po wszystkich parach klucz–wartość tego
   * obiektu.
   *
   * ```ts
   * const params = new URLSearchParams([["a", "b"], ["c", "d"]]);
   * for (const [key, value] of params) {
   *   console.log(key, value);
   * }
   * ```
   */
  [Symbol.iterator](): URLSearchParamsIterator<[string, string]>;

  /**
   * Zwraca tekst zapytania nadający się do użycia w adresie URL.
   *
   * ```ts
   * searchParams.toString();
   * ```
   */
  toString(): string;

  /**
   * Liczba parametrów zapytania
   *
   * ```ts
   * searchParams.size
   * ```
   */
  readonly size: number;
}

/**
 * Interfejs URLSearchParams określa metody pomocnicze do pracy z częścią
 * zapytania adresu URL. Obiektu implementującego URLSearchParams można użyć
 * wprost w pętli `for...of`, żeby przejść po parach klucz–wartość w tej samej
 * kolejności, w jakiej występują w zapytaniu.
 *
 * @see https://developer.mozilla.org/docs/Web/API/URLSearchParams
 *
 * @category URL
 */
declare var URLSearchParams: {
  readonly prototype: URLSearchParams;
  /**
   * Tworzy nowy obiekt URLSearchParams do parsowania tekstów zapytań.
   *
   * URLSearchParams to wbudowany w Deno parser zapytań, dający standardowy
   * sposób parsowania, zmieniania i zamiany na tekst parametrów zapytania URL.
   * Zamiast ręcznie parsować zapytania wyrażeniami regularnymi lub operacjami
   * na tekście, użyj tego API do niezawodnej obsługi parametrów zapytania URL.
   *
   * @example
   * ```ts
   * // From a URL object's query string (recommended approach for parsing query strings in URLs)
   * const url = new URL('https://example.org/path?foo=bar&baz=qux');
   * const params = url.searchParams;  // No need to manually extract the query string
   * console.log(params.get('foo'));  // Logs "bar"
   *
   * // Manually parsing a query string from a URL
   * const urlString = 'https://example.org/path?foo=bar&baz=qux';
   * const queryString = urlString.split('?')[1];  // Extract query string part
   * const params2 = new URLSearchParams(queryString);
   * console.log(params2.get('foo'));  // Logs "bar"
   *
   * // Empty search parameters
   * const params3 = new URLSearchParams();
   * console.log(params3.toString());  // Logs ""
   *
   * // From a string
   * const params4 = new URLSearchParams("foo=bar&baz=qux");
   * console.log(params4.get("foo"));  // Logs "bar"
   *
   * // From an array of pairs
   * const params5 = new URLSearchParams([["foo", "1"], ["bar", "2"]]);
   * console.log(params5.toString());  // Logs "foo=1&bar=2"
   *
   * // From a record object
   * const params6 = new URLSearchParams({"foo": "1", "bar": "2"});
   * console.log(params6.toString());  // Logs "foo=1&bar=2"
   * ```
   */
  new (
    init?:
      | Iterable<string[]>
      | Record<string, string>
      | string
      | URLSearchParams,
  ): URLSearchParams;
};

/**
 * Interfejs URL to obiekt z metodami statycznymi do tworzenia, parsowania i
 * zmieniania adresów URL w Deno.
 *
 * Używaj API URL do bezpiecznego parsowania, budowania, normalizowania i
 * kodowania adresów URL. To zalecany w Deno sposób pracy z adresami URL zamiast
 * ręcznych operacji na tekście, które mogą prowadzić do błędów i problemów z
 * bezpieczeństwem.
 *
 * @see https://developer.mozilla.org/docs/Web/API/URL
 *
 * @category URL
 */
interface URL {
  /**
   * Właściwość hash interfejsu URL to tekst zaczynający się od `#`, po którym
   * jest identyfikator fragmentu adresu URL. Jeśli adres nie zawiera
   * identyfikatora fragmentu, zwraca pusty tekst.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://example.org/foo#bar');
   * console.log(myURL.hash);  // Logs "#bar"
   *
   * const myOtherURL = new URL('https://example.org');
   * console.log(myOtherURL.hash);  // Logs ""
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/hash
   */
  hash: string;

  /**
   * Właściwość `host` interfejsu URL to tekst zawierający {@linkcode URL.hostname}
   * oraz — jeśli adres go podaje — {@linkcode URL.port}, dołączony jako `:` i
   * numer portu.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://example.org/foo');
   * console.log(myURL.host);  // Logs "example.org"
   *
   * const myOtherURL = new URL('https://example.org:8080/foo');
   * console.log(myOtherURL.host);  // Logs "example.org:8080"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/host
   */
  host: string;

  /**
   * Właściwość `hostname` interfejsu URL to tekst z pełną nazwą domeny (FQDN)
   * adresu URL.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://foo.example.org/bar');
   * console.log(myURL.hostname);  // Logs "foo.example.org"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/hostname
   */
  hostname: string;

  /**
   * Właściwość `href` interfejsu URL to tekst z całym adresem URL.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://foo.example.org/bar?baz=qux#quux');
   * console.log(myURL.href);  // Logs "https://foo.example.org/bar?baz=qux#quux"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/href
   */
  href: string;

  /**
   * Metoda `toString()` interfejsu URL zwraca tekst z całym adresem URL.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://foo.example.org/bar');
   * console.log(myURL.toString());  // Logs "https://foo.example.org/bar"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/toString
   */
  toString(): string;

  /**
   * Właściwość `origin` interfejsu URL to tekst z pochodzeniem (origin) adresu
   * URL, czyli {@linkcode URL.protocol}, {@linkcode URL.host} i {@linkcode URL.port}.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://foo.example.org/bar');
   * console.log(myURL.origin);  // Logs "https://foo.example.org"
   *
   * const myOtherURL = new URL('https://example.org:8080/foo');
   * console.log(myOtherURL.origin);  // Logs "https://example.org:8080"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/origin
   */
  readonly origin: string;

  /**
   * Właściwość `password` interfejsu URL to tekst z hasłem podanym w adresie
   * URL.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://someone:somepassword@example.org/baz');
   * console.log(myURL.password);  // Logs "somepassword"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/password
   */
  password: string;

  /**
   * Właściwość `pathname` interfejsu URL to tekst ze ścieżką adresu URL.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://example.org/foo/bar');
   * console.log(myURL.pathname);  // Logs "/foo/bar"
   *
   * const myOtherURL = new URL('https://example.org');
   * console.log(myOtherURL.pathname);  // Logs "/"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/pathname
   */
  pathname: string;

  /**
   * Właściwość `port` interfejsu URL to tekst z portem adresu URL, jeśli w
   * adresie jawnie podano port.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://example.org:8080/foo');
   * console.log(myURL.port);  // Logs "8080"
   *
   * const myOtherURL = new URL('https://example.org/foo');
   * console.log(myOtherURL.port);  // Logs ""
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/port
   */
  port: string;

  /**
   * Właściwość `protocol` interfejsu URL to tekst ze schematem protokołu adresu
   * URL, zakończony znakiem `:`.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://example.org/foo');
   * console.log(myURL.protocol);  // Logs "https:"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/protocol
   */
  protocol: string;

  /**
   * Właściwość `search` interfejsu URL to tekst z częścią wyszukiwania, czyli
   * zapytaniem (query string), adresu URL. Zawiera znak `?`, ale nie zawiera
   * identyfikatorów wewnątrz wskazanego zasobu, takich jak {@linkcode URL.hash}.
   * Dokładniejszą kontrolę daje właściwość {@linkcode URL.searchParams}.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://example.org/foo?bar=baz');
   * console.log(myURL.search);  // Logs "?bar=baz"
   *
   * const myOtherURL = new URL('https://example.org/foo?bar=baz#quux');
   * console.log(myOtherURL.search);  // Logs "?bar=baz"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/search
   */
  search: string;

  /**
   * Właściwość `searchParams` interfejsu URL daje bezpośredni dostęp do
   * parametrów zapytania przez obiekt {@linkcode URLSearchParams}.
   *
   * Ta właściwość pozwala wygodnie:
   * - parsować parametry zapytania URL
   * - zmieniać teksty zapytań
   * - dodawać, zmieniać lub usuwać parametry URL
   * - pracować z danymi formularzy w formacie URL-encoded
   * - automatycznie kodować i dekodować zapytania
   *
   * @example
   * ```ts
   * // Parse and access query parameters from a URL
   * const myURL = new URL('https://example.org/search?term=deno&page=2&sort=desc');
   * const params = myURL.searchParams;
   *
   * console.log(params.get('term'));  // Logs "deno"
   * console.log(params.get('page'));  // Logs "2"
   *
   * // Check if a parameter exists
   * console.log(params.has('sort'));  // Logs true
   *
   * // Add or modify parameters (automatically updates the URL)
   * params.append('filter', 'recent');
   * params.set('page', '3');
   * console.log(myURL.href);  // URL is updated with new parameters
   *
   * // Remove a parameter
   * params.delete('sort');
   *
   * // Iterate over all parameters
   * for (const [key, value] of params) {
   *   console.log(`${key}: ${value}`);
   * }
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/searchParams
   */
  readonly searchParams: URLSearchParams;

  /**
   * Właściwość `username` interfejsu URL to tekst z nazwą użytkownika adresu
   * URL.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://someone:somepassword@example.org/baz');
   * console.log(myURL.username);  // Logs "someone"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/username
   */
  username: string;

  /**
   * Metoda `toJSON()` interfejsu URL zwraca adres URL w postaci JSON.
   *
   * @example
   * ```ts
   * const myURL = new URL('https://example.org/foo');
   * console.log(myURL.toJSON());   // Logs "https://example.org/foo"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/toJSON
   */
  toJSON(): string;
}

/**
 * Interfejs URL to obiekt z metodami statycznymi do tworzenia, parsowania i
 * zmieniania adresów URL.
 *
 * @see https://developer.mozilla.org/docs/Web/API/URL
 *
 * @category URL
 */
declare var URL: {
  readonly prototype: URL;
  /**
   * Tworzy nowy obiekt URL, parsując podany tekst adresu z opcjonalnym adresem
   * bazowym. Rzuca TypeError, jeśli adres jest niepoprawny albo podano adres
   * względny bez adresu bazowego.
   *
   * Służy do bezpiecznego parsowania i sprawdzania adresów URL. Używaj tego
   * zamiast operacji na tekście, żeby zapewnić poprawną obsługę adresów,
   * właściwe kodowanie i ochronę przed problemami bezpieczeństwa, takimi jak
   * ataki przechodzenia po ścieżkach (path traversal).
   *
   * @example
   * ```ts
   * // Creating a URL from an absolute URL string
   * const url1 = new URL('https://example.org/foo');
   * console.log(url1.href);  // Logs "https://example.org/foo"
   *
   * // Creating a URL from a relative URL string with a base URL
   * const url2 = new URL('/bar', 'https://example.org');
   * console.log(url2.href);  // Logs "https://example.org/bar"
   *
   * // Joining path segments safely (prevents path traversal)
   * const baseUrl = 'https://api.example.com/v1';
   * const userInput = '../secrets'; // Potentially malicious input
   * const safeUrl = new URL(userInput, baseUrl);
   * console.log(safeUrl.href); // Correctly resolves to "https://api.example.com/secrets"
   *
   * // Constructing URLs with proper encoding
   * const search = 'query with spaces';
   * const url3 = new URL('https://example.org/search');
   * url3.searchParams.set('q', search); // Automatically handles URL encoding
   * console.log(url3.href); // "https://example.org/search?q=query+with+spaces"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/URL
   */
  new (url: string | URL, base?: string | URL): URL;

  /**
   * Parsuje tekst adresu URL albo obiekt URL i zwraca obiekt URL.
   *
   * @example
   * ```ts
   * const myURL = URL.parse('https://example.org');
   * console.log(myURL.href);  // Logs "https://example.org/"
   * console.log(myURL.hostname);  // Logs "example.org"
   * console.log(myURL.pathname);  // Logs "/"
   * console.log(myURL.protocol);  // Logs "https:"
   *
   * const baseURL = new URL('https://example.org');
   * const myNewURL = URL.parse('/foo', baseURL);
   * console.log(myNewURL.href);  // Logs "https://example.org/foo"
   * console.log(myNewURL.hostname);  // Logs "example.org"
   * console.log(myNewURL.pathname);  // Logs "/foo"
   * console.log(myNewURL.protocol);  // Logs "https:"
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/parse_static
   */
  parse(url: string | URL, base?: string | URL): URL | null;

  /**
   * Zwraca wartość logiczną mówiącą, czy tekst adresu URL jest poprawny i da
   * się go sparsować.
   *
   * @example
   * ```ts
   * // Check if an absolute URL string is valid
   * console.log(URL.canParse('https://example.org'));  // Logs true
   * console.log(URL.canParse('https:://example.org'));  // Logs false
   *
   * // Check if a relative URL string with a base is valid
   * console.log(URL.canParse('/foo', 'https://example.org'));  // Logs true
   * console.log(URL.canParse('/foo', 'https:://example.org'));  // Logs false
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/canParse_static
   */
  canParse(url: string | URL, base?: string | URL): boolean;

  /**
   * Tworzy unikalny, tymczasowy adres URL, który przedstawia podany obiekt
   * Blob, File lub MediaSource.
   *
   * Ta metoda szczególnie przydaje się do:
   * - tworzenia adresów URL dla treści generowanych dynamicznie
   * - pracy z obiektami blob w kontekście przeglądarki
   * - tworzenia wątków roboczych (workers) z kodu generowanego dynamicznie
   * - tworzenia tymczasowych odwołań URL do pobierania plików
   *
   * Uwaga: po zakończeniu używania adresu zawsze wywołuj URL.revokeObjectURL(),
   * żeby uniknąć wycieków pamięci.
   *
   * @example
   * ```ts
   * // Create a URL string for a Blob
   * const blob = new Blob(["Hello, world!"], { type: "text/plain" });
   * const url = URL.createObjectURL(blob);
   * console.log(url);  // Logs something like "blob:null/1234-5678-9101-1121"
   *
   * // Dynamic web worker creation in Deno
   * const workerCode = `
   *   self.onmessage = (e) => {
   *     self.postMessage(e.data.toUpperCase());
   *   };
   * `;
   * const workerBlob = new Blob([workerCode], { type: "application/javascript" });
   * const workerUrl = URL.createObjectURL(workerBlob);
   * const worker = new Worker(workerUrl, { type: "module" });
   *
   * worker.onmessage = (e) => console.log(e.data);
   * worker.postMessage("hello from deno");
   *
   * // Always revoke when done to prevent memory leaks
   * URL.revokeObjectURL(workerUrl);
   * ```
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/createObjectURL_static
   */
  createObjectURL(blob: Blob): string;

  /**
   * Unieważnia wcześniej utworzony adres URL obiektu i zwalnia związaną z nim
   * pamięć.
   *
   * Ważne dla zarządzania pamięcią w aplikacjach, które tworzą dynamiczne
   * adresy URL. Po unieważnieniu adresu URL obiektu:
   * - nie można już przez niego pobrać treści, na którą wskazywał
   * - przeglądarka lub środowisko uruchomieniowe może zwolnić związaną z nim
   *   pamięć lub zasoby
   * - wątki robocze utworzone przez ten adres działają dalej, ale adres nie
   *   nadaje się już do tworzenia nowych
   *
   * Ze względu na bezpieczeństwo i wydajność aplikacji Deno zawsze unieważniaj
   * adresy URL obiektów, gdy tylko przestaną być potrzebne, zwłaszcza przy
   * przetwarzaniu dużych plików lub tworzeniu wielu adresów.
   *
   * @see https://developer.mozilla.org/docs/Web/API/URL/revokeObjectURL_static
   */
  revokeObjectURL(url: string): void;
};

/** @category URL */
interface URLPatternInit {
  protocol?: string;
  username?: string;
  password?: string;
  hostname?: string;
  port?: string;
  pathname?: string;
  search?: string;
  hash?: string;
  baseURL?: string;
}

/** @category URL */
type URLPatternInput = string | URLPatternInit;

/** @category URL */
interface URLPatternComponentResult {
  input: string;
  groups: Record<string, string | undefined>;
}

/**
 * `URLPatternResult` to obiekt zwracany przez `URLPattern.exec`.
 *
 * @category URL
 */
interface URLPatternResult {
  /** Dane wejściowe podane przy dopasowaniu. */
  inputs: [URLPatternInit] | [URLPatternInit, string];

  /** Wynik dopasowania dla wzorca `protocol`. */
  protocol: URLPatternComponentResult;
  /** Wynik dopasowania dla wzorca `username`. */
  username: URLPatternComponentResult;
  /** Wynik dopasowania dla wzorca `password`. */
  password: URLPatternComponentResult;
  /** Wynik dopasowania dla wzorca `hostname`. */
  hostname: URLPatternComponentResult;
  /** Wynik dopasowania dla wzorca `port`. */
  port: URLPatternComponentResult;
  /** Wynik dopasowania dla wzorca `pathname`. */
  pathname: URLPatternComponentResult;
  /** Wynik dopasowania dla wzorca `search`. */
  search: URLPatternComponentResult;
  /** Wynik dopasowania dla wzorca `hash`. */
  hash: URLPatternComponentResult;
}

/**
 * Opcje konstruktora {@linkcode URLPattern}.
 *
 * @category URL
 */
interface URLPatternOptions {
  /**
   * Włącza dopasowanie bez rozróżniania wielkości liter.
   *
   * @default {false}
   */
  ignoreCase: boolean;
}

/**
 * API URLPattern to podstawowy element platformy webowej do dopasowywania
 * adresów URL według wygodnej składni wzorców.
 *
 * Typowe zastosowania URLPattern:
 * - budowanie routerów aplikacji webowych
 * - dopasowywanie adresów URL w warstwach pośrednich (middleware)
 * - wyciąganie parametrów ze ścieżek URL
 * - przełączanie funkcji zależnie od adresu URL
 * - routing w funkcjach serverless i edge
 *
 * Składnia opiera się na path-to-regexp i obsługuje symbole wieloznaczne,
 * nazwane grupy przechwytujące, zwykłe grupy i modyfikatory grup — podobnie jak
 * wzorce tras w Express.js.
 *
 * @example
 * ```ts
 * // Basic routing with URLPattern (similar to Express.js)
 * const routes = [
 *   new URLPattern({ pathname: "/users" }),
 *   new URLPattern({ pathname: "/users/:id" }),
 *   new URLPattern({ pathname: "/products/:category/:id?" }),
 * ];
 *
 * // Check incoming request against routes
 * function handleRequest(req: Request) {
 *   const url = new URL(req.url);
 *
 *   for (const route of routes) {
 *     const match = route.exec(url);
 *     if (match) {
 *       // Extract parameters from the URL
 *       const params = match.pathname.groups;
 *       return new Response(`Matched: ${JSON.stringify(params)}`);
 *     }
 *   }
 *
 *   return new Response("Not found", { status: 404 });
 * }
 * ```
 *
 * @example
 * ```ts
 * // Matching different URL parts
 * const apiPattern = new URLPattern({
 *   protocol: "https",
 *   hostname: "api.example.com",
 *   pathname: "/v:version/:resource/:id?",
 *   search: "*", // Match any query string
 * });
 *
 * const match = apiPattern.exec("https://api.example.com/v1/users/123?format=json");
 * if (match) {
 *   console.log(match.pathname.groups.version); // "1"
 *   console.log(match.pathname.groups.resource); // "users"
 *   console.log(match.pathname.groups.id); // "123"
 * }
 * ```
 *
 * @category URL
 */
interface URLPattern {
  /**
   * Sprawdza, czy podane dane wejściowe pasują do zapisanego wzorca.
   *
   * Dane wejściowe można podać jako bezwzględny adres URL (tekst) z opcjonalnym
   * adresem bazowym, względny adres URL (tekst) z wymaganym adresem bazowym
   * albo jako osobne składowe w postaci obiektu `URLPatternInit`.
   *
   * ```ts
   * const pattern = new URLPattern("https://example.com/books/:id");
   *
   * // Test an absolute url string.
   * console.log(pattern.test("https://example.com/books/123")); // true
   *
   * // Test a relative url with a base.
   * console.log(pattern.test("/books/123", "https://example.com")); // true
   *
   * // Test an object of url components.
   * console.log(pattern.test({ pathname: "/books/123" })); // true
   * ```
   */
  test(input: URLPatternInput, baseURL?: string): boolean;

  /**
   * Dopasowuje podane dane wejściowe do zapisanego wzorca.
   *
   * Dane wejściowe można podać jako bezwzględny adres URL (tekst) z opcjonalnym
   * adresem bazowym, względny adres URL (tekst) z wymaganym adresem bazowym
   * albo jako osobne składowe w postaci obiektu `URLPatternInit`.
   *
   * ```ts
   * const pattern = new URLPattern("https://example.com/books/:id");
   *
   * // Match an absolute url string.
   * let match = pattern.exec("https://example.com/books/123");
   * console.log(match.pathname.groups.id); // 123
   *
   * // Match a relative url with a base.
   * match = pattern.exec("/books/123", "https://example.com");
   * console.log(match.pathname.groups.id); // 123
   *
   * // Match an object of url components.
   * match = pattern.exec({ pathname: "/books/123" });
   * console.log(match.pathname.groups.id); // 123
   * ```
   */
  exec(input: URLPatternInput, baseURL?: string): URLPatternResult | null;

  /** Tekst wzorca dla `protocol`. */
  readonly protocol: string;
  /** Tekst wzorca dla `username`. */
  readonly username: string;
  /** Tekst wzorca dla `password`. */
  readonly password: string;
  /** Tekst wzorca dla `hostname`. */
  readonly hostname: string;
  /** Tekst wzorca dla `port`. */
  readonly port: string;
  /** Tekst wzorca dla `pathname`. */
  readonly pathname: string;
  /** Tekst wzorca dla `search`. */
  readonly search: string;
  /** Tekst wzorca dla `hash`. */
  readonly hash: string;

  /** Czy któraś z podanych grup używa grup wyrażeń regularnych. */
  readonly hasRegExpGroups: boolean;
}

/**
 * API URLPattern to podstawowy element platformy webowej do dopasowywania
 * adresów URL według wygodnej składni wzorców.
 *
 * Składnia opiera się na path-to-regexp. Obsługiwane są symbole wieloznaczne,
 * nazwane grupy przechwytujące, zwykłe grupy i modyfikatory grup.
 *
 * ```ts
 * // Specify the pattern as structured data.
 * const pattern = new URLPattern({ pathname: "/users/:user" });
 * const match = pattern.exec("https://blog.example.com/users/joe");
 * console.log(match.pathname.groups.user); // joe
 * ```
 *
 * ```ts
 * // Specify a fully qualified string pattern.
 * const pattern = new URLPattern("https://example.com/books/:id");
 * console.log(pattern.test("https://example.com/books/123")); // true
 * console.log(pattern.test("https://deno.land/books/123")); // false
 * ```
 *
 * ```ts
 * // Specify a relative string pattern with a base URL.
 * const pattern = new URLPattern("/article/:id", "https://blog.example.com");
 * console.log(pattern.test("https://blog.example.com/article")); // false
 * console.log(pattern.test("https://blog.example.com/article/123")); // true
 * ```
 *
 * @category URL
 */
declare var URLPattern: {
  readonly prototype: URLPattern;
  new (
    input: URLPatternInput,
    baseURL: string,
    options?: URLPatternOptions,
  ): URLPattern;
  new (input?: URLPatternInput, options?: URLPatternOptions): URLPattern;
};

// Copyright 2018-2026 the Deno authors. MIT license.

// deno-lint-ignore-file no-explicit-any no-var

/** @category Platform */
interface DOMException extends Error {
  readonly name: string;
  readonly message: string;
  /** @deprecated */
  readonly code: number;
  readonly INDEX_SIZE_ERR: 1;
  readonly DOMSTRING_SIZE_ERR: 2;
  readonly HIERARCHY_REQUEST_ERR: 3;
  readonly WRONG_DOCUMENT_ERR: 4;
  readonly INVALID_CHARACTER_ERR: 5;
  readonly NO_DATA_ALLOWED_ERR: 6;
  readonly NO_MODIFICATION_ALLOWED_ERR: 7;
  readonly NOT_FOUND_ERR: 8;
  readonly NOT_SUPPORTED_ERR: 9;
  readonly INUSE_ATTRIBUTE_ERR: 10;
  readonly INVALID_STATE_ERR: 11;
  readonly SYNTAX_ERR: 12;
  readonly INVALID_MODIFICATION_ERR: 13;
  readonly NAMESPACE_ERR: 14;
  readonly INVALID_ACCESS_ERR: 15;
  readonly VALIDATION_ERR: 16;
  readonly TYPE_MISMATCH_ERR: 17;
  readonly SECURITY_ERR: 18;
  readonly NETWORK_ERR: 19;
  readonly ABORT_ERR: 20;
  readonly URL_MISMATCH_ERR: 21;
  readonly QUOTA_EXCEEDED_ERR: 22;
  readonly TIMEOUT_ERR: 23;
  readonly INVALID_NODE_TYPE_ERR: 24;
  readonly DATA_CLONE_ERR: 25;
}

/**
 * Obiekt konstruktora {@linkcode DOMException}, służący do tworzenia wyjątku
 * opisującego nietypowe zdarzenie zgłoszone przez API webowe. Udostępnia też
 * starsze stałe liczbowych kodów błędów (np. `ABORT_ERR`).
 *
 * @category Platform
 */
declare var DOMException: {
  readonly prototype: DOMException;
  new (message?: string, name?: string): DOMException;
  readonly INDEX_SIZE_ERR: 1;
  readonly DOMSTRING_SIZE_ERR: 2;
  readonly HIERARCHY_REQUEST_ERR: 3;
  readonly WRONG_DOCUMENT_ERR: 4;
  readonly INVALID_CHARACTER_ERR: 5;
  readonly NO_DATA_ALLOWED_ERR: 6;
  readonly NO_MODIFICATION_ALLOWED_ERR: 7;
  readonly NOT_FOUND_ERR: 8;
  readonly NOT_SUPPORTED_ERR: 9;
  readonly INUSE_ATTRIBUTE_ERR: 10;
  readonly INVALID_STATE_ERR: 11;
  readonly SYNTAX_ERR: 12;
  readonly INVALID_MODIFICATION_ERR: 13;
  readonly NAMESPACE_ERR: 14;
  readonly INVALID_ACCESS_ERR: 15;
  readonly VALIDATION_ERR: 16;
  readonly TYPE_MISMATCH_ERR: 17;
  readonly SECURITY_ERR: 18;
  readonly NETWORK_ERR: 19;
  readonly ABORT_ERR: 20;
  readonly URL_MISMATCH_ERR: 21;
  readonly QUOTA_EXCEEDED_ERR: 22;
  readonly TIMEOUT_ERR: 23;
  readonly INVALID_NODE_TYPE_ERR: 24;
  readonly DATA_CLONE_ERR: 25;
};

/** @category Platform */
interface QuotaExceededErrorOptions {
  quota?: number;
  requested?: number;
}

/**
 * Błąd przekroczenia limitu (quota).
 *
 * @category Platform
 */
interface QuotaExceededError extends DOMException {
  readonly quota: number | null;
  readonly requested: number | null;
}

/**
 * Obiekt konstruktora {@linkcode QuotaExceededError}, służący do tworzenia
 * błędu rzucanego, gdy operacja przekroczyłaby narzucony limit.
 *
 * @category Platform
 */
declare var QuotaExceededError: {
  readonly prototype: QuotaExceededError;
  new (
    message?: string,
    options?: QuotaExceededErrorOptions,
  ): QuotaExceededError;
};

/** @category Events */
interface EventInit {
  bubbles?: boolean;
  cancelable?: boolean;
  composed?: boolean;
}

/**
 * Zdarzenie, które zachodzi w DOM.
 *
 * @category Events
 */
interface Event {
  /**
   * Zwraca true lub false zależnie od tego, jak zainicjowano zdarzenie. True,
   * jeśli zdarzenie przechodzi przez przodków swojego celu w odwrotnej
   * kolejności drzewa, w przeciwnym razie false.
   */
  readonly bubbles: boolean;
  /** @deprecated */
  cancelBubble: boolean;
  /**
   * Zwraca true lub false zależnie od tego, jak zainicjowano zdarzenie.
   * Zwracana wartość nie zawsze ma znaczenie, ale true może oznaczać, że część
   * operacji, podczas której wysłano zdarzenie, da się anulować przez wywołanie
   * metody preventDefault().
   */
  readonly cancelable: boolean;
  /**
   * Zwraca true lub false zależnie od tego, jak zainicjowano zdarzenie. True,
   * jeśli zdarzenie wywołuje odbiorców poza węzłem ShadowRoot, który jest
   * korzeniem jego celu, w przeciwnym razie false.
   */
  readonly composed: boolean;
  /**
   * Zwraca obiekt, którego funkcja zwrotna odbiorcy zdarzenia jest właśnie
   * wywoływana.
   */
  readonly currentTarget: EventTarget | null;
  /**
   * Zwraca true, jeśli preventDefault() wywołano skutecznie, sygnalizując
   * anulowanie, w przeciwnym razie false.
   */
  readonly defaultPrevented: boolean;
  /**
   * Zwraca fazę zdarzenia: jedną z NONE, CAPTURING_PHASE, AT_TARGET i
   * BUBBLING_PHASE.
   */
  readonly eventPhase: number;
  /**
   * Zwraca true, jeśli zdarzenie wysłał agent użytkownika (user agent), w
   * przeciwnym razie false.
   */
  readonly isTrusted: boolean;
  /** @deprecated */
  returnValue: boolean;
  /** @deprecated */
  readonly srcElement: EventTarget | null;
  /** Zwraca obiekt, do którego wysłano zdarzenie (jego cel). */
  readonly target: EventTarget | null;
  /**
   * Zwraca znacznik czasu zdarzenia jako liczbę milisekund liczoną względem
   * początku czasu (time origin).
   */
  readonly timeStamp: number;
  /** Zwraca typ zdarzenia, np. "click", "hashchange" lub "submit". */
  readonly type: string;
  /**
   * Zwraca obiekty docelowe wywołania na ścieżce zdarzenia (obiekty, na których
   * zostaną wywołani odbiorcy), z wyjątkiem węzłów w drzewach shadow, których
   * korzeń shadow ma tryb "closed" i które nie są osiągalne z currentTarget
   * zdarzenia.
   */
  composedPath(): EventTarget[];
  /** @deprecated */
  initEvent(type: string, bubbles?: boolean, cancelable?: boolean): void;
  /**
   * Wywołana, gdy atrybut cancelable ma wartość true i podczas wykonywania
   * odbiorcy zdarzenia z passive ustawionym na false, sygnalizuje operacji,
   * która spowodowała wysłanie zdarzenia, że trzeba ją anulować.
   */
  preventDefault(): void;
  /**
   * Wywołanie tej metody sprawia, że zdarzenie nie dotrze do żadnego
   * zarejestrowanego odbiorcy po zakończeniu bieżącego, a przy wysyłaniu w
   * drzewie nie dotrze też do żadnych innych obiektów.
   */
  stopImmediatePropagation(): void;
  /**
   * Przy wysyłaniu w drzewie wywołanie tej metody sprawia, że zdarzenie nie
   * dotrze do żadnych obiektów poza bieżącym.
   */
  stopPropagation(): void;
  readonly NONE: 0;
  readonly CAPTURING_PHASE: 1;
  readonly AT_TARGET: 2;
  readonly BUBBLING_PHASE: 3;
}

/**
 * Zdarzenie, które zachodzi w DOM.
 *
 * @category Events
 */
declare var Event: {
  readonly prototype: Event;
  new (type: string, eventInitDict?: EventInit): Event;
  readonly NONE: 0;
  readonly CAPTURING_PHASE: 1;
  readonly AT_TARGET: 2;
  readonly BUBBLING_PHASE: 3;
};

/**
 * EventTarget to interfejs DOM implementowany przez obiekty, które mogą
 * odbierać zdarzenia i mieć dla nich odbiorców.
 *
 * @category Events
 */
interface EventTarget {
  /**
   * Dodaje odbiorcę zdarzeń, których atrybut type ma wartość type. Argument
   * callback ustawia funkcję zwrotną wywoływaną przy wysłaniu zdarzenia.
   *
   * Argument options ustawia opcje danego odbiorcy. Dla zgodności może to być
   * wartość logiczna — wtedy metoda działa dokładnie tak, jakby podano ją jako
   * capture w options.
   *
   * Przy true capture w options sprawia, że callback nie jest wywoływany, gdy
   * atrybut eventPhase zdarzenia ma wartość BUBBLING_PHASE. Przy false (albo
   * gdy go brak) callback nie jest wywoływany, gdy atrybut eventPhase zdarzenia
   * ma wartość CAPTURING_PHASE. W obu przypadkach callback jest wywoływany, gdy
   * atrybut eventPhase zdarzenia ma wartość AT_TARGET.
   *
   * Przy true passive w options oznacza, że funkcja zwrotna nie anuluje
   * zdarzenia przez wywołanie preventDefault(). Pozwala to na optymalizacje
   * wydajności opisane w § 2.8 Observing event listeners.
   *
   * Przy true once w options oznacza, że funkcja zwrotna zostanie wywołana
   * tylko raz, po czym odbiorca zdarzenia zostanie usunięty.
   *
   * Odbiorca zdarzenia jest dodawany do listy odbiorców celu; nie jest
   * dodawany, jeśli ma ten sam type, callback i capture co już istniejący.
   */
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions,
  ): void;
  /**
   * Wysyła syntetyczne zdarzenie do celu zdarzenia i zwraca true, jeśli atrybut
   * cancelable zdarzenia ma wartość false albo nie wywołano jego metody
   * preventDefault(); w przeciwnym razie false.
   */
  dispatchEvent(event: Event): boolean;
  /**
   * Usuwa z listy odbiorców celu odbiorcę o tym samym type, callback i options.
   */
  removeEventListener(
    type: string,
    callback: EventListenerOrEventListenerObject | null,
    options?: EventListenerOptions | boolean,
  ): void;
}

/**
 * EventTarget to interfejs DOM implementowany przez obiekty, które mogą
 * odbierać zdarzenia i mieć dla nich odbiorców.
 *
 * @category Events
 */
declare var EventTarget: {
  readonly prototype: EventTarget;
  new (): EventTarget;
};

/** @category Events */
interface EventListener {
  /**
   * Interfejs `EventListener` to funkcja zwrotna wywoływana za każdym razem,
   * gdy na obiekcie docelowym zajdzie zdarzenie danego typu.
   *
   * To podstawowy odbiorca zdarzeń w postaci prostej funkcji, która dostaje
   * obiekt Event jako jedyny parametr.
   *
   * @example
   * ```ts
   * // Create an event listener function
   * const handleEvent = (event: Event) => {
   *   console.log(`Event of type "${event.type}" occurred`);
   *   console.log(`Event phase: ${event.eventPhase}`);
   *
   *   // Access event properties
   *   if (event.cancelable) {
   *     event.preventDefault();
   *   }
   * };
   *
   * // Attach the event listener to a target
   * const target = new EventTarget();
   * target.addEventListener('custom', handleEvent);
   *
   * // Or create a listener inline
   * target.addEventListener('message', (event) => {
   *   console.log('Message received:', event);
   * });
   * ```
   *
   * @category Events
   */
  (evt: Event): void;
}

/**
 * Interfejs `EventListenerObject` to obiekt, który potrafi obsługiwać zdarzenia
 * wysyłane przez obiekt `EventTarget`.
 *
 * Ten interfejs jest alternatywą dla funkcji jako odbiorcy zdarzeń. Gdy obiekt
 * implementuje ten interfejs, przy wystąpieniu zdarzenia wywoływana jest jego
 * metoda `handleEvent()`.
 *
 * @example
 * ```ts
 * // Creating an object that implements `EventListenerObject`
 * const myEventListener = {
 *   handleEvent(event) {
 *     console.log(`Event of type ${event.type} occurred`);
 *
 *     // You can use 'this' to access other methods or properties
 *     this.additionalProcessing(event);
 *   },
 *
 *   additionalProcessing(event) {
 *     // Additional event handling logic
 *     console.log('Additional processing for:', event);
 *   }
 * };
 *
 * // Using with any EventTarget (server or client contexts)
 * const target = new EventTarget();
 * target.addEventListener('message', myEventListener);
 *
 * // Later, to remove it:
 * target.removeEventListener('message', myEventListener);
 * ```
 *
 * @category Events
 */
interface EventListenerObject {
  handleEvent(evt: Event): void;
}

/** @category Events */
type EventListenerOrEventListenerObject =
  | EventListener
  | EventListenerObject;

/**
 * Opcje konfiguracji odbiorcy zdarzeń przez `addEventListener`.
 *
 * Ten interfejs rozszerza `EventListenerOptions` i daje dodatkowe opcje
 * sterujące zachowaniem odbiorcy zdarzeń.
 *
 * @example
 * ```ts
 * eventTarget.addEventListener('message', handler, {
 *   once: true,
 *   passive: true,
 *   signal: controller.signal
 * });
 * ```
 *
 * @category Events
 */
interface AddEventListenerOptions extends EventListenerOptions {
  /**
   * Przy true odbiorca zostanie automatycznie usunięty po pierwszym wywołaniu.
   */
  once?: boolean;

  /**
   * Przy true oznacza, że odbiorca nigdy nie wywoła `preventDefault()`. Daje to
   * możliwość optymalizacji wydajności przetwarzania zdarzeń. Jeśli odbiorca
   * pasywny spróbuje wywołać `preventDefault()`, wywołanie zostanie pominięte i
   * może pojawić się ostrzeżenie.
   */
  passive?: boolean;

  /**
   * `AbortSignal`, który po przerwaniu może usunąć odbiorcę zdarzeń.
   *
   * @example
   * ```ts
   * const controller = new AbortController();
   * eventTarget.addEventListener('message', handler, { signal: controller.signal });
   *
   * // Later, to remove the listener:
   * controller.abort();
   * ```
   */
  signal?: AbortSignal;
}

/** @category Events */
interface EventListenerOptions {
  capture?: boolean;
}

/** @category Events */
interface ProgressEventInit extends EventInit {
  lengthComputable?: boolean;
  loaded?: number;
  total?: number;
}

/**
 * Zdarzenia mierzące postęp jakiegoś procesu, np. żądania HTTP (dla
 * XMLHttpRequest albo wczytywania zasobu dla <img>, <audio>, <video>, <style>
 * lub <link>).
 *
 * @category Events
 */
interface ProgressEvent<T extends EventTarget = EventTarget> extends Event {
  readonly lengthComputable: boolean;
  readonly loaded: number;
  readonly target: T | null;
  readonly total: number;
}

/**
 * Zdarzenia mierzące postęp jakiegoś procesu, np. żądania HTTP (dla
 * XMLHttpRequest albo wczytywania zasobu dla <img>, <audio>, <video>, <style>
 * lub <link>).
 *
 * @category Events
 */
declare var ProgressEvent: {
  readonly prototype: ProgressEvent;
  new (type: string, eventInitDict?: ProgressEventInit): ProgressEvent;
};

/**
 * Dekoduje tekst danych zakodowanych w base-64.
 *
 * ```
 * console.log(atob("aGVsbG8gd29ybGQ=")); // outputs 'hello world'
 * ```
 *
 * @category Encoding
 */
declare function atob(s: string): string;

/**
 * Tworzy z tekstu wejściowego tekst ASCII zakodowany w base-64.
 *
 * ```
 * console.log(btoa("hello world"));  // outputs "aGVsbG8gd29ybGQ="
 * ```
 *
 * @category Encoding
 */
declare function btoa(s: string): string;

/** @category Encoding */
interface TextDecoderOptions {
  fatal?: boolean;
  ignoreBOM?: boolean;
}

/** @category Encoding */
interface TextDecodeOptions {
  stream?: boolean;
}

/**
 * Dekoder dla konkretnego kodowania tekstu, pozwalający zamienić dane binarne
 * na tekst w danym kodowaniu.
 *
 * @example
 * ```ts
 * const decoder = new TextDecoder('utf-8');
 * const buffer = new Uint8Array([72, 101, 108, 108, 111]);
 * const decodedString = decoder.decode(buffer);
 * console.log(decodedString); // Outputs: "Hello"
 * ```
 *
 * @category Encoding
 */
interface TextDecoder extends TextDecoderCommon {
  /**
   * Zamienia dane binarne, często w postaci Uint8Array, na tekst w danym
   * kodowaniu.
   */
  decode(input?: AllowSharedBufferSource, options?: TextDecodeOptions): string;
}

/**
 * Obiekt konstruktora {@linkcode TextDecoder}, służący do tworzenia dekodera
 * dla danego kodowania tekstu (domyślnie UTF-8), który zamienia strumienie
 * bajtów na teksty.
 *
 * @category Encoding
 */
declare var TextDecoder: {
  readonly prototype: TextDecoder;
  new (label?: string, options?: TextDecoderOptions): TextDecoder;
};

/** @category Encoding */
interface TextDecoderCommon {
  /** Zwraca nazwę kodowania małymi literami. */
  readonly encoding: string;
  /** Zwraca true, jeśli tryb błędów to "fatal", w przeciwnym razie false. */
  readonly fatal: boolean;
  /** Zwraca wartość ustawienia ignorowania BOM. */
  readonly ignoreBOM: boolean;
}

/** @category Encoding */
interface TextEncoderEncodeIntoResult {
  read: number;
  written: number;
}

/**
 * Pozwala zamienić tekst na dane binarne (w postaci Uint8Array) w danym
 * kodowaniu.
 *
 * @example
 * ```ts
 * const encoder = new TextEncoder();
 * const str = "Hello";
 * const encodedData = encoder.encode(str);
 * console.log(encodedData); // Outputs: Uint8Array(5) [72, 101, 108, 108, 111]
 * ```
 *
 * @category Encoding
 */
interface TextEncoder extends TextEncoderCommon {
  /** Zamienia tekst na dane binarne (w postaci Uint8Array) w kodowaniu UTF-8. */
  encode(input?: string): Uint8Array<ArrayBuffer>;

  /** Koduje tekst do docelowej tablicy Uint8Array i zwraca wynik kodowania. */
  encodeInto(
    input: string,
    dest: Uint8Array<ArrayBufferLike>,
  ): TextEncoderEncodeIntoResult;
}

/**
 * Obiekt konstruktora {@linkcode TextEncoder}, służący do tworzenia kodera,
 * który zamienia teksty na bajty w kodowaniu UTF-8.
 *
 * @category Encoding
 */
declare var TextEncoder: {
  readonly prototype: TextEncoder;
  new (): TextEncoder;
};

/** @category Encoding */
interface TextEncoderCommon {
  /** Zwraca "utf-8". */
  readonly encoding: string;
}

/** @category Encoding */
interface TextDecoderStream extends GenericTransformStream, TextDecoderCommon {
  readonly readable: ReadableStream<string>;
  readonly writable: WritableStream<AllowSharedBufferSource>;
}

/**
 * Obiekt konstruktora {@linkcode TextDecoderStream}, służący do tworzenia
 * strumienia przekształcającego, który dekoduje strumień bajtów na strumień
 * tekstów.
 *
 * @category Encoding
 */
declare var TextDecoderStream: {
  readonly prototype: TextDecoderStream;
  new (label?: string, options?: TextDecoderOptions): TextDecoderStream;
};

/** @category Encoding */
interface TextEncoderStream extends GenericTransformStream, TextEncoderCommon {
  readonly readable: ReadableStream<Uint8Array<ArrayBuffer>>;
  readonly writable: WritableStream<string>;
}

/**
 * Obiekt konstruktora {@linkcode TextEncoderStream}, służący do tworzenia
 * strumienia przekształcającego, który koduje strumień tekstów na strumień
 * bajtów UTF-8.
 *
 * @category Encoding
 */
declare var TextEncoderStream: {
  readonly prototype: TextEncoderStream;
  new (): TextEncoderStream;
};

/**
 * Obiekt sterujący, który pozwala w dowolnej chwili przerwać jedno lub więcej
 * żądań DOM.
 *
 * @category Platform
 */
interface AbortController {
  /** Zwraca obiekt AbortSignal związany z tym obiektem. */
  readonly signal: AbortSignal;
  /**
   * Wywołanie tej metody ustawia flagę aborted obiektu AbortSignal tego obiektu
   * i sygnalizuje wszystkim obserwatorom, że związana z nim czynność ma zostać
   * przerwana.
   */
  abort(reason?: any): void;
}

/**
 * Obiekt sterujący, który pozwala w dowolnej chwili przerwać jedno lub więcej
 * żądań DOM.
 *
 * @category Platform
 */
declare var AbortController: {
  readonly prototype: AbortController;
  new (): AbortController;
};

/** @category Platform */
interface AbortSignalEventMap {
  abort: Event;
}

/**
 * Obiekt sygnału, który pozwala komunikować się z żądaniem DOM (np. Fetch) i w
 * razie potrzeby przerwać je przez obiekt AbortController.
 *
 * @category Platform
 */
interface AbortSignal extends EventTarget {
  /**
   * Zwraca true, jeśli AbortController tego AbortSignal zasygnalizował
   * przerwanie, w przeciwnym razie false.
   */
  readonly aborted: boolean;
  readonly reason: any;
  onabort: ((this: AbortSignal, ev: Event) => any) | null;
  addEventListener<K extends keyof AbortSignalEventMap>(
    type: K,
    listener: (this: AbortSignal, ev: AbortSignalEventMap[K]) => any,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof AbortSignalEventMap>(
    type: K,
    listener: (this: AbortSignal, ev: AbortSignalEventMap[K]) => any,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;

  /**
   * Rzuca powód przerwania tego AbortSignal, jeśli jego AbortController
   * zasygnalizował przerwanie; w przeciwnym razie nic nie robi.
   */
  throwIfAborted(): void;
}

/**
 * Obiekt konstruktora {@linkcode AbortSignal}.
 *
 * Instancje `AbortSignal` uzyskuje się z `AbortController` albo przez statyczne
 * metody fabryczne `abort`, `timeout` i `any`, a nie przez bezpośrednie
 * tworzenie, więc wywołanie konstruktora rzuca błąd.
 *
 * @category Platform
 */
declare var AbortSignal: {
  readonly prototype: AbortSignal;
  new (): never;
  abort(reason?: any): AbortSignal;
  any(signals: AbortSignal[]): AbortSignal;
  timeout(milliseconds: number): AbortSignal;
};

/** @category File */
interface FileReaderEventMap {
  "abort": ProgressEvent<FileReader>;
  "error": ProgressEvent<FileReader>;
  "load": ProgressEvent<FileReader>;
  "loadend": ProgressEvent<FileReader>;
  "loadstart": ProgressEvent<FileReader>;
  "progress": ProgressEvent<FileReader>;
}

/**
 * Pozwala aplikacjom webowym asynchronicznie czytać zawartość plików (lub
 * surowych buforów danych) zapisanych na komputerze użytkownika; plik lub dane
 * do odczytu wskazuje się obiektami File lub Blob.
 *
 * @category File
 */
interface FileReader extends EventTarget {
  readonly error: DOMException | null;
  onabort: ((this: FileReader, ev: ProgressEvent<FileReader>) => any) | null;
  onerror: ((this: FileReader, ev: ProgressEvent<FileReader>) => any) | null;
  onload: ((this: FileReader, ev: ProgressEvent<FileReader>) => any) | null;
  onloadend: ((this: FileReader, ev: ProgressEvent<FileReader>) => any) | null;
  onloadstart:
    | ((this: FileReader, ev: ProgressEvent<FileReader>) => any)
    | null;
  onprogress: ((this: FileReader, ev: ProgressEvent<FileReader>) => any) | null;
  readonly readyState:
    | typeof FileReader.EMPTY
    | typeof FileReader.LOADING
    | typeof FileReader.DONE;
  readonly result: string | ArrayBuffer | null;
  abort(): void;
  readAsArrayBuffer(blob: Blob): void;
  /** @deprecated */
  readAsBinaryString(blob: Blob): void;
  readAsDataURL(blob: Blob): void;
  readAsText(blob: Blob, encoding?: string): void;
  readonly EMPTY: 0;
  readonly LOADING: 1;
  readonly DONE: 2;
  addEventListener<K extends keyof FileReaderEventMap>(
    type: K,
    listener: (this: FileReader, ev: FileReaderEventMap[K]) => any,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof FileReaderEventMap>(
    type: K,
    listener: (this: FileReader, ev: FileReaderEventMap[K]) => any,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

/**
 * Obiekt konstruktora {@linkcode FileReader}, służący do tworzenia czytnika,
 * który asynchronicznie wczytuje do pamięci zawartość {@linkcode Blob} lub
 * {@linkcode File}.
 *
 * @category File
 */
declare var FileReader: {
  readonly prototype: FileReader;
  new (): FileReader;
  readonly EMPTY: 0;
  readonly LOADING: 1;
  readonly DONE: 2;
};

/** @category File */
type BlobPart = BufferSource | Blob | string;

/** @category File */
type EndingType = "transparent" | "native";

/** @category File */
interface BlobPropertyBag {
  type?: string;
  endings?: EndingType;
}

/**
 * Obiekt podobny do pliku z niezmiennymi, surowymi danymi. Obiekty Blob
 * przechowują dane, które nie muszą być w formacie natywnym dla JavaScript.
 * Interfejs File opiera się na Blob, dziedziczy jego funkcje i rozszerza je o
 * obsługę plików w systemie użytkownika.
 *
 * @category File
 */
interface Blob {
  readonly size: number;
  readonly type: string;
  arrayBuffer(): Promise<ArrayBuffer>;
  bytes(): Promise<Uint8Array<ArrayBuffer>>;
  slice(start?: number, end?: number, contentType?: string): Blob;
  stream(): ReadableStream<Uint8Array<ArrayBuffer>>;
  text(): Promise<string>;
  /**
   * Zwraca `ReadableStream<string>`, który strumieniuje dane obiektu blob
   * zdekodowane jako tekst UTF-8.
   */
  textStream(): ReadableStream<string>;
}

/**
 * Obiekt podobny do pliku z niezmiennymi, surowymi danymi. Obiekty Blob
 * przechowują dane, które nie muszą być w formacie natywnym dla JavaScript.
 * Interfejs File opiera się na Blob, dziedziczy jego funkcje i rozszerza je o
 * obsługę plików w systemie użytkownika.
 *
 * @category File
 */
declare var Blob: {
  readonly prototype: Blob;
  new (blobParts?: BlobPart[], options?: BlobPropertyBag): Blob;
};

/** @category File */
interface FilePropertyBag extends BlobPropertyBag {
  lastModified?: number;
}

/**
 * Dostarcza informacji o plikach i pozwala kodowi JavaScript na stronie
 * internetowej odczytać ich zawartość.
 *
 * @category File
 */
interface File extends Blob {
  readonly lastModified: number;
  readonly name: string;
  readonly webkitRelativePath: string;
}

/**
 * Dostarcza informacji o plikach i pozwala kodowi JavaScript na stronie
 * internetowej odczytać ich zawartość.
 *
 * @category File
 */
declare var File: {
  readonly prototype: File;
  new (fileBits: BlobPart[], fileName: string, options?: FilePropertyBag): File;
};

/** @category Streams */
type ReadableStreamReader<T> =
  | ReadableStreamDefaultReader<T>
  | ReadableStreamBYOBReader;

/** @category Streams */
type ReadableStreamController<T> =
  | ReadableStreamDefaultController<T>
  | ReadableByteStreamController;

/** @category Streams */
interface ReadableStreamGenericReader {
  readonly closed: Promise<void>;
  cancel(reason?: any): Promise<void>;
}

/** @category Streams */
interface ReadableStreamReadDoneResult<T> {
  done: true;
  value?: T;
}

/** @category Streams */
interface ReadableStreamReadValueResult<T> {
  done: false;
  value: T;
}

/** @category Streams */
type ReadableStreamReadResult<T> =
  | ReadableStreamReadValueResult<T>
  | ReadableStreamReadDoneResult<T>;

/** @category Streams */
interface ReadableStreamDefaultReader<R = any>
  extends ReadableStreamGenericReader {
  read(): Promise<ReadableStreamReadResult<R>>;
  releaseLock(): void;
}

/**
 * Obiekt konstruktora {@linkcode ReadableStreamDefaultReader}, służący do
 * tworzenia domyślnego czytnika zablokowanego na podanym {@linkcode ReadableStream}.
 * Zwykle uzyskuje się go raczej przez {@linkcode ReadableStream.getReader}.
 *
 * @category Streams
 */
declare var ReadableStreamDefaultReader: {
  readonly prototype: ReadableStreamDefaultReader;
  new <R = any>(stream: ReadableStream<R>): ReadableStreamDefaultReader<R>;
};

/** @category Streams */
interface ReadableStreamBYOBReaderReadOptions {
  min?: number;
}

/** @category Streams */
interface ReadableStreamBYOBReader extends ReadableStreamGenericReader {
  read<T extends ArrayBufferView>(
    view: T,
    options?: ReadableStreamBYOBReaderReadOptions,
  ): Promise<ReadableStreamReadResult<T>>;
  releaseLock(): void;
}

/**
 * Obiekt konstruktora {@linkcode ReadableStreamBYOBReader}, służący do
 * tworzenia czytnika „przynieś własny bufor” (BYOB) zablokowanego na podanym
 * strumieniu bajtów. Zwykle uzyskuje się go raczej przez
 * `ReadableStream.getReader({ mode: "byob" })`.
 *
 * @category Streams
 */
declare var ReadableStreamBYOBReader: {
  readonly prototype: ReadableStreamBYOBReader;
  new (
    stream: ReadableStream<Uint8Array<ArrayBuffer>>,
  ): ReadableStreamBYOBReader;
};

/** @category Streams */
interface ReadableStreamBYOBRequest {
  readonly view: Uint8Array<ArrayBuffer> | null;
  respond(bytesWritten: number): void;
  respondWithNewView(view: ArrayBufferView): void;
}

/**
 * Obiekt konstruktora {@linkcode ReadableStreamBYOBRequest}.
 *
 * Instancje są dostarczane kontrolerowi strumienia bajtów, a nie tworzone
 * bezpośrednio, więc wywołanie konstruktora rzuca błąd.
 *
 * @category Streams
 */
declare var ReadableStreamBYOBRequest: {
  readonly prototype: ReadableStreamBYOBRequest;
  new (): never;
};

/** @category Streams */
interface UnderlyingByteSource {
  autoAllocateChunkSize?: number;
  cancel?: UnderlyingSourceCancelCallback;
  pull?: (controller: ReadableByteStreamController) => void | PromiseLike<void>;
  start?: (controller: ReadableByteStreamController) => any;
  type: "bytes";
}

/** @category Streams */
interface UnderlyingDefaultSource<R = any> {
  cancel?: UnderlyingSourceCancelCallback;
  pull?: (
    controller: ReadableStreamDefaultController<R>,
  ) => void | PromiseLike<void>;
  start?: (controller: ReadableStreamDefaultController<R>) => any;
  type?: undefined;
}

/** @category Streams */
interface UnderlyingSink<W = any> {
  abort?: UnderlyingSinkAbortCallback;
  close?: UnderlyingSinkCloseCallback;
  start?: UnderlyingSinkStartCallback;
  type?: undefined;
  write?: UnderlyingSinkWriteCallback<W>;
}

/** @category Streams */
type ReadableStreamType = "bytes";

/** @category Streams */
interface UnderlyingSource<R = any> {
  autoAllocateChunkSize?: number;
  cancel?: UnderlyingSourceCancelCallback;
  pull?: UnderlyingSourcePullCallback<R>;
  start?: UnderlyingSourceStartCallback<R>;
  type?: ReadableStreamType;
}

/** @category Streams */
interface UnderlyingSourceCancelCallback {
  (reason?: any): void | PromiseLike<void>;
}

/** @category Streams */
interface UnderlyingSourcePullCallback<R> {
  (controller: ReadableStreamController<R>): void | PromiseLike<void>;
}

/** @category Streams */
interface UnderlyingSourceStartCallback<R> {
  (controller: ReadableStreamController<R>): any;
}

/** @category Streams */
interface ReadableStreamDefaultController<R = any> {
  readonly desiredSize: number | null;
  close(): void;
  enqueue(chunk?: R): void;
  error(e?: any): void;
}

/**
 * Obiekt konstruktora {@linkcode ReadableStreamDefaultController}.
 *
 * Instancje są przekazywane do funkcji zwrotnych źródła danych {@linkcode ReadableStream},
 * a nie tworzone bezpośrednio, więc wywołanie konstruktora rzuca błąd.
 *
 * @category Streams
 */
declare var ReadableStreamDefaultController: {
  readonly prototype: ReadableStreamDefaultController;
  new (): never;
};

/** @category Streams */
interface ReadableByteStreamController {
  readonly byobRequest: ReadableStreamBYOBRequest | null;
  readonly desiredSize: number | null;
  close(): void;
  enqueue(chunk: ArrayBufferView): void;
  error(e?: any): void;
}

/**
 * Obiekt konstruktora {@linkcode ReadableByteStreamController}.
 *
 * Instancje są przekazywane do funkcji zwrotnych źródła danych bajtowego
 * {@linkcode ReadableStream}, a nie tworzone bezpośrednio, więc wywołanie
 * konstruktora rzuca błąd.
 *
 * @category Streams
 */
declare var ReadableByteStreamController: {
  readonly prototype: ReadableByteStreamController;
  new (): never;
};

/** @category Streams */
interface StreamPipeOptions {
  preventAbort?: boolean;
  preventCancel?: boolean;
  preventClose?: boolean;
  signal?: AbortSignal;
}

/** @category Streams */
interface QueuingStrategySize<T = any> {
  (chunk: T): number;
}

/** @category Streams */
interface QueuingStrategy<T = any> {
  highWaterMark?: number;
  size?: QueuingStrategySize<T>;
}

/**
 * Ten interfejs Streams API daje wbudowaną strategię kolejkowania według
 * długości w bajtach, której można użyć przy tworzeniu strumieni.
 *
 * @category Streams
 */
interface CountQueuingStrategy extends QueuingStrategy {
  readonly highWaterMark: number;
  readonly size: QueuingStrategySize;
}

/**
 * Obiekt konstruktora {@linkcode CountQueuingStrategy}, służący do tworzenia
 * strategii kolejkowania, która liczy każdą porcję jako jedną jednostkę wobec
 * progu wypełnienia (high water mark) strumienia.
 *
 * @category Streams
 */
declare var CountQueuingStrategy: {
  readonly prototype: CountQueuingStrategy;
  new (init: QueuingStrategyInit): CountQueuingStrategy;
};

/** @category Streams */
interface ByteLengthQueuingStrategy extends QueuingStrategy<ArrayBufferView> {
  readonly highWaterMark: number;
  readonly size: QueuingStrategySize<ArrayBufferView>;
}

/**
 * Obiekt konstruktora {@linkcode ByteLengthQueuingStrategy}, służący do
 * tworzenia strategii kolejkowania, która mierzy każdą porcję jej `byteLength`
 * wobec progu wypełnienia (high water mark) strumienia.
 *
 * @category Streams
 */
declare var ByteLengthQueuingStrategy: {
  readonly prototype: ByteLengthQueuingStrategy;
  new (init: QueuingStrategyInit): ByteLengthQueuingStrategy;
};

/** @category Streams */
interface QueuingStrategyInit {
  highWaterMark: number;
}

/**
 * Ten interfejs Streams API to strumień danych bajtowych do odczytu. Fetch API
 * daje konkretną instancję ReadableStream we właściwości body obiektu Response.
 *
 * @category Streams
 */
interface ReadableStream<R = any> {
  readonly locked: boolean;
  cancel(reason?: any): Promise<void>;
  getReader(options: { mode: "byob" }): ReadableStreamBYOBReader;
  getReader(): ReadableStreamDefaultReader<R>;
  getReader(options?: ReadableStreamGetReaderOptions): ReadableStreamReader<R>;
  pipeThrough<T>(
    transform: ReadableWritablePair<T, R>,
    options?: StreamPipeOptions,
  ): ReadableStream<T>;
  pipeTo(
    destination: WritableStream<R>,
    options?: StreamPipeOptions,
  ): Promise<void>;
  tee(): [ReadableStream<R>, ReadableStream<R>];
  values(options?: ReadableStreamIteratorOptions): AsyncIterableIterator<R>;
  [Symbol.asyncIterator](
    options?: ReadableStreamIteratorOptions,
  ): AsyncIterableIterator<R>;
}

/**
 * Obiekt konstruktora {@linkcode ReadableStream}, służący do tworzenia
 * strumienia do odczytu ze źródła danych, które opisuje, jak dane są dodawane
 * do kolejki i pobierane.
 *
 * @category Streams
 */
declare var ReadableStream: {
  readonly prototype: ReadableStream;
  new (
    underlyingSource: UnderlyingByteSource,
    strategy?: { highWaterMark?: number },
  ): ReadableStream<Uint8Array<ArrayBuffer>>;
  new <R = any>(
    underlyingSource: UnderlyingDefaultSource<R>,
    strategy?: QueuingStrategy<R>,
  ): ReadableStream<R>;
  new <R = any>(
    underlyingSource?: UnderlyingSource<R>,
    strategy?: QueuingStrategy<R>,
  ): ReadableStream<R>;
  from<R>(
    asyncIterable: AsyncIterable<R> | Iterable<R | PromiseLike<R>> & object,
  ): ReadableStream<R>;
};

/** @category Streams */
interface ReadableStreamIteratorOptions {
  preventCancel?: boolean;
}

/** @category Streams */
type ReadableStreamReaderMode = "byob";

/** @category Streams */
interface ReadableStreamGetReaderOptions {
  mode?: ReadableStreamReaderMode;
}

/** @category Streams */
interface ReadableWritablePair<R = any, W = any> {
  readable: ReadableStream<R>;
  writable: WritableStream<W>;
}

/** @category Streams */
interface UnderlyingSinkCloseCallback {
  (): void | PromiseLike<void>;
}

/** @category Streams */
interface UnderlyingSinkStartCallback {
  (controller: WritableStreamDefaultController): any;
}

/** @category Streams */
interface UnderlyingSinkWriteCallback<W> {
  (
    chunk: W,
    controller: WritableStreamDefaultController,
  ): void | PromiseLike<void>;
}

/** @category Streams */
interface UnderlyingSinkAbortCallback {
  (reason?: any): void | PromiseLike<void>;
}

/**
 * Ten interfejs Streams API daje standardową abstrakcję zapisu danych
 * strumieniowych do miejsca docelowego, zwanego ujściem (sink). Ma wbudowane
 * przeciwciśnienie (backpressure) i kolejkowanie.
 *
 * @category Streams
 */
interface WritableStream<W = any> {
  readonly locked: boolean;
  abort(reason?: any): Promise<void>;
  close(): Promise<void>;
  getWriter(): WritableStreamDefaultWriter<W>;
}

/**
 * Obiekt konstruktora {@linkcode WritableStream}, służący do tworzenia
 * strumienia do zapisu z ujścia (sink), które opisuje, jak obsługiwać
 * zapisywane porcje.
 *
 * @category Streams
 */
declare var WritableStream: {
  readonly prototype: WritableStream;
  new <W = any>(
    underlyingSink?: UnderlyingSink<W>,
    strategy?: QueuingStrategy<W>,
  ): WritableStream<W>;
};

/**
 * Ten interfejs Streams API to kontroler, który pozwala sterować stanem
 * WritableStream. Przy tworzeniu WritableStream ujście (sink) dostaje
 * odpowiadającą mu instancję WritableStreamDefaultController do sterowania.
 *
 * @category Streams
 */
interface WritableStreamDefaultController {
  readonly signal: AbortSignal;
  error(e?: any): void;
}

/**
 * Obiekt konstruktora {@linkcode WritableStreamDefaultController}.
 *
 * Instancje są przekazywane do funkcji zwrotnych ujścia (sink) {@linkcode WritableStream},
 * a nie tworzone bezpośrednio, więc wywołanie konstruktora rzuca błąd.
 *
 * @category Streams
 */
declare var WritableStreamDefaultController: {
  readonly prototype: WritableStreamDefaultController;
  new (): never;
};

/**
 * Ten interfejs Streams API to obiekt zwracany przez
 * WritableStream.getWriter(); po utworzeniu blokuje zapisującego na
 * WritableStream, dzięki czemu żaden inny strumień nie może pisać do ujścia
 * (sink).
 *
 * @category Streams
 */
interface WritableStreamDefaultWriter<W = any> {
  readonly closed: Promise<void>;
  readonly desiredSize: number | null;
  readonly ready: Promise<void>;
  abort(reason?: any): Promise<void>;
  close(): Promise<void>;
  releaseLock(): void;
  write(chunk?: W): Promise<void>;
}

/**
 * Obiekt konstruktora {@linkcode WritableStreamDefaultWriter}, służący do
 * tworzenia zapisującego zablokowanego na podanym {@linkcode WritableStream}.
 * Zwykle uzyskuje się go raczej przez {@linkcode WritableStream.getWriter}.
 *
 * @category Streams
 */
declare var WritableStreamDefaultWriter: {
  readonly prototype: WritableStreamDefaultWriter;
  new <W = any>(stream: WritableStream<W>): WritableStreamDefaultWriter<W>;
};

/** @category Streams */
interface TransformStream<I = any, O = any> {
  readonly readable: ReadableStream<O>;
  readonly writable: WritableStream<I>;
}

/**
 * Obiekt konstruktora {@linkcode TransformStream}, służący do tworzenia
 * strumienia przekształcającego z obiektu przekształcającego (transformer),
 * który opisuje, jak porcje odczytane ze strony do zapisu są przekształcane,
 * zanim pojawią się po stronie do odczytu.
 *
 * @category Streams
 */
declare var TransformStream: {
  readonly prototype: TransformStream;
  new <I = any, O = any>(
    transformer?: Transformer<I, O>,
    writableStrategy?: QueuingStrategy<I>,
    readableStrategy?: QueuingStrategy<O>,
  ): TransformStream<I, O>;
};

/** @category Streams */
interface TransformStreamDefaultController<O = any> {
  readonly desiredSize: number | null;
  enqueue(chunk?: O): void;
  error(reason?: any): void;
  terminate(): void;
}

/**
 * Obiekt konstruktora {@linkcode TransformStreamDefaultController}.
 *
 * Instancje są przekazywane do funkcji zwrotnych obiektu przekształcającego
 * {@linkcode TransformStream}, a nie tworzone bezpośrednio, więc wywołanie
 * konstruktora rzuca błąd.
 *
 * @category Streams
 */
declare var TransformStreamDefaultController: {
  readonly prototype: TransformStreamDefaultController;
  new (): never;
};

/** @category Streams */
interface Transformer<I = any, O = any> {
  flush?: TransformerFlushCallback<O>;
  readableType?: undefined;
  start?: TransformerStartCallback<O>;
  transform?: TransformerTransformCallback<I, O>;
  cancel?: TransformerCancelCallback;
  writableType?: undefined;
}

/** @category Streams */
interface TransformerFlushCallback<O> {
  (controller: TransformStreamDefaultController<O>): void | PromiseLike<void>;
}

/** @category Streams */
interface TransformerStartCallback<O> {
  (controller: TransformStreamDefaultController<O>): any;
}

/** @category Streams */
interface TransformerTransformCallback<I, O> {
  (
    chunk: I,
    controller: TransformStreamDefaultController<O>,
  ): void | PromiseLike<void>;
}

/** @category Streams */
interface TransformerCancelCallback {
  (reason: any): void | PromiseLike<void>;
}

/** @category Streams */
interface GenericTransformStream {
  readonly readable: ReadableStream;
  readonly writable: WritableStream;
}

/** @category Events */
type MessageEventSource = Window | MessagePort;

/** @category Events */
interface MessageEventInit<T = any> extends EventInit {
  data?: T;
  lastEventId?: string;
  origin?: string;
  ports?: MessagePort[];
  source?: MessageEventSource | null;
}

/** @category Events */
interface MessageEvent<T = any> extends Event {
  /**
   * Zwraca dane wiadomości.
   */
  readonly data: T;
  /**
   * Zwraca pochodzenie (origin) wiadomości — dla zdarzeń server-sent events.
   */
  readonly origin: string;
  /**
   * Zwraca tekst identyfikatora ostatniego zdarzenia — dla zdarzeń server-sent
   * events.
   */
  readonly lastEventId: string;
  readonly source: MessageEventSource | null;
  /**
   * Zwraca przekazane porty.
   */
  readonly ports: ReadonlyArray<MessagePort>;
  /** @deprecated */
  initMessageEvent(
    type: string,
    bubbles?: boolean,
    cancelable?: boolean,
    data?: any,
    origin?: string,
    lastEventId?: string,
    source?: MessageEventSource | null,
    ports?: MessagePort[],
  ): void;
}

/**
 * Obiekt konstruktora {@linkcode MessageEvent}, służący do tworzenia zdarzenia
 * niosącego wiadomość, np. takich, jakie są wysyłane przy komunikacji przez
 * `BroadcastChannel`, `MessagePort` i `Worker`.
 *
 * @category Events
 */
declare var MessageEvent: {
  readonly prototype: MessageEvent;
  new <T>(type: string, eventInitDict?: MessageEventInit<T>): MessageEvent<T>;
};

/** @category Events */
type Transferable =
  | MessagePort
  | ArrayBuffer
  | ReadableStream
  | WritableStream
  | TransformStream;

/**
 * Opcje sterujące operacjami serializacji strukturalnej, takimi jak
 * `structuredClone(value, options)` i `MessagePort.postMessage(message, options)`.
 *
 * Opcjonalna tablica `transfer` wymienia obiekty {@link Transferable}, których
 * zasoby mają zostać przeniesione (przekazane) na stronę odbierającą, a nie
 * sklonowane. Po udanym przekazaniu:
 *
 * - `ArrayBuffer` — pierwotny bufor zostaje unieważniony (jego `byteLength`
 *   dostaje wartość `0`).
 * - `MessagePort` — port staje się bezużyteczny po stronie wysyłającej, a
 *   kolejne zdarzenia docierają już tylko do przekazanego portu u odbiorcy.
 *
 * Zasady poprawności:
 * - Każdy obiekt przekazywalny może wystąpić na liście `transfer` tylko raz.
 * - `MessagePort` nie może być na liście razem ze swoim portem z pary z tego
 *   samego `MessageChannel` w tej samej operacji przekazania.
 * - Powtórzone lub inne niepoprawne pozycje powodują rzucenie `DOMException`
 *   `DataCloneError`.
 *
 * Przekazywanie przyspiesza pracę z dużymi danymi binarnymi i pozwala przenosić
 * punkty końcowe komunikacji bez kopiowania.
 *
 * @example
 * ```ts
 * // Transferring an ArrayBuffer (zero-copy for large data)
 * const buffer = new ArrayBuffer(16);
 * const cloned = structuredClone(buffer, { transfer: [buffer] });
 *
 * // After transfer, the original buffer is neutered
 * console.log(buffer.byteLength); // 0
 * console.log(cloned.byteLength); // 16
 *
 * @category Platform
 */
interface StructuredSerializeOptions {
  /**
   * Lista obiektów przekazywalnych, których własność jest przenoszona zamiast
   * klonowania.
   */
  transfer?: Transferable[];
}

/**
 * Interfejs MessageChannel z Channel Messaging API pozwala utworzyć nowy kanał
 * wiadomości i wysyłać przez niego dane za pomocą jego dwóch właściwości
 * MessagePort.
 *
 * @category Messaging
 */
interface MessageChannel {
  readonly port1: MessagePort;
  readonly port2: MessagePort;
}

/**
 * Interfejs MessageChannel z Channel Messaging API pozwala utworzyć nowy kanał
 * wiadomości i wysyłać przez niego dane za pomocą jego dwóch właściwości
 * MessagePort.
 *
 * @category Messaging
 */
declare var MessageChannel: {
  readonly prototype: MessageChannel;
  new (): MessageChannel;
};

/** @category Messaging */
interface MessagePortEventMap {
  "message": MessageEvent;
  "messageerror": MessageEvent;
}

/**
 * Interfejs MessagePort z Channel Messaging API to jeden z dwóch portów
 * MessageChannel; pozwala wysyłać wiadomości z jednego portu i nasłuchiwać ich
 * nadejścia na drugim.
 *
 * @category Messaging
 */
interface MessagePort extends EventTarget {
  onmessage: ((this: MessagePort, ev: MessageEvent) => any) | null;
  onmessageerror: ((this: MessagePort, ev: MessageEvent) => any) | null;
  /**
   * Odłącza port, tak że przestaje być aktywny.
   */
  close(): void;
  /**
   * Wysyła wiadomość przez kanał. Obiekty wymienione w transfer są
   * przekazywane, a nie tylko klonowane, czyli przestają być używalne po
   * stronie wysyłającej.
   *
   * Rzuca DOMException "DataCloneError", jeśli transfer zawiera powtórzone
   * obiekty lub port, albo jeśli wiadomości nie da się sklonować.
   */
  postMessage(message: any, transfer: Transferable[]): void;
  postMessage(message: any, options?: StructuredSerializeOptions): void;
  /**
   * Zaczyna wysyłać wiadomości odebrane na porcie. Jest wywoływana niejawnie
   * przy przypisaniu wartości do `this.onmessage`.
   */
  start(): void;
  addEventListener<K extends keyof MessagePortEventMap>(
    type: K,
    listener: (this: MessagePort, ev: MessagePortEventMap[K]) => any,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof MessagePortEventMap>(
    type: K,
    listener: (this: MessagePort, ev: MessagePortEventMap[K]) => any,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

/**
 * Interfejs MessagePort z Channel Messaging API to jeden z dwóch portów
 * MessageChannel; pozwala wysyłać wiadomości z jednego portu i nasłuchiwać ich
 * nadejścia na drugim.
 *
 * @category Messaging
 */
declare var MessagePort: {
  readonly prototype: MessagePort;
  new (): never;
};

/**
 * Tworzy głęboką kopię podanej wartości algorytmem klonowania strukturalnego.
 *
 * W odróżnieniu od płytkiej kopii głęboka kopia nie zawiera tych samych odwołań
 * co obiekt źródłowy, więc jej właściwości można zmieniać bez wpływu na źródło.
 * Więcej: [MDN](https://developer.mozilla.org/en-US/docs/Glossary/Deep_copy).
 *
 * Rzuca `DataCloneError`, jeśli którejś części wartości wejściowej nie da się
 * zserializować.
 *
 * @example
 * ```ts
 * const object = { x: 0, y: 1 };
 *
 * const deepCopy = structuredClone(object);
 * deepCopy.x = 1;
 * console.log(deepCopy.x, object.x); // 1 0
 *
 * const shallowCopy = object;
 * shallowCopy.x = 1;
 * // shallowCopy.x is pointing to the same location in memory as object.x
 * console.log(shallowCopy.x, object.x); // 1 1
 * ```
 *
 * @category Platform
 */
declare function structuredClone<T = any>(
  value: T,
  options?: StructuredSerializeOptions,
): T;

/**
 * API do kompresji strumienia danych.
 *
 * @example
 * ```ts
 * await Deno.stdin.readable
 *   .pipeThrough(new CompressionStream("gzip"))
 *   .pipeTo(Deno.stdout.writable);
 * ```
 *
 * @category Streams
 */
interface CompressionStream extends GenericTransformStream {
  readonly readable: ReadableStream<Uint8Array<ArrayBuffer>>;
  readonly writable: WritableStream<BufferSource>;
}

/** @category Streams */
type CompressionFormat = "deflate" | "deflate-raw" | "gzip" | "brotli";

/**
 * API do kompresji strumienia danych.
 *
 * @example
 * ```ts
 * await Deno.stdin.readable
 *   .pipeThrough(new CompressionStream("gzip"))
 *   .pipeTo(Deno.stdout.writable);
 * ```
 *
 * @category Streams
 */
declare var CompressionStream: {
  readonly prototype: CompressionStream;
  /**
   * Tworzy nowy obiekt `CompressionStream`, który kompresuje strumień danych.
   *
   * Rzuca `TypeError`, jeśli format przekazany do konstruktora nie jest
   * obsługiwany.
   */
  new (format: CompressionFormat): CompressionStream;
};

/**
 * API do dekompresji strumienia danych.
 *
 * @example
 * ```ts
 * const input = await Deno.open("./file.txt.gz");
 * const output = await Deno.create("./file.txt");
 *
 * await input.readable
 *   .pipeThrough(new DecompressionStream("gzip"))
 *   .pipeTo(output.writable);
 * ```
 *
 * @category Streams
 */
interface DecompressionStream extends GenericTransformStream {
  readonly readable: ReadableStream<Uint8Array<ArrayBuffer>>;
  readonly writable: WritableStream<BufferSource>;
}

/**
 * API do dekompresji strumienia danych.
 *
 * @example
 * ```ts
 * const input = await Deno.open("./file.txt.gz");
 * const output = await Deno.create("./file.txt");
 *
 * await input.readable
 *   .pipeThrough(new DecompressionStream("gzip"))
 *   .pipeTo(output.writable);
 * ```
 *
 * @category Streams
 */
declare var DecompressionStream: {
  readonly prototype: DecompressionStream;
  /**
   * Tworzy nowy obiekt `DecompressionStream`, który dekompresuje strumień
   * danych.
   *
   * Rzuca `TypeError`, jeśli format przekazany do konstruktora nie jest
   * obsługiwany.
   */
  new (format: CompressionFormat): DecompressionStream;
};

/**
 * Zgłasza nieprzechwycony wyjątek. Działa podobnie jak synchroniczna wersja:
 * ```ts
 * setTimeout(() => { throw error; }, 0);
 * ```
 * Tego błędu nie da się przechwycić blokiem `try/catch`. Do zakresu globalnego
 * zostanie wysłane zdarzenie błędu. Wypisaniu błędu na konsolę można zapobiec
 * przez `Event.prototype.preventDefault()`:
 * ```ts
 * addEventListener("error", (event) => {
 *   event.preventDefault();
 * });
 * reportError(new Error("foo")); // Will not be reported.
 * ```
 * W Deno ten błąd zakończy proces, jeśli nie zostanie przechwycony jak wyżej.
 *
 * @category Platform
 */
declare function reportError(
  error: any,
): void;

/** @category Platform */
type PredefinedColorSpace = "srgb" | "display-p3";

/** @category Platform */
type ImageDataArray =
  | Uint8ClampedArray<ArrayBuffer>
  | Float16Array<ArrayBuffer>;

/** @category Platform */
type ImageDataPixelFormat = "rgba-unorm8" | "rgba-float16";

/** @category Platform */
interface ImageDataSettings {
  readonly colorSpace?: PredefinedColorSpace;
  readonly pixelFormat?: ImageDataPixelFormat;
}

/** @category Platform */
interface ImageData {
  readonly width: number;
  readonly height: number;
  readonly data: ImageDataArray;
  readonly pixelFormat: ImageDataPixelFormat;
  readonly colorSpace: PredefinedColorSpace;
}

/**
 * Obiekt konstruktora {@linkcode ImageData}, służący do tworzenia obiektu z
 * surowymi danymi pikseli prostokątnego obszaru obrazu — wypełnionego zerami
 * dla podanych wymiarów albo opartego na istniejącej tablicy pikseli.
 *
 * @category Platform
 */
declare var ImageData: {
  readonly prototype: ImageData;
  new (sw: number, sh: number, settings?: ImageDataSettings): ImageData;
  new (
    data: ImageDataArray,
    sw: number,
    sh?: number,
    settings?: ImageDataSettings,
  ): ImageData;
};

/** @category Platform */
interface WebTransportCloseInfo {
  closeCode?: number;
  reason?: string;
}

/** @category Platform */
interface WebTransportErrorOptions {
  source?: WebTransportErrorSource;
  streamErrorCode?: number | null;
}

/** @category Platform */
interface WebTransportHash {
  algorithm?: string;
  value?: BufferSource;
}

/** @category Platform */
interface WebTransportOptions {
  allowPooling?: boolean;
  congestionControl?: WebTransportCongestionControl;
  requireUnreliable?: boolean;
  serverCertificateHashes?: WebTransportHash[];
}

/** @category Platform */
interface WebTransportSendStreamOptions {
  sendGroup?: WebTransportSendGroup;
  sendOrder?: number;
  waitUntilAvailable?: boolean;
}

/**
 * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransport)
 * @category Platform
 */
interface WebTransport {
  /** [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransport/closed) */
  readonly closed: Promise<WebTransportCloseInfo>;
  /** [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransport/datagrams) */
  readonly datagrams: WebTransportDatagramDuplexStream;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransport/incomingBidirectionalStreams)
   */
  readonly incomingBidirectionalStreams: ReadableStream<
    WebTransportBidirectionalStream
  >;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransport/incomingUnidirectionalStreams)
   */
  readonly incomingUnidirectionalStreams: ReadableStream<
    WebTransportReceiveStream
  >;
  /** [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransport/ready) */
  readonly ready: Promise<void>;
  /** [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransport/close) */
  close(closeInfo?: WebTransportCloseInfo): void;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransport/createBidirectionalStream)
   */
  createBidirectionalStream(
    options?: WebTransportSendStreamOptions,
  ): Promise<WebTransportBidirectionalStream>;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransport/createUnidirectionalStream)
   */
  createUnidirectionalStream(
    options?: WebTransportSendStreamOptions,
  ): Promise<WebTransportSendStream>;
  /** [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransport/createSendGroup) */
  createSendGroup(): WebTransportSendGroup;
}

/**
 * Obiekt konstruktora {@linkcode WebTransport}, służący do otwarcia nowej sesji
 * WebTransport z serwerem pod podanym `url`.
 *
 * @category Platform
 */
declare var WebTransport: {
  prototype: WebTransport;
  new (url: string | URL, options?: WebTransportOptions): WebTransport;
};

/**
 * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportBidirectionalStream)
 * @category Platform
 */
interface WebTransportBidirectionalStream {
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportBidirectionalStream/readable)
   */
  readonly readable: WebTransportReceiveStream;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportBidirectionalStream/writable)
   */
  readonly writable: WebTransportSendStream;
}

/**
 * Obiekt konstruktora {@linkcode WebTransportBidirectionalStream}.
 *
 * Instancje uzyskuje się z sesji {@linkcode WebTransport}, a nie przez
 * bezpośrednie tworzenie.
 *
 * @category Platform
 */
declare var WebTransportBidirectionalStream: {
  prototype: WebTransportBidirectionalStream;
  new (): WebTransportBidirectionalStream;
};

/**
 * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportDatagramDuplexStream)
 * @category Platform
 */
interface WebTransportDatagramDuplexStream {
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportDatagramDuplexStream/incomingHighWaterMark)
   */
  incomingHighWaterMark: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportDatagramDuplexStream/incomingMaxAge)
   */
  incomingMaxAge: number | null;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportDatagramDuplexStream/maxDatagramSize)
   */
  readonly maxDatagramSize: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportDatagramDuplexStream/outgoingHighWaterMark)
   */
  outgoingHighWaterMark: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportDatagramDuplexStream/outgoingMaxAge)
   */
  outgoingMaxAge: number | null;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportDatagramDuplexStream/readable)
   */
  readonly readable: WebTransportReceiveStream;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportDatagramDuplexStream/writable)
   */
  readonly writable: WebTransportSendStream;
}

/**
 * Obiekt konstruktora {@linkcode WebTransportDatagramDuplexStream}.
 *
 * Dwukierunkowy strumień datagramów uzyskuje się z {@linkcode WebTransport.datagrams},
 * a nie przez bezpośrednie tworzenie.
 *
 * @category Platform
 */
declare var WebTransportDatagramDuplexStream: {
  prototype: WebTransportDatagramDuplexStream;
  new (): WebTransportDatagramDuplexStream;
};

/**
 * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportSendStream)
 * @category Platform
 */
interface WebTransportSendStream extends WritableStream<Uint8Array> {
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportSendStream/sendOrder)
   */
  sendOrder: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportSendStream/sendGroup)
   */
  sendGroup?: WebTransportSendGroup;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportSendStream/getStats)
   */
  getStats(): Promise<WebTransportSendStreamStats>;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportSendStream/getWriter)
   */
  getWriter(): WebTransportWriter;
}

/**
 * Obiekt konstruktora {@linkcode WebTransportSendStream}.
 *
 * Instancje uzyskuje się z sesji {@linkcode WebTransport}, a nie przez
 * bezpośrednie tworzenie.
 *
 * @category Platform
 */
declare var WebTransportSendStream: {
  prototype: WebTransportSendStream;
  new (): WebTransportSendStream;
};

/** @category Platform */
interface WebTransportSendStreamStats {
  bytesWritten: number;
  bytesSent: number;
  bytesAcknowledged: number;
}

/**
 * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportWriter)
 * @category Platform
 */
interface WebTransportWriter extends WritableStreamDefaultWriter<Uint8Array> {
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportWriter/atomicWrite)
   */
  atomicWrite(chunk: any): Promise<undefined>;
}

/**
 * Obiekt konstruktora {@linkcode WebTransportWriter}.
 *
 * Instancje uzyskuje się z {@linkcode WebTransportSendStream}, a nie przez
 * bezpośrednie tworzenie.
 *
 * @category Platform
 */
declare var WebTransportWriter: {
  prototype: WebTransportWriter;
  new (): WebTransportWriter;
};

/**
 * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportReceiveStream)
 * @category Platform
 */
interface WebTransportReceiveStream extends ReadableStream<Uint8Array> {
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportReceiveStream/getStats)
   */
  getStats(): Promise<WebTransportReceiveStreamStats>;
}

/**
 * Obiekt konstruktora {@linkcode WebTransportReceiveStream}.
 *
 * Instancje uzyskuje się z sesji {@linkcode WebTransport}, a nie przez
 * bezpośrednie tworzenie.
 *
 * @category Platform
 */
declare var WebTransportReceiveStream: {
  prototype: WebTransportReceiveStream;
  new (): WebTransportReceiveStream;
};

/** @category Platform */
interface WebTransportReceiveStreamStats {
  bytesReceived: number;
  bytesRead: number;
}

/**
 * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportSendGroup)
 * @category Platform
 */
interface WebTransportSendGroup {
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportSendGroup/getStats)
   */
  getStats(): Promise<WebTransportSendStreamStats>;
}

/**
 * Obiekt konstruktora {@linkcode WebTransportSendGroup}.
 *
 * Instancje uzyskuje się z sesji {@linkcode WebTransport}, a nie przez
 * bezpośrednie tworzenie.
 *
 * @category Platform
 */
declare var WebTransportSendGroup: {
  prototype: WebTransportSendGroup;
  new (): WebTransportSendGroup;
};

/**
 * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportError)
 * @category Platform
 */
interface WebTransportError extends DOMException {
  /** [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportError/source) */
  readonly source: WebTransportErrorSource;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/WebTransportError/streamErrorCode)
   */
  readonly streamErrorCode: number | null;
}

/**
 * Obiekt konstruktora {@linkcode WebTransportError}, służący do tworzenia błędu
 * opisującego awarię sesji {@linkcode WebTransport} albo jednego z jej
 * strumieni.
 *
 * @category Platform
 */
declare var WebTransportError: {
  prototype: WebTransportError;
  new (message?: string, options?: WebTransportErrorOptions): WebTransportError;
};

/** @category Platform */
type WebTransportCongestionControl = "default" | "low-latency" | "throughput";

/** @category Platform */
type WebTransportErrorSource = "session" | "stream";

/**
 * @category Geometry Interfaces Module API
 * @experimental
 */
interface DOMMatrix2DInit {
  a?: number;
  b?: number;
  c?: number;
  d?: number;
  e?: number;
  f?: number;
  m11?: number;
  m12?: number;
  m21?: number;
  m22?: number;
  m41?: number;
  m42?: number;
}

/**
 * @category Geometry Interfaces Module API
 * @experimental
 */
interface DOMMatrixInit extends DOMMatrix2DInit {
  is2D?: boolean;
  m13?: number;
  m14?: number;
  m23?: number;
  m24?: number;
  m31?: number;
  m32?: number;
  m33?: number;
  m34?: number;
  m43?: number;
  m44?: number;
}

/**
 * Interfejs **`DOMMatrix`** to macierz 4×4, nadająca się do operacji 2D i 3D,
 * m.in. obrotu i przesunięcia. To zmienna (mutable) wersja interfejsu
 * DOMMatrixReadOnly. Interfejs jest dostępny w wątkach roboczych (web workers).
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix)
 *
 * ```
 * | m11 m21 m31 m41 |
 * | m12 m22 m32 m42 |
 * | m13 m23 m33 m43 |
 * | m14 m24 m34 m44 |
 * ```
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
interface DOMMatrix extends DOMMatrixReadOnly {
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  a: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  b: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  c: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  d: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  e: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  f: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m11: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m12: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m13: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m14: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m21: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m22: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m23: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m24: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m31: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m32: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m33: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m34: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m41: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m42: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m43: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix#instance_properties)
   */
  m44: number;
  /**
   * Metoda **`invertSelf()`** interfejsu DOMMatrix odwraca pierwotną macierz.
   * Jeśli macierzy nie da się odwrócić, wszystkie składowe nowej macierzy
   * dostają wartość NaN, a jej właściwość is2D wartość false.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/invertSelf)
   */
  invertSelf(): DOMMatrix;
  /**
   * Metoda **`multiplySelf()`** interfejsu DOMMatrix mnoży macierz przez
   * parametr otherMatrix, obliczając iloczyn macierzy pierwotnej i podanej:
   * A⋅B. Jeśli nie podano macierzy jako mnożnika, macierz jest mnożona przez
   * macierz, w której każdy element to 0 poza prawym dolnym rogiem i elementem
   * tuż nad nim po lewej: m33 i m34. Mają one domyślną wartość 1.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/multiplySelf)
   */
  multiplySelf(other?: DOMMatrixInit): DOMMatrix;
  /**
   * Metoda **`preMultiplySelf()`** interfejsu DOMMatrix zmienia macierz, mnożąc
   * ją lewostronnie przez podaną DOMMatrix. Odpowiada to iloczynowi B⋅A, gdzie
   * A to macierz źródłowa, a B to macierz podana metodzie. Jeśli nie podano
   * macierzy jako mnożnika, macierz jest mnożona przez macierz, w której każdy
   * element to 0 poza prawym dolnym rogiem i elementem tuż nad nim po lewej:
   * m33 i m34. Mają one domyślną wartość 1.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/preMultiplySelf)
   */
  preMultiplySelf(other?: DOMMatrixInit): DOMMatrix;
  /**
   * Metoda **`rotateAxisAngleSelf()`** interfejsu DOMMatrix to metoda
   * przekształcenia, która obraca macierz źródłową o podany wektor i kąt i
   * zwraca zmienioną macierz.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/rotateAxisAngleSelf)
   */
  rotateAxisAngleSelf(
    x?: number,
    y?: number,
    z?: number,
    angle?: number,
  ): DOMMatrix;
  /**
   * Metoda **`rotateFromVectorSelf()`** interfejsu DOMMatrix to zmieniająca
   * macierz metoda przekształcenia, która obraca macierz o kąt między podanym
   * wektorem a (1, 0). Kąt obrotu to kąt między wektorem (1,0)T a (x,y)T
   * mierzony zgodnie z ruchem wskazówek zegara, czyli (+/-)arctan(y/x). Jeśli x
   * i y są oba równe 0, kąt przyjmuje się jako 0, a macierz się nie zmienia.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/rotateFromVectorSelf)
   */
  rotateFromVectorSelf(x?: number, y?: number): DOMMatrix;
  /**
   * Metoda **`rotateSelf()`** interfejsu DOMMatrix to zmieniająca macierz
   * metoda przekształcenia. Obraca macierz źródłową wokół każdej z jej osi o
   * podaną liczbę stopni i zwraca obróconą macierz.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/rotateSelf)
   */
  rotateSelf(rotX?: number, rotY?: number, rotZ?: number): DOMMatrix;
  /**
   * Metoda **`scale3dSelf()`** interfejsu DOMMatrix to zmieniająca macierz
   * metoda przekształcenia, która stosuje podany współczynnik skali do
   * wszystkich trzech osi, ze środkiem w podanym punkcie początkowym (domyślnie
   * (0, 0, 0)), i zwraca macierz przeskalowaną w 3D.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/scale3dSelf)
   */
  scale3dSelf(
    scale?: number,
    originX?: number,
    originY?: number,
    originZ?: number,
  ): DOMMatrix;
  /**
   * Metoda **`scaleSelf()`** interfejsu DOMMatrix to zmieniająca macierz metoda
   * przekształcenia, która stosuje podany współczynnik skali ze środkiem w
   * podanym punkcie początkowym (domyślnie (0, 0)) i zwraca przeskalowaną
   * macierz.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/scaleSelf)
   */
  scaleSelf(
    scaleX?: number,
    scaleY?: number,
    scaleZ?: number,
    originX?: number,
    originY?: number,
    originZ?: number,
  ): DOMMatrix;
  /**
   * Metoda **`setMatrixValue()`** interfejsu DOMMatrix zastępuje zawartość
   * macierzy macierzą opisaną podanym przekształceniem lub przekształceniami i
   * zwraca samą siebie.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/setMatrixValue)
   */
  setMatrixValue(transformList: string): DOMMatrix;
  /**
   * Metoda **`skewXSelf()`** interfejsu DOMMatrix to zmieniająca macierz metoda
   * przekształcenia. Pochyla macierz źródłową, stosując podane pochylenie
   * wzdłuż osi X, i zwraca pochyloną macierz.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/skewXSelf)
   */
  skewXSelf(sx?: number): DOMMatrix;
  /**
   * Metoda **`skewYSelf()`** interfejsu DOMMatrix to zmieniająca macierz metoda
   * przekształcenia. Pochyla macierz źródłową, stosując podane pochylenie
   * wzdłuż osi Y, i zwraca pochyloną macierz.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/skewYSelf)
   */
  skewYSelf(sy?: number): DOMMatrix;
  /**
   * Metoda **`translateSelf()`** interfejsu DOMMatrix to zmieniająca macierz
   * metoda przekształcenia. Stosuje podane wektory i zwraca zmienioną macierz.
   * Domyślny wektor to [0, 0, 0].
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/translateSelf)
   */
  translateSelf(tx?: number, ty?: number, tz?: number): DOMMatrix;
}

/**
 * Interfejs **`DOMMatrix`** to macierz 4×4, nadająca się do operacji 2D i 3D,
 * m.in. obrotu i przesunięcia. To zmienna (mutable) wersja interfejsu
 * DOMMatrixReadOnly. Interfejs jest dostępny w wątkach roboczych (web workers).
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix)
 *
 * ```
 * | m11 m21 m31 m41 |
 * | m12 m22 m32 m42 |
 * | m13 m23 m33 m43 |
 * | m14 m24 m34 m44 |
 * ```
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
declare var DOMMatrix: {
  prototype: DOMMatrix;
  new (init?: string | number[]): DOMMatrix;
  /**
   * Statyczna metoda **`fromFloat32Array()`** interfejsu DOMMatrix tworzy nowy
   * obiekt DOMMatrix z tablicy liczb zmiennoprzecinkowych pojedynczej precyzji
   * (32-bitowych).
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/fromFloat32Array_static)
   */
  fromFloat32Array(array32: Float32Array<ArrayBuffer>): DOMMatrix;
  /**
   * Statyczna metoda **`fromFloat64Array()`** interfejsu DOMMatrix tworzy nowy
   * obiekt DOMMatrix z tablicy liczb zmiennoprzecinkowych podwójnej precyzji
   * (64-bitowych).
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/fromFloat64Array_static)
   */
  fromFloat64Array(array64: Float64Array<ArrayBuffer>): DOMMatrix;
  /**
   * Statyczna metoda **`fromMatrix()`** interfejsu DOMMatrix tworzy nowy obiekt
   * DOMMatrix z istniejącej macierzy albo z obiektu, który podaje wartości jej
   * właściwości.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrix/fromMatrix_static)
   */
  fromMatrix(other?: DOMMatrixInit): DOMMatrix;
};

/**
 * Interfejs **`DOMMatrixReadOnly`** to macierz 4×4 tylko do odczytu, nadająca
 * się do operacji 2D i 3D. Interfejs DOMMatrix — oparty na DOMMatrixReadOnly —
 * dodaje możliwość zmian, czyli pozwala zmieniać macierz po jej utworzeniu.
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly)
 *
 * ```
 * | m11 m21 m31 m41 |
 * | m12 m22 m32 m42 |
 * | m13 m23 m33 m43 |
 * | m14 m24 m34 m44 |
 * ```
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
interface DOMMatrixReadOnly {
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly a: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly b: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly c: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly d: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly e: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly f: number;
  /**
   * Właściwość tylko do odczytu **`is2D`** interfejsu DOMMatrixReadOnly to
   * flaga logiczna, która ma wartość true, gdy macierz jest 2D. Jest true,
   * jeśli macierz zainicjowano jako macierz 2D i stosowano do niej tylko
   * przekształcenia 2D. W przeciwnym razie macierz jest określona w 3D, a is2D
   * ma wartość false.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/is2D)
   */
  readonly is2D: boolean;
  /**
   * Właściwość tylko do odczytu **`isIdentity`** interfejsu DOMMatrixReadOnly
   * to wartość logiczna równa true, jeśli macierz jest macierzą jednostkową.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/isIdentity)
   */
  readonly isIdentity: boolean;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m11: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m12: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m13: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m14: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m21: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m22: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m23: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m24: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m31: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m32: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m33: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m34: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m41: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m42: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m43: number;
  /**
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly#instance_properties)
   */
  readonly m44: number;
  /**
   * Metoda **`flipX()`** interfejsu DOMMatrixReadOnly tworzy nową macierz,
   * będącą wynikiem odbicia pierwotnej macierzy względem osi x. Odpowiada to
   * pomnożeniu macierzy przez DOMMatrix(-1, 0, 0, 1, 0, 0). Pierwotna macierz
   * się nie zmienia.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/flipX)
   */
  flipX(): DOMMatrix;
  /**
   * Metoda **`flipY()`** interfejsu DOMMatrixReadOnly tworzy nową macierz,
   * będącą wynikiem odbicia pierwotnej macierzy względem osi y. Odpowiada to
   * pomnożeniu macierzy przez DOMMatrix(1, 0, 0, -1, 0, 0). Pierwotna macierz
   * się nie zmienia.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/flipY)
   */
  flipY(): DOMMatrix;
  /**
   * Metoda **`inverse()`** interfejsu DOMMatrixReadOnly tworzy nową macierz,
   * odwrotną do pierwotnej. Jeśli macierzy nie da się odwrócić, wszystkie
   * składowe nowej macierzy dostają wartość NaN, a jej właściwość is2D wartość
   * false. Pierwotna macierz się nie zmienia.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/inverse)
   */
  inverse(): DOMMatrix;
  /**
   * Metoda **`multiply()`** interfejsu DOMMatrixReadOnly tworzy i zwraca nową
   * macierz, będącą iloczynem macierzy i parametru otherMatrix. Jeśli pominięto
   * otherMatrix, macierz jest mnożona przez macierz, w której każdy element to
   * 0 poza prawym dolnym rogiem i elementem tuż nad nim po lewej: m33 i m34.
   * Mają one domyślną wartość 1. Pierwotna macierz się nie zmienia.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/multiply)
   */
  multiply(other?: DOMMatrixInit): DOMMatrix;
  /**
   * Metoda **`rotate()`** interfejsu DOMMatrixReadOnly zwraca nową DOMMatrix,
   * powstałą przez obrót macierzy źródłowej wokół każdej z jej osi o podaną
   * liczbę stopni. Pierwotna macierz się nie zmienia.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/rotate)
   */
  rotate(rotX?: number, rotY?: number, rotZ?: number): DOMMatrix;
  /**
   * Metoda **`rotateAxisAngle()`** interfejsu DOMMatrixReadOnly zwraca nową
   * DOMMatrix, powstałą przez obrót macierzy źródłowej o podany wektor i kąt.
   * Pierwotna macierz się nie zmienia.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/rotateAxisAngle)
   */
  rotateAxisAngle(
    x?: number,
    y?: number,
    z?: number,
    angle?: number,
  ): DOMMatrix;
  /**
   * Metoda **`rotateFromVector()`** interfejsu DOMMatrixReadOnly zwraca nową
   * DOMMatrix, powstałą przez obrót macierzy źródłowej o kąt między podanym
   * wektorem a (1, 0). Kąt obrotu to kąt między wektorem (1,0)T a (x,y)T
   * mierzony zgodnie z ruchem wskazówek zegara, czyli (+/-)arctan(y/x). Jeśli x
   * i y są oba równe 0, kąt przyjmuje się jako 0. Pierwotna macierz się nie
   * zmienia.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/rotateFromVector)
   */
  rotateFromVector(x?: number, y?: number): DOMMatrix;
  /**
   * Metoda **`scale()`** interfejsu DOMMatrixReadOnly tworzy nową macierz,
   * będącą wynikiem zastosowania do pierwotnej macierzy przekształcenia skali.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/scale)
   */
  scale(
    scaleX?: number,
    scaleY?: number,
    scaleZ?: number,
    originX?: number,
    originY?: number,
    originZ?: number,
  ): DOMMatrix;
  /**
   * Metoda **`scale3d()`** interfejsu DOMMatrixReadOnly tworzy nową macierz,
   * będącą wynikiem zastosowania do macierzy przekształcenia skali 3D. Zwraca
   * nową DOMMatrix, powstałą przez przeskalowanie źródłowej macierzy 3D podanym
   * współczynnikiem ze środkiem w punkcie podanym parametrami origin (domyślnie
   * (0, 0, 0)). Pierwotna macierz się nie zmienia.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/scale3d)
   */
  scale3d(
    scale?: number,
    originX?: number,
    originY?: number,
    originZ?: number,
  ): DOMMatrix;
  /** @deprecated */
  scaleNonUniform(scaleX?: number, scaleY?: number): DOMMatrix;
  /**
   * Metoda **`skewX()`** interfejsu DOMMatrixReadOnly zwraca nową DOMMatrix,
   * powstałą przez zastosowanie do macierzy źródłowej podanego pochylenia
   * wzdłuż jej osi x. Pierwotna macierz się nie zmienia.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/skewX)
   */
  skewX(sx?: number): DOMMatrix;
  /**
   * Metoda **`skewY()`** interfejsu DOMMatrixReadOnly zwraca nową DOMMatrix,
   * powstałą przez zastosowanie do macierzy źródłowej podanego pochylenia
   * wzdłuż jej osi y. Pierwotna macierz się nie zmienia.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/skewY)
   */
  skewY(sy?: number): DOMMatrix;
  /**
   * Metoda **`toFloat32Array()`** interfejsu DOMMatrixReadOnly zwraca nową
   * tablicę Float32Array ze wszystkimi 16 elementami macierzy (m11, m12, m13,
   * m14, m21, m22, m23, m24, m31, m32, m33, m34, m41, m42, m43, m44). Elementy
   * są zapisywane w tablicy jako liczby zmiennoprzecinkowe pojedynczej precyzji
   * w kolejności kolumnowej (column-major, „colex”). (Czyli w dół pierwszej
   * kolumny od góry do dołu, potem druga kolumna itd.)
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/toFloat32Array)
   */
  toFloat32Array(): Float32Array<ArrayBuffer>;
  /**
   * Metoda **`toFloat64Array()`** interfejsu DOMMatrixReadOnly zwraca nową
   * tablicę Float64Array ze wszystkimi 16 elementami macierzy (m11, m12, m13,
   * m14, m21, m22, m23, m24, m31, m32, m33, m34, m41, m42, m43, m44). Elementy
   * są zapisywane w tablicy jako liczby zmiennoprzecinkowe podwójnej precyzji w
   * kolejności kolumnowej (column-major, „colex”). (Czyli w dół pierwszej
   * kolumny od góry do dołu, potem druga kolumna itd.)
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/toFloat64Array)
   */
  toFloat64Array(): Float64Array<ArrayBuffer>;
  /**
   * Metoda **`toJSON()`** interfejsu DOMMatrixReadOnly tworzy i zwraca obiekt
   * JSON. Obiekt zawiera elementy macierzy 2D od a do f, 16 elementów macierzy
   * 3D 4X4, m[1-4][1-4], logiczną właściwość is2D i logiczną właściwość
   * isIdentity.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/toJSON)
   */
  toJSON(): any;
  /**
   * Metoda **`transformPoint`** interfejsu DOMMatrixReadOnly tworzy nowy obiekt
   * DOMPoint, przekształcając podany punkt macierzą. Ani macierz, ani pierwotny
   * punkt się nie zmieniają.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/transformPoint)
   */
  transformPoint(point?: DOMPointInit): DOMPoint;
  /**
   * Metoda **`translate()`** interfejsu DOMMatrixReadOnly tworzy nową macierz,
   * będącą wynikiem zastosowania do pierwotnej macierzy przesunięcia.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/translate)
   */
  translate(tx?: number, ty?: number, tz?: number): DOMMatrix;
  toString(): string;
}

/**
 * Interfejs **`DOMMatrixReadOnly`** to macierz 4×4 tylko do odczytu, nadająca
 * się do operacji 2D i 3D. Interfejs DOMMatrix — oparty na DOMMatrixReadOnly —
 * dodaje możliwość zmian, czyli pozwala zmieniać macierz po jej utworzeniu.
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly)
 *
 * ```
 * | m11 m21 m31 m41 |
 * | m12 m22 m32 m42 |
 * | m13 m23 m33 m43 |
 * | m14 m24 m34 m44 |
 * ```
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
declare var DOMMatrixReadOnly: {
  prototype: DOMMatrixReadOnly;
  new (init?: string | number[]): DOMMatrixReadOnly;
  /**
   * Statyczna metoda **`fromFloat32Array()`** interfejsu DOMMatrixReadOnly
   * tworzy nowy obiekt DOMMatrixReadOnly z tablicy liczb zmiennoprzecinkowych
   * pojedynczej precyzji (32-bitowych).
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/fromFloat32Array_static)
   */
  fromFloat32Array(array32: Float32Array<ArrayBuffer>): DOMMatrixReadOnly;
  /**
   * Statyczna metoda **`fromFloat64Array()`** interfejsu DOMMatrixReadOnly
   * tworzy nowy obiekt DOMMatrixReadOnly z tablicy liczb zmiennoprzecinkowych
   * podwójnej precyzji (64-bitowych).
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/fromFloat64Array_static)
   */
  fromFloat64Array(array64: Float64Array<ArrayBuffer>): DOMMatrixReadOnly;
  /**
   * Statyczna metoda **`fromMatrix()`** interfejsu DOMMatrixReadOnly tworzy
   * nowy obiekt DOMMatrixReadOnly z istniejącej macierzy albo z obiektu, który
   * podaje wartości jej właściwości.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMMatrixReadOnly/fromMatrix_static)
   */
  fromMatrix(other?: DOMMatrixInit): DOMMatrixReadOnly;
};

/**
 * @category Geometry Interfaces Module API
 * @experimental
 */
interface DOMPointInit {
  w?: number;
  x?: number;
  y?: number;
  z?: number;
}

/**
 * Obiekt **`DOMPoint`** to punkt 2D lub 3D w układzie współrzędnych; zawiera
 * współrzędne w maksymalnie trzech wymiarach oraz opcjonalną wartość
 * perspektywy. DOMPoint opiera się na DOMPointReadOnly, ale pozwala zmieniać
 * wartości swoich właściwości.
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMPoint)
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
interface DOMPoint extends DOMPointReadOnly {
  /**
   * Właściwość **`w`** interfejsu DOMPoint przechowuje wartość perspektywy w
   * punktu w przestrzeni.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMPoint/w)
   */
  w: number;
  /**
   * Właściwość **`x`** interfejsu DOMPoint przechowuje współrzędną poziomą x
   * punktu w przestrzeni.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMPoint/x)
   */
  x: number;
  /**
   * Właściwość **`y`** interfejsu DOMPoint przechowuje współrzędną pionową y
   * punktu w przestrzeni.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMPoint/y)
   */
  y: number;
  /**
   * Właściwość **`z`** interfejsu DOMPoint określa współrzędną głębokości
   * punktu w przestrzeni.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMPoint/z)
   */
  z: number;
}

/**
 * Obiekt **`DOMPoint`** to punkt 2D lub 3D w układzie współrzędnych; zawiera
 * współrzędne w maksymalnie trzech wymiarach oraz opcjonalną wartość
 * perspektywy. DOMPoint opiera się na DOMPointReadOnly, ale pozwala zmieniać
 * wartości swoich właściwości.
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMPoint)
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
declare var DOMPoint: {
  prototype: DOMPoint;
  new (x?: number, y?: number, z?: number, w?: number): DOMPoint;
  /**
   * Statyczna metoda **`fromPoint()`** interfejsu DOMPoint tworzy i zwraca
   * nowy, zmienny obiekt DOMPoint z podanego punktu źródłowego.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMPoint/fromPoint_static)
   */
  fromPoint(other?: DOMPointInit): DOMPoint;
};

/**
 * Interfejs **`DOMPointReadOnly`** określa pola współrzędnych i perspektywy,
 * których DOMPoint używa do opisu punktu 2D lub 3D w układzie współrzędnych.
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMPointReadOnly)
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
interface DOMPointReadOnly {
  /**
   * Właściwość **`w`** interfejsu DOMPointReadOnly przechowuje wartość
   * perspektywy w punktu tylko do odczytu w przestrzeni.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMPointReadOnly/w)
   */
  readonly w: number;
  /**
   * Właściwość **`x`** interfejsu DOMPointReadOnly przechowuje współrzędną
   * poziomą x punktu tylko do odczytu w przestrzeni. W tej wersji obiektu
   * DOMPoint tylko do odczytu kod JavaScript nie może zmienić tej właściwości.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMPointReadOnly/x)
   */
  readonly x: number;
  /**
   * Właściwość **`y`** interfejsu DOMPointReadOnly przechowuje współrzędną
   * pionową y punktu tylko do odczytu w przestrzeni.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMPointReadOnly/y)
   */
  readonly y: number;
  /**
   * Właściwość **`z`** interfejsu DOMPointReadOnly przechowuje współrzędną
   * głębokości z punktu tylko do odczytu w przestrzeni.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMPointReadOnly/z)
   */
  readonly z: number;
  /**
   * Metoda **`matrixTransform()`** interfejsu DOMPointReadOnly stosuje do
   * obiektu DOMPointReadOnly przekształcenie macierzowe podane jako obiekt,
   * tworząc i zwracając nowy obiekt DOMPointReadOnly. Ani macierz, ani punkt
   * się nie zmieniają.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMPointReadOnly/matrixTransform)
   */
  matrixTransform(matrix?: DOMMatrixInit): DOMPoint;
  /**
   * Metoda **`toJSON()`** interfejsu DOMPointReadOnly zwraca obiekt z postacią
   * JSON obiektu punktu.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMPointReadOnly/toJSON)
   */
  toJSON(): any;
}

/**
 * Interfejs **`DOMPointReadOnly`** określa pola współrzędnych i perspektywy,
 * których DOMPoint używa do opisu punktu 2D lub 3D w układzie współrzędnych.
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMPointReadOnly)
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
declare var DOMPointReadOnly: {
  prototype: DOMPointReadOnly;
  new (x?: number, y?: number, z?: number, w?: number): DOMPointReadOnly;
  /**
   * Statyczna metoda **`fromPoint()`** interfejsu DOMPointReadOnly tworzy i
   * zwraca nowy obiekt DOMPointReadOnly z podanego punktu źródłowego.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMPointReadOnly/fromPoint_static)
   */
  fromPoint(other?: DOMPointInit): DOMPointReadOnly;
};

/**
 * @category Geometry Interfaces Module API
 * @experimental
 */
interface DOMQuadInit {
  p1?: DOMPointInit;
  p2?: DOMPointInit;
  p3?: DOMPointInit;
  p4?: DOMPointInit;
}

/**
 * **`DOMQuad`** to zbiór czterech obiektów DOMPoint wyznaczających narożniki
 * dowolnego czworokąta. Zwracanie obiektów DOMQuad pozwala getBoxQuads()
 * podawać dokładne informacje nawet przy dowolnych przekształceniach 2D lub 3D.
 * Ma wygodny atrybut bounds, zwracający DOMRectReadOnly w przypadkach, gdy
 * potrzebny jest tylko prostokąt ograniczający równoległy do osi.
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMQuad)
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
interface DOMQuad {
  /**
   * Właściwość **`p1`** interfejsu DOMQuad przechowuje obiekt DOMPoint, który
   * jest jednym z czterech narożników DOMQuad. Przy tworzeniu przez
   * DOMQuad.fromRect() to punkt (x, y).
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMQuad/p1)
   */
  readonly p1: DOMPoint;
  /**
   * Właściwość **`p2`** interfejsu DOMQuad przechowuje obiekt DOMPoint, który
   * jest jednym z czterech narożników DOMQuad. Przy tworzeniu przez
   * DOMQuad.fromRect() to punkt (x + width, y).
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMQuad/p2)
   */
  readonly p2: DOMPoint;
  /**
   * Właściwość **`p3`** interfejsu DOMQuad przechowuje obiekt DOMPoint, który
   * jest jednym z czterech narożników DOMQuad. Przy tworzeniu przez
   * DOMQuad.fromRect() to punkt (x + width, y + height).
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMQuad/p3)
   */
  readonly p3: DOMPoint;
  /**
   * Właściwość **`p4`** interfejsu DOMQuad przechowuje obiekt DOMPoint, który
   * jest jednym z czterech narożników DOMQuad. Przy tworzeniu przez
   * DOMQuad.fromRect() to punkt (x, y + height).
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMQuad/p4)
   */
  readonly p4: DOMPoint;
  /**
   * Metoda **`getBounds()`** interfejsu DOMQuad zwraca obiekt DOMRect z
   * najmniejszym prostokątem, który w całości zawiera obiekt DOMQuad.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMQuad/getBounds)
   */
  getBounds(): DOMRect;
  /**
   * Metoda **`toJSON()`** interfejsu DOMQuad zwraca obiekt DOMQuad w postaci
   * JSON.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMQuad/toJSON)
   */
  toJSON(): any;
}

/**
 * **`DOMQuad`** to zbiór czterech obiektów DOMPoint wyznaczających narożniki
 * dowolnego czworokąta. Zwracanie obiektów DOMQuad pozwala getBoxQuads()
 * podawać dokładne informacje nawet przy dowolnych przekształceniach 2D lub 3D.
 * Ma wygodny atrybut bounds, zwracający DOMRectReadOnly w przypadkach, gdy
 * potrzebny jest tylko prostokąt ograniczający równoległy do osi.
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMQuad)
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
declare var DOMQuad: {
  prototype: DOMQuad;
  new (
    p1?: DOMPointInit,
    p2?: DOMPointInit,
    p3?: DOMPointInit,
    p4?: DOMPointInit,
  ): DOMQuad;
  /**
   * Statyczna metoda **`fromQuad()`** interfejsu DOMQuad zwraca nowy obiekt
   * DOMQuad na podstawie podanego zestawu współrzędnych w postaci innego
   * obiektu DOMQuad.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMQuad/fromQuad_static)
   */
  fromQuad(other?: DOMQuadInit): DOMQuad;
  /**
   * Statyczna metoda **`fromRect()`** interfejsu DOMQuad zwraca nowy obiekt
   * DOMQuad na podstawie podanego zestawu współrzędnych w postaci obiektu
   * DOMRect.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMQuad/fromRect_static)
   */
  fromRect(other?: DOMRectInit): DOMQuad;
};

/**
 * @category Geometry Interfaces Module API
 * @experimental
 */
interface DOMRectInit {
  height?: number;
  width?: number;
  x?: number;
  y?: number;
}

/**
 * **`DOMRect`** opisuje rozmiar i położenie prostokąta.
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMRect)
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
interface DOMRect extends DOMRectReadOnly {
  /**
   * Właściwość **`height`** interfejsu DOMRect to wysokość prostokąta. Wartość
   * może być ujemna.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRect/height)
   */
  height: number;
  /**
   * Właściwość **`width`** interfejsu DOMRect to szerokość prostokąta. Wartość
   * może być ujemna.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRect/width)
   */
  width: number;
  /**
   * Właściwość **`x`** interfejsu DOMRect to współrzędna x prostokąta, czyli
   * odległość pozioma między lewą krawędzią obszaru widoku a punktem
   * początkowym prostokąta.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRect/x)
   */
  x: number;
  /**
   * Właściwość **`y`** interfejsu DOMRect to współrzędna y prostokąta, czyli
   * odległość pionowa między górną krawędzią obszaru widoku a punktem
   * początkowym prostokąta.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRect/y)
   */
  y: number;
}

/**
 * **`DOMRect`** opisuje rozmiar i położenie prostokąta.
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMRect)
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
declare var DOMRect: {
  prototype: DOMRect;
  new (x?: number, y?: number, width?: number, height?: number): DOMRect;
  /**
   * Statyczna metoda **`fromRect()`** obiektu DOMRect tworzy nowy obiekt
   * DOMRect o podanym położeniu i wymiarach.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRect/fromRect_static)
   */
  fromRect(other?: DOMRectInit): DOMRect;
};

/**
 * Interfejs **`DOMRectReadOnly`** określa standardowe właściwości (używane też
 * przez DOMRect) opisujące prostokąt o niezmiennych właściwościach.
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMRectReadOnly)
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
interface DOMRectReadOnly {
  /**
   * Właściwość tylko do odczytu **`bottom`** interfejsu DOMRectReadOnly zwraca
   * współrzędną dolnej krawędzi DOMRect. (Ma tę samą wartość co y + height albo
   * y, gdy height jest ujemne.)
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRectReadOnly/bottom)
   */
  readonly bottom: number;
  /**
   * Właściwość tylko do odczytu **`height`** interfejsu DOMRectReadOnly to
   * wysokość DOMRect.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRectReadOnly/height)
   */
  readonly height: number;
  /**
   * Właściwość tylko do odczytu **`left`** interfejsu DOMRectReadOnly zwraca
   * współrzędną lewej krawędzi DOMRect. (Ma tę samą wartość co x albo x +
   * width, gdy width jest ujemne.)
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRectReadOnly/left)
   */
  readonly left: number;
  /**
   * Właściwość tylko do odczytu **`right`** interfejsu DOMRectReadOnly zwraca
   * współrzędną prawej krawędzi DOMRect. (Ma tę samą wartość co x + width albo
   * x, gdy width jest ujemne.)
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRectReadOnly/right)
   */
  readonly right: number;
  /**
   * Właściwość tylko do odczytu **`top`** interfejsu DOMRectReadOnly zwraca
   * współrzędną górnej krawędzi DOMRect. (Ma tę samą wartość co y albo y +
   * height, gdy height jest ujemne.)
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRectReadOnly/top)
   */
  readonly top: number;
  /**
   * Właściwość tylko do odczytu **`width`** interfejsu DOMRectReadOnly to
   * szerokość DOMRect.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRectReadOnly/width)
   */
  readonly width: number;
  /**
   * Właściwość tylko do odczytu **`x`** interfejsu DOMRectReadOnly to
   * współrzędna x punktu początkowego DOMRect.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRectReadOnly/x)
   */
  readonly x: number;
  /**
   * Właściwość tylko do odczytu **`y`** interfejsu DOMRectReadOnly to
   * współrzędna y punktu początkowego DOMRect.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRectReadOnly/y)
   */
  readonly y: number;
  /**
   * Metoda **`toJSON()`** interfejsu DOMRectReadOnly zwraca obiekt
   * DOMRectReadOnly w postaci JSON.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRectReadOnly/toJSON)
   */
  toJSON(): any;
}

/**
 * Interfejs **`DOMRectReadOnly`** określa standardowe właściwości (używane też
 * przez DOMRect) opisujące prostokąt o niezmiennych właściwościach.
 *
 * [MDN](https://developer.mozilla.org/docs/Web/API/DOMRectReadOnly)
 *
 * @category Geometry Interfaces Module API
 * @experimental
 */
declare var DOMRectReadOnly: {
  prototype: DOMRectReadOnly;
  new (
    x?: number,
    y?: number,
    width?: number,
    height?: number,
  ): DOMRectReadOnly;
  /**
   * Statyczna metoda **`fromRect()`** obiektu DOMRectReadOnly tworzy nowy
   * obiekt DOMRectReadOnly o podanym położeniu i wymiarach.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/DOMRectReadOnly/fromRect_static)
   */
  fromRect(other?: DOMRectInit): DOMRectReadOnly;
};

// Copyright 2018-2026 the Deno authors. MIT license.

// deno-lint-ignore-file no-explicit-any no-var

/** @category Platform */
interface DomIterable<K, V> {
  keys(): IterableIterator<K>;
  values(): IterableIterator<V>;
  entries(): IterableIterator<[K, V]>;
  [Symbol.iterator](): IterableIterator<[K, V]>;
  forEach(
    callback: (value: V, key: K, parent: this) => void,
    thisArg?: any,
  ): void;
}

/** @category Fetch */
type FormDataEntryValue = File | string;

/**
 * Pozwala łatwo zbudować zestaw par klucz–wartość, opisujących pola formularza
 * i ich wartości, które potem można łatwo wysłać metodą XMLHttpRequest.send().
 * Używa tego samego formatu, którego użyłby formularz z typem kodowania
 * ustawionym na "multipart/form-data".
 *
 * @category Fetch
 */
interface FormData extends DomIterable<string, FormDataEntryValue> {
  append(name: string, value: string | Blob, fileName?: string): void;
  delete(name: string): void;
  get(name: string): FormDataEntryValue | null;
  getAll(name: string): FormDataEntryValue[];
  has(name: string): boolean;
  set(name: string, value: string | Blob, fileName?: string): void;
}

/**
 * Pozwala zbudować zestaw par klucz–wartość, opisujących pola formularza i ich
 * wartości, które potem można wysłać przez API {@linkcode fetch}. Używa tego
 * samego formatu, którego użyłby formularz z typem kodowania ustawionym na
 * `"multipart/form-data"`.
 *
 * @see https://developer.mozilla.org/docs/Web/API/FormData
 *
 * @category Fetch
 */
declare var FormData: {
  readonly prototype: FormData;
  new (): FormData;
};

/** @category Fetch */
interface Body {
  /** Prosty getter udostępniający `ReadableStream` z zawartością treści (body). */
  readonly body: ReadableStream<Uint8Array<ArrayBuffer>> | null;
  /**
   * Przechowuje `Boolean` mówiący, czy treść (body) została już użyta w
   * odpowiedzi.
   */
  readonly bodyUsed: boolean;
  /**
   * Bierze strumień `Response` i czyta go do końca. Zwraca obietnicę, która
   * rozwiązuje się obiektem `ArrayBuffer`.
   */
  arrayBuffer(): Promise<ArrayBuffer>;
  /**
   * Bierze strumień `Response` i czyta go do końca. Zwraca obietnicę, która
   * rozwiązuje się obiektem `Blob`.
   */
  blob(): Promise<Blob>;
  /**
   * Bierze strumień `Response` i czyta go do końca. Zwraca obietnicę, która
   * rozwiązuje się obiektem `Uint8Array`.
   */
  bytes(): Promise<Uint8Array<ArrayBuffer>>;
  /**
   * Bierze strumień `Response` i czyta go do końca. Zwraca obietnicę, która
   * rozwiązuje się obiektem `FormData`.
   */
  formData(): Promise<FormData>;
  /**
   * Bierze strumień `Response` i czyta go do końca. Zwraca obietnicę, która
   * rozwiązuje się wynikiem parsowania treści jako JSON.
   */
  json(): Promise<any>;
  /**
   * Bierze strumień `Response` i czyta go do końca. Zwraca obietnicę, która
   * rozwiązuje się tekstem `USVString`.
   */
  text(): Promise<string>;
  /**
   * Bierze strumień treści (body) `Response` i zwraca `ReadableStream<string>`,
   * który strumieniuje treść zdekodowaną jako tekst UTF-8.
   */
  textStream(): ReadableStream<string>;
}

/** @category Fetch */
type HeadersInit = Iterable<string[]> | Record<string, string>;

/**
 * Ten interfejs Fetch API pozwala wykonywać różne czynności na nagłówkach żądań
 * i odpowiedzi HTTP: odczyt, ustawianie, dodawanie i usuwanie. Obiekt Headers
 * ma związaną listę nagłówków, początkowo pustą, złożoną z zera lub więcej par
 * nazwa–wartość. Można do niej dodawać metodami takimi jak append() (zobacz
 * przykłady). We wszystkich metodach tego interfejsu nazwy nagłówków są
 * porównywane jako ciągi bajtów bez rozróżniania wielkości liter.
 *
 * @category Fetch
 */
interface Headers extends DomIterable<string, string> {
  /**
   * Dopisuje nową wartość do istniejącego nagłówka w obiekcie `Headers` albo
   * dodaje nagłówek, jeśli jeszcze go nie ma.
   */
  append(name: string, value: string): void;
  /** Usuwa nagłówek z obiektu `Headers`. */
  delete(name: string): void;
  /**
   * Zwraca ciąg `ByteString` ze wszystkimi wartościami nagłówka o podanej
   * nazwie w obiekcie `Headers`.
   */
  get(name: string): string | null;
  /**
   * Zwraca wartość logiczną mówiącą, czy obiekt `Headers` zawiera dany
   * nagłówek.
   */
  has(name: string): boolean;
  /**
   * Ustawia nową wartość istniejącego nagłówka w obiekcie Headers albo dodaje
   * nagłówek, jeśli jeszcze go nie ma.
   */
  set(name: string, value: string): void;
  /**
   * Zwraca tablicę z wartościami wszystkich nagłówków `Set-Cookie` związanych z
   * odpowiedzią.
   */
  getSetCookie(): string[];
}

/**
 * Ten interfejs Fetch API pozwala wykonywać różne czynności na nagłówkach żądań
 * i odpowiedzi HTTP: odczyt, ustawianie, dodawanie i usuwanie. Obiekt Headers
 * ma związaną listę nagłówków, początkowo pustą, złożoną z zera lub więcej par
 * nazwa–wartość. Można do niej dodawać metodami takimi jak append() (zobacz
 * przykłady). We wszystkich metodach tego interfejsu nazwy nagłówków są
 * porównywane jako ciągi bajtów bez rozróżniania wielkości liter.
 *
 * @category Fetch
 */
declare var Headers: {
  readonly prototype: Headers;
  new (init?: HeadersInit): Headers;
};

/** @category Fetch */
type RequestInfo = Request | string;
/** @category Fetch */
type RequestCache =
  | "default"
  | "force-cache"
  | "no-cache"
  | "no-store"
  | "only-if-cached"
  | "reload";
/** @category Fetch */
type RequestCredentials = "include" | "omit" | "same-origin";
/** @category Fetch */
type RequestMode = "cors" | "navigate" | "no-cors" | "same-origin";
/** @category Fetch */
type RequestRedirect = "error" | "follow" | "manual";
/** @category Fetch */
type RequestPriority = "auto" | "high" | "low";
/** @category Fetch */
type ReferrerPolicy =
  | ""
  | "no-referrer"
  | "no-referrer-when-downgrade"
  | "origin"
  | "origin-when-cross-origin"
  | "same-origin"
  | "strict-origin"
  | "strict-origin-when-cross-origin"
  | "unsafe-url";
/** @category Fetch */
type BodyInit =
  | Blob
  | BufferSource
  | FormData
  | URLSearchParams
  | ReadableStream<Uint8Array>
  | Iterable<Uint8Array>
  | AsyncIterable<Uint8Array>
  | string;
/** @category Fetch */
type RequestDestination =
  | ""
  | "audio"
  | "audioworklet"
  | "document"
  | "embed"
  | "font"
  | "image"
  | "manifest"
  | "object"
  | "paintworklet"
  | "report"
  | "script"
  | "sharedworker"
  | "style"
  | "track"
  | "video"
  | "worker"
  | "xslt";

/** @category Fetch */
interface RequestInit {
  /**
   * Obiekt BodyInit albo null, ustawiający treść (body) żądania.
   */
  body?: BodyInit | null;
  /**
   * Tekst określający, jak żądanie będzie korzystać z pamięci podręcznej
   * (cache) przeglądarki; ustawia cache żądania.
   */
  cache?: RequestCache;
  /**
   * Tekst określający, czy dane uwierzytelniające mają być wysyłane z żądaniem
   * zawsze, nigdy, czy tylko do adresów URL tego samego pochodzenia
   * (same-origin). Ustawia credentials żądania.
   */
  credentials?: RequestCredentials;
  /**
   * Obiekt Headers, literał obiektu albo tablica dwuelementowych tablic,
   * ustawiające nagłówki żądania.
   */
  headers?: HeadersInit;
  /**
   * Skrót kryptograficzny (hash) zasobu pobieranego żądaniem. Ustawia integrity
   * żądania.
   */
  integrity?: string;
  /**
   * Wartość logiczna ustawiająca keepalive żądania.
   */
  keepalive?: boolean;
  /**
   * Tekst ustawiający metodę żądania.
   */
  method?: string;
  /**
   * Tekst określający, czy żądanie użyje CORS, czy będzie ograniczone do
   * adresów URL tego samego pochodzenia. Ustawia mode żądania.
   */
  mode?: RequestMode;
  /**
   * Tekst określający względny priorytet żądania. Ustawia priority żądania.
   */
  priority?: RequestPriority;
  /**
   * Tekst określający, czy żądanie podąża za przekierowaniami, kończy się
   * błędem po napotkaniu przekierowania, czy zwraca przekierowanie (w sposób
   * nieprzezroczysty). Ustawia redirect żądania.
   */
  redirect?: RequestRedirect;
  /**
   * Tekst — adres URL tego samego pochodzenia, "about:client" albo pusty tekst
   * — ustawiający referrer żądania.
   */
  referrer?: string;
  /**
   * Polityka referrera ustawiająca referrerPolicy żądania.
   */
  referrerPolicy?: ReferrerPolicy;
  /**
   * AbortSignal ustawiający signal żądania.
   */
  signal?: AbortSignal | null;
  /**
   * Może mieć tylko wartość null. Służy do odłączenia żądania od jakiegokolwiek
   * obiektu Window.
   */
  window?: any;
}

/**
 * Ten interfejs Fetch API to żądanie zasobu.
 *
 * @category Fetch
 */
interface Request extends Body {
  /**
   * Zwraca tryb pamięci podręcznej żądania — tekst określający, jak żądanie
   * przy pobieraniu korzysta z pamięci podręcznej przeglądarki.
   */
  readonly cache: RequestCache;
  /**
   * Zwraca tryb danych uwierzytelniających żądania — tekst określający, czy
   * dane uwierzytelniające są wysyłane z żądaniem zawsze, nigdy, czy tylko do
   * adresów URL tego samego pochodzenia.
   */
  readonly credentials: RequestCredentials;
  /**
   * Zwraca rodzaj zasobu, o który prosi żądanie, np. "document" lub "script".
   */
  readonly destination: RequestDestination;
  /**
   * Zwraca obiekt Headers z nagłówkami żądania. Nagłówki dodane w warstwie
   * sieciowej przez agenta użytkownika, np. nagłówek "Host", nie są
   * uwzględnione w tym obiekcie.
   */
  readonly headers: Headers;
  /**
   * Zwraca metadane integralności podzasobu (subresource integrity) żądania,
   * czyli skrót kryptograficzny pobieranego zasobu. Wartość to kilka skrótów
   * rozdzielonych białymi znakami. [SRI]
   */
  readonly integrity: string;
  /**
   * Zwraca wartość logiczną mówiącą, czy żądanie dotyczy nawigacji po historii
   * (czyli nawigacji wstecz/naprzód).
   */
  readonly isHistoryNavigation: boolean;
  /**
   * Zwraca wartość logiczną mówiącą, czy żądanie dotyczy nawigacji
   * przeładowania, np. odświeżenia przyciskiem przeładowania w przeglądarce
   * albo przez wywołanie location.reload().
   */
  readonly isReloadNavigation: boolean;
  /**
   * Zwraca wartość logiczną mówiącą, czy żądanie może przetrwać obiekt
   * globalny, w którym je utworzono.
   */
  readonly keepalive: boolean;
  /**
   * Zwraca metodę HTTP żądania; domyślnie "GET".
   */
  readonly method: string;
  /**
   * Zwraca tryb żądania — tekst określający, czy żądanie użyje CORS, czy będzie
   * ograniczone do adresów URL tego samego pochodzenia.
   */
  readonly mode: RequestMode;
  /**
   * Zwraca tryb przekierowań żądania — tekst określający, jak przy pobieraniu
   * będą obsługiwane przekierowania. Domyślnie żądanie podąża za
   * przekierowaniami.
   */
  readonly redirect: RequestRedirect;
  /**
   * Zwraca referrer żądania. Może to być adres URL tego samego pochodzenia,
   * jeśli jawnie ustawiono go w init, pusty tekst oznaczający brak referrera
   * albo "about:client", gdy przyjęto wartość domyślną obiektu globalnego.
   * Służy przy pobieraniu do ustalenia wartości nagłówka `Referer` wysyłanego
   * żądania.
   */
  readonly referrer: string;
  /**
   * Zwraca politykę referrera żądania. Służy przy pobieraniu do obliczenia
   * wartości referrera żądania.
   */
  readonly referrerPolicy: ReferrerPolicy;
  /**
   * Zwraca sygnał żądania — obiekt AbortSignal mówiący, czy żądanie zostało
   * przerwane, wraz z obsługą jego zdarzenia abort.
   */
  readonly signal: AbortSignal;
  /**
   * Zwraca adres URL żądania jako tekst.
   */
  readonly url: string;
  clone(): Request;
}

/**
 * Ten interfejs Fetch API to żądanie zasobu.
 *
 * @category Fetch
 */
declare var Request: {
  readonly prototype: Request;
  new (input: RequestInfo | URL, init?: RequestInit): Request;
};

/** @category Fetch */
interface ResponseInit {
  headers?: HeadersInit;
  status?: number;
  statusText?: string;
}

/** @category Fetch */
type ResponseType =
  | "basic"
  | "cors"
  | "default"
  | "error"
  | "opaque"
  | "opaqueredirect";

/**
 * Ten interfejs Fetch API to odpowiedź na żądanie.
 *
 * @category Fetch
 */
interface Response extends Body {
  readonly headers: Headers;
  readonly ok: boolean;
  readonly redirected: boolean;
  readonly status: number;
  readonly statusText: string;
  readonly type: ResponseType;
  readonly url: string;
  clone(): Response;
}

/**
 * Ten interfejs Fetch API to odpowiedź na żądanie.
 *
 * @category Fetch
 */
declare var Response: {
  readonly prototype: Response;
  new (body?: BodyInit | null, init?: ResponseInit): Response;
  json(data: unknown, init?: ResponseInit): Response;
  error(): Response;
  redirect(url: string | URL, status?: number): Response;
};

/**
 * Pobiera zasób z sieci. Zwraca `Promise`, który rozwiązuje się obiektem
 * `Response` będącym odpowiedzią na to `Request` — niezależnie od tego, czy się
 * powiodło.
 *
 * ```ts
 * const response = await fetch("http://my.json.host/data.json");
 * console.log(response.status);  // e.g. 200
 * console.log(response.statusText); // e.g. "OK"
 * const jsonData = await response.json();
 * ```
 *
 * @tags allow-net, allow-read
 * @category Fetch
 */
declare function fetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response>;

/**
 * @category Fetch
 */
interface EventSourceInit {
  withCredentials?: boolean;
  headers?: HeadersInit;
}

/**
 * @category Fetch
 */
interface EventSourceEventMap {
  "error": Event;
  "message": MessageEvent;
  "open": Event;
}

/**
 * Połączenie z serwerem, który wysyła [zdarzenia server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events);
 * odbiera aktualizacje wypychane przez serwer jako strumień zdarzeń `message`
 * przez trwałe połączenie HTTP, które po przerwaniu samo się odnawia.
 *
 * @category Fetch
 */
interface EventSource extends EventTarget {
  onerror: ((this: EventSource, ev: Event) => any) | null;
  onmessage: ((this: EventSource, ev: MessageEvent) => any) | null;
  onopen: ((this: EventSource, ev: Event) => any) | null;
  /**
   * Zwraca stan połączenia tego obiektu EventSource. Może mieć wartości opisane
   * niżej.
   */
  readonly readyState: number;
  /**
   * Zwraca adres URL dostarczający strumień zdarzeń.
   */
  readonly url: string;
  /**
   * Zwraca true, jeśli tryb danych uwierzytelniających dla żądań połączenia do
   * adresu URL dostarczającego strumień zdarzeń ma wartość "include", w
   * przeciwnym razie false.
   */
  readonly withCredentials: boolean;
  /**
   * Przerywa wszystkie uruchomione dla tego obiektu EventSource instancje
   * algorytmu pobierania i ustawia atrybut readyState na CLOSED.
   */
  close(): void;
  readonly CONNECTING: 0;
  readonly OPEN: 1;
  readonly CLOSED: 2;
  addEventListener<K extends keyof EventSourceEventMap>(
    type: K,
    listener: (this: EventSource, ev: EventSourceEventMap[K]) => any,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: (this: EventSource, event: MessageEvent) => any,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof EventSourceEventMap>(
    type: K,
    listener: (this: EventSource, ev: EventSourceEventMap[K]) => any,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: (this: EventSource, event: MessageEvent) => any,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

/**
 * Interfejs `EventSource` to interfejs treści webowych do zdarzeń server-sent
 * events. Instancja `EventSource` otwiera trwałe połączenie z serwerem HTTP,
 * który wysyła zdarzenia w formacie `text/event-stream`. Połączenie pozostaje
 * otwarte do zamknięcia przez wywołanie {@linkcode EventSource.close}.
 *
 * @see https://developer.mozilla.org/docs/Web/API/EventSource
 *
 * @category Fetch
 */
declare var EventSource: {
  prototype: EventSource;
  new (url: string | URL, eventSourceInitDict?: EventSourceInit): EventSource;
  readonly CONNECTING: 0;
  readonly OPEN: 1;
  readonly CLOSED: 2;
};

// Copyright 2018-2026 the Deno authors. MIT license.

// deno-lint-ignore-file no-explicit-any no-empty-interface

/** @category GPU */
interface GPUObjectBase {
  label: string;
}

/** @category GPU */
interface GPUObjectDescriptorBase {
  label?: string;
}

/** @category GPU */
declare class GPUSupportedLimits {
  readonly maxTextureDimension1D: number;
  readonly maxTextureDimension2D: number;
  readonly maxTextureDimension3D: number;
  readonly maxTextureArrayLayers: number;
  readonly maxBindGroups: number;
  // TODO(@crowlKats): obsłużyć max_bind_groups_plus_vertex_buffers
  readonly maxBindGroupsPlusVertexBuffers: number;
  readonly maxBindingsPerBindGroup: number;
  readonly maxDynamicUniformBuffersPerPipelineLayout: number;
  readonly maxDynamicStorageBuffersPerPipelineLayout: number;
  readonly maxSampledTexturesPerShaderStage: number;
  readonly maxSamplersPerShaderStage: number;
  readonly maxStorageBuffersPerShaderStage: number;
  readonly maxStorageTexturesPerShaderStage: number;
  readonly maxUniformBuffersPerShaderStage: number;
  readonly maxUniformBufferBindingSize: number;
  readonly maxStorageBufferBindingSize: number;
  readonly minUniformBufferOffsetAlignment: number;
  readonly minStorageBufferOffsetAlignment: number;
  readonly maxVertexBuffers: number;
  readonly maxBufferSize: number;
  readonly maxVertexAttributes: number;
  readonly maxVertexBufferArrayStride: number;
  // TODO(@crowlKats): obsłużyć max_inter_stage_shader_variables
  readonly maxInterStageShaderVariables: number;
  readonly maxColorAttachments: number;
  readonly maxColorAttachmentBytesPerSample: number;
  readonly maxComputeWorkgroupStorageSize: number;
  readonly maxComputeInvocationsPerWorkgroup: number;
  readonly maxComputeWorkgroupSizeX: number;
  readonly maxComputeWorkgroupSizeY: number;
  readonly maxComputeWorkgroupSizeZ: number;
  readonly maxComputeWorkgroupsPerDimension: number;
}

/** @category GPU */
declare class GPUSupportedFeatures {
  forEach(
    callbackfn: (
      value: GPUFeatureName,
      value2: GPUFeatureName,
      set: Set<GPUFeatureName>,
    ) => void,
    thisArg?: any,
  ): void;
  has(value: GPUFeatureName): boolean;
  size: number;
  [Symbol.iterator](): IterableIterator<GPUFeatureName>;
  entries(): IterableIterator<[GPUFeatureName, GPUFeatureName]>;
  keys(): IterableIterator<GPUFeatureName>;
  values(): IterableIterator<GPUFeatureName>;
}

/** @category GPU */
declare class GPUAdapterInfo {
  readonly vendor: string;
  readonly architecture: string;
  readonly device: string;
  readonly description: string;
  readonly subgroupMinSize: number;
  readonly subgroupMaxSize: number;
  readonly isFallbackAdapter: boolean;
}

/**
 * Punkt wejścia do WebGPU w Deno, dostępny przez globalną właściwość
 * navigator.gpu.
 *
 * @example
 * ```ts
 * // Basic WebGPU initialization in Deno
 * const gpu = navigator.gpu;
 * if (!gpu) {
 *   console.error("WebGPU not supported in this Deno environment");
 *   Deno.exit(1);
 * }
 *
 * // Request an adapter (physical GPU device)
 * const adapter = await gpu.requestAdapter();
 * if (!adapter) {
 *   console.error("Couldn't request WebGPU adapter");
 *   Deno.exit(1);
 * }
 *
 * // Get the preferred format for canvas rendering
 * // Useful when working with canvas in browser/Deno environments
 * const preferredFormat = gpu.getPreferredCanvasFormat();
 * console.log(`Preferred canvas format: ${preferredFormat}`);
 *
 * // Create a device with default settings
 * const device = await adapter.requestDevice();
 * console.log("WebGPU device created successfully");
 * ```
 *
 * @category GPU
 */
declare class GPU {
  requestAdapter(
    options?: GPURequestAdapterOptions,
  ): Promise<GPUAdapter | null>;
  getPreferredCanvasFormat(): GPUTextureFormat;
}

/** @category GPU */
interface GPURequestAdapterOptions {
  powerPreference?: GPUPowerPreference;
  forceFallbackAdapter?: boolean;
}

/** @category GPU */
type GPUPowerPreference = "low-power" | "high-performance";

/**
 * Fizyczne urządzenie GPU, z którego można utworzyć logiczne urządzenie GPU.
 *
 * @example
 * ```ts
 * // Request an adapter with specific power preference
 * const adapter = await navigator.gpu.requestAdapter({
 *   powerPreference: "high-performance"
 * });
 *
 * if (!adapter) {
 *   console.error("WebGPU not supported or no appropriate adapter found");
 *   Deno.exit(1);
 * }
 *
 * // Check adapter capabilities
 * if (adapter.features.has("shader-f16")) {
 *   console.log("Adapter supports 16-bit shader operations");
 * }
 *
 * console.log(`Maximum buffer size: ${adapter.limits.maxBufferSize} bytes`);
 *
 * // Get adapter info (vendor, device, etc.)
 * console.log(`GPU Vendor: ${adapter.info.vendor}`);
 * console.log(`GPU Device: ${adapter.info.device}`);
 *
 * // Request a logical device with specific features and limits
 * const device = await adapter.requestDevice({
 *   requiredFeatures: ["shader-f16"],
 *   requiredLimits: {
 *     maxStorageBufferBindingSize: 128 * 1024 * 1024, // 128MB
 *   }
 * });
 * ```
 *
 * @category GPU
 */
declare class GPUAdapter {
  readonly features: GPUSupportedFeatures;
  readonly limits: GPUSupportedLimits;
  readonly info: GPUAdapterInfo;

  requestDevice(descriptor?: GPUDeviceDescriptor): Promise<GPUDevice>;
}

/** @category GPU */
interface GPUDeviceDescriptor extends GPUObjectDescriptorBase {
  requiredFeatures?: GPUFeatureName[];
  requiredLimits?: Record<string, number | undefined>;
}

/** @category GPU */
type GPUFeatureName =
  | "depth-clip-control"
  | "timestamp-query"
  | "indirect-first-instance"
  | "shader-f16"
  | "depth32float-stencil8"
  | "texture-compression-bc"
  | "texture-compression-bc-sliced-3d"
  | "texture-compression-etc2"
  | "texture-compression-astc"
  | "rg11b10ufloat-renderable"
  | "bgra8unorm-storage"
  | "float32-filterable"
  | "dual-source-blending"
  | "subgroups"
  // rozszerzenie względem specyfikacji
  | "texture-format-16-bit-norm"
  | "texture-compression-astc-hdr"
  | "texture-adapter-specific-format-features"
  | "pipeline-statistics-query"
  | "timestamp-query-inside-passes"
  | "mappable-primary-buffers"
  | "texture-binding-array"
  | "buffer-binding-array"
  | "storage-resource-binding-array"
  | "sampled-texture-and-storage-buffer-array-non-uniform-indexing"
  | "uniform-buffer-and-storage-texture-array-non-uniform-indexing"
  | "partially-bound-binding-array"
  | "multi-draw-indirect"
  | "multi-draw-indirect-count"
  | "push-constants"
  | "address-mode-clamp-to-zero"
  | "address-mode-clamp-to-border"
  | "polygon-mode-line"
  | "polygon-mode-point"
  | "conservative-rasterization"
  | "vertex-writable-storage"
  | "clear-texture"
  | "spirv-shader-passthrough"
  | "multiview"
  | "vertex-attribute-64-bit"
  | "shader-f64"
  | "shader-i16"
  | "shader-primitive-index"
  | "shader-early-depth-test";

/**
 * Główny interfejs do pracy z urządzeniem WebGPU.
 *
 * @example
 * ```ts
 * // Request a GPU adapter from the browser/Deno
 * const adapter = await navigator.gpu.requestAdapter();
 * if (!adapter) throw new Error("WebGPU not supported");
 *
 * // Request a device from the adapter
 * const device = await adapter.requestDevice();
 *
 * // Create a buffer on the GPU
 * const buffer = device.createBuffer({
 *   size: 128,
 *   usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
 * });
 *
 * // Use device.queue to submit commands
 * device.queue.writeBuffer(buffer, 0, new Uint8Array([1, 2, 3, 4]));
 * ```
 *
 * @category GPU
 */
declare class GPUDevice extends EventTarget implements GPUObjectBase {
  label: string;

  readonly lost: Promise<GPUDeviceLostInfo>;
  pushErrorScope(filter: GPUErrorFilter): undefined;
  popErrorScope(): Promise<GPUError | null>;

  readonly features: GPUSupportedFeatures;
  readonly limits: GPUSupportedLimits;
  readonly adapterInfo: GPUAdapterInfo;
  readonly queue: GPUQueue;

  destroy(): undefined;

  createBuffer(descriptor: GPUBufferDescriptor): GPUBuffer;
  createTexture(descriptor: GPUTextureDescriptor): GPUTexture;
  createSampler(descriptor?: GPUSamplerDescriptor): GPUSampler;

  createBindGroupLayout(
    descriptor: GPUBindGroupLayoutDescriptor,
  ): GPUBindGroupLayout;
  createPipelineLayout(
    descriptor: GPUPipelineLayoutDescriptor,
  ): GPUPipelineLayout;
  createBindGroup(descriptor: GPUBindGroupDescriptor): GPUBindGroup;

  createShaderModule(descriptor: GPUShaderModuleDescriptor): GPUShaderModule;
  createComputePipeline(
    descriptor: GPUComputePipelineDescriptor,
  ): GPUComputePipeline;
  createRenderPipeline(
    descriptor: GPURenderPipelineDescriptor,
  ): GPURenderPipeline;
  createComputePipelineAsync(
    descriptor: GPUComputePipelineDescriptor,
  ): Promise<GPUComputePipeline>;
  createRenderPipelineAsync(
    descriptor: GPURenderPipelineDescriptor,
  ): Promise<GPURenderPipeline>;

  createCommandEncoder(
    descriptor?: GPUCommandEncoderDescriptor,
  ): GPUCommandEncoder;
  createRenderBundleEncoder(
    descriptor: GPURenderBundleEncoderDescriptor,
  ): GPURenderBundleEncoder;

  createQuerySet(descriptor: GPUQuerySetDescriptor): GPUQuerySet;
}

/**
 * Blok pamięci przydzielony na GPU.
 *
 * @example
 * ```ts
 * // Create a buffer that can be used as a vertex buffer and can be written to
 * const vertexBuffer = device.createBuffer({
 *   label: "Vertex Buffer",
 *   size: vertices.byteLength,
 *   usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
 * });
 *
 * // Write data to the buffer
 * device.queue.writeBuffer(vertexBuffer, 0, vertices);
 *
 * // Example of creating a mapped buffer for CPU access
 * const stagingBuffer = device.createBuffer({
 *   size: data.byteLength,
 *   usage: GPUBufferUsage.MAP_WRITE | GPUBufferUsage.COPY_SRC,
 *   mappedAtCreation: true,
 * });
 *
 * // Copy data to the mapped buffer
 * new Uint8Array(stagingBuffer.getMappedRange()).set(data);
 * stagingBuffer.unmap();
 * ```
 *
 * @category GPU
 */
declare class GPUBuffer implements GPUObjectBase {
  label: string;

  readonly size: number;
  readonly usage: GPUFlagsConstant;
  readonly mapState: GPUBufferMapState;

  mapAsync(
    mode: GPUMapModeFlags,
    offset?: number,
    size?: number,
  ): Promise<undefined>;
  getMappedRange(offset?: number, size?: number): ArrayBuffer;
  unmap(): undefined;

  destroy(): undefined;
}

/** @category GPU */
type GPUBufferMapState = "unmapped" | "pending" | "mapped";

/** @category GPU */
interface GPUBufferDescriptor extends GPUObjectDescriptorBase {
  size: number;
  usage: GPUBufferUsageFlags;
  mappedAtCreation?: boolean;
}

/** @category GPU */
type GPUBufferUsageFlags = number;

/** @category GPU */
type GPUFlagsConstant = number;

/** @category GPU */
declare class GPUBufferUsage {
  static MAP_READ: 0x0001;
  static MAP_WRITE: 0x0002;
  static COPY_SRC: 0x0004;
  static COPY_DST: 0x0008;
  static INDEX: 0x0010;
  static VERTEX: 0x0020;
  static UNIFORM: 0x0040;
  static STORAGE: 0x0080;
  static INDIRECT: 0x0100;
  static QUERY_RESOLVE: 0x0200;
}

/** @category GPU */
type GPUMapModeFlags = number;

/** @category GPU */
declare class GPUMapMode {
  static READ: 0x0001;
  static WRITE: 0x0002;
}

/**
 * Tekstura (obraz) w pamięci GPU.
 *
 * @example
 * ```ts
 * // Create a texture to render to
 * const texture = device.createTexture({
 *   label: "Output Texture",
 *   size: { width: 640, height: 480 },
 *   format: "rgba8unorm",
 *   usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
 * });
 *
 * // Get a view of the texture (needed for most operations)
 * const textureView = texture.createView();
 *
 * // When the texture is no longer needed
 * texture.destroy();
 *
 * // Example: Creating a depth texture
 * const depthTexture = device.createTexture({
 *   size: { width: 640, height: 480 },
 *   format: "depth24plus",
 *   usage: GPUTextureUsage.RENDER_ATTACHMENT,
 * });
 * ```
 *
 * @category GPU
 */
declare class GPUTexture implements GPUObjectBase {
  label: string;

  createView(descriptor?: GPUTextureViewDescriptor): GPUTextureView;
  destroy(): undefined;

  readonly width: number;
  readonly height: number;
  readonly depthOrArrayLayers: number;
  readonly mipLevelCount: number;
  readonly sampleCount: number;
  readonly dimension: GPUTextureDimension;
  readonly format: GPUTextureFormat;
  readonly usage: GPUFlagsConstant;
}

/** @category GPU */
interface GPUTextureDescriptor extends GPUObjectDescriptorBase {
  size: GPUExtent3D;
  mipLevelCount?: number;
  sampleCount?: number;
  dimension?: GPUTextureDimension;
  format: GPUTextureFormat;
  usage: GPUTextureUsageFlags;
  viewFormats?: GPUTextureFormat[];
}

/** @category GPU */
type GPUTextureDimension = "1d" | "2d" | "3d";

/** @category GPU */
type GPUTextureUsageFlags = number;

/** @category GPU */
declare class GPUTextureUsage {
  static COPY_SRC: 0x01;
  static COPY_DST: 0x02;
  static TEXTURE_BINDING: 0x04;
  static STORAGE_BINDING: 0x08;
  static RENDER_ATTACHMENT: 0x10;
}

/** @category GPU */
declare class GPUTextureView implements GPUObjectBase {
  label: string;
}

/** @category GPU */
interface GPUTextureViewDescriptor extends GPUObjectDescriptorBase {
  format?: GPUTextureFormat;
  dimension?: GPUTextureViewDimension;
  usage?: GPUTextureUsageFlags;
  aspect?: GPUTextureAspect;
  baseMipLevel?: number;
  mipLevelCount?: number;
  baseArrayLayer?: number;
  arrayLayerCount?: number;
}

/** @category GPU */
type GPUTextureViewDimension =
  | "1d"
  | "2d"
  | "2d-array"
  | "cube"
  | "cube-array"
  | "3d";

/** @category GPU */
type GPUTextureAspect = "all" | "stencil-only" | "depth-only";

/** @category GPU */
type GPUTextureFormat =
  | "r8unorm"
  | "r8snorm"
  | "r8uint"
  | "r8sint"
  | "r16uint"
  | "r16sint"
  | "r16float"
  | "rg8unorm"
  | "rg8snorm"
  | "rg8uint"
  | "rg8sint"
  | "r32uint"
  | "r32sint"
  | "r32float"
  | "rg16uint"
  | "rg16sint"
  | "rg16float"
  | "rgba8unorm"
  | "rgba8unorm-srgb"
  | "rgba8snorm"
  | "rgba8uint"
  | "rgba8sint"
  | "bgra8unorm"
  | "bgra8unorm-srgb"
  | "rgb9e5ufloat"
  | "rgb10a2uint"
  | "rgb10a2unorm"
  | "rg11b10ufloat"
  | "rg32uint"
  | "rg32sint"
  | "rg32float"
  | "rgba16uint"
  | "rgba16sint"
  | "rgba16float"
  | "rgba32uint"
  | "rgba32sint"
  | "rgba32float"
  | "stencil8"
  | "depth16unorm"
  | "depth24plus"
  | "depth24plus-stencil8"
  | "depth32float"
  | "depth32float-stencil8"
  | "bc1-rgba-unorm"
  | "bc1-rgba-unorm-srgb"
  | "bc2-rgba-unorm"
  | "bc2-rgba-unorm-srgb"
  | "bc3-rgba-unorm"
  | "bc3-rgba-unorm-srgb"
  | "bc4-r-unorm"
  | "bc4-r-snorm"
  | "bc5-rg-unorm"
  | "bc5-rg-snorm"
  | "bc6h-rgb-ufloat"
  | "bc6h-rgb-float"
  | "bc7-rgba-unorm"
  | "bc7-rgba-unorm-srgb"
  | "etc2-rgb8unorm"
  | "etc2-rgb8unorm-srgb"
  | "etc2-rgb8a1unorm"
  | "etc2-rgb8a1unorm-srgb"
  | "etc2-rgba8unorm"
  | "etc2-rgba8unorm-srgb"
  | "eac-r11unorm"
  | "eac-r11snorm"
  | "eac-rg11unorm"
  | "eac-rg11snorm"
  | "astc-4x4-unorm"
  | "astc-4x4-unorm-srgb"
  | "astc-5x4-unorm"
  | "astc-5x4-unorm-srgb"
  | "astc-5x5-unorm"
  | "astc-5x5-unorm-srgb"
  | "astc-6x5-unorm"
  | "astc-6x5-unorm-srgb"
  | "astc-6x6-unorm"
  | "astc-6x6-unorm-srgb"
  | "astc-8x5-unorm"
  | "astc-8x5-unorm-srgb"
  | "astc-8x6-unorm"
  | "astc-8x6-unorm-srgb"
  | "astc-8x8-unorm"
  | "astc-8x8-unorm-srgb"
  | "astc-10x5-unorm"
  | "astc-10x5-unorm-srgb"
  | "astc-10x6-unorm"
  | "astc-10x6-unorm-srgb"
  | "astc-10x8-unorm"
  | "astc-10x8-unorm-srgb"
  | "astc-10x10-unorm"
  | "astc-10x10-unorm-srgb"
  | "astc-12x10-unorm"
  | "astc-12x10-unorm-srgb"
  | "astc-12x12-unorm"
  | "astc-12x12-unorm-srgb";

/** @category GPU */
declare class GPUSampler implements GPUObjectBase {
  label: string;
}

/** @category GPU */
interface GPUSamplerDescriptor extends GPUObjectDescriptorBase {
  addressModeU?: GPUAddressMode;
  addressModeV?: GPUAddressMode;
  addressModeW?: GPUAddressMode;
  magFilter?: GPUFilterMode;
  minFilter?: GPUFilterMode;
  mipmapFilter?: GPUMipmapFilterMode;
  lodMinClamp?: number;
  lodMaxClamp?: number;
  compare?: GPUCompareFunction;
  maxAnisotropy?: number;
}

/** @category GPU */
type GPUAddressMode = "clamp-to-edge" | "repeat" | "mirror-repeat";

/** @category GPU */
type GPUFilterMode = "nearest" | "linear";

/** @category GPU */
type GPUMipmapFilterMode = "nearest" | "linear";

/** @category GPU */
type GPUCompareFunction =
  | "never"
  | "less"
  | "equal"
  | "less-equal"
  | "greater"
  | "not-equal"
  | "greater-equal"
  | "always";

/** @category GPU */
declare class GPUBindGroupLayout implements GPUObjectBase {
  label: string;
}

/** @category GPU */
interface GPUBindGroupLayoutDescriptor extends GPUObjectDescriptorBase {
  entries: GPUBindGroupLayoutEntry[];
}

/** @category GPU */
interface GPUBindGroupLayoutEntry {
  binding: number;
  visibility: GPUShaderStageFlags;

  buffer?: GPUBufferBindingLayout;
  sampler?: GPUSamplerBindingLayout;
  texture?: GPUTextureBindingLayout;
  storageTexture?: GPUStorageTextureBindingLayout;
}

/** @category GPU */
type GPUShaderStageFlags = number;

/** @category GPU */
declare class GPUShaderStage {
  static VERTEX: 0x1;
  static FRAGMENT: 0x2;
  static COMPUTE: 0x4;
}

/** @category GPU */
interface GPUBufferBindingLayout {
  type?: GPUBufferBindingType;
  hasDynamicOffset?: boolean;
  minBindingSize?: number;
}

/** @category GPU */
type GPUBufferBindingType = "uniform" | "storage" | "read-only-storage";

/** @category GPU */
interface GPUSamplerBindingLayout {
  type?: GPUSamplerBindingType;
}

/** @category GPU */
type GPUSamplerBindingType =
  | "filtering"
  | "non-filtering"
  | "comparison";

/** @category GPU */
interface GPUTextureBindingLayout {
  sampleType?: GPUTextureSampleType;
  viewDimension?: GPUTextureViewDimension;
  multisampled?: boolean;
}

/** @category GPU */
type GPUTextureSampleType =
  | "float"
  | "unfilterable-float"
  | "depth"
  | "sint"
  | "uint";

/** @category GPU */
type GPUStorageTextureAccess =
  | "write-only"
  | "read-only"
  | "read-write";

/** @category GPU */
interface GPUStorageTextureBindingLayout {
  access?: GPUStorageTextureAccess;
  format: GPUTextureFormat;
  viewDimension?: GPUTextureViewDimension;
}

/** @category GPU */
declare class GPUBindGroup implements GPUObjectBase {
  label: string;
}

/** @category GPU */
interface GPUBindGroupDescriptor extends GPUObjectDescriptorBase {
  layout: GPUBindGroupLayout;
  entries: GPUBindGroupEntry[];
}

/** @category GPU */
type GPUBindingResource =
  | GPUSampler
  | GPUTextureView
  | GPUBufferBinding;

/** @category GPU */
interface GPUBindGroupEntry {
  binding: number;
  resource: GPUBindingResource;
}

/** @category GPU */
interface GPUBufferBinding {
  buffer: GPUBuffer;
  offset?: number;
  size?: number;
}

/** @category GPU */
declare class GPUPipelineLayout implements GPUObjectBase {
  label: string;
}

/** @category GPU */
interface GPUPipelineLayoutDescriptor extends GPUObjectDescriptorBase {
  bindGroupLayouts: GPUBindGroupLayout[];
}

/** @category GPU */
type GPUCompilationMessageType = "error" | "warning" | "info";

/** @category GPU */
declare class GPUCompilationMessage {
  readonly message: string;
  readonly type: GPUCompilationMessageType;
  readonly lineNum: number;
  readonly linePos: number;
  readonly offset: number;
  readonly length: number;
}

/** @category GPU */
declare class GPUCompilationInfo {
  readonly messages: ReadonlyArray<GPUCompilationMessage>;
}

/**
 * Interfejs **`GPUPipelineError`** z WebGPU API opisuje błąd potoku (pipeline).
 * Dostępny tylko w bezpiecznych kontekstach.
 *
 * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/GPUPipelineError)
 * @category GPU
 */
interface GPUPipelineError extends DOMException {
  /**
   * Właściwość tylko do odczytu **`reason`** interfejsu GPUPipelineError podaje
   * w postaci czytelnej dla maszyny powód, dla którego utworzenie potoku się
   * nie powiodło.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/GPUPipelineError/reason)
   */
  readonly reason: "validation" | "internal";
}

/** @category GPU */
declare var GPUPipelineError: {
  prototype: GPUPipelineError;
  new (message: string, options: GPUPipelineErrorInit): GPUPipelineError;
};

/** @category GPU */
interface GPUPipelineErrorInit {
  reason: "validation" | "internal";
}

/**
 * Skompilowany moduł shadera, z którego można tworzyć potoki graficzne lub
 * obliczeniowe.
 *
 * @example
 * ```ts
 * // Create a shader module using WGSL (WebGPU Shading Language)
 * const shaderModule = device.createShaderModule({
 *   label: "My Shader",
 *   code: `
 *     @vertex
 *     fn vertexMain(@location(0) pos: vec2f) -> @builtin(position) vec4f {
 *       return vec4f(pos, 0.0, 1.0);
 *     }
 *
 *     @fragment
 *     fn fragmentMain() -> @location(0) vec4f {
 *       return vec4f(1.0, 0.0, 0.0, 1.0); // red color
 *     }
 *   `
 * });
 *
 * // Can optionally check for compilation errors/warnings
 * const compilationInfo = await shaderModule.getCompilationInfo();
 * for (const message of compilationInfo.messages) {
 *   console.log(`${message.type}: ${message.message} at ${message.lineNum}:${message.linePos}`);
 * }
 * ```
 *
 * @category GPU
 */
declare class GPUShaderModule implements GPUObjectBase {
  label: string;

  /**
   * Zwraca komunikaty kompilacji tego modułu shadera; mogą to być błędy,
   * ostrzeżenia i komunikaty informacyjne.
   */
  getCompilationInfo(): Promise<GPUCompilationInfo>;
}

/** @category GPU */
interface GPUShaderModuleDescriptor extends GPUObjectDescriptorBase {
  code: string;
  sourceMap?: any;
}

/** @category GPU */
type GPUAutoLayoutMode = "auto";

/** @category GPU */
interface GPUPipelineDescriptorBase extends GPUObjectDescriptorBase {
  layout: GPUPipelineLayout | GPUAutoLayoutMode;
}

/** @category GPU */
interface GPUPipelineBase {
  getBindGroupLayout(index: number): GPUBindGroupLayout;
}

/** @category GPU */
interface GPUProgrammableStage {
  module: GPUShaderModule;
  entryPoint?: string;
  constants?: Record<string, number>;
}

/** @category GPU */
declare class GPUComputePipeline implements GPUObjectBase, GPUPipelineBase {
  label: string;

  getBindGroupLayout(index: number): GPUBindGroupLayout;
}

/** @category GPU */
interface GPUComputePipelineDescriptor extends GPUPipelineDescriptorBase {
  compute: GPUProgrammableStage;
}

/** @category GPU */
declare class GPURenderPipeline implements GPUObjectBase, GPUPipelineBase {
  label: string;

  getBindGroupLayout(index: number): GPUBindGroupLayout;
}

/** @category GPU */
interface GPURenderPipelineDescriptor extends GPUPipelineDescriptorBase {
  vertex: GPUVertexState;
  primitive?: GPUPrimitiveState;
  depthStencil?: GPUDepthStencilState;
  multisample?: GPUMultisampleState;
  fragment?: GPUFragmentState;
}

/** @category GPU */
interface GPUPrimitiveState {
  topology?: GPUPrimitiveTopology;
  stripIndexFormat?: GPUIndexFormat;
  frontFace?: GPUFrontFace;
  cullMode?: GPUCullMode;
  unclippedDepth?: boolean;
}

/** @category GPU */
type GPUPrimitiveTopology =
  | "point-list"
  | "line-list"
  | "line-strip"
  | "triangle-list"
  | "triangle-strip";

/** @category GPU */
type GPUFrontFace = "ccw" | "cw";

/** @category GPU */
type GPUCullMode = "none" | "front" | "back";

/** @category GPU */
interface GPUMultisampleState {
  count?: number;
  mask?: number;
  alphaToCoverageEnabled?: boolean;
}

/** @category GPU */
interface GPUFragmentState extends GPUProgrammableStage {
  targets: (GPUColorTargetState | null)[];
}

/** @category GPU */
interface GPUColorTargetState {
  format: GPUTextureFormat;

  blend?: GPUBlendState;
  writeMask?: GPUColorWriteFlags;
}

/** @category GPU */
interface GPUBlendState {
  color: GPUBlendComponent;
  alpha: GPUBlendComponent;
}

/** @category GPU */
type GPUColorWriteFlags = number;

/** @category GPU */
declare class GPUColorWrite {
  static RED: 0x1;
  static GREEN: 0x2;
  static BLUE: 0x4;
  static ALPHA: 0x8;
  static ALL: 0xF;
}

/** @category GPU */
interface GPUBlendComponent {
  operation?: GPUBlendOperation;
  srcFactor?: GPUBlendFactor;
  dstFactor?: GPUBlendFactor;
}

/** @category GPU */
type GPUBlendFactor =
  | "zero"
  | "one"
  | "src"
  | "one-minus-src"
  | "src-alpha"
  | "one-minus-src-alpha"
  | "dst"
  | "one-minus-dst"
  | "dst-alpha"
  | "one-minus-dst-alpha"
  | "src-alpha-saturated"
  | "constant"
  | "one-minus-constant"
  | "src1"
  | "one-minus-src1"
  | "src1-alpha"
  | "one-minus-src1-alpha";

/** @category GPU */
type GPUBlendOperation =
  | "add"
  | "subtract"
  | "reverse-subtract"
  | "min"
  | "max";

/** @category GPU */
interface GPUDepthStencilState {
  format: GPUTextureFormat;

  depthWriteEnabled?: boolean;
  depthCompare?: GPUCompareFunction;

  stencilFront?: GPUStencilFaceState;
  stencilBack?: GPUStencilFaceState;

  stencilReadMask?: number;
  stencilWriteMask?: number;

  depthBias?: number;
  depthBiasSlopeScale?: number;
  depthBiasClamp?: number;
}

/** @category GPU */
interface GPUStencilFaceState {
  compare?: GPUCompareFunction;
  failOp?: GPUStencilOperation;
  depthFailOp?: GPUStencilOperation;
  passOp?: GPUStencilOperation;
}

/** @category GPU */
type GPUStencilOperation =
  | "keep"
  | "zero"
  | "replace"
  | "invert"
  | "increment-clamp"
  | "decrement-clamp"
  | "increment-wrap"
  | "decrement-wrap";

/** @category GPU */
type GPUIndexFormat = "uint16" | "uint32";

/** @category GPU */
type GPUVertexFormat =
  | "uint8x2"
  | "uint8x4"
  | "sint8x2"
  | "sint8x4"
  | "unorm8x2"
  | "unorm8x4"
  | "snorm8x2"
  | "snorm8x4"
  | "uint16x2"
  | "uint16x4"
  | "sint16x2"
  | "sint16x4"
  | "unorm16x2"
  | "unorm16x4"
  | "snorm16x2"
  | "snorm16x4"
  | "float16x2"
  | "float16x4"
  | "float32"
  | "float32x2"
  | "float32x3"
  | "float32x4"
  | "uint32"
  | "uint32x2"
  | "uint32x3"
  | "uint32x4"
  | "sint32"
  | "sint32x2"
  | "sint32x3"
  | "sint32x4"
  | "unorm10-10-10-2";

/** @category GPU */
type GPUVertexStepMode = "vertex" | "instance";

/** @category GPU */
interface GPUVertexState extends GPUProgrammableStage {
  buffers?: (GPUVertexBufferLayout | null)[];
}

/** @category GPU */
interface GPUVertexBufferLayout {
  arrayStride: number;
  stepMode?: GPUVertexStepMode;
  attributes: GPUVertexAttribute[];
}

/** @category GPU */
interface GPUVertexAttribute {
  format: GPUVertexFormat;
  offset: number;

  shaderLocation: number;
}

/** @category GPU */
interface GPUTexelCopyBufferLayout {
  offset?: number;
  bytesPerRow?: number;
  rowsPerImage?: number;
}

/** @category GPU */
declare class GPUCommandBuffer implements GPUObjectBase {
  label: string;
}

/** @category GPU */
interface GPUCommandBufferDescriptor extends GPUObjectDescriptorBase {}

/**
 * Służy do zapisywania poleceń GPU do późniejszego wykonania przez GPU.
 *
 * @example
 * ```ts
 * // Create a command encoder
 * const commandEncoder = device.createCommandEncoder({
 *   label: "Main Command Encoder"
 * });
 *
 * // Record a copy from one buffer to another
 * commandEncoder.copyBufferToBuffer(
 *   sourceBuffer, 0, // Source buffer and offset
 *   destinationBuffer, 0, // Destination buffer and offset
 *   sourceBuffer.size // Size to copy
 * );
 *
 * // Begin a compute pass to execute a compute shader
 * const computePass = commandEncoder.beginComputePass();
 * computePass.setPipeline(computePipeline);
 * computePass.setBindGroup(0, bindGroup);
 * computePass.dispatchWorkgroups(32, 1, 1); // Run 32 workgroups
 * computePass.end();
 *
 * // Begin a render pass to draw to a texture
 * const renderPass = commandEncoder.beginRenderPass({
 *   colorAttachments: [{
 *     view: textureView,
 *     clearValue: { r: 0.0, g: 0.0, b: 0.0, a: 1.0 },
 *     loadOp: "clear",
 *     storeOp: "store"
 *   }]
 * });
 * renderPass.setPipeline(renderPipeline);
 * renderPass.draw(3, 1, 0, 0); // Draw a triangle
 * renderPass.end();
 *
 * // Finish encoding and submit to GPU
 * const commandBuffer = commandEncoder.finish();
 * device.queue.submit([commandBuffer]);
 * ```
 *
 * @category GPU
 */
declare class GPUCommandEncoder implements GPUObjectBase {
  label: string;

  beginRenderPass(descriptor: GPURenderPassDescriptor): GPURenderPassEncoder;
  beginComputePass(
    descriptor?: GPUComputePassDescriptor,
  ): GPUComputePassEncoder;

  copyBufferToBuffer(
    source: GPUBuffer,
    sourceOffset: number,
    destination: GPUBuffer,
    destinationOffset: number,
    size: number,
  ): undefined;

  copyBufferToTexture(
    source: GPUTexelCopyBufferInfo,
    destination: GPUTexelCopyTextureInfo,
    copySize: GPUExtent3D,
  ): undefined;

  copyTextureToBuffer(
    source: GPUTexelCopyTextureInfo,
    destination: GPUTexelCopyBufferInfo,
    copySize: GPUExtent3D,
  ): undefined;

  copyTextureToTexture(
    source: GPUTexelCopyTextureInfo,
    destination: GPUTexelCopyTextureInfo,
    copySize: GPUExtent3D,
  ): undefined;

  clearBuffer(
    destination: GPUBuffer,
    destinationOffset?: number,
    size?: number,
  ): undefined;

  pushDebugGroup(groupLabel: string): undefined;
  popDebugGroup(): undefined;
  insertDebugMarker(markerLabel: string): undefined;

  writeTimestamp(querySet: GPUQuerySet, queryIndex: number): undefined;

  resolveQuerySet(
    querySet: GPUQuerySet,
    firstQuery: number,
    queryCount: number,
    destination: GPUBuffer,
    destinationOffset: number,
  ): undefined;

  finish(descriptor?: GPUCommandBufferDescriptor): GPUCommandBuffer;
}

/** @category GPU */
interface GPUCommandEncoderDescriptor extends GPUObjectDescriptorBase {}

/** @category GPU */
interface GPUTexelCopyBufferInfo extends GPUTexelCopyBufferLayout {
  buffer: GPUBuffer;
}

/** @category GPU */
interface GPUTexelCopyTextureInfo {
  texture: GPUTexture;
  mipLevel?: number;
  origin?: GPUOrigin3D;
  aspect?: GPUTextureAspect;
}

/** @category GPU */
interface GPUProgrammablePassEncoder {
  setBindGroup(
    index: number,
    bindGroup: GPUBindGroup | null,
    dynamicOffsets?: number[],
  ): undefined;

  setBindGroup(
    index: number,
    bindGroup: GPUBindGroup | null,
    dynamicOffsetsData: Uint32Array,
    dynamicOffsetsDataStart: number,
    dynamicOffsetsDataLength: number,
  ): undefined;

  pushDebugGroup(groupLabel: string): undefined;
  popDebugGroup(): undefined;
  insertDebugMarker(markerLabel: string): undefined;
}

/** @category GPU */
declare class GPUComputePassEncoder
  implements GPUObjectBase, GPUProgrammablePassEncoder {
  label: string;
  setBindGroup(
    index: number,
    bindGroup: GPUBindGroup | null,
    dynamicOffsets?: number[],
  ): undefined;
  setBindGroup(
    index: number,
    bindGroup: GPUBindGroup | null,
    dynamicOffsetsData: Uint32Array,
    dynamicOffsetsDataStart: number,
    dynamicOffsetsDataLength: number,
  ): undefined;
  pushDebugGroup(groupLabel: string): undefined;
  popDebugGroup(): undefined;
  insertDebugMarker(markerLabel: string): undefined;
  setPipeline(pipeline: GPUComputePipeline): undefined;
  dispatchWorkgroups(x: number, y?: number, z?: number): undefined;
  dispatchWorkgroupsIndirect(
    indirectBuffer: GPUBuffer,
    indirectOffset: number,
  ): undefined;

  end(): undefined;
}

/** @category GPU */
interface GPUComputePassTimestampWrites {
  querySet: GPUQuerySet;
  beginningOfPassWriteIndex?: number;
  endOfPassWriteIndex?: number;
}

/** @category GPU */
interface GPUComputePassDescriptor extends GPUObjectDescriptorBase {
  timestampWrites?: GPUComputePassTimestampWrites;
}

/** @category GPU */
interface GPURenderEncoderBase {
  setPipeline(pipeline: GPURenderPipeline): undefined;

  setIndexBuffer(
    buffer: GPUBuffer,
    indexFormat: GPUIndexFormat,
    offset?: number,
    size?: number,
  ): undefined;
  setVertexBuffer(
    slot: number,
    buffer: GPUBuffer,
    offset?: number,
    size?: number,
  ): undefined;

  draw(
    vertexCount: number,
    instanceCount?: number,
    firstVertex?: number,
    firstInstance?: number,
  ): undefined;
  drawIndexed(
    indexCount: number,
    instanceCount?: number,
    firstIndex?: number,
    baseVertex?: number,
    firstInstance?: number,
  ): undefined;

  drawIndirect(indirectBuffer: GPUBuffer, indirectOffset: number): undefined;
  drawIndexedIndirect(
    indirectBuffer: GPUBuffer,
    indirectOffset: number,
  ): undefined;
}

/** @category GPU */
declare class GPURenderPassEncoder
  implements GPUObjectBase, GPUProgrammablePassEncoder, GPURenderEncoderBase {
  label: string;
  setBindGroup(
    index: number,
    bindGroup: GPUBindGroup | null,
    dynamicOffsets?: number[],
  ): undefined;
  setBindGroup(
    index: number,
    bindGroup: GPUBindGroup | null,
    dynamicOffsetsData: Uint32Array,
    dynamicOffsetsDataStart: number,
    dynamicOffsetsDataLength: number,
  ): undefined;
  pushDebugGroup(groupLabel: string): undefined;
  popDebugGroup(): undefined;
  insertDebugMarker(markerLabel: string): undefined;
  setPipeline(pipeline: GPURenderPipeline): undefined;
  setIndexBuffer(
    buffer: GPUBuffer,
    indexFormat: GPUIndexFormat,
    offset?: number,
    size?: number,
  ): undefined;
  setVertexBuffer(
    slot: number,
    buffer: GPUBuffer,
    offset?: number,
    size?: number,
  ): undefined;
  draw(
    vertexCount: number,
    instanceCount?: number,
    firstVertex?: number,
    firstInstance?: number,
  ): undefined;
  drawIndexed(
    indexCount: number,
    instanceCount?: number,
    firstIndex?: number,
    baseVertex?: number,
    firstInstance?: number,
  ): undefined;
  drawIndirect(indirectBuffer: GPUBuffer, indirectOffset: number): undefined;
  drawIndexedIndirect(
    indirectBuffer: GPUBuffer,
    indirectOffset: number,
  ): undefined;

  setViewport(
    x: number,
    y: number,
    width: number,
    height: number,
    minDepth: number,
    maxDepth: number,
  ): undefined;

  setScissorRect(
    x: number,
    y: number,
    width: number,
    height: number,
  ): undefined;

  setBlendConstant(color: GPUColor): undefined;
  setStencilReference(reference: number): undefined;

  beginOcclusionQuery(queryIndex: number): undefined;
  endOcclusionQuery(): undefined;

  executeBundles(bundles: GPURenderBundle[]): undefined;
  end(): undefined;
}

/** @category GPU */
interface GPURenderPassTimestampWrites {
  querySet: GPUQuerySet;
  beginningOfPassWriteIndex?: number;
  endOfPassWriteIndex?: number;
}

/** @category GPU */
interface GPURenderPassDescriptor extends GPUObjectDescriptorBase {
  colorAttachments: (GPURenderPassColorAttachment | null)[];
  depthStencilAttachment?: GPURenderPassDepthStencilAttachment;
  occlusionQuerySet?: GPUQuerySet;
  timestampWrites?: GPURenderPassTimestampWrites;
}

/** @category GPU */
interface GPURenderPassColorAttachment {
  view: GPUTextureView;
  resolveTarget?: GPUTextureView;

  clearValue?: GPUColor;
  loadOp: GPULoadOp;
  storeOp: GPUStoreOp;
}

/** @category GPU */
interface GPURenderPassDepthStencilAttachment {
  view: GPUTextureView;

  depthClearValue?: number;
  depthLoadOp?: GPULoadOp;
  depthStoreOp?: GPUStoreOp;
  depthReadOnly?: boolean;

  stencilClearValue?: number;
  stencilLoadOp?: GPULoadOp;
  stencilStoreOp?: GPUStoreOp;
  stencilReadOnly?: boolean;
}

/** @category GPU */
type GPULoadOp = "load" | "clear";

/** @category GPU */
type GPUStoreOp = "store" | "discard";

/** @category GPU */
declare class GPURenderBundle implements GPUObjectBase {
  label: string;
}

/** @category GPU */
interface GPURenderBundleDescriptor extends GPUObjectDescriptorBase {}

/** @category GPU */
declare class GPURenderBundleEncoder
  implements GPUObjectBase, GPUProgrammablePassEncoder, GPURenderEncoderBase {
  label: string;
  draw(
    vertexCount: number,
    instanceCount?: number,
    firstVertex?: number,
    firstInstance?: number,
  ): undefined;
  drawIndexed(
    indexCount: number,
    instanceCount?: number,
    firstIndex?: number,
    baseVertex?: number,
    firstInstance?: number,
  ): undefined;
  drawIndexedIndirect(
    indirectBuffer: GPUBuffer,
    indirectOffset: number,
  ): undefined;
  drawIndirect(indirectBuffer: GPUBuffer, indirectOffset: number): undefined;
  insertDebugMarker(markerLabel: string): undefined;
  popDebugGroup(): undefined;
  pushDebugGroup(groupLabel: string): undefined;
  setBindGroup(
    index: number,
    bindGroup: GPUBindGroup | null,
    dynamicOffsets?: number[],
  ): undefined;
  setBindGroup(
    index: number,
    bindGroup: GPUBindGroup | null,
    dynamicOffsetsData: Uint32Array,
    dynamicOffsetsDataStart: number,
    dynamicOffsetsDataLength: number,
  ): undefined;
  setIndexBuffer(
    buffer: GPUBuffer,
    indexFormat: GPUIndexFormat,
    offset?: number,
    size?: number,
  ): undefined;
  setPipeline(pipeline: GPURenderPipeline): undefined;
  setVertexBuffer(
    slot: number,
    buffer: GPUBuffer,
    offset?: number,
    size?: number,
  ): undefined;

  finish(descriptor?: GPURenderBundleDescriptor): GPURenderBundle;
}

/** @category GPU */
interface GPURenderPassLayout extends GPUObjectDescriptorBase {
  colorFormats: (GPUTextureFormat | null)[];
  depthStencilFormat?: GPUTextureFormat;
  sampleCount?: number;
}

/** @category GPU */
interface GPURenderBundleEncoderDescriptor extends GPURenderPassLayout {
  depthReadOnly?: boolean;
  stencilReadOnly?: boolean;
}

/**
 * Kolejka do wysyłania poleceń do GPU.
 *
 * @example
 * ```ts
 * // Get a queue from the device (each device has a default queue)
 * const queue = device.queue;
 *
 * // Write data to a buffer
 * const buffer = device.createBuffer({
 *   size: data.byteLength,
 *   usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.STORAGE
 * });
 * queue.writeBuffer(buffer, 0, data);
 *
 * // Submit command buffers to the GPU for execution
 * const commandBuffer = commandEncoder.finish();
 * queue.submit([commandBuffer]);
 *
 * // Wait for all submitted operations to complete
 * await queue.onSubmittedWorkDone();
 *
 * // Example: Write data to a texture
 * const texture = device.createTexture({
 *   size: { width: 256, height: 256 },
 *   format: "rgba8unorm",
 *   usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
 * });
 *
 * const data = new Uint8Array(256 * 256 * 4); // RGBA data
 * // Fill data with your texture content...
 *
 * queue.writeTexture(
 *   { texture },
 *   data,
 *   { bytesPerRow: 256 * 4 },
 *   { width: 256, height: 256 }
 * );
 * ```
 *
 * @category GPU
 */
declare class GPUQueue implements GPUObjectBase {
  label: string;

  submit(commandBuffers: GPUCommandBuffer[]): undefined;

  onSubmittedWorkDone(): Promise<undefined>;

  writeBuffer(
    buffer: GPUBuffer,
    bufferOffset: number,
    data: BufferSource,
    dataOffset?: number,
    size?: number,
  ): undefined;

  writeTexture(
    destination: GPUTexelCopyTextureInfo,
    data: BufferSource,
    dataLayout: GPUTexelCopyBufferLayout,
    size: GPUExtent3D,
  ): undefined;
}

/** @category GPU */
declare class GPUQuerySet implements GPUObjectBase {
  label: string;

  destroy(): undefined;

  readonly type: GPUQueryType;
  readonly count: number;
}

/** @category GPU */
interface GPUQuerySetDescriptor extends GPUObjectDescriptorBase {
  type: GPUQueryType;
  count: number;
}

/** @category GPU */
type GPUQueryType = "occlusion" | "timestamp";

/** @category GPU */
type GPUDeviceLostReason = "destroyed";

/** @category GPU */
interface GPUDeviceLostInfo {
  readonly reason: GPUDeviceLostReason;
  readonly message: string;
}

/**
 * Interfejs **`GPUError`** z WebGPU API to interfejs bazowy błędów zgłaszanych
 * przez GPUDevice.popErrorScope i zdarzenie GPUDevice.uncapturederror_event.
 * Dostępny tylko w bezpiecznych kontekstach.
 *
 * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/GPUError)
 * @category GPU
 */
interface GPUError {
  /**
   * Właściwość tylko do odczytu **`message`** — tekst.
   * Właściwość tylko do odczytu **`message`** interfejsu GPUError podaje
   * czytelny dla człowieka komunikat wyjaśniający, dlaczego wystąpił błąd.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/docs/Web/API/GPUError/message)
   */
  readonly message: string;
}

/** @category GPU */
declare var GPUError: {
  prototype: GPUError;
  new (): GPUError;
};

/** @category GPU */
interface GPUOutOfMemoryError extends GPUError {}

/** @category GPU */
declare var GPUOutOfMemoryError: {
  prototype: GPUOutOfMemoryError;
  new (message?: string): GPUOutOfMemoryError;
};

/** @category GPU */
interface GPUValidationError extends GPUError {}

/** @category GPU */
declare var GPUValidationError: {
  prototype: GPUValidationError;
  new (message?: string): GPUValidationError;
};

/** @category GPU */
interface GPUInternalError extends GPUError {}

/** @category GPU */
declare var GPUInternalError: {
  prototype: GPUInternalError;
  new (message?: string): GPUInternalError;
};

/** @category GPU */
type GPUErrorFilter = "out-of-memory" | "validation" | "internal";

/** @category GPU */
declare class GPUUncapturedErrorEvent extends Event {
  constructor(
    type: string,
    gpuUncapturedErrorEventInitDict: GPUUncapturedErrorEventInit,
  );

  readonly error: GPUError;
}

/** @category GPU */
interface GPUUncapturedErrorEventInit extends EventInit {
  error: GPUError;
}

/** @category GPU */
interface GPUColorDict {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** @category GPU */
type GPUColor = number[] | GPUColorDict;

/** @category GPU */
interface GPUOrigin3DDict {
  x?: number;
  y?: number;
  z?: number;
}

/** @category GPU */
type GPUOrigin3D = number[] | GPUOrigin3DDict;

/** @category GPU */
interface GPUExtent3DDict {
  width: number;
  height?: number;
  depthOrArrayLayers?: number;
}

/** @category GPU */
type GPUExtent3D = number[] | GPUExtent3DDict;

// Copyright 2018-2026 the Deno authors. MIT license.

// deno-lint-ignore-file no-explicit-any no-var

/**
 * Opcje konfiguracji zdarzenia "close" obiektu `WebSocket`.
 *
 * @example
 * ```ts
 * // Creating a custom close event with specific parameters
 * const closeEventInit: CloseEventInit = {
 *   code: 1000,
 *   reason: "Normal closure",
 *   wasClean: true,
 * };
 * const event = new CloseEvent("close", closeEventInit);
 * ```
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/CloseEvent/CloseEvent
 * @category WebSockets
 */
interface CloseEventInit extends EventInit {
  code?: number;
  reason?: string;
  wasClean?: boolean;
}

/**
 * Interfejs `CloseEvent` to zdarzenie, które zachodzi, gdy połączenie
 * `WebSocket` zostaje zamknięte.
 *
 * To zdarzenie jest wysyłane do klienta po zamknięciu połączenia; właściwości
 * `code`, `reason` i `wasClean` mówią, dlaczego połączenie zamknięto.
 *
 * @example
 * ```ts
 * // Handling a close event
 * ws.addEventListener("close", (event: CloseEvent) => {
 *   console.log(`Connection closed with code ${event.code}`);
 *   console.log(`Reason: ${event.reason}`);
 *   console.log(`Clean close: ${event.wasClean}`);
 *
 *   if (event.code === 1006) {
 *     console.log("Connection closed abnormally");
 *   }
 * });
 * ```
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/CloseEvent
 * @category WebSockets
 */
interface CloseEvent extends Event {
  /**
   * Zwraca kod zamknięcia połączenia WebSocket podany przez serwer.
   */
  readonly code: number;
  /**
   * Zwraca powód zamknięcia połączenia WebSocket podany przez serwer.
   */
  readonly reason: string;
  /**
   * Zwraca true, jeśli połączenie zamknięto czysto, w przeciwnym razie false.
   */
  readonly wasClean: boolean;
}

/**
 * Interfejs konstruktora do tworzenia instancji `CloseEvent`.
 *
 * @example
 * ```ts
 * // Creating a custom close event
 * const event = new CloseEvent("close", {
 *   code: 1000,
 *   reason: "Normal closure",
 *   wasClean: true,
 * });
 *
 * // Dispatching the event
 * myWebSocket.dispatchEvent(event);
 * ```
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/CloseEvent/CloseEvent
 * @category WebSockets
 */
declare var CloseEvent: {
  readonly prototype: CloseEvent;
  new (type: string, eventInitDict?: CloseEventInit): CloseEvent;
};

/**
 * Interfejs przypisujący nazwom zdarzeń `WebSocket` odpowiadające im typy
 * zdarzeń. Służy do silnie typowanej obsługi zdarzeń przez `addEventListener` i
 * `removeEventListener`.
 *
 * @example
 * ```ts
 * // Using with TypeScript for strongly-typed event handling
 * const ws = new WebSocket("ws://localhost:8080");
 *
 * ws.addEventListener("open", (event) => {
 *   console.log("Connection established");
 * });
 *
 * ws.addEventListener("message", (event: MessageEvent) => {
 *   console.log(`Received: ${event.data}`);
 * });
 * ```
 *
 * @category WebSockets
 */
interface WebSocketEventMap {
  close: CloseEvent;
  error: Event;
  message: MessageEvent;
  open: Event;
}

/**
 * API do tworzenia połączenia WebSocket z serwerem i zarządzania nim oraz do
 * wysyłania i odbierania danych przez to połączenie.
 *
 * Jeśli chcesz utworzyć serwer WebSocket, zobacz `Deno.upgradeWebSocket()`.
 *
 * @example
 * ```ts
 * // Creating a WebSocket connection
 * const ws = new WebSocket("ws://localhost:8080");
 *
 * // Setting up event handlers
 * ws.onopen = (event) => {
 *   console.log("Connected to the server");
 *   ws.send("Hello Server!");
 * };
 *
 * ws.onmessage = (event) => {
 *   console.log(`Received: ${event.data}`);
 * };
 *
 * ws.onerror = (event) => {
 *   console.error("WebSocket error observed:", event);
 * };
 *
 * ws.onclose = (event) => {
 *   console.log(`WebSocket closed: Code=${event.code}, Reason=${event.reason}`);
 * };
 * ```
 *
 * @see https://developer.mozilla.org/docs/Web/API/WebSocket
 * @tags allow-net
 * @category WebSockets
 */
interface WebSocket extends EventTarget {
  /**
   * Zwraca tekst określający, w jakiej postaci dane binarne z obiektu WebSocket
   * są udostępniane skryptom:
   *
   * Można go ustawić, żeby zmienić postać zwracanych danych binarnych.
   * Domyślnie "blob".
   *
   * ```ts
   * const ws = new WebSocket("ws://localhost:8080");
   * ws.binaryType = "arraybuffer";
   * ```
   */
  binaryType: BinaryType;
  /**
   * Zwraca liczbę bajtów danych aplikacji (tekstu UTF-8 i danych binarnych),
   * które dodano do kolejki przez send(), ale jeszcze nie wysłano do sieci.
   *
   * Jeśli połączenie WebSocket jest zamknięte, wartość tego atrybutu tylko
   * rośnie z każdym wywołaniem metody send(). (Liczba nie wraca do zera po
   * zamknięciu połączenia.)
   *
   * ```ts
   * const ws = new WebSocket("ws://localhost:8080");
   * ws.send("Hello, world!");
   * console.log(ws.bufferedAmount); // 13
   * ```
   */
  readonly bufferedAmount: number;
  /**
   * Zwraca rozszerzenia wybrane przez serwer, jeśli są.
   *
   * Rozszerzenia WebSocket dodają opcjonalne funkcje, uzgadniane przy
   * nawiązywaniu połączenia (handshake) przez nagłówek
   * `Sec-WebSocket-Extensions`.
   *
   * W chwili pisania zarejestrowane są dwa rozszerzenia:
   *
   * - [`permessage-deflate`](https://www.rfc-editor.org/rfc/rfc7692.html):
   *   włącza kompresję każdej wiadomości algorytmem DEFLATE.
   * - [`bbf-usp-protocol`](https://usp.technology/): używane przez User
   *   Services Platform (USP) organizacji Broadband Forum.
   *
   * Pełna lista: [IANA WebSocket Extensions](https://www.iana.org/assignments/websocket/websocket.xml#extension-name).
   *
   * Przykład:
   *
   * ```ts
   * const ws = new WebSocket("ws://localhost:8080");
   * console.log(ws.extensions); // e.g., "permessage-deflate"
   * ```
   */
  readonly extensions: string;
  onclose: ((this: WebSocket, ev: CloseEvent) => any) | null;
  onerror: ((this: WebSocket, ev: Event | ErrorEvent) => any) | null;
  onmessage: ((this: WebSocket, ev: MessageEvent) => any) | null;
  onopen: ((this: WebSocket, ev: Event) => any) | null;
  /**
   * Zwraca podprotokół wybrany przez serwer, jeśli jest. Razem z tablicową
   * postacią drugiego argumentu konstruktora pozwala uzgodnić podprotokół.
   */
  readonly protocol: string;
  /**
   * Zwraca stan połączenia obiektu WebSocket. Może mieć wartości opisane niżej.
   */
  readonly readyState: number;
  /**
   * Zwraca adres URL użyty do nawiązania połączenia WebSocket.
   */
  readonly url: string;
  /**
   * Zamyka połączenie WebSocket, opcjonalnie z code jako kodem zamknięcia i
   * reason jako powodem zamknięcia połączenia WebSocket.
   */
  close(code?: number, reason?: string): void;
  /**
   * Wysyła dane przez połączenie WebSocket. data może być tekstem, Blob,
   * ArrayBuffer lub ArrayBufferView.
   */
  send(data: string | ArrayBufferLike | Blob | ArrayBufferView): void;
  readonly CLOSED: number;
  readonly CLOSING: number;
  readonly CONNECTING: number;
  readonly OPEN: number;
  addEventListener<K extends keyof WebSocketEventMap>(
    type: K,
    listener: (this: WebSocket, ev: WebSocketEventMap[K]) => any,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof WebSocketEventMap>(
    type: K,
    listener: (this: WebSocket, ev: WebSocketEventMap[K]) => any,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

/**
 * Interfejs konstruktora do tworzenia instancji `WebSocket`.
 *
 * Konstruktor `WebSocket` tworzy i zwraca nowy obiekt `WebSocket`, który jest
 * połączeniem z serwerem `WebSocket`.
 *
 * @example
 * ```ts
 * // Basic WebSocket connection
 * const ws = new WebSocket("ws://localhost:8080");
 *
 * // WebSocket with protocol specification
 * const wsWithProtocol = new WebSocket("ws://localhost:8080", "json");
 *
 * // WebSocket with multiple protocol options (server will select one)
 * const wsWithProtocols = new WebSocket("ws://localhost:8080", ["json", "xml"]);
 *
 * // Using URL object instead of string
 * const url = new URL("ws://localhost:8080/path");
 * const wsWithUrl = new WebSocket(url);
 *
 * // WebSocket with headers
 * const wsWithProtocols = new WebSocket("ws://localhost:8080", {
 *   headers: {
 *     "Authorization": "Bearer foo",
 *   },
 * });
 * ```
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/WebSocket
 * @category WebSockets
 */
declare var WebSocket: {
  readonly prototype: WebSocket;
  new (
    url: string | URL,
    protocolsOrOptions?: string | string[] | WebSocketOptions,
  ): WebSocket;
  readonly CLOSED: number;
  readonly CLOSING: number;
  readonly CONNECTING: number;
  readonly OPEN: number;
};

/**
 * Opcje instancji WebSocket. To funkcja niestandardowa.
 *
 * @category WebSockets
 */
interface WebSocketOptions {
  /**
   * Podprotokół lub podprotokoły, których klient chce używać, w kolejności
   * preferencji.
   */
  protocols?: string | string[];
  /**
   * Obiekt Headers, literał obiektu albo tablica dwuelementowych tablic,
   * ustawiające nagłówki nawiązywania połączenia (handshake). To funkcja
   * niestandardowa.
   */
  headers?: HeadersInit;
  /**
   * Instancja `HttpClient` używana przy tworzeniu połączenia WebSocket.
   * Przydaje się, gdy trzeba połączyć się przez proxy albo dostosować
   * ustawienia TLS.
   *
   * ```ts
   * const client = Deno.createHttpClient({
   *   proxy: {
   *     transport: "unix",
   *     path: "/path/to/socket",
   *   },
   * });
   *
   * const ws = new WebSocket("ws://localhost:8000/socket", { client });
   * ```
   *
   * @experimental
   */
  client?: Deno.HttpClient;
}

/**
 * Określa typ danych binarnych odbieranych przez połączenie `WebSocket`.
 *
 * - `"blob"`: dane binarne są zwracane jako obiekty `Blob`
 * - `"arraybuffer"`: dane binarne są zwracane jako obiekty `ArrayBuffer`
 *
 * @example
 * ```ts
 * // Setting up WebSocket for binary data as ArrayBuffer
 * const ws = new WebSocket("ws://localhost:8080");
 * ws.binaryType = "arraybuffer";
 *
 * ws.onmessage = (event) => {
 *   if (event.data instanceof ArrayBuffer) {
 *     // Process binary data
 *     const view = new Uint8Array(event.data);
 *     console.log(`Received binary data of ${view.length} bytes`);
 *   } else {
 *     // Process text data
 *     console.log(`Received text: ${event.data}`);
 *   }
 * };
 *
 * // Sending binary data
 * const binaryData = new Uint8Array([1, 2, 3, 4]);
 * ws.send(binaryData.buffer);
 * ```
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/binaryType
 * @category WebSockets
 */
type BinaryType = "arraybuffer" | "blob";

// Copyright 2018-2026 the Deno authors. MIT license.

// deno-lint-ignore-file no-explicit-any no-var

/**
 * Ten interfejs Web Storage API daje dostęp do pamięci sesji lub pamięci
 * lokalnej (session/local storage) danej domeny. Pozwala np. dodawać, zmieniać
 * lub usuwać zapisane elementy danych.
 *
 * @category Storage
 */
interface Storage {
  /**
   * Zwraca liczbę par klucz–wartość obecnych w liście związanej z obiektem.
   */
  readonly length: number;
  /**
   * Usuwa z listy związanej z obiektem wszystkie pary klucz–wartość, jeśli
   * jakieś są.
   */
  clear(): void;
  /**
   * Zwraca bieżącą wartość związaną z podanym kluczem albo null, jeśli takiego
   * klucza nie ma w liście związanej z obiektem.
   */
  getItem(key: string): string | null;
  /**
   * Zwraca nazwę n-tego klucza z listy albo null, jeśli n jest większe lub
   * równe liczbie par klucz–wartość w obiekcie.
   */
  key(index: number): string | null;
  /**
   * Usuwa z listy związanej z obiektem parę klucz–wartość o podanym kluczu,
   * jeśli taka para istnieje.
   */
  removeItem(key: string): void;
  /**
   * Ustawia wartość pary o kluczu key na value; jeśli wcześniej nie było pary
   * dla tego klucza, tworzy nową parę klucz–wartość.
   *
   * Rzuca DOMException "QuotaExceededError", jeśli nie udało się ustawić nowej
   * wartości. (Ustawienie może się nie udać np. gdy użytkownik wyłączył pamięć
   * dla tej witryny albo przekroczono limit.)
   */
  setItem(key: string, value: string): void;
  [name: string]: any;
}

/**
 * Ten interfejs Web Storage API daje dostęp do pamięci sesji lub pamięci
 * lokalnej danej domeny. Instancji tego interfejsu nie da się tworzyć; dostęp
 * do nich jest przez globalne {@linkcode localStorage} i {@linkcode sessionStorage}.
 *
 * @see https://developer.mozilla.org/docs/Web/API/Storage
 *
 * @category Storage
 */
declare var Storage: {
  readonly prototype: Storage;
  new (): never;
};

// Copyright 2018-2026 the Deno authors. MIT license.

// deno-lint-ignore-file no-var

/**
 * Określa, czy przy dekodowaniu obrazu stosować konwersję przestrzeni barw.
 * Wartość none albo default (domyślnie). Wartość default oznacza zachowanie
 * zależne od implementacji.
 *
 * @category Canvas
 */
type ColorSpaceConversion = "default" | "none";

/**
 * Określa orientację obrazu bitmapy.
 *
 * @category Canvas
 */
type ImageOrientation = "flipY" | "from-image" | "none";

/**
 * Określa, czy kanały barw bitmapy mają być wstępnie przemnożone przez kanał
 * alfa.
 *
 * @category Canvas
 */
type PremultiplyAlpha = "default" | "none" | "premultiply";

/**
 * Określa algorytm zmiany rozmiaru danych wejściowych do wymiarów wyjściowych.
 * Jedna z wartości `pixelated`, `low` (domyślnie), `medium` lub `high`.
 *
 * @category Canvas
 */
type ResizeQuality = "high" | "low" | "medium" | "pixelated";

/**
 * Typ `ImageBitmapSource` to źródło danych obrazu, z którego można utworzyć
 * `ImageBitmap`.
 *
 * @category Canvas
 */
type ImageBitmapSource = Blob | ImageData | ImageBitmap;

/**
 * Opcje {@linkcode createImageBitmap}.
 *
 * @category Canvas
 */
interface ImageBitmapOptions {
  /**
   * Określa, czy przy dekodowaniu obrazu stosować konwersję przestrzeni barw.
   * Wartość none albo default (domyślnie). Wartość default oznacza zachowanie
   * zależne od implementacji.
   */
  colorSpaceConversion?: ColorSpaceConversion;
  /** Określa orientację obrazu bitmapy. */
  imageOrientation?: ImageOrientation;
  /**
   * Określa, czy kanały barw bitmapy mają być wstępnie przemnożone przez kanał
   * alfa. Jedna z wartości none, premultiply lub default (domyślnie).
   */
  premultiplyAlpha?: PremultiplyAlpha;
  /** Wysokość wyjściowa. */
  resizeHeight?: number;
  /**
   * Określa algorytm zmiany rozmiaru danych wejściowych do wymiarów
   * wyjściowych. Jedna z wartości pixelated, low (domyślnie), medium lub high.
   */
  resizeQuality?: ResizeQuality;
  /** Szerokość wyjściowa. */
  resizeWidth?: number;
}

/**
 * Tworzy nowy obiekt {@linkcode ImageBitmap} z podanego źródła.
 *
 * @param image Obraz, z którego ma powstać {@linkcode ImageBitmap}.
 * @param options Opcje tworzenia {@linkcode ImageBitmap}.
 *
 * @category Canvas
 *
 * @example
 * ```ts
 * try {
 *   // Fetch an image
 *   const response = await fetch("https://example.com/image.png");
 *   const blob = await response.blob();
 *
 *   // Basic usage
 *   const basicBitmap = await createImageBitmap(blob);
 *   console.log("Basic bitmap size:", basicBitmap.width, basicBitmap.height);
 *
 *   // With options
 *   const resizedBitmap = await createImageBitmap(blob, {
 *     resizeWidth: 100,
 *     resizeHeight: 100,
 *     resizeQuality: "high",
 *     imageOrientation: "flipY"
 *   });
 *
 *   // Cleanup when done
 *   basicBitmap.close();
 *   resizedBitmap.close();
 * } catch (error) {
 *   console.error("Failed to create ImageBitmap:", error);
 * }
 * ```
 * @see https://developer.mozilla.org/en-US/docs/Web/API/createImageBitmap
 */
declare function createImageBitmap(
  image: ImageBitmapSource,
  options?: ImageBitmapOptions,
): Promise<ImageBitmap>;
/**
 * Tworzy nowy obiekt {@linkcode ImageBitmap} z podanego źródła, przycinając go
 * do podanego prostokąta.
 *
 * @param image Obraz, z którego ma powstać {@linkcode ImageBitmap}.
 * @param sx Współrzędna x lewego górnego narożnika prostokąta, z którego
 * zostanie wycięty {@linkcode ImageBitmap}.
 * @param sy Współrzędna y lewego górnego narożnika prostokąta, z którego
 * zostanie wycięty {@linkcode ImageBitmap}.
 * @param sw Szerokość prostokąta, z którego zostanie wycięty {@linkcode ImageBitmap}.
 * @param sh Wysokość prostokąta, z którego zostanie wycięty {@linkcode ImageBitmap}.
 * @param options Opcje tworzenia {@linkcode ImageBitmap}.
 *
 * @category Canvas
 *
 * @example
 * ```ts
 * try {
 *   // Fetch an image
 *   const response = await fetch("https://example.com/image.png");
 *   const blob = await response.blob();
 *
 *   // Cropping parameters
 *   const croppedBitmap = await createImageBitmap(
 *     blob,
 *     0,    // sx: start x
 *     0,    // sy: start y
 *     50,   // sw: source width
 *     50,   // sh: source height
 *   );
 *
 *   // Cleanup when done
 *   croppedBitmap.close();
 * } catch (error) {
 *   console.error("Failed to create ImageBitmap:", error);
 * }
 * ```
 * @see
 * https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap
 */
declare function createImageBitmap(
  image: ImageBitmapSource,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  options?: ImageBitmapOptions,
): Promise<ImageBitmap>;

/**
 * Interfejs `ImageBitmap` to obraz bitmapowy, który można narysować na płótnie
 * (canvas).
 *
 * @category Canvas
 */
interface ImageBitmap {
  /**
   * Wysokość bitmapy.
   */
  readonly height: number;
  /**
   * Szerokość bitmapy.
   */
  readonly width: number;
  /**
   * Zwalnia zasoby imageBitmap.
   */
  close(): void;
}

/**
 * `ImageBitmap` to obraz bitmapowy, który można narysować na płótnie (canvas).
 *
 * @category Canvas
 */
declare var ImageBitmap: {
  prototype: ImageBitmap;
  new (): ImageBitmap;
};

/** @category Canvas */
type OffscreenRenderingContextId = "bitmaprenderer" | "webgpu";
/** @category Canvas */
type OffscreenRenderingContext = ImageBitmapRenderingContext | GPUCanvasContext;

/** @category Canvas */
interface ImageEncodeOptions {
  quality?: number;
  type?: string;
}

/** @category Canvas */
type GPUCanvasAlphaMode = "opaque" | "premultiplied";

/** @category Canvas */
type GPUPresentMode =
  | "auto-vsync"
  | "auto-no-vsync"
  | "fifo"
  | "fifo-relaxed"
  | "immediate"
  | "mailbox";

/** @category Canvas */
interface GPUCanvasConfiguration {
  device: GPUDevice;
  format: GPUTextureFormat;
  usage?: GPUTextureUsageFlags;
  viewFormats?: GPUTextureFormat[];
  colorSpace?: "srgb" | "display-p3";
  alphaMode?: GPUCanvasAlphaMode;

  // rozszerzenie względem specyfikacji
  presentMode?: GPUPresentMode;
}

/**
 * Kontekst renderowania, który wyświetla obrazy renderowane przez WebGPU na
 * {@linkcode OffscreenCanvas}. Uzyskuje się go przez {@linkcode OffscreenCanvas.getContext}
 * z identyfikatorem kontekstu `"webgpu"`.
 *
 * @category Canvas
 */
interface GPUCanvasContext {
  /** Płótno, z którym związany jest ten kontekst. */
  readonly canvas: OffscreenCanvas;

  configure(configuration: GPUCanvasConfiguration): undefined;
  getConfiguration(): GPUCanvasConfiguration | null;
  unconfigure(): undefined;
  getCurrentTexture(): GPUTexture;
}
/**
 * Obiekt konstruktora {@linkcode GPUCanvasContext}.
 *
 * `GPUCanvasContext` uzyskuje się przez {@linkcode OffscreenCanvas.getContext}
 * z identyfikatorem kontekstu `"webgpu"`, a nie przez bezpośrednie tworzenie.
 *
 * @category Canvas
 */
declare var GPUCanvasContext: {
  prototype: GPUCanvasContext;
};

/**
 * Kontekst renderowania, który wyświetla zawartość {@linkcode ImageBitmap} na
 * {@linkcode OffscreenCanvas}. Uzyskuje się go przez {@linkcode OffscreenCanvas.getContext}
 * z identyfikatorem kontekstu `"bitmaprenderer"`.
 *
 * @category Canvas
 */
interface ImageBitmapRenderingContext {
  /** Płótno, z którym związany jest ten kontekst. */
  readonly canvas: OffscreenCanvas;

  transferFromImageBitmap(bitmap: ImageBitmap | null): undefined;
}
/**
 * Obiekt konstruktora {@linkcode ImageBitmapRenderingContext}.
 *
 * `ImageBitmapRenderingContext` uzyskuje się przez {@linkcode OffscreenCanvas.getContext}
 * z identyfikatorem kontekstu `"bitmaprenderer"`, a nie przez bezpośrednie
 * tworzenie.
 *
 * @category Canvas
 */
declare var ImageBitmapRenderingContext: {
  prototype: ImageBitmapRenderingContext;
};

/**
 * Płótno, na którym można renderować poza głównym wątkiem i bez podłączania do
 * DOM. Udostępnia konteksty rysowania przez {@linkcode OffscreenCanvas.getContext}
 * i potrafi utworzyć ze swojej zawartości {@linkcode Blob} lub {@linkcode ImageBitmap}.
 *
 * @category Canvas
 * @see https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas
 */
interface OffscreenCanvas extends EventTarget {
  /** Wysokość płótna. */
  height: number;
  /** Szerokość płótna. */
  width: number;

  /** Tworzy obiekt Blob z obrazem zawartym na płótnie. */
  convertToBlob(options?: ImageEncodeOptions): Promise<Blob>;

  /**
   * Pobiera kontekst rysowania płótna. Jeśli wywołano to już wcześniej, zwraca
   * ten sam kontekst.
   */
  getContext(
    contextId: "bitmaprenderer",
    options?: any,
  ): ImageBitmapRenderingContext | null;
  getContext(contextId: "webgpu", options?: any): GPUCanvasContext | null;
  getContext(
    contextId: OffscreenRenderingContextId,
    options?: any,
  ): OffscreenRenderingContext | null;
  // Specyfikacja określa też identyfikatory kontekstu "2d", "webgl" i "webgl2";
  // Deno ich nie implementuje i getContext zwraca dla nich null.
  getContext(
    contextId: "2d" | "webgl" | "webgl2",
    options?: any,
  ): null;

  /**
   * Tworzy obiekt ImageBitmap z obrazem zawartym na płótnie.
   */
  transferToImageBitmap(): ImageBitmap;
}

/**
 * Obiekt konstruktora {@linkcode OffscreenCanvas}, służący do tworzenia nowego
 * płótna pozaekranowego o podanych `width` i `height`, na którym można
 * renderować bez podłączania do DOM.
 *
 * @category Canvas
 * @see https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas
 */
declare var OffscreenCanvas: {
  prototype: OffscreenCanvas;
  new (width: number, height: number): OffscreenCanvas;
};

// Copyright 2018-2026 the Deno authors. MIT license.

// deno-lint-ignore-file no-var

/**
 * Globalna instancja {@linkcode Crypto}, dająca dostęp do Web Crypto API:
 * kryptograficznie bezpiecznego generowania liczb losowych przez {@linkcode Crypto.getRandomValues},
 * generowania losowych UUID przez {@linkcode Crypto.randomUUID} oraz
 * niskopoziomowych operacji {@linkcode SubtleCrypto} przez {@linkcode Crypto.subtle}.
 *
 * @category Crypto
 */
declare var crypto: Crypto;

/** @category Crypto */
interface Algorithm {
  name: string;
}

/** @category Crypto */
interface KeyAlgorithm {
  name: string;
}

/** @category Crypto */
type AlgorithmIdentifier = string | Algorithm;
/** @category Crypto */
type HashAlgorithmIdentifier = AlgorithmIdentifier;
/** @category Crypto */
type KeyType = "private" | "public" | "secret";
/** @category Crypto */
type KeyUsage =
  | "decrypt"
  | "deriveBits"
  | "deriveKey"
  | "encrypt"
  | "sign"
  | "unwrapKey"
  | "verify"
  | "wrapKey";
/** @category Crypto */
type KeyFormat =
  | "jwk"
  | "pkcs8"
  | "raw"
  | "raw-secret"
  | "raw-public"
  | "raw-private"
  | "raw-seed"
  | "spki";
/** @category Crypto */
type NamedCurve = string;
/** @category Crypto */
type BigInteger = Uint8Array<ArrayBuffer>;

/** @category Crypto */
interface RsaOtherPrimesInfo {
  d?: string;
  r?: string;
  t?: string;
}

/** @category Crypto */
interface JsonWebKey {
  alg?: string;
  crv?: string;
  d?: string;
  dp?: string;
  dq?: string;
  e?: string;
  ext?: boolean;
  k?: string;
  // deno-lint-ignore camelcase
  key_ops?: string[];
  kty?: string;
  n?: string;
  oth?: RsaOtherPrimesInfo[];
  p?: string;
  q?: string;
  qi?: string;
  use?: string;
  x?: string;
  y?: string;
}

/** @category Crypto */
interface AesCbcParams extends Algorithm {
  iv: BufferSource;
}

/** @category Crypto */
interface AesGcmParams extends Algorithm {
  iv: BufferSource;
  additionalData?: BufferSource;
  tagLength?: number;
}

/** @category Crypto */
interface AesCtrParams extends Algorithm {
  counter: BufferSource;
  length: number;
}

/** @category Crypto */
interface HmacKeyGenParams extends Algorithm {
  hash: HashAlgorithmIdentifier;
  length?: number;
}

/** @category Crypto */
interface EcKeyGenParams extends Algorithm {
  namedCurve: NamedCurve;
}

/** @category Crypto */
interface EcKeyImportParams extends Algorithm {
  namedCurve: NamedCurve;
}

/** @category Crypto */
interface EcdsaParams extends Algorithm {
  hash: HashAlgorithmIdentifier;
}

/** @category Crypto */
interface RsaHashedImportParams extends Algorithm {
  hash: HashAlgorithmIdentifier;
}

/** @category Crypto */
interface RsaHashedKeyGenParams extends RsaKeyGenParams {
  hash: HashAlgorithmIdentifier;
}

/** @category Crypto */
interface RsaKeyGenParams extends Algorithm {
  modulusLength: number;
  publicExponent: BigInteger;
}

/** @category Crypto */
interface RsaPssParams extends Algorithm {
  saltLength: number;
}

/** @category Crypto */
interface RsaOaepParams extends Algorithm {
  label?: BufferSource;
}

/** @category Crypto */
interface HmacImportParams extends Algorithm {
  hash: HashAlgorithmIdentifier;
  length?: number;
}

/** @category Crypto */
interface EcKeyAlgorithm extends KeyAlgorithm {
  namedCurve: NamedCurve;
}

/** @category Crypto */
interface HmacKeyAlgorithm extends KeyAlgorithm {
  hash: KeyAlgorithm;
  length: number;
}

/** @category Crypto */
interface RsaHashedKeyAlgorithm extends RsaKeyAlgorithm {
  hash: KeyAlgorithm;
}

/** @category Crypto */
interface RsaKeyAlgorithm extends KeyAlgorithm {
  modulusLength: number;
  publicExponent: BigInteger;
}

/** @category Crypto */
interface HkdfParams extends Algorithm {
  hash: HashAlgorithmIdentifier;
  info: BufferSource;
  salt: BufferSource;
}

/** @category Crypto */
interface Pbkdf2Params extends Algorithm {
  hash: HashAlgorithmIdentifier;
  iterations: number;
  salt: BufferSource;
}

/** @category Crypto */
interface AesDerivedKeyParams extends Algorithm {
  length: number;
}

/** @category Crypto */
interface EcdhKeyDeriveParams extends Algorithm {
  public: CryptoKey;
}

/** @category Crypto */
interface AesKeyGenParams extends Algorithm {
  length: number;
}

/** @category Crypto */
interface AesKeyAlgorithm extends KeyAlgorithm {
  length: number;
}

/**
 * Słownik CryptoKey z Web Crypto API to klucz kryptograficzny.
 *
 * @category Crypto
 */
interface CryptoKey {
  readonly algorithm: KeyAlgorithm;
  readonly extractable: boolean;
  readonly type: KeyType;
  readonly usages: KeyUsage[];
}

/**
 * Obiekt konstruktora {@linkcode CryptoKey}.
 *
 * Instancji `CryptoKey` nie da się tworzyć bezpośrednio; powstają przez metody
 * {@linkcode SubtleCrypto}, takie jak `generateKey`, `importKey` i `deriveKey`,
 * więc wywołanie konstruktora rzuca błąd.
 *
 * @category Crypto
 */
declare var CryptoKey: {
  readonly prototype: CryptoKey;
  new (): never;
};

/**
 * Słownik CryptoKeyPair z Web Crypto API to para kluczy algorytmu kryptografii
 * asymetrycznej, zwanego też algorytmem z kluczem publicznym.
 *
 * @category Crypto
 */
interface CryptoKeyPair {
  privateKey: CryptoKey;
  publicKey: CryptoKey;
}

/**
 * Obiekt konstruktora {@linkcode CryptoKeyPair}.
 *
 * Obiekty `CryptoKeyPair` zwraca {@linkcode SubtleCrypto.generateKey} dla
 * algorytmów asymetrycznych; nie da się ich tworzyć bezpośrednio, więc
 * wywołanie konstruktora rzuca błąd.
 *
 * @category Crypto
 */
declare var CryptoKeyPair: {
  readonly prototype: CryptoKeyPair;
  new (): never;
};

/**
 * Ten interfejs Web Crypto API udostępnia szereg niskopoziomowych funkcji
 * kryptograficznych. Dostęp do niego jest przez właściwość Crypto.subtle
 * dostępną w kontekście okna (przez globalThis.crypto).
 *
 * @category Crypto
 */
interface SubtleCrypto {
  /**
   * Generuje asymetryczną parę kluczy kryptograficznych do szyfrowania,
   * podpisywania lub wymiany kluczy.
   *
   * To przeciążenie służy do generowania par kluczy algorytmami RSA lub
   * krzywych eliptycznych.
   *
   * @example
   * ```ts
   * // RSA key generation
   * const key = await crypto.subtle.generateKey(
   *   {
   *     name: "RSA-OAEP",
   *     modulusLength: 4096,
   *     publicExponent: new Uint8Array([1, 0, 1]),
   *     hash: "SHA-256",
   *   },
   *   true,
   *   ["encrypt", "decrypt"]
   * );
   * ```
   *
   * @example
   * ```ts
   * // Elliptic curve (ECDSA) key pair generation
   * const key = await crypto.subtle.generateKey(
   *   {
   *     name: "ECDSA",
   *     namedCurve: "P-384",
   *   },
   *   true,
   *   ["sign", "verify"]
   * );
   * ```
   *
   * @see
   * https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/generateKey
   */
  generateKey(
    algorithm: RsaHashedKeyGenParams | EcKeyGenParams,
    extractable: boolean,
    keyUsages: KeyUsage[],
  ): Promise<CryptoKeyPair>;
  /**
   * Generuje symetryczny klucz kryptograficzny do szyfrowania, uwierzytelniania
   * lub obliczania skrótów.
   *
   * To przeciążenie służy do algorytmów takich jak AES i HMAC.
   *
   * @example
   * ```ts
   * const key = await crypto.subtle.generateKey(
   *  {
   *    name: "AES-GCM",
   *    length: 256,
   *  },
   *  true,
   *  ["encrypt", "decrypt"]
   * );
   * ```
   *
   * @example
   * ```ts
   * // HMAC key generation
   * const key = await crypto.subtle.generateKey(
   *  {
   *    name: "HMAC",
   *    hash: { name: "SHA-512" },
   *  },
   *  true,
   *  ["sign", "verify"]
   * );
   * ```
   *
   * @see
   * https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/generateKey
   */
  generateKey(
    algorithm: AesKeyGenParams | HmacKeyGenParams,
    extractable: boolean,
    keyUsages: KeyUsage[],
  ): Promise<CryptoKey>;
  /**
   * Generuje klucz kryptograficzny lub parę kluczy dla podanego algorytmu.
   *
   * To ogólne przeciążenie obsługuje każde żądanie wygenerowania klucza i
   * zwraca — zależnie od podanego algorytmu — klucz symetryczny albo
   * asymetryczną parę kluczy.
   *
   * @see
   * https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/generateKey
   */
  generateKey(
    algorithm: AlgorithmIdentifier,
    extractable: boolean,
    keyUsages: KeyUsage[],
  ): Promise<CryptoKeyPair | CryptoKey>;

  /**
   * Importuje klucz kryptograficzny w formacie JSON Web Key (JWK).
   *
   * Ta metoda służy do importu klucza asymetrycznego (np. RSA lub ECDSA) z
   * obiektu JWK. JWK pozwala zapisać klucze w uporządkowanej postaci,
   * przenośnej między różnymi systemami.
   *
   * @example
   * ```ts
   * // Import an ECDSA private signing key where `jwk` is an object describing a private key
   * crypto.subtle.importKey(
   *   "jwk",
   *   jwk,
   *   {
   *     name: "ECDSA",
   *     namedCurve: "P-384",
   *   },
   *   true,
   *   ["sign"],
   * );
   * ```
   *
   * @see
   * https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/importKey
   */
  importKey(
    format: "jwk",
    keyData: JsonWebKey,
    algorithm:
      | AlgorithmIdentifier
      | HmacImportParams
      | RsaHashedImportParams
      | EcKeyImportParams,
    extractable: boolean,
    keyUsages: KeyUsage[],
  ): Promise<CryptoKey>;
  /**
   * Importuje klucz kryptograficzny w formacie raw, PKCS8 lub SPKI.
   *
   * Ta metoda służy do importu kluczy symetrycznych (np. AES), kluczy
   * prywatnych (PKCS8) lub kluczy publicznych (SPKI).
   *
   * @example
   * ```ts
   * // Import an AES-GCM secret key where `rawKey` is an ArrayBuffer string
   * crypto.subtle.importKey("raw", rawKey, "AES-GCM", true, [
   *   "encrypt",
   *   "decrypt",
   * ]);
   * ```
   *
   * @see
   * https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/importKey
   */
  importKey(
    format: Exclude<KeyFormat, "jwk">,
    keyData: BufferSource,
    algorithm:
      | AlgorithmIdentifier
      | HmacImportParams
      | RsaHashedImportParams
      | EcKeyImportParams,
    extractable: boolean,
    keyUsages: KeyUsage[],
  ): Promise<CryptoKey>;
  /**
   * Eksportuje klucz kryptograficzny w formacie JSON Web Key (JWK).
   *
   * Ta metoda pozwala wyeksportować klucz asymetryczny (np. RSA, ECDSA) do
   * postaci opartej na JSON, łatwej do przechowywania i przenoszenia między
   * systemami.
   *
   * @example
   * ```ts
   * await crypto.subtle.exportKey("jwk", key);
   * ```
   *
   * @see
   * https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/exportKey
   */
  exportKey(format: "jwk", key: CryptoKey): Promise<JsonWebKey>;
  /**
   * Eksportuje klucz kryptograficzny w formacie raw, PKCS8 lub SPKI.
   *
   * Ta metoda służy do eksportu w postaci binarnej kluczy symetrycznych (AES),
   * kluczy prywatnych (PKCS8) lub kluczy publicznych (SPKI).
   *
   * @example
   * ```ts
   * await crypto.subtle.exportKey("raw", key);
   * ```
   *
   * @see
   * https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/exportKey
   */
  exportKey(
    format: Exclude<KeyFormat, "jwk">,
    key: CryptoKey,
  ): Promise<ArrayBuffer>;
  /**
   * Tworzy podpis cyfrowy prywatnym kluczem kryptograficznym.
   *
   * Ta metoda służy do podpisywania danych kluczem asymetrycznym (np. RSA-PSS,
   * ECDSA).
   *
   * @example
   * ```ts
   * await crypto.subtle.sign("ECDSA", key, data);
   * ```
   *
   * @see https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/sign
   */
  sign(
    algorithm: AlgorithmIdentifier | RsaPssParams | EcdsaParams,
    key: CryptoKey,
    data: BufferSource,
  ): Promise<ArrayBuffer>;
  /**
   * Weryfikuje podpis cyfrowy publicznym kluczem kryptograficznym.
   *
   * Ta metoda sprawdza, czy podpis jest ważny dla podanych danych.
   *
   * @example
   * ```ts
   * await crypto.subtle.verify("ECDSA", key, signature, data);
   * ```
   *
   * @see https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/verify
   */
  verify(
    algorithm: AlgorithmIdentifier | RsaPssParams | EcdsaParams,
    key: CryptoKey,
    signature: BufferSource,
    data: BufferSource,
  ): Promise<boolean>;
  /**
   * Oblicza skrót kryptograficzny (digest) podanych danych.
   *
   * Ta metoda jest często używana do sprawdzania integralności danych.
   *
   * @example
   * ```ts
   * // Compute the digest of given data using a cryptographic algorithm
   * await crypto.subtle.digest("SHA-256", data);
   * ```
   *
   * @see https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest
   */
  digest(
    algorithm: AlgorithmIdentifier,
    data: BufferSource,
  ): Promise<ArrayBuffer>;
  /**
   * Szyfruje dane kluczem kryptograficznym.
   *
   * Ta metoda służy zarówno do szyfrowania symetrycznego (AES), jak i
   * asymetrycznego (RSA).
   *
   * @example
   * ```ts
   * await crypto.subtle.encrypt("RSA-OAEP", key, data);
   * ```
   *
   * @see https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/encrypt
   */
  encrypt(
    algorithm:
      | AlgorithmIdentifier
      | RsaOaepParams
      | AesCbcParams
      | AesGcmParams
      | AesCtrParams,
    key: CryptoKey,
    data: BufferSource,
  ): Promise<ArrayBuffer>;
  /**
   * Odszyfrowuje wcześniej zaszyfrowane dane kluczem kryptograficznym.
   *
   * @example
   * ```ts
   * await crypto.subtle.decrypt("RSA-OAEP", key, data);
   * ```
   *
   * @see https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/decrypt
   */
  decrypt(
    algorithm:
      | AlgorithmIdentifier
      | RsaOaepParams
      | AesCbcParams
      | AesGcmParams
      | AesCtrParams,
    key: CryptoKey,
    data: BufferSource,
  ): Promise<ArrayBuffer>;
  /**
   * Ta metoda służy do wyprowadzania klucza z klucza bazowego algorytmem
   * kryptograficznym.
   *
   * @example
   * ```ts
   * await crypto.subtle.deriveBits("HKDF", baseKey, length);
   * ```
   *
   * @see
   * https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveBits
   */
  deriveBits(
    algorithm:
      | AlgorithmIdentifier
      | HkdfParams
      | Pbkdf2Params
      | EcdhKeyDeriveParams,
    baseKey: CryptoKey,
    length: number,
  ): Promise<ArrayBuffer>;
  /**
   * Ta metoda służy do wyprowadzania tajnego klucza z klucza bazowego lub
   * głównego algorytmem kryptograficznym. Zwraca obietnicę (Promise), która
   * spełnia się obiektem nowego klucza.
   *
   * @see
   * https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveKey
   *
   * @example
   * ```ts
   * // Derive a key using an HKDF algorithm
   * await crypto.subtle.deriveKey("HKDF", baseKey, derivedKeyType, extractable, keyUsages);
   * ```
   *
   * @see
   * https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveKey
   */
  deriveKey(
    algorithm:
      | AlgorithmIdentifier
      | HkdfParams
      | Pbkdf2Params
      | EcdhKeyDeriveParams,
    baseKey: CryptoKey,
    derivedKeyType:
      | AlgorithmIdentifier
      | AesDerivedKeyParams
      | HmacImportParams
      | HkdfParams
      | Pbkdf2Params,
    extractable: boolean,
    keyUsages: KeyUsage[],
  ): Promise<CryptoKey>;
  /**
   * Opakowuje (szyfruje) klucz kryptograficzny do bezpiecznego przechowania lub
   * przesłania
   *
   * @example
   * ```ts
   * await crypto.subtle.wrapKey("jwk", key, wrappingKey, "RSA-OAEP");
   * ```
   *
   * @see https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/wrapKey
   */
  wrapKey(
    format: KeyFormat,
    key: CryptoKey,
    wrappingKey: CryptoKey,
    wrapAlgorithm:
      | AlgorithmIdentifier
      | RsaOaepParams
      | AesCbcParams
      | AesCtrParams,
  ): Promise<ArrayBuffer>;
  /**
   * Rozpakowuje (odszyfrowuje) wcześniej opakowany klucz.
   *
   * @example
   * ```ts
   * // Unwrap an AES-GCM key wrapped with AES-KW
   * const unwrappedKey = await crypto.subtle.unwrapKey(
   *   "jwk", // Format of the key to import
   *   wrappedKey, // Encrypted key data as ArrayBuffer
   *   unwrappingKey, // CryptoKey used for unwrapping
   *   { name: "AES-KW" }, // Unwrapping algorithm
   *   { name: "AES-GCM", length: 256 }, // Algorithm for unwrapped key
   *   true, // Whether the unwrapped key is extractable
   *   ["encrypt", "decrypt"] // Allowed key usages
   * );
   * ```
   *
   * @see
   * https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/unwrapKey
   */
  unwrapKey(
    format: KeyFormat,
    wrappedKey: BufferSource,
    unwrappingKey: CryptoKey,
    unwrapAlgorithm:
      | AlgorithmIdentifier
      | RsaOaepParams
      | AesCbcParams
      | AesCtrParams,
    unwrappedKeyAlgorithm:
      | AlgorithmIdentifier
      | HmacImportParams
      | RsaHashedImportParams
      | EcKeyImportParams,
    extractable: boolean,
    keyUsages: KeyUsage[],
  ): Promise<CryptoKey>;
}

/**
 * Obiekt konstruktora {@linkcode SubtleCrypto}.
 *
 * Do instancji `SubtleCrypto` dostęp jest przez {@linkcode Crypto.subtle}
 * (`crypto.subtle`), a nie przez bezpośrednie tworzenie, więc wywołanie
 * konstruktora rzuca błąd.
 *
 * @category Crypto
 */
declare var SubtleCrypto: {
  readonly prototype: SubtleCrypto;
  new (): never;
  /**
   * Synchroniczne wykrywanie obsługi kombinacji algorytm/operacja w Web Crypto,
   * zgodnie z propozycją WICG „Modern Algorithms in the Web Crypto API”. Zwraca
   * `true`, gdy to środowisko uruchomieniowe implementuje żądaną kombinację, w
   * przeciwnym razie `false`.
   *
   * Trzeci argument, jeśli jest liczbą, oznacza długość wyprowadzanych bitów
   * (ma znaczenie dla `"deriveBits"`), a w przeciwnym razie powiązany algorytm
   * — np. algorytm wyprowadzanego klucza dla `"deriveKey"`, algorytm
   * opakowywanego/rozpakowywanego klucza dla `"wrapKey"` / `"unwrapKey"` albo
   * algorytm klucza współdzielonego dla `"encapsulateKey"` /
   * `"decapsulateKey"`.
   *
   * @see
   * https://wicg.github.io/webcrypto-modern-algos/#dom-subtlecrypto-supports
   */
  supports(
    operation:
      | "encrypt"
      | "decrypt"
      | "sign"
      | "verify"
      | "digest"
      | "generateKey"
      | "deriveKey"
      | "deriveBits"
      | "importKey"
      | "exportKey"
      | "wrapKey"
      | "unwrapKey"
      | "encapsulateKey"
      | "encapsulateBits"
      | "decapsulateKey"
      | "decapsulateBits"
      | "getPublicKey",
    algorithm: string | object,
    lengthOrHash?: number | string | object | null,
  ): boolean;
};

/**
 * Ten interfejs Web Crypto API daje podstawowe funkcje kryptograficzne. Dostęp
 * do niego jest przez globalną właściwość {@linkcode crypto}, która daje dostęp
 * do kryptograficznie silnego generowania liczb losowych i do niskopoziomowych
 * operacji {@linkcode SubtleCrypto} przez {@linkcode Crypto.subtle}.
 *
 * @category Crypto
 */
interface Crypto {
  readonly subtle: SubtleCrypto;

  /**
   * Wypełnia podaną tablicę typowaną kryptograficznie bezpiecznymi wartościami
   * losowymi (zmienia ją w miejscu).
   *
   * @returns Ta sama tablica typowana, teraz wypełniona wartościami losowymi.
   *
   * @example
   * ```ts
   * const array = new Uint32Array(4);
   * crypto.getRandomValues(array);
   * console.log(array);
   * // output: Uint32Array(4) [ 3629234207, 1947236412, 3171234560, 4294901234 ]
   * ```
   *
   * @see
   * https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues
   */
  getRandomValues<T extends ArrayBufferView>(array: T): T;

  /**
   * Generuje losowy UUID w wersji 4 według RFC 4122, używając kryptograficznie
   * bezpiecznego generatora liczb losowych.
   *
   * @returns Losowo wygenerowany, 36-znakowy UUID v4.
   *
   * @example
   * ```ts
   * const uuid = crypto.randomUUID();
   * console.log(uuid);
   * // Example output: '36b8f84d-df4e-4d49-b662-bcde71a8764f'
   * ```
   *
   * Metoda `randomUUID` generuje UUID w wersji 4, który jest całkowicie losowy.
   * Jeśli potrzebujesz innych wersji UUID, np. opartych na czasie (v1) lub na
   * nazwie (v3 i v5), użyj pakietu `@std/uuid` dostępnego pod {@link https://jsr.io/@std/uuid}.
   *
   * @example
   * ```ts
   * import { v1 } from 'jsr:@std/uuid';
   *
   * // Generate a time-based UUID (v1)
   * const uuidV1 = v1.generate();
   * console.log(uuidV1);
   * // output: 'a0c74f7e-82f1-11eb-8dcd-0242ac130003'
   * ```
   *
   * @see https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID
   */
  randomUUID(): `${string}-${string}-${string}-${string}-${string}`;
}

/**
 * Obiekt konstruktora {@linkcode Crypto}.
 *
 * Do instancji `Crypto` dostęp jest przez globalną właściwość {@linkcode crypto},
 * a nie przez bezpośrednie tworzenie, więc wywołanie konstruktora rzuca błąd.
 *
 * @category Crypto
 */
declare var Crypto: {
  readonly prototype: Crypto;
  new (): never;
};

// Copyright 2018-2026 the Deno authors. MIT license.

// deno-lint-ignore-file no-explicit-any no-var

/**
 * @category Messaging
 */
interface BroadcastChannelEventMap {
  "message": MessageEvent;
  "messageerror": MessageEvent;
}

/**
 * Nazwany kanał, przez który każdy {@linkcode BroadcastChannel} o tej samej
 * nazwie (w różnych wątkach roboczych lub izolatach tego samego procesu Deno)
 * może wysyłać i odbierać wiadomości, co pozwala na komunikację jeden-do-wielu
 * między kontekstami wykonania.
 *
 * @category Messaging
 */
interface BroadcastChannel extends EventTarget {
  /**
   * Zwraca nazwę kanału (przekazaną do konstruktora).
   */
  readonly name: string;
  onmessage: ((this: BroadcastChannel, ev: MessageEvent) => any) | null;
  onmessageerror: ((this: BroadcastChannel, ev: MessageEvent) => any) | null;
  /**
   * Zamyka obiekt BroadcastChannel, pozwalając go usunąć odśmiecaczowi (garbage
   * collector).
   */
  close(): void;
  /**
   * Wysyła podaną wiadomość do innych obiektów BroadcastChannel utworzonych dla
   * tego kanału. Wiadomości mogą być obiektami strukturalnymi, np.
   * zagnieżdżonymi obiektami i tablicami.
   */
  postMessage(message: any): void;
  addEventListener<K extends keyof BroadcastChannelEventMap>(
    type: K,
    listener: (this: BroadcastChannel, ev: BroadcastChannelEventMap[K]) => any,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof BroadcastChannelEventMap>(
    type: K,
    listener: (this: BroadcastChannel, ev: BroadcastChannelEventMap[K]) => any,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

/**
 * Obiekt konstruktora {@linkcode BroadcastChannel}.
 *
 * Utwórz kanał przez `new BroadcastChannel(name)`, żeby dołączyć do kanału o
 * nazwie `name`; wiadomości w nim wysłane trafiają do każdego innego
 * `BroadcastChannel` połączonego z tą samą nazwą.
 *
 * @category Messaging
 */
declare var BroadcastChannel: {
  readonly prototype: BroadcastChannel;
  new (name: string): BroadcastChannel;
};

// Copyright 2018-2026 the Deno authors. MIT license.

declare namespace Deno {
  /**
   * Adres połączenia sieciowego lub nasłuchu używającego transportu opartego na
   * IP.
   *
   * @category Network
   */
  export interface NetAddr {
    /** Protokół transportowy oparty na IP. */
    transport: "tcp" | "udp";
    /** Adres IP. */
    hostname: string;
    /** Numer portu. */
    port: number;
  }

  /**
   * Adres połączenia sieciowego lub nasłuchu używającego gniazda domeny Unix.
   *
   * @category Network
   */
  export interface UnixAddr {
    /** Protokół transportowy gniazd domeny Unix. */
    transport: "unix" | "unixpacket";
    /** Ścieżka do gniazda w systemie plików. */
    path: string;
  }

  /**
   * Adres połączenia sieciowego lub nasłuchu używającego transportu VSOCK do
   * komunikacji między maszyną wirtualną a jej gospodarzem.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * @category Network
   */
  export interface VsockAddr {
    /** Protokół transportowy VSOCK. */
    transport: "vsock";
    /** Identyfikator kontekstu (CID) drugiej strony. */
    cid: number;
    /** Numer portu. */
    port: number;
  }

  /**
   * Adres połączenia sieciowego lub nasłuchu, niezależnie od transportu.
   *
   * @category Network
   */
  export type Addr = NetAddr | UnixAddr | VsockAddr;

  /**
   * Ogólny obiekt nasłuchu sieciowego dla protokołów strumieniowych.
   *
   * @category Network
   */
  export interface Listener<T extends Conn = Conn, A extends Addr = Addr>
    extends AsyncIterable<T>, Disposable {
    /** Czeka na następne połączenie do `Listener` i rozwiązuje się nim. */
    accept(): Promise<T>;
    /**
     * Close zamyka obiekt nasłuchu. Wszystkie oczekujące obietnice accept
     * zostaną odrzucone z błędami. Oczekujące wywołanie `next()` iteratora
     * asynchronicznego rozstrzygnie się po odrzuceniu obietnicy accept.
     *
     * Jeśli obiekt nasłuchu ma oczekującą operację accept, gniazdo może nie
     * zostać zwolnione, dopóki oczekująca obietnica nie zostanie odrzucona.
     * Jeśli zaraz po zamknięciu obiektu nasłuchu chcesz nasłuchiwać na tym
     * samym adresie, przed ponownym wywołaniem {@linkcode Deno.listen} poczekaj
     * (await) na oczekującą obietnicę accept.
     */
    close(): void;
    /** Zwraca adres `Listener`. */
    readonly addr: A;

    /** Przechodzi po połączeniach przyjętych przez obiekt nasłuchu. */
    [Symbol.asyncIterator](): AsyncIterableIterator<T>;

    /**
     * Sprawia, że obiekt nasłuchu blokuje zakończenie pętli zdarzeń.
     *
     * Uwaga: domyślnie obiekt nasłuchu blokuje zakończenie pętli zdarzeń. Ta
     * metoda ma sens dopiero po wywołaniu `.unref()`.
     */
    ref(): void;

    /** Sprawia, że obiekt nasłuchu nie blokuje zakończenia pętli zdarzeń. */
    unref(): void;
  }

  /**
   * Wyspecjalizowany obiekt nasłuchu przyjmujący połączenia TLS.
   *
   * @category Network
   */
  export type TlsListener = Listener<TlsConn, NetAddr>;

  /**
   * Wyspecjalizowany obiekt nasłuchu przyjmujący połączenia TCP.
   *
   * @category Network
   */
  export type TcpListener = Listener<TcpConn, NetAddr>;

  /**
   * Wyspecjalizowany obiekt nasłuchu przyjmujący połączenia Unix.
   *
   * @category Network
   */
  export type UnixListener = Listener<UnixConn, UnixAddr>;

  /**
   * Wyspecjalizowany obiekt nasłuchu przyjmujący połączenia VSOCK.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * @category Network
   */
  export type VsockListener = Listener<VsockConn, VsockAddr>;

  /**
   * Ogólne strumieniowe połączenie sieciowe, z którego można czytać i do
   * którego można pisać.
   *
   * @category Network
   */
  export interface Conn<A extends Addr = Addr> extends Disposable {
    /**
     * Wczytuje dane przychodzące z połączenia do bufora (`p`).
     *
     * Rozwiązuje się liczbą bajtów wczytanych podczas operacji albo końcem
     * danych EOF (`null`), jeśli nie było już nic do odczytu.
     *
     * Odczyt może się powieść i zwrócić `0` bajtów. Nie oznacza to EOF.
     *
     * **Nie ma gwarancji, że cały bufor zostanie wypełniony w jednym
     * wywołaniu.**
     *
     * ```ts
     * // If the text "hello world" is received by the client:
     * const conn = await Deno.connect({ hostname: "example.com", port: 80 });
     * const buf = new Uint8Array(100);
     * const numberOfBytesRead = await conn.read(buf); // 11 bytes
     * const text = new TextDecoder().decode(buf);  // "hello world"
     * ```
     *
     * @category I/O
     */
    read(p: Uint8Array): Promise<number | null>;
    /**
     * Zapisuje zawartość bufora (`p`) do połączenia.
     *
     * Rozwiązuje się liczbą zapisanych bajtów.
     *
     * **Nie ma gwarancji, że cały bufor zostanie zapisany w jednym wywołaniu.**
     *
     * ```ts
     * const conn = await Deno.connect({ hostname: "example.com", port: 80 });
     * const encoder = new TextEncoder();
     * const data = encoder.encode("Hello world");
     * const bytesWritten = await conn.write(data); // 11
     * ```
     *
     * @category I/O
     */
    write(p: Uint8Array): Promise<number>;
    /**
     * Zamyka połączenie i zwalnia zasób.
     *
     * ```ts
     * const conn = await Deno.connect({ hostname: "example.com", port: 80 });
     *
     * // ...
     *
     * conn.close();
     * ```
     */
    close(): void;
    /** Lokalny adres połączenia. */
    readonly localAddr: A;
    /** Zdalny adres połączenia. */
    readonly remoteAddr: A;
    /**
     * Zamyka (`shutdown(2)`) stronę zapisu połączenia. Większość wywołujących
     * powinna po prostu użyć `close()`.
     */
    closeWrite(): Promise<void>;

    /**
     * Sprawia, że połączenie blokuje zakończenie pętli zdarzeń.
     *
     * Uwaga: domyślnie połączenie blokuje zakończenie pętli zdarzeń. Ta metoda
     * ma sens dopiero po wywołaniu `.unref()`.
     */
    ref(): void;
    /** Sprawia, że połączenie nie blokuje zakończenia pętli zdarzeń. */
    unref(): void;

    /** {@linkcode ReadableStream} z danymi odebranymi przez połączenie. */
    readonly readable: ReadableStream<Uint8Array<ArrayBuffer>>;
    /** {@linkcode WritableStream} do wysyłania danych przez połączenie. */
    readonly writable: WritableStream<Uint8Array<ArrayBufferLike>>;
  }

  /**
   * Informacje o zakończonym nawiązywaniu połączenia TLS (handshake).
   *
   * @category Network
   */
  export interface TlsHandshakeInfo {
    /**
     * Zawiera protokół ALPN wybrany podczas negocjacji z serwerem. Jeśli nie
     * wybrano protokołu ALPN, zwraca `null`.
     */
    alpnProtocol: string | null;
  }

  /**
   * Szyfrowane przez TLS połączenie strumieniowe przez transport oparty na IP.
   *
   * @category Network
   */
  export interface TlsConn extends Conn<NetAddr> {
    /**
     * Przeprowadza do końca protokół nawiązywania połączenia (handshake)
     * klienta lub serwera, jeśli jeszcze się nie odbył. Wywołanie tej metody
     * jest opcjonalne; handshake TLS zostanie dokończony automatycznie, gdy
     * tylko dane zostaną wysłane lub odebrane.
     */
    handshake(): Promise<TlsHandshakeInfo>;
  }

  /**
   * Opcje, które można ustawić przy otwieraniu nasłuchu przez {@linkcode Deno.listen}.
   *
   * @category Network
   */
  export interface ListenOptions {
    /**
     * Port, na którym nasłuchiwać.
     *
     * Ustaw `0`, żeby nasłuchiwać na dowolnym wolnym porcie.
     */
    port?: number;
    /**
     * Dosłowny adres IP albo nazwa hosta, którą da się rozwiązać na adres IP.
     *
     * __Uwaga o `0.0.0.0`__ Nasłuchiwanie na `0.0.0.0` działa na wszystkich
     * platformach, ale przeglądarki na Windows nie działają z adresem
     * `0.0.0.0`. Jeśli program obsługuje Windows, pokazuj komunikat w stylu
     * `server running on localhost:8080` zamiast `server running on 0.0.0.0:8080`.
     *
     * @default {"0.0.0.0"}
     */
    hostname?: string;

    /**
     * Maksymalna liczba oczekujących połączeń w kolejce nasłuchu.
     *
     * Ten parametr określa, ile połączeń przychodzących system operacyjny może
     * trzymać w kolejce, czekając, aż aplikacja je przyjmie. Połączenia, które
     * przyjdą przy pełnej kolejce, zostaną odrzucone.
     *
     * Jądro systemu może zmienić tę wartość (np. zaokrąglić w górę do następnej
     * potęgi 2 plus 1). Różne systemy operacyjne mają różne limity maksymalne.
     *
     * @default {511}
     */
    tcpBacklog?: number;
  }

  /**
   * Opcje, które można ustawić przy otwieraniu nasłuchu TCP przez {@linkcode Deno.listen}.
   *
   * @category Network
   */
  export interface TcpListenOptions extends ListenOptions {
  }

  /**
   * Zgłasza nasłuch na lokalnym adresie transportowym.
   *
   * ```ts
   * const listener1 = Deno.listen({ port: 80 })
   * const listener2 = Deno.listen({ hostname: "192.0.2.1", port: 80 })
   * const listener3 = Deno.listen({ hostname: "[2001:db8::1]", port: 80 });
   * const listener4 = Deno.listen({ hostname: "golang.org", port: 80, transport: "tcp" });
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function listen(
    options: TcpListenOptions & { transport?: "tcp" },
  ): TcpListener;

  /**
   * Opcje, które można ustawić przy otwieraniu nasłuchu Unix przez {@linkcode Deno.listen}
   * lub {@linkcode Deno.listenDatagram}.
   *
   * @category Network
   */
  export interface UnixListenOptions {
    /** Ścieżka do gniazda Unix. */
    path: string;
  }

  /**
   * Zgłasza nasłuch na lokalnym adresie transportowym.
   *
   * ```ts
   * const listener = Deno.listen({ path: "/foo/bar.sock", transport: "unix" })
   * ```
   *
   * Wymaga uprawnień `allow-read`, `allow-write` i `allow-net`. Uprawnienie
   * `allow-net` można zawęzić do ścieżki gniazda przez
   * `--allow-net=unix:<absolute-path>`.
   *
   * @tags allow-read, allow-write, allow-net
   * @category Network
   */
  // deno-lint-ignore adjacent-overload-signatures
  export function listen(
    options: UnixListenOptions & { transport: "unix" },
  ): UnixListener;

  /**
   * Opcje, które można ustawić przy otwieraniu nasłuchu VSOCK przez {@linkcode Deno.listen}.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * @category Network
   */
  export interface VsockListenOptions {
    /**
     * Identyfikator kontekstu (CID), na którym nasłuchiwać. Użyj `-1`, żeby
     * nasłuchiwać na dowolnym CID.
     */
    cid: number;
    /** Port, na którym nasłuchiwać. */
    port: number;
  }

  /**
   * Zgłasza nasłuch na lokalnym adresie transportowym.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Rodzina adresów VSOCK służy do komunikacji między maszynami wirtualnymi a
   * komputerem gospodarzem, na którym działają:
   * https://man7.org/linux/man-pages/man7/vsock.7.html
   *
   * ```ts
   * const listener = Deno.listen({ cid: -1, port: 80, transport: "vsock" })
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  // deno-lint-ignore adjacent-overload-signatures
  export function listen(
    options: VsockListenOptions & { transport: "vsock" },
  ): VsockListener;

  /**
   * Dostarcza certyfikowany materiał klucza z tekstów. Materiał klucza jest w
   * formacie `PEM` (Privacy Enhanced Mail,
   * https://www.rfc-editor.org/rfc/rfc1422), który rozpoznaje się po
   * znacznikach `-----BEGIN-----` i `-----END-----` na początku i końcu
   * tekstów. Ten typ klucza nie jest zgodny z binarnymi kluczami w formacie
   * `DER`.
   *
   * Deno obsługuje klucze RSA, EC i w formacie PKCS8.
   *
   * ```ts
   * const key = {
   *  key: "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
   *  cert: "-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----\n" }
   * };
   * ```
   *
   * @category Network
   */
  export interface TlsCertifiedKeyPem {
    /** Format tego materiału klucza; musi to być PEM. */
    keyFormat?: "pem";
    /**
     * Klucz prywatny w formacie `PEM`. Obsługiwane są klucze RSA, EC i w
     * formacie PKCS8.
     */
    key: string;
    /** Łańcuch certyfikatów w formacie `PEM`. */
    cert: string;
  }

  /**
   * Opcje, które można ustawić przy otwieraniu nasłuchu TLS przez {@linkcode Deno.listenTls}.
   *
   * @category Network
   */
  export interface ListenTlsOptions extends TcpListenOptions {
    /** Używany protokół warstwy transportowej. */
    transport?: "tcp";

    /**
     * Protokoły ALPN (Application-Layer Protocol Negotiation) ogłaszane
     * klientowi. Jeśli nie podano, handshake TLS nie będzie zawierał
     * rozszerzenia ALPN.
     */
    alpnProtocols?: string[];
  }

  /**
   * Zgłasza nasłuch na lokalnym adresie transportowym przez TLS (transport
   * layer security).
   *
   * ```ts
   * using listener = Deno.listenTls({
   *   port: 443,
   *   cert: Deno.readTextFileSync("./server.crt"),
   *   key: Deno.readTextFileSync("./server.key"),
   * });
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function listenTls(
    options: ListenTlsOptions & TlsCertifiedKeyPem,
  ): TlsListener;

  /**
   * Opcje, które można ustawić przy łączeniu przez {@linkcode Deno.connect}.
   *
   * @category Network
   */
  export interface ConnectOptions {
    /** Port, z którym trzeba się połączyć. */
    port: number;
    /**
     * Dosłowny adres IP albo nazwa hosta, którą da się rozwiązać na adres IP.
     * Jeśli nie podano,
     *
     * @default {"127.0.0.1"}
     */
    hostname?: string;
    /** Używany protokół warstwy transportowej. */
    transport?: "tcp";
    /** {@linkcode AbortSignal} do zamknięcia połączenia tcp. */
    signal?: AbortSignal;
    /**
     * Włącza algorytm Happy Eyeballs (RFC 8305) do automatycznego wyboru
     * rodziny adresów. Gdy jest włączony, połączenie próbuje naprzemiennie
     * adresów IPv6 i IPv4, żeby szybciej nawiązać połączenie.
     *
     * @default {true}
     */
    autoSelectFamily?: boolean;
    /**
     * Opóźnienie w milisekundach między kolejnymi próbami połączenia przy Happy
     * Eyeballs. Nowa próba zaczyna się co `autoSelectFamilyAttemptDelay`
     * milisekund, aż któraś się powiedzie.
     *
     * @default {250}
     */
    autoSelectFamilyAttemptDelay?: number;
  }

  /**
   * Łączy się z hostem (domyślnie "127.0.0.1") i portem przez podany transport
   * (domyślnie "tcp") i rozwiązuje się połączeniem (`Conn`).
   *
   * ```ts
   * const conn1 = await Deno.connect({ port: 80 });
   * const conn2 = await Deno.connect({ hostname: "192.0.2.1", port: 80 });
   * const conn3 = await Deno.connect({ hostname: "[2001:db8::1]", port: 80 });
   * const conn4 = await Deno.connect({ hostname: "golang.org", port: 80, transport: "tcp" });
   * ```
   *
   * Dla "tcp" wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function connect(options: ConnectOptions): Promise<TcpConn>;

  /**
   * Strumieniowe połączenie TCP.
   *
   * @category Network
   */
  export interface TcpConn extends Conn<NetAddr> {
    /**
     * Ustawia na tym połączeniu opcję `TCP_NODELAY`, która określa, czy używany
     * jest algorytm Nagle'a.
     *
     * Wartość logiczna to `noDelay`, a nie „włącz Nagle'a”, więc znaczenie jest
     * odwrotne do włączenia algorytmu:
     *
     * - `setNoDelay(true)` (domyślnie) ustawia `TCP_NODELAY`, co **wyłącza**
     *   algorytm Nagle'a. Małe zapisy są wysyłane od razu z mniejszym
     *   opóźnieniem, kosztem możliwie większej liczby mniejszych pakietów.
     * - `setNoDelay(false)` czyści `TCP_NODELAY`, co **włącza** algorytm
     *   Nagle'a. Małe zapisy mogą być buforowane i łączone, żeby zmniejszyć
     *   liczbę wysyłanych pakietów.
     *
     * @param [noDelay=true] Przy `true` wyłącza algorytm Nagle'a.
     */
    setNoDelay(noDelay?: boolean): void;
    /**
     * Włącza lub wyłącza na tym połączeniu sondy TCP keep-alive. Przekaż
     * `true`, żeby włączyć keep-alive, a `false`, żeby je wyłączyć.
     */
    setKeepAlive(keepAlive?: boolean): void;
  }

  /**
   * Opcje, które można ustawić przy łączeniu z gniazdem domeny Unix przez
   * {@linkcode Deno.connect}.
   *
   * @category Network
   */
  export interface UnixConnectOptions {
    /** Protokół transportowy gniazd domeny Unix. */
    transport: "unix";
    /** Ścieżka w systemie plików do gniazda, z którym trzeba się połączyć. */
    path: string;
  }

  /**
   * Strumieniowe połączenie przez gniazdo domeny Unix.
   *
   * @category Network
   */
  export interface UnixConn extends Conn<UnixAddr> {}

  /**
   * Łączy się z hostem (domyślnie "127.0.0.1") i portem przez podany transport
   * (domyślnie "tcp") i rozwiązuje się połączeniem (`Conn`).
   *
   * ```ts
   * const conn1 = await Deno.connect({ port: 80 });
   * const conn2 = await Deno.connect({ hostname: "192.0.2.1", port: 80 });
   * const conn3 = await Deno.connect({ hostname: "[2001:db8::1]", port: 80 });
   * const conn4 = await Deno.connect({ hostname: "golang.org", port: 80, transport: "tcp" });
   * const conn5 = await Deno.connect({ path: "/foo/bar.sock", transport: "unix" });
   * ```
   *
   * Dla "tcp" wymaga uprawnienia `allow-net`, a dla "unix" — `allow-read` i
   * `allow-net`. Uprawnienie `allow-net` dla "unix" można zawęzić do ścieżki
   * gniazda przez `--allow-net=unix:<absolute-path>`.
   *
   * @tags allow-net, allow-read
   * @category Network
   */
  // deno-lint-ignore adjacent-overload-signatures
  export function connect(options: UnixConnectOptions): Promise<UnixConn>;

  /**
   * Opcje, które można ustawić przy łączeniu przez VSOCK za pomocą {@linkcode Deno.connect}.
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * @category Network
   */
  export interface VsockConnectOptions {
    /** Protokół transportowy VSOCK. */
    transport: "vsock";
    /**
     * Identyfikator kontekstu (CID) drugiej strony, z którą trzeba się
     * połączyć.
     */
    cid: number;
    /** Port, z którym trzeba się połączyć. */
    port: number;
  }

  /**
   * Strumieniowe połączenie VSOCK.
   *
   * @category Network
   */
  export interface VsockConn extends Conn<VsockAddr> {}

  /**
   * Łączy się z hostem (domyślnie "127.0.0.1") i portem przez podany transport
   * (domyślnie "tcp") i rozwiązuje się połączeniem (`Conn`).
   *
   * @experimental **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * ```ts
   * const conn1 = await Deno.connect({ port: 80 });
   * const conn2 = await Deno.connect({ hostname: "192.0.2.1", port: 80 });
   * const conn3 = await Deno.connect({ hostname: "[2001:db8::1]", port: 80 });
   * const conn4 = await Deno.connect({ hostname: "golang.org", port: 80, transport: "tcp" });
   * const conn5 = await Deno.connect({ path: "/foo/bar.sock", transport: "unix" });
   * const conn6 = await Deno.connect({ cid: -1, port: 80, transport: "vsock" });
   * ```
   *
   * Dla "tcp" i "vsock" wymaga uprawnienia `allow-net`, a dla "unix" —
   * `allow-read` i `allow-net`. Uprawnienie `allow-net` dla "unix" można
   * zawęzić do ścieżki gniazda przez `--allow-net=unix:<absolute-path>`.
   *
   * @tags allow-net, allow-read
   * @category Network
   */
  // deno-lint-ignore adjacent-overload-signatures
  export function connect(options: VsockConnectOptions): Promise<VsockConn>;

  /**
   * Opcje, które można ustawić przy nawiązywaniu połączenia TLS przez
   * {@linkcode Deno.connectTls}.
   *
   * @category Network
   */
  export interface ConnectTlsOptions {
    /** Port, z którym trzeba się połączyć. */
    port: number;
    /**
     * Dosłowny adres IP albo nazwa hosta, którą da się rozwiązać na adres IP.
     *
     * @default {"127.0.0.1"}
     */
    hostname?: string;
    /**
     * Lista certyfikatów głównych, używanych oprócz domyślnych certyfikatów
     * głównych do weryfikacji certyfikatu drugiej strony.
     *
     * Muszą być w formacie PEM.
     */
    caCerts?: string[];
    /**
     * Protokoły ALPN (Application-Layer Protocol Negotiation) obsługiwane przez
     * klienta. Jeśli nie podano, handshake TLS nie będzie zawierał rozszerzenia
     * ALPN.
     */
    alpnProtocols?: string[];
    /**
     * Przy true nazwa pospolita (common name) ani nazwy alternatywne (subject
     * alternative names) certyfikatu nie będą porównywane z nazwą hosta podaną
     * w opcjach.
     *
     * Wyłącza to sprawdzanie nazwy hosta, ale łańcuch certyfikatów nadal jest
     * weryfikowany. Używaj ostrożnie i tylko przy łączeniu ze znanymi
     * serwerami.
     *
     * @default {false}
     */
    unsafelyDisableHostnameVerification?: boolean;
    /**
     * Włącza algorytm Happy Eyeballs (RFC 8305) do automatycznego wyboru
     * rodziny adresów. Gdy jest włączony, połączenie próbuje naprzemiennie
     * adresów IPv6 i IPv4, żeby szybciej nawiązać połączenie.
     *
     * @default {true}
     */
    autoSelectFamily?: boolean;
    /**
     * Opóźnienie w milisekundach między kolejnymi próbami połączenia przy Happy
     * Eyeballs. Nowa próba zaczyna się co `autoSelectFamilyAttemptDelay`
     * milisekund, aż któraś się powiedzie.
     *
     * @default {250}
     */
    autoSelectFamilyAttemptDelay?: number;
  }

  /**
   * Nawiązuje bezpieczne połączenie przez TLS (transport layer security),
   * używając opcjonalnej listy certyfikatów CA, nazwy hosta (domyślnie
   * "127.0.0.1") i portu.
   *
   * Lista certyfikatów CA jest opcjonalna; jeśli jej nie podano, używane są
   * certyfikaty główne Mozilli (szczegóły:
   * https://github.com/ctz/webpki-roots).
   *
   * Wzajemny TLS (mTLS, certyfikaty klienta) jest obsługiwany przez podanie w
   * opcjach `key` i `cert` jako tekstów w kodowaniu PEM.
   *
   * ```ts
   * const caCert = await Deno.readTextFile("./certs/my_custom_root_CA.pem");
   * const conn1 = await Deno.connectTls({ port: 80 });
   * const conn2 = await Deno.connectTls({ caCerts: [caCert], hostname: "192.0.2.1", port: 80 });
   * const conn3 = await Deno.connectTls({ hostname: "[2001:db8::1]", port: 80 });
   * const conn4 = await Deno.connectTls({ caCerts: [caCert], hostname: "golang.org", port: 80});
   *
   * const key = "----BEGIN PRIVATE KEY----...";
   * const cert = "----BEGIN CERTIFICATE----...";
   * const conn5 = await Deno.connectTls({ port: 80, key, cert });
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function connectTls(
    options: ConnectTlsOptions | (ConnectTlsOptions & TlsCertifiedKeyPem),
  ): Promise<TlsConn>;

  /**
   * Opcje, które można ustawić przy przełączaniu istniejącego połączenia na TLS
   * przez {@linkcode Deno.startTls}.
   *
   * @category Network
   */
  export interface StartTlsOptions {
    /**
     * Dosłowny adres IP albo nazwa hosta, którą da się rozwiązać na adres IP.
     *
     * @default {"127.0.0.1"}
     */
    hostname?: string;
    /**
     * Lista certyfikatów głównych, używanych oprócz domyślnych certyfikatów
     * głównych do weryfikacji certyfikatu drugiej strony.
     *
     * Muszą być w formacie PEM.
     */
    caCerts?: string[];
    /**
     * Protokoły ALPN (Application-Layer Protocol Negotiation) ogłaszane
     * klientowi. Jeśli nie podano, handshake TLS nie będzie zawierał
     * rozszerzenia ALPN.
     */
    alpnProtocols?: string[];
    /**
     * Przy true nazwa pospolita (common name) ani nazwy alternatywne (subject
     * alternative names) certyfikatu nie będą porównywane z nazwą hosta podaną
     * w opcjach.
     *
     * Wyłącza to sprawdzanie nazwy hosta, ale łańcuch certyfikatów nadal jest
     * weryfikowany. Używaj ostrożnie i tylko przy łączeniu ze znanymi
     * serwerami.
     *
     * @default {false}
     */
    unsafelyDisableHostnameVerification?: boolean;
  }

  /**
   * Rozpoczyna handshake TLS na istniejącym połączeniu, używając opcjonalnej
   * listy certyfikatów CA i nazwy hosta (domyślnie "127.0.0.1"). Podanie
   * certyfikatów CA jest opcjonalne. Domyślnie używane są skonfigurowane
   * certyfikaty główne. Użycie tej funkcji wymaga, żeby druga strona połączenia
   * była gotowa na handshake TLS.
   *
   * Ta funkcja *zużywa* przekazane jej połączenie TCP, więc po jej wywołaniu
   * pierwotne połączenie TCP będzie bezużyteczne. Ponadto przy wywołaniu tej
   * funkcji trzeba zadbać, żeby połączenie TCP nie było używane gdzie indziej —
   * inaczej nie zostanie poprawnie zużyte. Na przykład jeśli jakiś `Promise`
   * czeka na zakończenie odczytu z połączenia TCP, uznaje się, że połączenie
   * jest używane gdzie indziej. Wtedy ta funkcja się nie powiedzie.
   *
   * ```ts
   * const conn = await Deno.connect({ port: 80, hostname: "127.0.0.1" });
   * const caCert = await Deno.readTextFile("./certs/my_custom_root_CA.pem");
   * // `conn` becomes unusable after calling `Deno.startTls`
   * const tlsConn = await Deno.startTls(conn, { caCerts: [caCert], hostname: "localhost" });
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   */
  export function startTls(
    conn: TcpConn,
    options?: StartTlsOptions,
  ): Promise<TlsConn>;

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * @experimental
   * @category Network
   */
  export interface QuicEndpointOptions {
    /**
     * Dosłowny adres IP albo nazwa hosta, którą da się rozwiązać na adres IP.
     * @default {"::"}
     */
    hostname?: string;
    /**
     * Port, do którego trzeba się przypiąć (bind).
     * @default {0}
     */
    port?: number;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * @experimental
   * @category Network
   */
  export interface QuicTransportOptions {
    /**
     * Czas bezczynności, po którym wysyłany jest pakiet keep-alive. Pakiety
     * keep-alive chronią bezczynne, ale sprawne połączenie przed wygaśnięciem.
     * Żeby połączenie zostało utrzymane, keep-alive wystarczy włączyć po jednej
     * ze stron.
     * @default {undefined}
     */
    keepAliveInterval?: number;
    /**
     * Maksymalny czas bezczynności, po którym połączenie wygasa. Rzeczywisty
     * limit bezczynności to mniejsza z tej wartości i maksymalnego limitu
     * bezczynności drugiej strony.
     * @default {undefined}
     */
    maxIdleTimeout?: number;
    /**
     * Maksymalna liczba przychodzących strumieni dwukierunkowych, które mogą
     * być otwarte jednocześnie.
     * @default {100}
     */
    maxConcurrentBidirectionalStreams?: number;
    /**
     * Maksymalna liczba przychodzących strumieni jednokierunkowych, które mogą
     * być otwarte jednocześnie.
     * @default {100}
     */
    maxConcurrentUnidirectionalStreams?: number;
    /**
     * Algorytm kontroli przeciążenia używany przy wysyłaniu danych przez to
     * połączenie.
     * @default {"default"}
     */
    congestionControl?: "throughput" | "low-latency" | "default";
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * @experimental
   * @category Network
   */
  export interface ConnectQuicOptions<ZRTT extends boolean>
    extends QuicTransportOptions {
    /** Port, z którym trzeba się połączyć. */
    port: number;
    /** Dosłowny adres IP albo nazwa hosta, którą da się rozwiązać na adres IP. */
    hostname: string;
    /**
     * Nazwa używana do sprawdzenia certyfikatu przedstawionego przez serwer.
     * Jeśli nie podano, domyślnie `hostname`.
     */
    serverName?: string | undefined;
    /**
     * Protokoły ALPN (Application-Layer Protocol Negotiation) obsługiwane przez
     * klienta. QUIC wymaga użycia ALPN.
     */
    alpnProtocols: string[];
    /**
     * Lista certyfikatów głównych, używanych oprócz domyślnych certyfikatów
     * głównych do weryfikacji certyfikatu drugiej strony.
     *
     * Muszą być w formacie PEM.
     */
    caCerts?: string[];
    /**
     * Jeśli nie podano punktu końcowego, nowy jest przypinany do portu
     * tymczasowego.
     */
    endpoint?: QuicEndpoint;
    /**
     * Próbuje przełączyć połączenie na 0-RTT. Wszystkie dane wysłane przed
     * zakończeniem handshake TLS są podatne na ataki powtórzeniowe (replay).
     * @default {false}
     */
    zeroRtt?: ZRTT;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * @experimental
   * @category Network
   */
  export interface QuicServerTransportOptions extends QuicTransportOptions {
    /**
     * Preferowany adres IPv4 przekazywany klientowi przy nawiązywaniu
     * połączenia. Jeśli klient może osiągnąć ten adres, przełączy się na niego.
     * @default {undefined}
     */
    preferredAddressV4?: string;
    /**
     * Preferowany adres IPv6 przekazywany klientowi przy nawiązywaniu
     * połączenia. Jeśli klient może osiągnąć ten adres, przełączy się na niego.
     * @default {undefined}
     */
    preferredAddressV6?: string;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * @experimental
   * @category Network
   */
  export interface QuicListenOptions extends QuicServerTransportOptions {
    /**
     * Protokoły ALPN (Application-Layer Protocol Negotiation) ogłaszane
     * klientowi. QUIC wymaga użycia ALPN.
     */
    alpnProtocols: string[];
    /** Klucz prywatny serwera w formacie PEM */
    key: string;
    /** Łańcuch certyfikatów w formacie PEM */
    cert: string;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * @experimental
   * @category Network
   */
  export interface QuicAcceptOptions<ZRTT extends boolean>
    extends QuicServerTransportOptions {
    /**
     * Protokoły ALPN (Application-Layer Protocol Negotiation) ogłaszane
     * klientowi. QUIC wymaga użycia ALPN.
     */
    alpnProtocols?: string[];
    /**
     * Przełącza to połączenie na 0.5-RTT kosztem osłabionego bezpieczeństwa, bo
     * dane 0.5-RTT mogą zostać wysłane przed uwierzytelnieniem klienta TLS.
     * @default {false}
     */
    zeroRtt?: ZRTT;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * @experimental
   * @category Network
   */
  export interface QuicCloseInfo {
    /** Liczba będąca kodem błędu. */
    closeCode: number;
    /** Tekst z powodem zamknięcia połączenia. */
    reason: string;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * @experimental
   * @category Network
   */
  export interface QuicSendStreamOptions {
    /**
     * Określa priorytet wysyłania tego strumienia względem innych strumieni,
     * dla których ustawiono tę wartość.
     * @default {0}
     */
    sendOrder?: number;
    /**
     * Czeka, aż będzie dość kredytu przepływu (flow credit), żeby utworzyć
     * strumień.
     * @default {false}
     */
    waitUntilAvailable?: boolean;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * @experimental
   * @category Network
   */
  export class QuicEndpoint {
    /**
     * Tworzy punkt końcowy QUIC, którego można używać do połączeń klienckich
     * lub serwerowych.
     *
     * Wymaga uprawnienia `allow-net`.
     *
     * @experimental
     * @tags allow-net
     * @category Network
     */
    constructor(options?: QuicEndpointOptions);

    /** Zwraca adres `QuicListener`. */
    readonly addr: NetAddr;

    /**
     * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
     * Zgłasza nasłuch na lokalnym adresie transportowym przez QUIC.
     *
     * @experimental
     * @category Network
     */
    listen(options: QuicListenOptions): QuicListener;

    /**
     * Zamyka punkt końcowy. Wszystkie związane z nim połączenia zostaną
     * zamknięte, a połączenia przychodzące odrzucone.
     */
    close(info?: QuicCloseInfo): void;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * Wyspecjalizowany obiekt nasłuchu przyjmujący połączenia QUIC.
   *
   * @experimental
   * @category Network
   */
  export interface QuicListener extends AsyncIterable<QuicIncoming> {
    /** Czeka na następne połączenie przychodzące i rozwiązuje się nim. */
    incoming(): Promise<QuicIncoming>;

    /** Czeka na następne połączenie przychodzące i je przyjmuje. */
    accept(): Promise<QuicConn>;

    /** Zatrzymuje nasłuch. Nie zamyka punktu końcowego. */
    stop(): void;

    /**
     * Przechodzi po połączeniach przychodzących odebranych przez obiekt
     * nasłuchu.
     */
    [Symbol.asyncIterator](): AsyncIterableIterator<QuicIncoming>;

    /** Punkt końcowy tego obiektu nasłuchu. */
    readonly endpoint: QuicEndpoint;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * Połączenie przychodzące, dla którego serwer nie zaczął jeszcze swojej
   * części handshake.
   *
   * @experimental
   * @category Network
   */
  export interface QuicIncoming {
    /**
     * Lokalny adres IP, którego użyto, gdy druga strona nawiązywała połączenie.
     */
    readonly localIp: string;

    /**
     * Adres UDP drugiej strony.
     */
    readonly remoteAddr: NetAddr;

    /**
     * Czy adres gniazda inicjującego to połączenie udowodnił, że może odbierać
     * ruch.
     */
    readonly remoteAddressValidated: boolean;

    /**
     * Przyjmuje to połączenie przychodzące.
     */
    accept<ZRTT extends boolean>(
      options?: QuicAcceptOptions<ZRTT>,
    ): ZRTT extends true ? QuicConn : Promise<QuicConn>;

    /**
     * Odmawia przyjęcia tego połączenia przychodzącego.
     */
    refuse(): void;

    /**
     * Pomija tę próbę połączenia przychodzącego, nie wysyłając w odpowiedzi
     * żadnego pakietu.
     */
    ignore(): void;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * @experimental
   * @category Network
   */
  export interface QuicConn {
    /**
     * Close zamyka obiekt nasłuchu. Wszystkie oczekujące obietnice accept
     * zostaną odrzucone z błędami.
     */
    close(info?: QuicCloseInfo): void;
    /** Otwiera i zwraca strumień dwukierunkowy. */
    createBidirectionalStream(
      options?: QuicSendStreamOptions,
    ): Promise<QuicBidirectionalStream>;
    /** Otwiera i zwraca strumień jednokierunkowy. */
    createUnidirectionalStream(
      options?: QuicSendStreamOptions,
    ): Promise<QuicSendStream>;
    /**
     * Wysyła datagram. Podane dane nie mogą być większe niż `maxDatagramSize`.
     */
    sendDatagram(data: Uint8Array): Promise<void>;
    /** Odbiera datagram. */
    readDatagram(): Promise<Uint8Array<ArrayBuffer>>;

    /** Punkt końcowy tego połączenia. */
    readonly endpoint: QuicEndpoint;
    /** Zwraca obietnicę, która rozwiązuje się po zakończeniu handshake TLS. */
    readonly handshake: Promise<void>;
    /**
     * Zwraca zdalny adres połączenia. Klienci mogą dowolnie zmieniać adresy,
     * np. przy przełączeniu na komórkowe połączenie internetowe.
     */
    readonly remoteAddr: NetAddr;
    /**
     * Wynegocjowany protokół ALPN, jeśli podano. Dostępny dopiero po
     * zakończeniu handshake.
     */
    readonly protocol: string | undefined;
    /**
     * Wynegocjowana nazwa serwera. Dostępna tylko na serwerze, po zakończeniu
     * handshake.
     */
    readonly serverName: string | undefined;
    /** Zwraca obietnicę, która rozwiązuje się po zamknięciu połączenia. */
    readonly closed: Promise<QuicCloseInfo>;
    /** Strumień strumieni dwukierunkowych otwartych przez drugą stronę. */
    readonly incomingBidirectionalStreams: ReadableStream<
      QuicBidirectionalStream
    >;
    /** Strumień strumieni jednokierunkowych otwartych przez drugą stronę. */
    readonly incomingUnidirectionalStreams: ReadableStream<QuicReceiveStream>;
    /** Zwraca strumień datagramów do wysyłania i odbierania datagramów. */
    readonly maxDatagramSize: number;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * @experimental
   * @category Network
   */
  export interface QuicBidirectionalStream {
    /**
     * Zwraca instancję QuicReceiveStream, przez którą można czytać dane
     * przychodzące.
     */
    readonly readable: QuicReceiveStream;
    /**
     * Zwraca instancję QuicSendStream, przez którą można zapisywać dane
     * wychodzące.
     */
    readonly writable: QuicSendStream;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * @experimental
   * @category Network
   */
  export interface QuicSendStream
    extends WritableStream<Uint8Array<ArrayBufferLike>> {
    /**
     * Określa priorytet wysyłania tego strumienia względem innych strumieni,
     * dla których ustawiono tę wartość.
     */
    sendOrder: number;

    /**
     * 62-bitowy identyfikator strumienia, unikalny w obrębie tego połączenia.
     */
    readonly id: bigint;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * @experimental
   * @category Network
   */
  export interface QuicReceiveStream
    extends ReadableStream<Uint8Array<ArrayBuffer>> {
    /**
     * 62-bitowy identyfikator strumienia, unikalny w obrębie tego połączenia.
     */
    readonly id: bigint;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   * Nawiązuje bezpieczne połączenie przez QUIC z użyciem nazwy hosta i portu.
   * Plik certyfikatu jest opcjonalny; jeśli go nie podano, używane są
   * certyfikaty główne Mozilli. Szczegóły: https://github.com/ctz/webpki-roots.
   *
   * ```ts
   * const caCert = await Deno.readTextFile("./certs/my_custom_root_CA.pem");
   * const conn1 = await Deno.connectQuic({ hostname: "example.com", port: 443, alpnProtocols: ["h3"] });
   * const conn2 = await Deno.connectQuic({ caCerts: [caCert], hostname: "example.com", port: 443, alpnProtocols: ["h3"] });
   * ```
   *
   * Jeśli punkt końcowy jest współdzielony przez wiele połączeń, można włączyć
   * 0-RTT. Gdy 0-RTT się powiedzie, QuicConn zostanie zwrócony synchronicznie i
   * można od razu przez niego wysyłać dane. **Wszystkie dane wysłane przed
   * zakończeniem handshake TLS są podatne na ataki powtórzeniowe (replay).**
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @experimental
   * @tags allow-net
   * @category Network
   */
  export function connectQuic<ZRTT extends boolean>(
    options: ConnectQuicOptions<ZRTT>,
  ): ZRTT extends true ? (QuicConn | Promise<QuicConn>) : Promise<QuicConn>;

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Przełącza połączenie QUIC na instancję WebTransport.
   *
   * @category Network
   * @experimental
   */
  export function upgradeWebTransport(
    conn: QuicConn,
  ): Promise<WebTransport & { url: string }>;

  export {}; // eksportuj tylko to, co jawnie wyeksportowano
}

// Copyright 2018-2026 the Deno authors. MIT license.

// Documentation partially adapted from [MDN](https://developer.mozilla.org/),
// by Mozilla Contributors, which is licensed under CC-BY-SA 2.5.

/**
 * Obiekt JavaScript `WebAssembly` jest przestrzenią nazw dla wszystkich funkcji
 * związanych z
 * [WebAssembly](https://developer.mozilla.org/en-US/docs/WebAssembly). W
 * odróżnieniu od większości obiektów globalnych nie jest konstruktorem; grupuje
 * funkcje do kompilowania i tworzenia instancji modułów WebAssembly razem z
 * klasami (`Module`, `Instance`, `Memory`, `Table`, `Global`) i typami błędów
 * używanymi do pracy z nimi.
 *
 * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly)
 *
 * @category Wasm
 */
declare namespace WebAssembly {
  /**
   * Obiekt `WebAssembly.CompileError` oznacza błąd podczas dekodowania lub
   * sprawdzania poprawności WebAssembly.
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/CompileError)
   *
   * @category Wasm
   */
  export class CompileError extends Error {
    /** Tworzy nowy obiekt `WebAssembly.CompileError`. */
    constructor(message?: string, options?: ErrorOptions);
  }

  /**
   * Obiekt `WebAssembly.Global` to instancja zmiennej globalnej, dostępna z
   * JavaScript i możliwa do importu/eksportu w jednej lub wielu instancjach
   * `WebAssembly.Module`. Pozwala to dynamicznie łączyć wiele modułów.
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/Global)
   *
   * @category Wasm
   */
  export class Global {
    /** Tworzy nowy obiekt `Global`. */
    constructor(descriptor: GlobalDescriptor, v?: any);

    /**
     * Wartość przechowywana w zmiennej globalnej — pozwala bezpośrednio
     * ustawiać i odczytywać jej wartość.
     */
    value: any;

    /**
     * Metoda w starym stylu, która zwraca wartość przechowywaną w zmiennej
     * globalnej.
     */
    valueOf(): any;
  }

  /**
   * Obiekt `WebAssembly.Instance` to stanowa, wykonywalna instancja
   * `WebAssembly.Module`. Obiekty Instance zawierają wszystkie eksportowane
   * funkcje WebAssembly, które pozwalają wywoływać kod WebAssembly z
   * JavaScript.
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/Instance)
   *
   * @category Wasm
   */
  export class Instance {
    /** Tworzy nowy obiekt Instance. */
    constructor(module: Module, importObject?: Imports);

    /**
     * Zwraca obiekt, którego składowymi są wszystkie funkcje eksportowane z
     * instancji modułu WebAssembly, żeby JavaScript mógł z nich korzystać.
     * Tylko do odczytu.
     */
    readonly exports: Exports;
  }

  /**
   * Obiekt `WebAssembly.LinkError` oznacza błąd podczas tworzenia instancji
   * modułu (inny niż pułapki z funkcji startowej).
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/LinkError)
   *
   * @category Wasm
   */
  export class LinkError extends Error {
    /** Tworzy nowy obiekt WebAssembly.LinkError. */
    constructor(message?: string, options?: ErrorOptions);
  }

  /**
   * Obiekt `WebAssembly.Memory` to `ArrayBuffer` lub `SharedArrayBuffer` o
   * zmiennym rozmiarze, przechowujący surowe bajty pamięci używanej przez
   * instancję WebAssembly.
   *
   * Pamięć utworzona przez JavaScript lub w kodzie WebAssembly jest dostępna i
   * zmienialna zarówno z JavaScript, jak i z WebAssembly.
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/Memory)
   *
   * @category Wasm
   */
  export class Memory {
    /** Tworzy nowy obiekt `Memory`. */
    constructor(descriptor: MemoryDescriptor);

    /** Właściwość z akcesorem, która zwraca bufor zawarty w pamięci. */
    readonly buffer: ArrayBuffer | SharedArrayBuffer;

    /**
     * Zwiększa rozmiar instancji pamięci o podaną liczbę stron WebAssembly
     * (każda ma 64KB).
     */
    grow(delta: number): number;
  }

  /**
   * Obiekt `WebAssembly.Module` zawiera bezstanowy kod WebAssembly, już
   * skompilowany przez przeglądarkę — można go wydajnie współdzielić z wątkami
   * roboczymi (Workers) i tworzyć z niego wiele instancji.
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/Module)
   *
   * @category Wasm
   */
  export class Module {
    /** Tworzy nowy obiekt `Module`. */
    constructor(bytes: BufferSource);

    /**
     * Dla podanego `Module` i tekstu zwraca kopię zawartości wszystkich sekcji
     * niestandardowych modułu o tej nazwie.
     */
    static customSections(
      moduleObject: Module,
      sectionName: string,
    ): ArrayBuffer[];

    /**
     * Dla podanego `Module` zwraca tablicę z opisami wszystkich zadeklarowanych
     * eksportów.
     */
    static exports(moduleObject: Module): ModuleExportDescriptor[];

    /**
     * Dla podanego `Module` zwraca tablicę z opisami wszystkich zadeklarowanych
     * importów.
     */
    static imports(moduleObject: Module): ModuleImportDescriptor[];
  }

  /**
   * Obiekt `WebAssembly.RuntimeError` to typ błędu rzucanego za każdym razem,
   * gdy WebAssembly zgłasza pułapkę (trap).
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/RuntimeError)
   *
   * @category Wasm
   */
  export class RuntimeError extends Error {
    /** Tworzy nowy obiekt `WebAssembly.RuntimeError`. */
    constructor(message?: string, options?: ErrorOptions);
  }

  /**
   * Obiekt `WebAssembly.Table()` to obiekt opakowujący JavaScript — struktura
   * podobna do tablicy, przedstawiająca tablicę (Table) WebAssembly, która
   * przechowuje odwołania do funkcji. Tablica utworzona przez JavaScript lub w
   * kodzie WebAssembly jest dostępna i zmienialna zarówno z JavaScript, jak i z
   * WebAssembly.
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/Table)
   *
   * @category Wasm
   */
  export class Table {
    /** Tworzy nowy obiekt `Table`. */
    constructor(descriptor: TableDescriptor);

    /** Zwraca długość tablicy, czyli liczbę elementów. */
    readonly length: number;

    /** Funkcja dostępu — pobiera element zapisany pod podanym indeksem. */
    get(index: number): Function | null;

    /** Zwiększa rozmiar instancji `Table` o podaną liczbę elementów. */
    grow(delta: number): number;

    /** Ustawia element zapisany pod podanym indeksem na podaną wartość. */
    set(index: number, value: Function | null): void;
  }

  /**
   * `GlobalDescriptor` opisuje opcje, które można przekazać do `new WebAssembly.Global()`.
   *
   * @category Wasm
   */
  export interface GlobalDescriptor {
    /**
     * Czy zmienną globalną można zmieniać po utworzeniu. Domyślnie `false`.
     */
    mutable?: boolean;
    /** Typ danych zmiennej globalnej. */
    value: ValueType;
  }

  /**
   * `MemoryDescriptor` opisuje opcje, które można przekazać do `new WebAssembly.Memory()`.
   *
   * @category Wasm
   */
  export interface MemoryDescriptor {
    /**
     * Początkowy rozmiar pamięci w stronach WebAssembly (po 64KB każda).
     */
    initial: number;
    /**
     * Maksymalny rozmiar, do którego pamięć może urosnąć, w stronach
     * WebAssembly.
     */
    maximum?: number;
    /**
     * Czy pamięć jest współdzielona między agentami (oparta na
     * `SharedArrayBuffer`). Domyślnie `false`.
     */
    shared?: boolean;
  }

  /**
   * `ModuleExportDescriptor` to opis zadeklarowanego eksportu w
   * `WebAssembly.Module`.
   *
   * @category Wasm
   */
  export interface ModuleExportDescriptor {
    /** Rodzaj eksportowanego bytu. */
    kind: ImportExportKind;
    /** Nazwa, pod którą byt jest eksportowany. */
    name: string;
  }

  /**
   * `ModuleImportDescriptor` to opis zadeklarowanego importu w
   * `WebAssembly.Module`.
   *
   * @category Wasm
   */
  export interface ModuleImportDescriptor {
    /** Rodzaj importowanego bytu. */
    kind: ImportExportKind;
    /** Nazwa modułu, z którego byt jest importowany. */
    module: string;
    /** Nazwa importowanego bytu w jego module. */
    name: string;
  }

  /**
   * `TableDescriptor` opisuje opcje, które można przekazać do `new WebAssembly.Table()`.
   *
   * @category Wasm
   */
  export interface TableDescriptor {
    /** Typ wartości przechowywanych w tablicy. */
    element: TableKind;
    /** Początkowa liczba elementów tablicy. */
    initial: number;
    /** Maksymalna liczba elementów, do której tablica może urosnąć. */
    maximum?: number;
  }

  /**
   * Wartość zwracana przez `WebAssembly.instantiate`.
   *
   * @category Wasm
   */
  export interface WebAssemblyInstantiatedSource {
    /**
     * Obiekt `WebAssembly.Instance` zawierający wszystkie eksportowane funkcje
     * WebAssembly.
     */
    instance: Instance;

    /**
     * Obiekt `WebAssembly.Module` ze skompilowanym modułem WebAssembly. Z tego
     * `Module` można ponownie utworzyć instancję albo współdzielić go przez
     * postMessage().
     */
    module: Module;
  }

  /**
   * Rodzaj bytu wskazywanego przez deskryptor importu lub eksportu modułu.
   *
   * @category Wasm
   */
  export type ImportExportKind = "function" | "global" | "memory" | "table";
  /**
   * Typ wartości przechowywanych w `WebAssembly.Table`.
   *
   * @category Wasm
   */
  export type TableKind = "anyfunc";
  /**
   * Typ danych wartości WebAssembly, używany do opisu zmiennych globalnych.
   *
   * @category Wasm
   */
  export type ValueType = "f32" | "f64" | "i32" | "i64";
  /**
   * Wartość, którą można wyeksportować z instancji modułu WebAssembly.
   *
   * @category Wasm
   */
  export type ExportValue = Function | Global | Memory | Table;
  /**
   * Zbiór wartości eksportowanych przez instancję modułu WebAssembly, z
   * kluczami będącymi nazwami eksportów.
   *
   * @category Wasm
   */
  export type Exports = Record<string, ExportValue>;
  /**
   * Wartość, którą można przekazać do modułu WebAssembly jako import.
   *
   * @category Wasm
   */
  export type ImportValue = ExportValue | number;
  /**
   * Zbiór wartości importowanych z jednego modułu, z kluczami będącymi nazwami
   * importów.
   *
   * @category Wasm
   */
  export type ModuleImports = Record<string, ImportValue>;
  /**
   * Obiekt importów przekazywany przy tworzeniu instancji modułu WebAssembly;
   * grupuje importowane wartości według nazw modułów.
   *
   * @category Wasm
   */
  export type Imports = Record<string, ModuleImports>;

  /**
   * Funkcja `WebAssembly.compile()` kompiluje binarny kod WebAssembly do
   * obiektu `WebAssembly.Module`. Przydaje się, gdy moduł trzeba skompilować
   * przed utworzeniem instancji (w przeciwnym razie należy użyć funkcji
   * `WebAssembly.instantiate()`).
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/compile)
   *
   * @category Wasm
   */
  export function compile(bytes: BufferSource): Promise<Module>;

  /**
   * Funkcja `WebAssembly.compileStreaming()` kompiluje `WebAssembly.Module`
   * wprost ze strumieniowanego źródła. Przydaje się, gdy moduł trzeba
   * skompilować przed utworzeniem instancji (w przeciwnym razie należy użyć
   * funkcji `WebAssembly.instantiateStreaming()`).
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/compileStreaming)
   *
   * @category Wasm
   */
  export function compileStreaming(
    source: Response | Promise<Response>,
  ): Promise<Module>;

  /**
   * Funkcja WebAssembly.instantiate() pozwala skompilować kod WebAssembly i
   * utworzyć jego instancję.
   *
   * To przeciążenie przyjmuje binarny kod WebAssembly w postaci tablicy
   * typowanej lub ArrayBuffer i wykonuje w jednym kroku kompilację i utworzenie
   * instancji. Zwrócona obietnica (Promise) rozwiązuje się zarówno
   * skompilowanym WebAssembly.Module, jak i jego pierwszą WebAssembly.Instance.
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/instantiate)
   *
   * @category Wasm
   */
  export function instantiate(
    bytes: BufferSource,
    importObject?: Imports,
  ): Promise<WebAssemblyInstantiatedSource>;

  /**
   * Funkcja WebAssembly.instantiate() pozwala skompilować kod WebAssembly i
   * utworzyć jego instancję.
   *
   * To przeciążenie przyjmuje już skompilowany WebAssembly.Module i zwraca
   * obietnicę (Promise), która rozwiązuje się instancją (Instance) tego modułu.
   * Przydaje się, gdy Module jest już skompilowany.
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/instantiate)
   *
   * @category Wasm
   */
  export function instantiate(
    moduleObject: Module,
    importObject?: Imports,
  ): Promise<Instance>;

  /**
   * Funkcja `WebAssembly.instantiateStreaming()` kompiluje moduł WebAssembly i
   * tworzy jego instancję wprost ze strumieniowanego źródła. To
   * najwydajniejszy, zoptymalizowany sposób wczytywania kodu wasm.
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/instantiateStreaming)
   *
   * @category Wasm
   */
  export function instantiateStreaming(
    response: Response | PromiseLike<Response>,
    importObject?: Imports,
  ): Promise<WebAssemblyInstantiatedSource>;

  /**
   * Funkcja `WebAssembly.validate()` sprawdza podaną tablicę typowaną z
   * binarnym kodem WebAssembly i zwraca, czy bajty tworzą poprawny moduł wasm
   * (`true`), czy nie (`false`).
   *
   * [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/validate)
   *
   * @category Wasm
   */
  export function validate(bytes: BufferSource): boolean;
}

/** @category Platform */
interface VoidFunction {
  (): void;
}

/**
 * Mikrozadanie (microtask) to krótka funkcja wykonywana po zakończeniu funkcji
 * lub modułu, który je utworzył, i tylko wtedy, gdy stos wykonania JavaScript
 * jest pusty, ale zanim sterowanie wróci do pętli zdarzeń napędzającej
 * środowisko wykonania skryptu. Ta pętla zdarzeń to albo główna pętla zdarzeń,
 * albo pętla zdarzeń wątku roboczego (web worker).
 *
 * ```ts
 * queueMicrotask(() => { console.log('This event loop stack is complete'); });
 * ```
 *
 * @category Platform
 */
declare function queueMicrotask(func: VoidFunction): void;

/**
 * Wysyła zdarzenie w zakresie globalnym, synchronicznie wywołując we właściwej
 * kolejności wszystkich zarejestrowanych odbiorców tego zdarzenia. Zwraca
 * false, jeśli zdarzenie da się anulować i co najmniej jedna z obsługujących je
 * funkcji wywołała Event.preventDefault(). W przeciwnym razie zwraca true.
 *
 * ```ts
 * dispatchEvent(new Event('unload'));
 * ```
 *
 * @category Events
 */
declare function dispatchEvent(event: Event): boolean;

/**
 * Globalny obiekt console z metodami do logowania, debugowania i zgłaszania
 * błędów. Obiekt console daje dostęp do funkcji konsoli debugowania
 * przeglądarki lub środowiska uruchomieniowego. Pozwala programistom wypisywać
 * tekst i dane na potrzeby debugowania.
 *
 * @example
 * ```typescript
 * console.log("Hello, world!");
 * console.error("An error occurred");
 * console.warn("Warning message");
 * console.debug("Debug information");
 * ```
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/console
 *
 * @category I/O
 */
declare var console: Console;

/**
 * Para marka–wersja opisująca agenta użytkownika, zwracana przez {@linkcode NavigatorUAData}.
 *
 * @category Platform
 */
interface NavigatorUABrandVersion {
  readonly brand: string;
  readonly version: string;
}

/**
 * Wartości zwracane przez {@linkcode NavigatorUAData.getHighEntropyValues}.
 *
 * @category Platform
 */
interface UADataValues {
  readonly brands?: NavigatorUABrandVersion[];
  readonly mobile?: boolean;
  readonly platform?: string;
  readonly architecture?: string;
  readonly bitness?: string;
  readonly formFactors?: string[];
  readonly fullVersionList?: NavigatorUABrandVersion[];
  readonly model?: string;
  readonly platformVersion?: string;
  readonly uaFullVersion?: string;
  readonly wow64?: boolean;
}

/**
 * Wartości o niskiej entropii zwracane przez {@linkcode NavigatorUAData.toJSON}.
 *
 * @category Platform
 */
interface UALowEntropyJSON {
  readonly brands: NavigatorUABrandVersion[];
  readonly mobile: boolean;
  readonly platform: string;
}

/**
 * Daje dostęp do informacji o agencie użytkownika środowiska uruchomieniowego,
 * udostępnianych przez {@linkcode Navigator.userAgentData}. To [User-Agent Client Hints API](https://developer.mozilla.org/en-US/docs/Web/API/NavigatorUAData).
 *
 * @category Platform
 */
interface NavigatorUAData {
  /** Lista marek środowiska uruchomieniowego z wersjami głównymi. */
  readonly brands: NavigatorUABrandVersion[];
  /**
   * Czy środowisko uruchomieniowe zgłasza się jako urządzenie mobilne. W Deno
   * zawsze `false`.
   */
  readonly mobile: boolean;
  /**
   * Platforma, na której działa środowisko uruchomieniowe (np. `"Linux"`,
   * `"macOS"`, `"Windows"`).
   */
  readonly platform: string;
  /**
   * Rozwiązuje się żądanymi wartościami o wysokiej entropii. Nierozpoznane
   * podpowiedzi są pomijane. Wartości o niskiej entropii (`brands`, `mobile`,
   * `platform`) są zawsze dołączane.
   */
  getHighEntropyValues(hints: string[]): Promise<UADataValues>;
  /** Zwraca wartości o niskiej entropii w postaci JSON. */
  toJSON(): UALowEntropyJSON;
}

/**
 * Konstruktor obiektów {@linkcode NavigatorUAData}.
 *
 * Uwaga: w Deno tym konstruktorem nie da się tworzyć nowych instancji
 * `NavigatorUAData`.
 *
 * @category Platform
 */
declare var NavigatorUAData: {
  readonly prototype: NavigatorUAData;
  new (): never;
};

/** @category Platform */
interface DOMStringList {
  /** Zwraca liczbę tekstów w strings. */
  readonly length: number;
  /** Zwraca true, jeśli strings zawiera string, w przeciwnym razie false. */
  contains(string: string): boolean;
  /** Zwraca tekst o indeksie index ze strings. */
  item(index: number): string | null;
  [index: number]: string;
}

/** @category Platform */
type BufferSource = ArrayBufferView<ArrayBuffer> | ArrayBuffer;

/** @category Platform */
type AllowSharedBufferSource = ArrayBufferView | ArrayBufferLike;

/** @category Events */
interface ErrorEventInit extends EventInit {
  message?: string;
  filename?: string;
  lineno?: number;
  colno?: number;
  error?: any;
}

/** @category Events */
interface ErrorEvent extends Event {
  readonly message: string;
  readonly filename: string;
  readonly lineno: number;
  readonly colno: number;
  readonly error: any;
}

/**
 * Obiekt konstruktora {@linkcode ErrorEvent}, służący do tworzenia zdarzenia
 * opisującego nieprzechwycony błąd, np. takiego, które jest wysyłane w zakresie
 * globalnym jako `error`.
 *
 * @category Events
 */
declare var ErrorEvent: {
  readonly prototype: ErrorEvent;
  new (type: string, eventInitDict?: ErrorEventInit): ErrorEvent;
};

/** @category Events */
interface PromiseRejectionEventInit extends EventInit {
  promise: Promise<any>;
  reason?: any;
}

/** @category Events */
interface PromiseRejectionEvent extends Event {
  readonly promise: Promise<any>;
  readonly reason: any;
}

/**
 * Obiekt konstruktora {@linkcode PromiseRejectionEvent}, służący do tworzenia
 * zdarzenia wysyłanego w zakresie globalnym jako `unhandledrejection` i
 * `rejectionhandled`, gdy obietnica zostanie odrzucona bez obsługi.
 *
 * @category Events
 */
declare var PromiseRejectionEvent: {
  readonly prototype: PromiseRejectionEvent;
  new (
    type: string,
    eventInitDict?: PromiseRejectionEventInit,
  ): PromiseRejectionEvent;
};

/** @category Workers */
interface AbstractWorkerEventMap {
  "error": ErrorEvent;
}

/** @category Workers */
interface WorkerEventMap extends AbstractWorkerEventMap {
  "message": MessageEvent;
  "messageerror": MessageEvent;
}

/** @category Workers */
interface WorkerOptions {
  type?: "classic" | "module";
  name?: string;
}

/**
 * Interfejs Worker to zadanie w tle, które można utworzyć konstruktorem `new Worker()`.
 * Wątki robocze działają w osobnym wątku, co pozwala wykonywać pracę równolegle
 * bez blokowania głównego wątku.
 *
 * Wątków roboczych można używać do:
 * - wykonywania obliczeń mocno obciążających procesor
 * - przetwarzania dużych zbiorów danych
 * - obsługi zadań równolegle z głównym wątkiem wykonania
 * - uruchamiania kodu w izolacji, z własną pętlą zdarzeń
 *
 * @example
 * ```ts
 * // Creating a basic worker (main.ts)
 * const worker = new Worker(new URL("./worker.ts", import.meta.url).href, {
 *   type: "module"
 * });
 *
 * // Send data to the worker
 * worker.postMessage({ command: "start", data: [1, 2, 3, 4] });
 *
 * // Receive messages from the worker
 * worker.onmessage = (e) => {
 *   console.log("Result from worker:", e.data);
 *   worker.terminate(); // Stop the worker when done
 * };
 *
 * // Handle worker errors
 * worker.onerror = (e) => {
 *   console.error("Worker error:", e.message);
 * };
 * ```
 *
 * @example
 * ```ts
 * // Worker file (worker.ts)
 * // Worker context: self refers to the worker's global scope
 * self.onmessage = (e) => {
 *   if (e.data.command === "start") {
 *     // Perform calculation with the data
 *     const result = e.data.data.reduce((sum, num) => sum + num, 0);
 *     // Send result back to main thread
 *     self.postMessage(result);
 *   }
 * };
 * ```
 *
 * @category Workers
 */
interface Worker extends EventTarget {
  /**
   * Obsługa zdarzeń error. Wywoływana, gdy w kontekście wykonania wątku
   * roboczego wystąpi błąd.
   */
  onerror: ((this: Worker, e: ErrorEvent) => any) | null;

  /**
   * Obsługa zdarzeń message. Wywoływana, gdy wątek roboczy wysyła dane z
   * powrotem do głównego wątku.
   */
  onmessage: ((this: Worker, e: MessageEvent) => any) | null;

  /**
   * Obsługa zdarzeń messageerror. Wywoływana, gdy wiadomości nie da się
   * zdeserializować.
   */
  onmessageerror: ((this: Worker, e: MessageEvent) => any) | null;

  /**
   * Wysyła wiadomość do wątku roboczego, przekazując mu własność podanych
   * obiektów przekazywalnych.
   *
   * @example
   * ```ts
   * // Create a buffer to transfer (not copy) to the worker
   * const buffer = new ArrayBuffer(1024);
   * worker.postMessage({ data: buffer }, [buffer]);
   * // After transfer, buffer is no longer usable in the main thread
   * ```
   */
  postMessage(message: any, transfer: Transferable[]): void;

  /**
   * Wysyła wiadomość do wątku roboczego.
   *
   * @example
   * ```ts
   * // Send a simple message with data
   * worker.postMessage({
   *   command: "process",
   *   data: [1, 2, 3, 4],
   *   settings: { optimize: true }
   * });
   * ```
   */
  postMessage(message: any, options?: StructuredSerializeOptions): void;

  /** Dodaje odbiorcę zdarzeń do wątku roboczego. */
  addEventListener<K extends keyof WorkerEventMap>(
    type: K,
    listener: (this: Worker, ev: WorkerEventMap[K]) => any,
    options?: boolean | AddEventListenerOptions,
  ): void;

  /** Dodaje odbiorcę zdarzeń, których atrybut type ma wartość type. */
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  /** Usuwa odbiorcę zdarzeń z wątku roboczego. */
  removeEventListener<K extends keyof WorkerEventMap>(
    type: K,
    listener: (this: Worker, ev: WorkerEventMap[K]) => any,
    options?: boolean | EventListenerOptions,
  ): void;

  /** Usuwa odbiorcę zdarzeń z wątku roboczego. */
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;

  /**
   * Natychmiast kończy wątek roboczy. Wątek nie dostaje szansy na dokończenie
   * swoich operacji; jest zatrzymywany od razu.
   *
   * @example
   * ```ts
   * // Create a worker
   * const worker = new Worker(new URL("./worker.ts", import.meta.url).href, {
   *   type: "module"
   * });
   *
   * // Some time later, when you're done with the worker
   * worker.terminate();
   * // The worker is now terminated and its resources are freed
   * ```
   */
  terminate(): void;
}

/**
 * Konstruktor Worker tworzy nowy obiekt Worker, który wykonuje kod w osobnym
 * wątku.
 *
 * Wątki robocze mogą importować moduły ES, jeśli utworzono je z opcją `type: "module"`.
 *
 * @category Workers
 */
declare var Worker: {
  readonly prototype: Worker;

  /**
   * Tworzy nowy obiekt Worker.
   *
   * @param specifier - URL lub ścieżka pliku ze skryptem wątku roboczego. Przy
   * ścieżce względnej użyj `new URL("./worker.ts", import.meta.url)`, żeby
   * ścieżka była poprawnie liczona względem bieżącego modułu.
   * @param options - Opcje wątku roboczego, m.in. type i name
   *
   * @example Wątek roboczy z modułem i rozwiązywaniem URL
   * ```ts
   * // Create a worker that can use ES modules
   * const worker = new Worker(
   *   new URL("./workers/heavy_computation.ts", import.meta.url).href,
   *   { type: "module", name: "computation-worker" }
   * );
   * ```
   *
   * @example Wzorzec komunikacji z wątkiem roboczym
   * ```ts
   * // Main thread
   * const worker = new Worker(new URL("./worker.ts", import.meta.url).href, { type: "module" });
   *
   * // Set up communication
   * worker.postMessage({ action: "start", data: [1, 2, 3, 4, 5] });
   *
   * worker.onmessage = (e) => {
   *   console.log("Worker result:", e.data);
   *   if (e.data.status === "complete") {
   *     worker.terminate();
   *   }
   * };
   *
   * // Worker file (worker.ts)
   * // self.onmessage = (e) => {
   * //   if (e.data.action === "start") {
   * //     const result = e.data.data.reduce((a, b) => a + b, 0);
   * //     self.postMessage({ status: "complete", result });
   * //   }
   * // };
   * ```
   */
  new (specifier: string | URL, options?: WorkerOptions): Worker;
};

/** @category Performance */
type PerformanceEntryList = PerformanceEntry[];

/** @category Performance */
interface Performance extends EventTarget {
  /** Zwraca znacznik czasu oznaczający początek pomiaru wydajności. */
  readonly timeOrigin: number;

  /** Usuwa zapisany znacznik czasu o podanej nazwie. */
  clearMarks(markName?: string): void;

  /** Usuwa zapisany znacznik czasu o podanej nazwie. */
  clearMeasures(measureName?: string): void;

  /**
   * Usuwa z osi czasu wydajności wszystkie wpisy z entryType równym "resource"
   * i ustawia rozmiar bufora danych wydajności zasobów na zero.
   *
   * Uwaga: Deno obecnie nie śledzi czasów zasobów, więc ta metoda nie ma
   * widocznego efektu. Jest dostępna dla zgodności API.
   */
  clearResourceTimings(): void;

  /**
   * Ustawia żądany rozmiar bufora czasów zasobów przeglądarki, który
   * przechowuje wpisy wydajności "resource".
   *
   * Uwaga: Deno obecnie nie śledzi czasów zasobów, więc ta metoda nie ma
   * widocznego efektu. Jest dostępna dla zgodności API.
   */
  setResourceTimingBufferSize(maxSize: number): void;

  getEntries(): PerformanceEntryList;
  getEntriesByName(name: string, type?: string): PerformanceEntryList;
  getEntriesByType(type: string): PerformanceEntryList;

  /** Zapisuje znacznik czasu pod podaną nazwą (tzw. „mark”). */
  mark(markName: string, options?: PerformanceMarkOptions): PerformanceMark;

  /**
   * Zapisuje czas trwania `DOMHighResTimeStamp` między dwoma znacznikami pod
   * podaną nazwą (tzw. „measure”).
   */
  measure(
    measureName: string,
    options?: PerformanceMeasureOptions,
  ): PerformanceMeasure;
  /**
   * Zapisuje czas trwania `DOMHighResTimeStamp` między dwoma znacznikami pod
   * podaną nazwą (tzw. „measure”).
   */
  measure(
    measureName: string,
    startMark?: string,
    endMark?: string,
  ): PerformanceMeasure;

  /**
   * Zwraca bieżący czas od startu Deno w milisekundach (z częścią ułamkową).
   *
   * ```ts
   * const t = performance.now();
   * console.log(`${t} ms since start!`);
   * ```
   */
  now(): number;

  /** Zwraca obiekt performance w postaci JSON. */
  toJSON(): any;
}

/**
 * Obiekt konstruktora {@linkcode Performance}.
 *
 * Do instancji `Performance` dostęp jest przez globalną właściwość {@linkcode performance},
 * a nie przez bezpośrednie tworzenie, więc wywołanie konstruktora rzuca błąd.
 *
 * @category Performance
 */
declare var Performance: {
  readonly prototype: Performance;
  new (): never;
};

/**
 * Globalna instancja {@linkcode Performance}, dająca dostęp do pomiaru czasu
 * wysokiej rozdzielczości przez `performance.now()` oraz do API znaczników i
 * pomiarów użytkownika (user timing).
 *
 * @category Performance
 */
declare var performance: Performance;

/** @category Performance */
interface PerformanceMarkOptions {
  /** Metadane dołączane do znacznika. */
  detail?: any;

  /** Znacznik czasu użyty jako czas znacznika. */
  startTime?: number;
}

/** @category Performance */
interface PerformanceMeasureOptions {
  /** Metadane dołączane do pomiaru. */
  detail?: any;

  /**
   * Znacznik czasu użyty jako czas początku albo tekst — nazwa znacznika
   * początkowego.
   */
  start?: string | number;

  /** Czas trwania między czasem początku i końca. */
  duration?: number;

  /**
   * Znacznik czasu użyty jako czas końca albo tekst — nazwa znacznika
   * końcowego.
   */
  end?: string | number;
}

/**
 * Obejmuje pojedynczą metrykę wydajności, która jest częścią osi czasu
 * wydajności. Wpis wydajności można utworzyć wprost, tworząc znacznik lub
 * pomiar wydajności (np. wywołaniem metody `.mark()`) w wybranym miejscu
 * aplikacji.
 *
 * @category Performance
 */
interface PerformanceEntry {
  readonly duration: number;
  readonly entryType: string;
  readonly name: string;
  readonly startTime: number;
  toJSON(): any;
}

/**
 * Obejmuje pojedynczą metrykę wydajności, która jest częścią osi czasu
 * wydajności. Wpis wydajności można utworzyć wprost, tworząc znacznik lub
 * pomiar wydajności (np. wywołaniem metody `.mark()`) w wybranym miejscu
 * aplikacji.
 *
 * @category Performance
 */
declare var PerformanceEntry: {
  readonly prototype: PerformanceEntry;
  new (): never;
};

/**
 * `PerformanceMark` to abstrakcyjny interfejs obiektów `PerformanceEntry` z
 * entryType równym `"mark"`. Wpisy tego typu tworzy się wywołaniem
 * `performance.mark()`, które dodaje do osi czasu wydajności nazwany
 * `DOMHighResTimeStamp` (znacznik).
 *
 * @category Performance
 */
interface PerformanceMark extends PerformanceEntry {
  readonly detail: any;
  readonly entryType: "mark";
}

/**
 * `PerformanceMark` to abstrakcyjny interfejs obiektów `PerformanceEntry` z
 * entryType równym `"mark"`. Wpisy tego typu tworzy się wywołaniem
 * `performance.mark()`, które dodaje do osi czasu wydajności nazwany
 * `DOMHighResTimeStamp` (znacznik).
 *
 * @category Performance
 */
declare var PerformanceMark: {
  readonly prototype: PerformanceMark;
  new (name: string, options?: PerformanceMarkOptions): PerformanceMark;
};

/**
 * `PerformanceMeasure` to abstrakcyjny interfejs obiektów `PerformanceEntry` z
 * entryType równym `"measure"`. Wpisy tego typu tworzy się wywołaniem
 * `performance.measure()`, które dodaje do osi czasu wydajności nazwany
 * `DOMHighResTimeStamp` (pomiar) między dwoma znacznikami.
 *
 * @category Performance
 */
interface PerformanceMeasure extends PerformanceEntry {
  readonly detail: any;
  readonly entryType: "measure";
}

/**
 * `PerformanceMeasure` to abstrakcyjny interfejs obiektów `PerformanceEntry` z
 * entryType równym `"measure"`. Wpisy tego typu tworzy się wywołaniem
 * `performance.measure()`, które dodaje do osi czasu wydajności nazwany
 * `DOMHighResTimeStamp` (pomiar) między dwoma znacznikami.
 *
 * @category Performance
 */
declare var PerformanceMeasure: {
  readonly prototype: PerformanceMeasure;
  new (): never;
};

/**
 * Lista obiektów {@linkcode PerformanceEntry} przekazywana do funkcji zwrotnej
 * {@linkcode PerformanceObserver} przez jego metodę `observe()`.
 *
 * @category Performance
 */
interface PerformanceObserverEntryList {
  /** Zwraca wszystkie jawnie obserwowane wpisy wydajności. */
  getEntries(): PerformanceEntry[];
  /** Zwraca obserwowane wpisy wydajności o podanej nazwie. */
  getEntriesByName(name: string, type?: string): PerformanceEntry[];
  /** Zwraca obserwowane wpisy wydajności o podanym typie wpisu. */
  getEntriesByType(type: string): PerformanceEntry[];
}

/**
 * Lista obiektów {@linkcode PerformanceEntry} przekazywana do funkcji zwrotnej
 * {@linkcode PerformanceObserver} przez jego metodę `observe()`.
 *
 * @category Performance
 */
declare var PerformanceObserverEntryList: {
  readonly prototype: PerformanceObserverEntryList;
  new (): never;
};

/**
 * Funkcja zwrotna wywoływana, gdy obserwowany zbiór wpisów wydajności się
 * powiększa.
 *
 * @category Performance
 */
interface PerformanceObserverCallback {
  (list: PerformanceObserverEntryList, observer: PerformanceObserver): void;
}

/**
 * Obserwuje zdarzenia pomiaru wydajności i dostaje powiadomienia o nowych
 * obiektach {@linkcode PerformanceEntry}, gdy są zapisywane na osi czasu
 * wydajności.
 *
 * @category Performance
 */
interface PerformanceObserver {
  /** Sprawia, że obserwator przestaje dostawać kolejne wpisy wydajności. */
  disconnect(): void;
  /** Określa zbiór obserwowanych typów wpisów wydajności. */
  observe(
    options?: {
      entryTypes?: string[];
      type?: string;
      buffered?: boolean;
    },
  ): void;
  /** Zwraca bieżącą listę zbuforowanych wpisów wydajności i ją opróżnia. */
  takeRecords(): PerformanceEntry[];
}

/**
 * Obserwuje zdarzenia pomiaru wydajności i dostaje powiadomienia o nowych
 * obiektach {@linkcode PerformanceEntry}, gdy są zapisywane na osi czasu
 * wydajności.
 *
 * @category Performance
 */
declare var PerformanceObserver: {
  readonly prototype: PerformanceObserver;
  readonly supportedEntryTypes: readonly string[];
  new (callback: PerformanceObserverCallback): PerformanceObserver;
};

/** @category Events */
interface CustomEventInit<T = any> extends EventInit {
  detail?: T;
}

/** @category Events */
interface CustomEvent<T = any> extends Event {
  /**
   * Zwraca dowolne własne dane, z którymi utworzono zdarzenie. Zwykle używane w
   * zdarzeniach syntetycznych.
   */
  readonly detail: T;
}

/**
 * Obiekt konstruktora {@linkcode CustomEvent}, służący do tworzenia zdarzenia,
 * które może nieść dowolne dane aplikacji we właściwości `detail`.
 *
 * @category Events
 */
declare var CustomEvent: {
  readonly prototype: CustomEvent;
  new <T>(typeArg: string, eventInitDict?: CustomEventInit<T>): CustomEvent<T>;
};

/** @category Platform */
interface ErrorConstructor {
  /**
   * Zobacz
   * https://v8.dev/docs/stack-trace-api#stack-trace-collection-for-custom-exceptions.
   */
  captureStackTrace(error: Object, constructor?: Function): void;
  stackTraceLimit: number;
  // TODO(nayeemrmn): Obsłużyć `Error.prepareStackTrace()`. Obecnie używamy tego
  // wewnętrznie w sposób, który czyni to niedostępnym dla użytkowników.
}

/**
 * [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API),
 * które pozwala też ustawić {@linkcode Deno.HttpClient} — umożliwia to łączenie
 * przez proxy i używanie własnych certyfikatów TLS.
 *
 * @tags allow-net, allow-read
 * @category Fetch
 */
declare function fetch(
  input: RequestInfo | URL,
  init?: RequestInit & { client?: Deno.HttpClient },
): Promise<Response>;

/** @category Platform */
interface Math {
  /**
   * Zwraca sumę podanych wartości, liczoną dokładniejszym algorytmem niż naiwne
   * sumowanie przez `+`, co pozwala uniknąć błędów zaokrągleń
   * zmiennoprzecinkowych, które narastają przy dodawaniu wielu liczb.
   *
   * [Dokumentacja MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/sumPrecise)
   */
  sumPrecise(values: Iterable<number>): number;
}

/**
 * Przestrzeń nazw `Intl` grupuje konstruktory i funkcje [ECMAScript Internationalization API](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl).
 *
 * Ta deklaracja rozszerza standardową przestrzeń nazw `Intl` o składowe,
 * których jeszcze nie ma w dołączonych definicjach bibliotek TypeScript.
 *
 * @category Intl
 */
declare namespace Intl {
  /**
   * Rozszerza standardowy interfejs {@linkcode Intl.Locale} o składowe, których
   * jeszcze nie ma w dołączonych definicjach bibliotek TypeScript.
   *
   * @category Intl
   */
  export interface Locale {
    /**
     * Zwraca podznaczniki wariantu ustawień regionalnych (locale) jako jeden
     * tekst, z podznacznikami rozdzielonymi `-`. Zwraca `undefined`, jeśli
     * locale nie ma podznaczników wariantu.
     *
     * [Dokumentacja MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/variants)
     */
    readonly variants: string | undefined;
  }
}

// Copyright 2018-2026 the Deno authors. MIT license.

// deno-lint-ignore-file no-var

/**
 * Globalna instancja {@linkcode CacheStorage}, dająca dostęp do nazwanych
 * obiektów {@linkcode Cache}, służących do zapisywania i odczytywania par
 * `Request`/`Response`.
 *
 * @category Cache
 */
declare var caches: CacheStorage;

/**
 * Magazyn nazwanych obiektów {@linkcode Cache}. Udostępnia metody do
 * otwierania, wyliczania, wyszukiwania i usuwania pamięci podręcznych; dostęp
 * do niego jest przez globalną właściwość {@linkcode caches}.
 *
 * @category Cache
 */
interface CacheStorage {
  /** Otwiera magazyn pamięci podręcznej o podanej nazwie. */
  open(cacheName: string): Promise<Cache>;
  /** Sprawdza, czy pamięć podręczna o podanej nazwie już istnieje. */
  has(cacheName: string): Promise<boolean>;
  /** Usuwa magazyn pamięci podręcznej o podanej nazwie. */
  delete(cacheName: string): Promise<boolean>;
  /**
   * Zwraca tablicę wszystkich nazw pamięci podręcznych śledzonych przez
   * magazyn.
   */
  keys(): Promise<string[]>;
  /**
   * Sprawdza, czy podany `Request` lub tekst URL jest kluczem zapisanego
   * `Response`. Zwraca pasujący `Response` albo `undefined`, jeśli nic nie
   * pasuje.
   *
   * Jeśli podano `options.cacheName`, przeszukiwana jest tylko pamięć podręczna
   * o tej nazwie. W przeciwnym razie przeszukiwane są wszystkie, w kolejności
   * utworzenia.
   */
  match(
    request: RequestInfo | URL,
    options?: MultiCacheQueryOptions,
  ): Promise<Response | undefined>;
}

/**
 * Pojedynczy nazwany magazyn par `Request`/`Response`. `Cache` uzyskuje się
 * przez {@linkcode CacheStorage.open}; służy do trwałego zapisu odpowiedzi i
 * późniejszego dopasowywania do nich przychodzących żądań.
 *
 * @category Cache
 */
interface Cache {
  /**
   * Zapisuje podane żądanie i odpowiedź w pamięci podręcznej.
   *
   * Czym to API różni się od przeglądarek?
   * 1. Nie można dopasowywać obiektów pamięci podręcznej po ścieżkach
   *    względnych.
   * 2. Nie można przekazywać opcji takich jak `ignoreVary`, `ignoreMethod`,
   *    `ignoreSearch`.
   */
  put(request: RequestInfo | URL, response: Response): Promise<void>;
  /**
   * Zwraca obiekt z pamięci podręcznej pasujący do podanego żądania.
   *
   * Czym to API różni się od przeglądarek?
   * 1. Nie można dopasowywać obiektów pamięci podręcznej po ścieżkach
   *    względnych.
   * 2. Nie można przekazywać opcji takich jak `ignoreVary`, `ignoreMethod`,
   *    `ignoreSearch`.
   */
  match(
    request: RequestInfo | URL,
    options?: CacheQueryOptions,
  ): Promise<Response | undefined>;
  /**
   * Usuwa obiekt z pamięci podręcznej pasujący do podanego żądania.
   *
   * Czym to API różni się od przeglądarek?
   * 1. Nie można usuwać obiektów pamięci podręcznej po ścieżkach względnych.
   * 2. Nie można przekazywać opcji takich jak `ignoreVary`, `ignoreMethod`,
   *    `ignoreSearch`.
   */
  delete(
    request: RequestInfo | URL,
    options?: CacheQueryOptions,
  ): Promise<boolean>;
  /**
   * Zwraca klucze {@linkcode Request} zapisane w pamięci podręcznej, w
   * kolejności dodania. Gdy podano `request`, zwracane są tylko pasujące
   * klucze.
   *
   * Czym to API różni się od przeglądarek?
   * 1. Nie można dopasowywać obiektów pamięci podręcznej po ścieżkach
   *    względnych.
   * 2. Nie można przekazywać opcji takich jak `ignoreVary`, `ignoreMethod`,
   *    `ignoreSearch`.
   */
  keys(
    request?: RequestInfo | URL,
    options?: CacheQueryOptions,
  ): Promise<ReadonlyArray<Request>>;
}

/**
 * Obiekt konstruktora {@linkcode Cache}.
 *
 * Instancje `Cache` uzyskuje się przez {@linkcode CacheStorage.open}, a nie
 * przez bezpośrednie tworzenie, więc wywołanie konstruktora rzuca błąd.
 *
 * @category Cache
 */
declare var Cache: {
  readonly prototype: Cache;
  new (): never;
};

/**
 * Obiekt konstruktora {@linkcode CacheStorage}.
 *
 * Do instancji `CacheStorage` dostęp jest przez globalną właściwość {@linkcode caches},
 * a nie przez bezpośrednie tworzenie, więc wywołanie konstruktora rzuca błąd.
 *
 * @category Cache
 */
declare var CacheStorage: {
  readonly prototype: CacheStorage;
  new (): never;
};

/** @category Cache */
interface CacheQueryOptions {
  ignoreMethod?: boolean;
  ignoreSearch?: boolean;
  ignoreVary?: boolean;
}

/** @category Cache */
interface MultiCacheQueryOptions extends CacheQueryOptions {
  cacheName?: string;
}

/*! *****************************************************************************
Copyright (c) Microsoft Corporation. All rights reserved.
Licensed under the Apache License, Version 2.0 (the "License"); you may not use
this file except in compliance with the License. You may obtain a copy of the
License at http://www.apache.org/licenses/LICENSE-2.0

THIS CODE IS PROVIDED ON AN *AS IS* BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
KIND, EITHER EXPRESS OR IMPLIED, INCLUDING WITHOUT LIMITATION ANY IMPLIED
WARRANTIES OR CONDITIONS OF TITLE, FITNESS FOR A PARTICULAR PURPOSE,
MERCHANTABILITY OR NON-INFRINGEMENT.

See the Apache Version 2.0 License for specific language governing permissions
and limitations under the License.
***************************************************************************** */

declare namespace Temporal {
  type CalendarLike =
    | PlainDate
    | PlainDateTime
    | PlainMonthDay
    | PlainYearMonth
    | ZonedDateTime
    | string;
  type DurationLike = Duration | DurationLikeObject | string;
  type InstantLike = Instant | ZonedDateTime | string;
  type PlainDateLike =
    | PlainDate
    | ZonedDateTime
    | PlainDateTime
    | DateLikeObject
    | string;
  type PlainDateTimeLike =
    | PlainDateTime
    | ZonedDateTime
    | PlainDate
    | DateTimeLikeObject
    | string;
  type PlainMonthDayLike = PlainMonthDay | DateLikeObject | string;
  type PlainTimeLike =
    | PlainTime
    | PlainDateTime
    | ZonedDateTime
    | TimeLikeObject
    | string;
  type PlainYearMonthLike = PlainYearMonth | YearMonthLikeObject | string;
  type TimeZoneLike = ZonedDateTime | string;
  type ZonedDateTimeLike = ZonedDateTime | ZonedDateTimeLikeObject | string;

  type PartialTemporalLike<T extends object> = {
    [P in Exclude<keyof T, "calendar" | "timeZone">]?: T[P] | undefined;
  };

  interface DateLikeObject {
    year?: number | undefined;
    era?: string | undefined;
    eraYear?: number | undefined;
    month?: number | undefined;
    monthCode?: string | undefined;
    day: number;
    calendar?: string | undefined;
  }

  interface DateTimeLikeObject extends DateLikeObject, TimeLikeObject {}

  interface DurationLikeObject {
    years?: number | undefined;
    months?: number | undefined;
    weeks?: number | undefined;
    days?: number | undefined;
    hours?: number | undefined;
    minutes?: number | undefined;
    seconds?: number | undefined;
    milliseconds?: number | undefined;
    microseconds?: number | undefined;
    nanoseconds?: number | undefined;
  }

  interface TimeLikeObject {
    hour?: number | undefined;
    minute?: number | undefined;
    second?: number | undefined;
    millisecond?: number | undefined;
    microsecond?: number | undefined;
    nanosecond?: number | undefined;
  }

  interface YearMonthLikeObject extends Omit<DateLikeObject, "day"> {}

  interface ZonedDateTimeLikeObject extends DateTimeLikeObject {
    timeZone: TimeZoneLike;
    offset?: string | undefined;
  }

  type DateUnit = "year" | "month" | "week" | "day";
  type TimeUnit =
    | "hour"
    | "minute"
    | "second"
    | "millisecond"
    | "microsecond"
    | "nanosecond";
  type PluralizeUnit<T extends DateUnit | TimeUnit> =
    | T
    | {
      year: "years";
      month: "months";
      week: "weeks";
      day: "days";
      hour: "hours";
      minute: "minutes";
      second: "seconds";
      millisecond: "milliseconds";
      microsecond: "microseconds";
      nanosecond: "nanoseconds";
    }[T];

  interface DisambiguationOptions {
    disambiguation?: "compatible" | "earlier" | "later" | "reject" | undefined;
  }

  interface OverflowOptions {
    overflow?: "constrain" | "reject" | undefined;
  }

  interface TransitionOptions {
    direction: "next" | "previous";
  }

  interface RoundingOptions<Units extends DateUnit | TimeUnit> {
    smallestUnit?: PluralizeUnit<Units> | undefined;
    roundingIncrement?: number | undefined;
    roundingMode?:
      | "ceil"
      | "floor"
      | "expand"
      | "trunc"
      | "halfCeil"
      | "halfFloor"
      | "halfExpand"
      | "halfTrunc"
      | "halfEven"
      | undefined;
  }

  interface RoundingOptionsWithLargestUnit<Units extends DateUnit | TimeUnit>
    extends RoundingOptions<Units> {
    largestUnit?: "auto" | PluralizeUnit<Units> | undefined;
  }

  interface ToStringRoundingOptions<Units extends DateUnit | TimeUnit>
    extends Pick<RoundingOptions<Units>, "smallestUnit" | "roundingMode"> {}

  interface ToStringRoundingOptionsWithFractionalSeconds<
    Units extends DateUnit | TimeUnit,
  > extends ToStringRoundingOptions<Units> {
    fractionalSecondDigits?:
      | "auto"
      | 0
      | 1
      | 2
      | 3
      | 4
      | 5
      | 6
      | 7
      | 8
      | 9
      | undefined;
  }

  namespace Now {
    function timeZoneId(): string;
    function instant(): Instant;
    function plainDateTimeISO(timeZone?: TimeZoneLike): PlainDateTime;
    function zonedDateTimeISO(timeZone?: TimeZoneLike): ZonedDateTime;
    function plainDateISO(timeZone?: TimeZoneLike): PlainDate;
    function plainTimeISO(timeZone?: TimeZoneLike): PlainTime;
  }

  interface PlainDateToStringOptions {
    calendarName?: "auto" | "always" | "never" | "critical" | undefined;
  }

  interface PlainDateToZonedDateTimeOptions {
    plainTime?: PlainTimeLike | undefined;
    timeZone: TimeZoneLike;
  }

  interface PlainDate {
    readonly calendarId: string;
    readonly era: string | undefined;
    readonly eraYear: number | undefined;
    readonly year: number;
    readonly month: number;
    readonly monthCode: string;
    readonly day: number;
    readonly dayOfWeek: number;
    readonly dayOfYear: number;
    readonly weekOfYear: number | undefined;
    readonly yearOfWeek: number | undefined;
    readonly daysInWeek: number;
    readonly daysInMonth: number;
    readonly daysInYear: number;
    readonly monthsInYear: number;
    readonly inLeapYear: boolean;
    toPlainYearMonth(): PlainYearMonth;
    toPlainMonthDay(): PlainMonthDay;
    add(duration: DurationLike, options?: OverflowOptions): PlainDate;
    subtract(duration: DurationLike, options?: OverflowOptions): PlainDate;
    with(
      dateLike: PartialTemporalLike<DateLikeObject>,
      options?: OverflowOptions,
    ): PlainDate;
    withCalendar(calendarLike: CalendarLike): PlainDate;
    until(
      other: PlainDateLike,
      options?: RoundingOptionsWithLargestUnit<DateUnit>,
    ): Duration;
    since(
      other: PlainDateLike,
      options?: RoundingOptionsWithLargestUnit<DateUnit>,
    ): Duration;
    equals(other: PlainDateLike): boolean;
    toPlainDateTime(time?: PlainTimeLike): PlainDateTime;
    toZonedDateTime(timeZone: TimeZoneLike): ZonedDateTime;
    toZonedDateTime(item: PlainDateToZonedDateTimeOptions): ZonedDateTime;
    toString(options?: PlainDateToStringOptions): string;
    toLocaleString(
      locales?: Intl.LocalesArgument,
      options?: Intl.DateTimeFormatOptions,
    ): string;
    toJSON(): string;
    valueOf(): never;
    readonly [Symbol.toStringTag]: "Temporal.PlainDate";
  }

  interface PlainDateConstructor {
    new (
      isoYear: number,
      isoMonth: number,
      isoDay: number,
      calendar?: string,
    ): PlainDate;
    readonly prototype: PlainDate;
    from(item: PlainDateLike, options?: OverflowOptions): PlainDate;
    compare(one: PlainDateLike, two: PlainDateLike): number;
  }
  var PlainDate: PlainDateConstructor;

  interface PlainTimeToStringOptions
    extends
      ToStringRoundingOptionsWithFractionalSeconds<Exclude<TimeUnit, "hour">> {}

  interface PlainTime {
    readonly hour: number;
    readonly minute: number;
    readonly second: number;
    readonly millisecond: number;
    readonly microsecond: number;
    readonly nanosecond: number;
    add(duration: DurationLike): PlainTime;
    subtract(duration: DurationLike): PlainTime;
    with(
      timeLike: PartialTemporalLike<TimeLikeObject>,
      options?: OverflowOptions,
    ): PlainTime;
    until(
      other: PlainTimeLike,
      options?: RoundingOptionsWithLargestUnit<TimeUnit>,
    ): Duration;
    since(
      other: PlainTimeLike,
      options?: RoundingOptionsWithLargestUnit<TimeUnit>,
    ): Duration;
    equals(other: PlainTimeLike): boolean;
    round(roundTo: PluralizeUnit<TimeUnit>): PlainTime;
    round(roundTo: RoundingOptions<TimeUnit>): PlainTime;
    toString(options?: PlainTimeToStringOptions): string;
    toLocaleString(
      locales?: Intl.LocalesArgument,
      options?: Intl.DateTimeFormatOptions,
    ): string;
    toJSON(): string;
    valueOf(): never;
    readonly [Symbol.toStringTag]: "Temporal.PlainTime";
  }

  interface PlainTimeConstructor {
    new (
      hour?: number,
      minute?: number,
      second?: number,
      millisecond?: number,
      microsecond?: number,
      nanosecond?: number,
    ): PlainTime;
    readonly prototype: PlainTime;
    from(item: PlainTimeLike, options?: OverflowOptions): PlainTime;
    compare(one: PlainTimeLike, two: PlainTimeLike): number;
  }
  var PlainTime: PlainTimeConstructor;

  interface PlainDateTimeToStringOptions
    extends PlainDateToStringOptions, PlainTimeToStringOptions {}

  interface PlainDateTime {
    readonly calendarId: string;
    readonly era: string | undefined;
    readonly eraYear: number | undefined;
    readonly year: number;
    readonly month: number;
    readonly monthCode: string;
    readonly day: number;
    readonly hour: number;
    readonly minute: number;
    readonly second: number;
    readonly millisecond: number;
    readonly microsecond: number;
    readonly nanosecond: number;
    readonly dayOfWeek: number;
    readonly dayOfYear: number;
    readonly weekOfYear: number | undefined;
    readonly yearOfWeek: number | undefined;
    readonly daysInWeek: number;
    readonly daysInMonth: number;
    readonly daysInYear: number;
    readonly monthsInYear: number;
    readonly inLeapYear: boolean;
    with(
      dateTimeLike: PartialTemporalLike<DateTimeLikeObject>,
      options?: OverflowOptions,
    ): PlainDateTime;
    withPlainTime(plainTime?: PlainTimeLike): PlainDateTime;
    withCalendar(calendar: CalendarLike): PlainDateTime;
    add(duration: DurationLike, options?: OverflowOptions): PlainDateTime;
    subtract(duration: DurationLike, options?: OverflowOptions): PlainDateTime;
    until(
      other: PlainDateTimeLike,
      options?: RoundingOptionsWithLargestUnit<DateUnit | TimeUnit>,
    ): Duration;
    since(
      other: PlainDateTimeLike,
      options?: RoundingOptionsWithLargestUnit<DateUnit | TimeUnit>,
    ): Duration;
    round(roundTo: PluralizeUnit<"day" | TimeUnit>): PlainDateTime;
    round(roundTo: RoundingOptions<"day" | TimeUnit>): PlainDateTime;
    equals(other: PlainDateTimeLike): boolean;
    toString(options?: PlainDateTimeToStringOptions): string;
    toLocaleString(
      locales?: Intl.LocalesArgument,
      options?: Intl.DateTimeFormatOptions,
    ): string;
    toJSON(): string;
    valueOf(): never;
    toZonedDateTime(
      timeZone: TimeZoneLike,
      options?: DisambiguationOptions,
    ): ZonedDateTime;
    toPlainDate(): PlainDate;
    toPlainTime(): PlainTime;
    readonly [Symbol.toStringTag]: "Temporal.PlainDateTime";
  }

  interface PlainDateTimeConstructor {
    new (
      isoYear: number,
      isoMonth: number,
      isoDay: number,
      hour?: number,
      minute?: number,
      second?: number,
      millisecond?: number,
      microsecond?: number,
      nanosecond?: number,
      calendar?: string,
    ): PlainDateTime;
    readonly prototype: PlainDateTime;
    from(item: PlainDateTimeLike, options?: OverflowOptions): PlainDateTime;
    compare(one: PlainDateTimeLike, two: PlainDateTimeLike): number;
  }
  var PlainDateTime: PlainDateTimeConstructor;

  interface ZonedDateTimeToStringOptions extends PlainDateTimeToStringOptions {
    offset?: "auto" | "never" | undefined;
    timeZoneName?: "auto" | "never" | "critical" | undefined;
  }

  interface ZonedDateTimeFromOptions
    extends OverflowOptions, DisambiguationOptions {
    offset?: "use" | "ignore" | "prefer" | "reject" | undefined;
  }

  interface ZonedDateTime {
    readonly calendarId: string;
    readonly timeZoneId: string;
    readonly era: string | undefined;
    readonly eraYear: number | undefined;
    readonly year: number;
    readonly month: number;
    readonly monthCode: string;
    readonly day: number;
    readonly hour: number;
    readonly minute: number;
    readonly second: number;
    readonly millisecond: number;
    readonly microsecond: number;
    readonly nanosecond: number;
    readonly epochMilliseconds: number;
    readonly epochNanoseconds: bigint;
    readonly dayOfWeek: number;
    readonly dayOfYear: number;
    readonly weekOfYear: number | undefined;
    readonly yearOfWeek: number | undefined;
    readonly hoursInDay: number;
    readonly daysInWeek: number;
    readonly daysInMonth: number;
    readonly daysInYear: number;
    readonly monthsInYear: number;
    readonly inLeapYear: boolean;
    readonly offsetNanoseconds: number;
    readonly offset: string;
    with(
      zonedDateTimeLike: PartialTemporalLike<ZonedDateTimeLikeObject>,
      options?: ZonedDateTimeFromOptions,
    ): ZonedDateTime;
    withPlainTime(plainTime?: PlainTimeLike): ZonedDateTime;
    withTimeZone(timeZone: TimeZoneLike): ZonedDateTime;
    withCalendar(calendar: CalendarLike): ZonedDateTime;
    add(duration: DurationLike, options?: OverflowOptions): ZonedDateTime;
    subtract(duration: DurationLike, options?: OverflowOptions): ZonedDateTime;
    until(
      other: ZonedDateTimeLike,
      options?: RoundingOptionsWithLargestUnit<DateUnit | TimeUnit>,
    ): Duration;
    since(
      other: ZonedDateTimeLike,
      options?: RoundingOptionsWithLargestUnit<DateUnit | TimeUnit>,
    ): Duration;
    round(roundTo: PluralizeUnit<"day" | TimeUnit>): ZonedDateTime;
    round(roundTo: RoundingOptions<"day" | TimeUnit>): ZonedDateTime;
    equals(other: ZonedDateTimeLike): boolean;
    toString(options?: ZonedDateTimeToStringOptions): string;
    toLocaleString(
      locales?: Intl.LocalesArgument,
      options?: Intl.DateTimeFormatOptions,
    ): string;
    toJSON(): string;
    valueOf(): never;
    startOfDay(): ZonedDateTime;
    getTimeZoneTransition(direction: "next" | "previous"): ZonedDateTime | null;
    getTimeZoneTransition(direction: TransitionOptions): ZonedDateTime | null;
    toInstant(): Instant;
    toPlainDate(): PlainDate;
    toPlainTime(): PlainTime;
    toPlainDateTime(): PlainDateTime;
    readonly [Symbol.toStringTag]: "Temporal.ZonedDateTime";
  }

  interface ZonedDateTimeConstructor {
    new (
      epochNanoseconds: bigint,
      timeZone: string,
      calendar?: string,
    ): ZonedDateTime;
    readonly prototype: ZonedDateTime;
    from(
      item: ZonedDateTimeLike,
      options?: ZonedDateTimeFromOptions,
    ): ZonedDateTime;
    compare(one: ZonedDateTimeLike, two: ZonedDateTimeLike): number;
  }
  var ZonedDateTime: ZonedDateTimeConstructor;

  interface DurationRelativeToOptions {
    relativeTo?: ZonedDateTimeLike | PlainDateLike | undefined;
  }

  interface DurationRoundingOptions
    extends
      DurationRelativeToOptions,
      RoundingOptionsWithLargestUnit<DateUnit | TimeUnit> {}

  interface DurationToStringOptions
    extends
      ToStringRoundingOptionsWithFractionalSeconds<
        Exclude<TimeUnit, "hour" | "minute">
      > {}

  interface DurationTotalOptions extends DurationRelativeToOptions {
    unit: PluralizeUnit<DateUnit | TimeUnit>;
  }

  interface Duration {
    readonly years: number;
    readonly months: number;
    readonly weeks: number;
    readonly days: number;
    readonly hours: number;
    readonly minutes: number;
    readonly seconds: number;
    readonly milliseconds: number;
    readonly microseconds: number;
    readonly nanoseconds: number;
    readonly sign: number;
    readonly blank: boolean;
    with(durationLike: PartialTemporalLike<DurationLikeObject>): Duration;
    negated(): Duration;
    abs(): Duration;
    add(other: DurationLike): Duration;
    subtract(other: DurationLike): Duration;
    round(roundTo: PluralizeUnit<"day" | TimeUnit>): Duration;
    round(roundTo: DurationRoundingOptions): Duration;
    total(totalOf: PluralizeUnit<"day" | TimeUnit>): number;
    total(totalOf: DurationTotalOptions): number;
    toString(options?: DurationToStringOptions): string;
    toLocaleString(
      locales?: Intl.LocalesArgument,
      options?: Intl.DurationFormatOptions,
    ): string;
    toJSON(): string;
    valueOf(): never;
    readonly [Symbol.toStringTag]: "Temporal.Duration";
  }

  interface DurationConstructor {
    new (
      years?: number,
      months?: number,
      weeks?: number,
      days?: number,
      hours?: number,
      minutes?: number,
      seconds?: number,
      milliseconds?: number,
      microseconds?: number,
      nanoseconds?: number,
    ): Duration;
    readonly prototype: Duration;
    from(item: DurationLike): Duration;
    compare(
      one: DurationLike,
      two: DurationLike,
      options?: DurationRelativeToOptions,
    ): number;
  }
  var Duration: DurationConstructor;

  interface InstantToStringOptions extends PlainTimeToStringOptions {
    timeZone?: TimeZoneLike | undefined;
  }

  interface Instant {
    readonly epochMilliseconds: number;
    readonly epochNanoseconds: bigint;
    add(duration: DurationLike): Instant;
    subtract(duration: DurationLike): Instant;
    until(
      other: InstantLike,
      options?: RoundingOptionsWithLargestUnit<TimeUnit>,
    ): Duration;
    since(
      other: InstantLike,
      options?: RoundingOptionsWithLargestUnit<TimeUnit>,
    ): Duration;
    round(roundTo: PluralizeUnit<TimeUnit>): Instant;
    round(roundTo: RoundingOptions<TimeUnit>): Instant;
    equals(other: InstantLike): boolean;
    toString(options?: InstantToStringOptions): string;
    toLocaleString(
      locales?: Intl.LocalesArgument,
      options?: Intl.DateTimeFormatOptions,
    ): string;
    toJSON(): string;
    valueOf(): never;
    toZonedDateTimeISO(timeZone: TimeZoneLike): ZonedDateTime;
    readonly [Symbol.toStringTag]: "Temporal.Instant";
  }

  interface InstantConstructor {
    new (epochNanoseconds: bigint): Instant;
    readonly prototype: Instant;
    from(item: InstantLike): Instant;
    fromEpochMilliseconds(epochMilliseconds: number): Instant;
    fromEpochNanoseconds(epochNanoseconds: bigint): Instant;
    compare(one: InstantLike, two: InstantLike): number;
  }
  var Instant: InstantConstructor;

  interface PlainYearMonthToPlainDateOptions {
    day: number;
  }

  interface PlainYearMonth {
    readonly calendarId: string;
    readonly era: string | undefined;
    readonly eraYear: number | undefined;
    readonly year: number;
    readonly month: number;
    readonly monthCode: string;
    readonly daysInYear: number;
    readonly daysInMonth: number;
    readonly monthsInYear: number;
    readonly inLeapYear: boolean;
    with(
      yearMonthLike: PartialTemporalLike<YearMonthLikeObject>,
      options?: OverflowOptions,
    ): PlainYearMonth;
    add(duration: DurationLike, options?: OverflowOptions): PlainYearMonth;
    subtract(duration: DurationLike, options?: OverflowOptions): PlainYearMonth;
    until(
      other: PlainYearMonthLike,
      options?: RoundingOptionsWithLargestUnit<"year" | "month">,
    ): Duration;
    since(
      other: PlainYearMonthLike,
      options?: RoundingOptionsWithLargestUnit<"year" | "month">,
    ): Duration;
    equals(other: PlainYearMonthLike): boolean;
    toString(options?: PlainDateToStringOptions): string;
    toLocaleString(
      locales?: Intl.LocalesArgument,
      options?: Intl.DateTimeFormatOptions,
    ): string;
    toJSON(): string;
    valueOf(): never;
    toPlainDate(item: PlainYearMonthToPlainDateOptions): PlainDate;
    readonly [Symbol.toStringTag]: "Temporal.PlainYearMonth";
  }

  interface PlainYearMonthConstructor {
    new (
      isoYear: number,
      isoMonth: number,
      calendar?: string,
      referenceISODay?: number,
    ): PlainYearMonth;
    readonly prototype: PlainYearMonth;
    from(item: PlainYearMonthLike, options?: OverflowOptions): PlainYearMonth;
    compare(one: PlainYearMonthLike, two: PlainYearMonthLike): number;
  }
  var PlainYearMonth: PlainYearMonthConstructor;

  interface PlainMonthDayToPlainDateOptions {
    era?: string | undefined;
    eraYear?: number | undefined;
    year?: number | undefined;
  }

  interface PlainMonthDay {
    readonly calendarId: string;
    readonly monthCode: string;
    readonly day: number;
    with(
      monthDayLike: PartialTemporalLike<DateLikeObject>,
      options?: OverflowOptions,
    ): PlainMonthDay;
    equals(other: PlainMonthDayLike): boolean;
    toString(options?: PlainDateToStringOptions): string;
    toLocaleString(
      locales?: Intl.LocalesArgument,
      options?: Intl.DateTimeFormatOptions,
    ): string;
    toJSON(): string;
    valueOf(): never;
    toPlainDate(item: PlainMonthDayToPlainDateOptions): PlainDate;
    readonly [Symbol.toStringTag]: "Temporal.PlainMonthDay";
  }

  interface PlainMonthDayConstructor {
    new (
      isoMonth: number,
      isoDay: number,
      calendar?: string,
      referenceISOYear?: number,
    ): PlainMonthDay;
    readonly prototype: PlainMonthDay;
    from(item: PlainMonthDayLike, options?: OverflowOptions): PlainMonthDay;
  }
  var PlainMonthDay: PlainMonthDayConstructor;
}

// Copyright 2018-2026 the Deno authors. MIT license.

/**
 * Określa przypisanie nazw zdarzeń do odpowiadających im typów zdarzeń dla
 * interfejsu `Window` w Deno.
 *
 * Ten interfejs zapewnia bezpieczeństwo typów w obsłudze zdarzeń, wiążąc nazwy
 * zdarzeń z ich właściwymi typami.
 *
 * @category Platform
 */
interface WindowEventMap {
  "error": ErrorEvent;
  "unhandledrejection": PromiseRejectionEvent;
  "rejectionhandled": PromiseRejectionEvent;
}

/**
 * Globalny obiekt window w środowisku uruchomieniowym Deno.
 *
 * Deno nie ma okna przeglądarki, ale ten interfejs naśladuje funkcje okna
 * przeglądarki dla zgodności z API webowymi. Daje dostęp do globalnych
 * właściwości i metod, takich jak liczniki czasu, pamięć (storage) i obsługa
 * zdarzeń.
 *
 * @example
 * ```ts
 * // Accessing global objects
 * const localStorage = window.localStorage;
 *
 * // Event handling
 * window.addEventListener("unhandledrejection", (event) => {
 *   console.log("Unhandled promise rejection:", event.reason);d
 * });
 * ```
 *
 * @category Platform
 */
interface Window extends EventTarget {
  readonly window: Window & typeof globalThis;
  readonly self: Window & typeof globalThis;
  onerror: ((this: Window, ev: ErrorEvent) => any) | null;
  onload: ((this: Window, ev: Event) => any) | null;
  onbeforeunload: ((this: Window, ev: Event) => any) | null;
  onunload: ((this: Window, ev: Event) => any) | null;
  onunhandledrejection:
    | ((this: Window, ev: PromiseRejectionEvent) => any)
    | null;
  onrejectionhandled:
    | ((this: Window, ev: PromiseRejectionEvent) => any)
    | null;
  close: () => void;
  readonly closed: boolean;
  alert: (message?: string) => void;
  confirm: (message?: string) => boolean;
  prompt: (message?: string, defaultValue?: string) => string | null;
  Deno: typeof Deno;
  Navigator: typeof Navigator;
  navigator: Navigator;
  Location: typeof Location;
  location: Location;
  localStorage: Storage;
  sessionStorage: Storage;
  caches: CacheStorage;
  name: string;

  addEventListener<K extends keyof WindowEventMap>(
    type: K,
    listener: (
      this: Window,
      ev: WindowEventMap[K],
    ) => any,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof WindowEventMap>(
    type: K,
    listener: (
      this: Window,
      ev: WindowEventMap[K],
    ) => any,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

/**
 * Konstruktor obiektów `Window`.
 *
 * Uwaga: w Deno tym konstruktorem nie da się tworzyć nowych instancji `Window`.
 * Globalny obiekt `window` jest z góry zdefiniowany w środowisku
 * uruchomieniowym.
 *
 * @category Platform
 */
declare var Window: {
  readonly prototype: Window;
  new (): never;
};

/**
 * Zmienną window usunięto w Deno 2. Ta deklaracja powinna kiedyś zostać
 * usunięta, ale na razie zostaje na wszelki wypadek.
 * @ignore
 * @category Platform
 */
declare var window: Window & typeof globalThis;

/**
 * Odwołanie do samego obiektu globalnego. Odpowiada globalnemu obiektowi
 * `window` w środowiskach przeglądarkowych.
 *
 * @category Platform
 */
declare var self: Window & typeof globalThis;

/**
 * Mówi, czy bieżące okno (kontekst) jest zamknięte. W Deno ta właściwość służy
 * głównie zgodności API z przeglądarkami.
 *
 * @category Platform
 */
declare var closed: boolean;

/**
 * Kończy bieżący proces Deno.
 *
 * Ta funkcja kończy proces, sygnalizując środowisku uruchomieniowemu
 * zakończenie. Podobna do exit(0) w POSIX. Działa podobnie do metody
 * `window.close()` w przeglądarce, ale jest specyficzna dla środowiska Deno.
 *
 * Uwaga: używaj tej funkcji ostrożnie, bo natychmiast zatrzymuje wykonanie
 * całego programu Deno.
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/close
 *
 * @example
 * ```ts
 * console.log("About to close the Deno process.");
 * close(); // The process will terminate here.
 * console.log("This will not be logged."); // This line will never execute.
 * ```
 *
 * @category Platform
 */
declare function close(): void;

/**
 * Obsługa zdarzenia błędu dla okna. Wywoływana, gdy w zakresie globalnym
 * wystąpi nieprzechwycony błąd.
 *
 * @example
 * ```ts
 * onerror = (event) => {
 *   console.log(`Error occurred: ${event.message}`);
 *   return true; // Prevents the default error handling
 * };
 * ```
 *
 * @category Events
 */
declare var onerror: ((this: Window, ev: ErrorEvent) => any) | null;

/**
 * Obsługa zdarzenia load dla okna. W Deno służy głównie zgodności API z
 * przeglądarkami.
 *
 * @category Events
 */
declare var onload: ((this: Window, ev: Event) => any) | null;

/**
 * Obsługa zdarzenia beforeunload dla okna. W Deno służy głównie zgodności API z
 * przeglądarkami.
 *
 * @category Events
 */
declare var onbeforeunload: ((this: Window, ev: Event) => any) | null;

/**
 * Obsługa zdarzenia unload dla okna. W Deno służy głównie zgodności API z
 * przeglądarkami.
 *
 * @category Events
 */
declare var onunload: ((this: Window, ev: Event) => any) | null;

/**
 * Obsługa nieobsłużonych odrzuceń obietnic. Wywoływana, gdy `Promise` zostanie
 * odrzucony, a nie ma podłączonej obsługi odrzucenia.
 *
 * @example
 * ```ts
 * onunhandledrejection = (event) => {
 *   console.log("Unhandled rejection:", event.reason);
 *   event.preventDefault(); // Prevents the default handling
 * };
 *
 * // This will trigger the event handler
 * Promise.reject(new Error("Example error"));
 * ```
 *
 * @category Events
 */
declare var onunhandledrejection:
  | ((this: Window, ev: PromiseRejectionEvent) => any)
  | null;

/**
 * API `localStorage` w Deno pozwala zapisywać pary klucz–wartość w środowisku
 * podobnym do webowego, tak jak Web Storage API w przeglądarkach. Pozwala
 * trwale przechowywać dane między sesjami aplikacji Deno. To API szczególnie
 * przydaje się aplikacjom, które potrzebują prostego i skutecznego sposobu
 * lokalnego zapisu danych.
 *
 * - Pamięć klucz–wartość: przechowuje dane jako pary klucz–wartość.
 * - Trwała: dane zostają także po zamknięciu aplikacji.
 * - API synchroniczne: operacje są wykonywane synchronicznie.
 *
 * `localStorage` jest podobny do {@linkcode sessionStorage} i ma te same metody
 * API, widoczne w typie {@linkcode Storage}.
 *
 * Przy fladze `--location` dane są zapisywane osobno dla pochodzenia (origin)
 * tej lokalizacji. Oznacza to, że lokalizacje http://example.com/a.ts,
 * http://example.com/b.ts i http://example.com:80/ współdzielą tę samą pamięć,
 * ale https://example.com/ ma inną.
 *
 * Więcej informacji w przewodniku [Web Storage](https://docs.deno.com/runtime/reference/web_platform_apis/#web-storage)
 * i w opisie użycia [flagi `--location`](https://docs.deno.com/runtime/reference/web_platform_apis/#location-flag).
 *
 * @example
 * ```ts
 * // Set a value in localStorage
 * localStorage.setItem("key", "value");
 *
 * // Get a value from localStorage
 * const value = localStorage.getItem("key");
 * console.log(value); // Output: "value"
 *
 * // Remove a value from localStorage
 * localStorage.removeItem("key");
 *
 * // Clear all values from localStorage
 * localStorage.clear();
 * ```
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 * @category Storage
 */
declare var localStorage: Storage;

/**
 * API `sessionStorage` w Deno działa podobnie do API {@linkcode localStorage},
 * ale służy do tymczasowego przechowywania danych przez czas trwania sesji.
 * Dane zapisane w sessionStorage są czyszczone po zakończeniu sesji aplikacji
 * lub procesu. Dlatego nadaje się do danych tymczasowych, których nie trzeba
 * przechowywać między sesjami użytkownika.
 *
 * - Pamięć klucz–wartość: przechowuje dane jako pary klucz–wartość.
 * - Sesyjna: dane są dostępne tylko przez czas trwania sesji strony.
 * - API synchroniczne: operacje są wykonywane synchronicznie.
 *
 * `sessionStorage` jest podobny do {@linkcode localStorage} i ma te same metody
 * API, widoczne w typie {@linkcode Storage}.
 *
 * Więcej informacji w przewodniku [Web Storage](https://docs.deno.com/runtime/reference/web_platform_apis/#web-storage)
 *
 * @example
 * ```ts
 * // Set a value in sessionStorage
 * sessionStorage.setItem("key", "value");
 *
 * // Get a value from sessionStorage
 * const value = sessionStorage.getItem("key");
 * console.log(value); // Output: "value"
 *
 * // Remove a value from sessionStorage
 * sessionStorage.removeItem("key");
 *
 * // Clear all the values from sessionStorage
 * sessionStorage.clear();
 * ```
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage
 * @category Storage
 */
declare var sessionStorage: Storage;
/** @category Cache */
/**
 * Daje dostęp do Cache API. Zwraca obiekt CacheStorage, który pozwala
 * zapisywać, odczytywać i zarządzać parami żądanie/odpowiedź w pamięci
 * podręcznej.
 *
 * @example
 * ```ts
 * // Open (or create) a cache
 * const cache = await caches.open('v1');
 *
 * // Store a response
 * await cache.put('/api/data', new Response('Hello World'));
 *
 * // Retrieve from cache with fallback
 * const response = await caches.match('/api/data') || await fetch('/api/data');
 *
 * // Delete specific cache
 * await caches.delete('v1');
 *
 * // List all cache names
 * const cacheNames = await caches.keys();
 *
 * // Cache-first strategy
 * async function fetchWithCache(request) {
 *   const cached = await caches.match(request);
 *   if (cached) return cached;
 *
 *   const response = await fetch(request);
 *   const cache = await caches.open('v1');
 *   await cache.put(request, response.clone());
 *   return response;
 * }
 * ```
 *
 * @see  https://developer.mozilla.org/en-US/docs/Web/API/Window/caches
 */
declare var caches: CacheStorage;

/**
 * Dostarcza informacji o środowisku uruchomieniowym Deno i systemie, na którym
 * działa. Podobny do obiektu `Navigator` z przeglądarki, ale dostosowany do
 * Deno.
 *
 * @example
 * ```ts
 * // Check available CPU cores
 * console.log(`Available CPU cores: ${navigator.hardwareConcurrency}`);
 *
 * // Check user agent
 * console.log(`User agent: ${navigator.userAgent}`);
 *
 * // Check language settings
 * console.log(`Language: ${navigator.language}`);
 * ```
 *
 * @category Platform
 */
interface Navigator {
  readonly gpu: GPU;
  readonly hardwareConcurrency: number;
  readonly userAgent: string;
  readonly language: string;
  readonly languages: string[];
  readonly platform: string;
  readonly userAgentData: NavigatorUAData;
}

/**
 * Konstruktor obiektów `Navigator`.
 *
 * Uwaga: w Deno tym konstruktorem nie da się tworzyć nowych instancji
 * `Navigator`. Globalny obiekt `navigator` jest z góry zdefiniowany w
 * środowisku uruchomieniowym.
 *
 * @category Platform
 */
declare var Navigator: {
  readonly prototype: Navigator;
  new (): never;
};

/**
 * Daje dostęp do interfejsu `Navigator` środowiska Deno, który zawiera
 * informacje o środowisku, w którym działa skrypt.
 *
 * @example
 * ```ts
 * // Log information about the runtime environment
 * console.log(`Hardware concurrency: ${navigator.hardwareConcurrency}`);
 * console.log(`User agent: ${navigator.userAgent}`);
 * ```
 *
 * @category Platform
 */
declare var navigator: Navigator;

/**
 * Pokazuje podany komunikat i czeka na naciśnięcie klawisza Enter.
 *
 * Jeśli stdin nie jest interaktywne, nic nie robi.
 *
 * @example
 * ```ts
 * // Displays the message "Acknowledge me! [Enter]" and waits for the enter key to be pressed before continuing.
 * alert("Acknowledge me!");
 * ```
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/alert
 * @category Platform
 *
 * @param message
 */
declare function alert(message?: string): void;

/**
 * Pokazuje podany komunikat i czeka na odpowiedź. Zwraca odpowiedź użytkownika
 * jako wartość logiczną.
 *
 * Tylko `y` i `Y` są uznawane za true.
 *
 * Jeśli stdin nie jest interaktywne, zwraca false.
 *
 * @example
 * ```ts
 * const shouldProceed = confirm("Do you want to proceed?");
 *
 * // If the user presses 'y' or 'Y', the result will be true
 * // If the user presses 'n' or 'N', the result will be false
 * console.log("Should proceed?", shouldProceed);
 * ```
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/confirm
 * @category Platform
 *
 * @param message
 */
declare function confirm(message?: string): boolean;

/**
 * Pokazuje podany komunikat i czeka na dane od użytkownika. Zwraca wpisany
 * tekst.
 *
 * Jeśli podano wartość domyślną, a użytkownik wpisze pusty tekst, zwraca podaną
 * wartość domyślną.
 *
 * Jeśli nie podano wartości domyślnej, a użytkownik wpisze pusty tekst, zwraca
 * pusty tekst.
 *
 * Jeśli stdin nie jest interaktywne, zwraca null.
 *
 * @example
 * ```ts
 * const pet = prompt("Cats or dogs?", "It's fine to love both!");
 *
 * // Displays the user's input or the default value of "It's fine to love both!"
 * console.log("Best pet:", pet);
 * ```
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/prompt
 *
 * @category Platform
 *
 * @param message
 * @param defaultValue
 */
declare function prompt(message?: string, defaultValue?: string): string | null;

/**
 * Rejestruje w zakresie globalnym odbiorcę zdarzeń, wywoływanego synchronicznie
 * za każdym razem, gdy zostanie wysłane zdarzenie typu `type`.
 *
 * ```ts
 * addEventListener('unload', () => { console.log('All finished!'); });
 * ...
 * dispatchEvent(new Event('unload'));
 * ```
 *
 * @category Events
 */
declare function addEventListener<
  K extends keyof WindowEventMap,
>(
  type: K,
  listener: (this: Window, ev: WindowEventMap[K]) => any,
  options?: boolean | AddEventListenerOptions,
): void;
/**
 * Rejestruje w zakresie globalnym odbiorcę zdarzeń dowolnego typu `type`.
 *
 * @category Events
 */
declare function addEventListener(
  type: string,
  listener: EventListenerOrEventListenerObject,
  options?: boolean | AddEventListenerOptions,
): void;

/**
 * Usuwa z zakresu globalnego wcześniej zarejestrowanego odbiorcę zdarzeń
 *
 * ```ts
 * const listener = () => { console.log('hello'); };
 * addEventListener('load', listener);
 * removeEventListener('load', listener);
 * ```
 *
 * @category Events
 */
declare function removeEventListener<
  K extends keyof WindowEventMap,
>(
  type: K,
  listener: (this: Window, ev: WindowEventMap[K]) => any,
  options?: boolean | EventListenerOptions,
): void;
/**
 * Usuwa z zakresu globalnego wcześniej zarejestrowanego odbiorcę zdarzeń
 * dowolnego typu `type`.
 *
 * @category Events
 */
declare function removeEventListener(
  type: string,
  listener: EventListenerOrEventListenerObject,
  options?: boolean | EventListenerOptions,
): void;

// TODO(nayeemrmn): Przenieść to do `extensions/web`, gdzie jest implementacja.
// Typy tam trzeba najpierw rozdzielić na typy window, worker i globalne.
/**
 * Lokalizacja (URL) obiektu, z którym jest powiązana. Zmiany w niej odbijają
 * się na powiązanym obiekcie. Dostępna przez `globalThis.location`.
 *
 * @category Platform
 */
interface Location {
  /**
   * Zwraca obiekt DOMStringList z listą pochodzeń (origins) nadrzędnych
   * kontekstów przeglądania, od kontekstu nadrzędnego do kontekstu najwyższego
   * poziomu.
   *
   * W Deno zawsze pusty.
   */
  readonly ancestorOrigins: DOMStringList;
  /**
   * Zwraca fragment adresu URL obiektu Location (z początkowym "#", jeśli
   * niepusty).
   *
   * W Deno nie da się go ustawić.
   */
  hash: string;
  /**
   * Zwraca host i port adresu URL obiektu Location (port, jeśli różni się od
   * domyślnego dla schematu).
   *
   * W Deno nie da się go ustawić.
   */
  host: string;
  /**
   * Zwraca host adresu URL obiektu Location.
   *
   * W Deno nie da się go ustawić.
   */
  hostname: string;
  /**
   * Zwraca adres URL obiektu Location.
   *
   * W Deno nie da się go ustawić.
   */
  href: string;
  toString(): string;
  /** Zwraca pochodzenie (origin) adresu URL obiektu Location. */
  readonly origin: string;
  /**
   * Zwraca ścieżkę adresu URL obiektu Location.
   *
   * W Deno nie da się jej ustawić.
   */
  pathname: string;
  /**
   * Zwraca port adresu URL obiektu Location.
   *
   * W Deno nie da się go ustawić.
   */
  port: string;
  /**
   * Zwraca schemat adresu URL obiektu Location.
   *
   * W Deno nie da się go ustawić.
   */
  protocol: string;
  /**
   * Zwraca zapytanie adresu URL obiektu Location (z początkowym "?", jeśli
   * niepuste).
   *
   * W Deno nie da się go ustawić.
   */
  search: string;
  /**
   * Przechodzi pod podany adres URL.
   *
   * W Deno nie da się tego ustawić.
   */
  assign(url: string): void;
  /**
   * Przeładowuje bieżącą stronę.
   *
   * W Deno wyłączone.
   */
  reload(): void;
  /** @deprecated */
  reload(forcedReload: boolean): void;
  /**
   * Usuwa bieżącą stronę z historii sesji i przechodzi pod podany adres URL.
   *
   * W Deno wyłączone.
   */
  replace(url: string): void;
}

// TODO(nayeemrmn): Przenieść to do `extensions/web`, gdzie jest implementacja.
// Typy tam trzeba najpierw rozdzielić na typy window, worker i globalne.
/**
 * Lokalizacja (URL) obiektu, z którym jest powiązana. Zmiany w niej odbijają
 * się na powiązanym obiekcie. Dostępna przez `globalThis.location`.
 *
 * @category Platform
 */
declare var Location: {
  readonly prototype: Location;
  new (): never;
};

// TODO(nayeemrmn): Przenieść to do `extensions/web`, gdzie jest implementacja.
// Typy tam trzeba najpierw rozdzielić na typy window, worker i globalne.
/**
 * Obiekt {@linkcode Location} z bezwzględnym adresem URL modułu głównego,
 * dostępny, gdy program uruchomiono z flagą `--location`. Dostęp do niego bez
 * `--location` rzuca błąd.
 *
 * @category Platform
 */
declare var location: Location;

/**
 * Pobiera lub ustawia nazwę kontekstu przeglądania zakresu globalnego.
 *
 * Dostępne dla zgodności z webem; Deno nie ma kontekstu przeglądania, więc
 * domyślnie to pusty tekst.
 *
 * @category Platform
 */
declare var name: string;

// Copyright 2018-2026 the Deno authors. MIT license.

declare namespace Deno {
  export {}; // stop default export type behavior

  /**
   * @category Bundler
   * @experimental
   */
  export namespace bundle {
    /**
     * Platforma docelowa paczki (bundle).
     * @category Bundler
     * @experimental
     */
    export type Platform = "browser" | "deno";

    /**
     * Format wyjściowy paczki.
     * @category Bundler
     * @experimental
     */
    export type Format = "esm" | "cjs" | "iife";

    /**
     * Typ mapy źródeł (source map) paczki.
     * @category Bundler
     * @experimental
     */
    export type SourceMapType = "linked" | "inline" | "external";

    /**
     * Jak obsługiwać pakiety.
     *
     * - `bundle`: pakiety są wstawiane do paczki.
     * - `external`: pakiety są wyłączane z paczki i traktowane jako zależności
     *   zewnętrzne.
     * @category Bundler
     * @experimental
     */
    export type PackageHandling = "bundle" | "external";

    /**
     * Opcje paczki.
     * @category Bundler
     * @experimental
     */
    export interface Options {
      /**
       * Punkty wejścia paczki.
       */
      entrypoints: string[];
      /**
       * Ścieżka pliku wyjściowego.
       */
      outputPath?: string;
      /**
       * Ścieżka katalogu wyjściowego.
       */
      outputDir?: string;
      /**
       * Moduły zewnętrzne wyłączone z pakowania.
       */
      external?: string[];
      /**
       * Format paczki.
       */
      format?: Format;
      /**
       * Czy zminifikować wynik.
       */
      minify?: boolean;
      /**
       * Czy zachować nazwy funkcji i klas.
       */
      keepNames?: boolean;
      /**
       * Czy włączyć dzielenie kodu (code splitting).
       */
      codeSplitting?: boolean;
      /**
       * Czy wstawiać importy w miejscu (inline).
       */
      inlineImports?: boolean;
      /**
       * Jak obsługiwać pakiety.
       */
      packages?: PackageHandling;
      /**
       * Konfiguracja mapy źródeł.
       */
      sourcemap?: SourceMapType;
      /**
       * Platforma docelowa.
       */
      platform?: Platform;

      /**
       * Czy zapisać wynik w systemie plików.
       *
       * @default true, jeśli ustawiono outputDir lub outputPath, w przeciwnym
       * razie false
       */
      write?: boolean;
    }

    /**
     * Położenie komunikatu.
     * @category Bundler
     * @experimental
     */
    export interface MessageLocation {
      file: string;
      namespace?: string;
      line: number;
      column: number;
      length: number;
      suggestion?: string;
    }

    /**
     * Uwaga do komunikatu.
     * @category Bundler
     * @experimental
     */
    export interface MessageNote {
      text: string;
      location?: MessageLocation;
    }

    /**
     * Komunikat zgłoszony przez narzędzie pakujące (bundler).
     * @category Bundler
     * @experimental
     */
    export interface Message {
      text: string;
      location?: MessageLocation;
      notes?: MessageNote[];
    }

    /**
     * Plik wyjściowy w paczce.
     * @category Bundler
     * @experimental
     */
    export interface OutputFile {
      path: string;
      contents?: Uint8Array<ArrayBuffer>;
      hash: string;
      text(): string;
    }

    /**
     * Wynik pakowania.
     * @category Bundler
     * @experimental
     */
    export interface Result {
      errors: Message[];
      warnings: Message[];
      success: boolean;
      outputFiles?: OutputFile[];
    }

    export {}; // eksportuj tylko to, co jawnie wyeksportowano
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Pakuje kod TypeScript/JavaScript do jednego pliku.
   *
   * To niestabilne API; przy uruchamianiu Deno wymaga flagi
   * `--unstable-bundle`:
   *
   * ```sh
   * deno run --unstable-bundle main.ts
   * ```
   *
   * ```ts
   * const result = await Deno.bundle({
   *   entrypoints: ["./main.ts"],
   *   minify: true,
   * });
   *
   * for (const file of result.outputFiles ?? []) {
   *   console.log(file.text());
   * }
   * ```
   *
   * Wymaga dostępu do odczytu lokalnych punktów wejścia i ich drzew zależności,
   * dostępu do importu modułów zdalnych oraz dostępu do zapisu, gdy wynik jest
   * zapisywany w systemie plików.
   *
   * @category Bundler
   * @experimental
   */
  export function bundle(
    options: Deno.bundle.Options,
  ): Promise<Deno.bundle.Result>;

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Tworzy powierzchnię WebGPU do wyświetlania z podanych uchwytów okna i
   * wyświetlacza.
   *
   * Parametry odpowiadają poniższej tabeli:
   *
   *  | system            | winHandle     | displayHandle   |
   *  | ----------------- | ------------- | --------------- |
   *  | "cocoa" (macOS)   | -             | `NSView*`       |
   *  | "win32" (Windows) | `HWND`        | `HINSTANCE`     |
   *  | "x11" (Linux)     | Xlib `Window` | Xlib `Display*` |
   *  | "wayland" (Linux) | `wl_surface*` | `wl_display*`   |
   *
   * @category GPU
   * @experimental
   */
  export class UnsafeWindowSurface {
    /** Wysokość okna. */
    height: number;
    /** Szerokość okna. */
    width: number;

    constructor(
      options: {
        system: "cocoa" | "win32" | "x11" | "wayland";
        windowHandle: Deno.PointerValue<unknown>;
        displayHandle: Deno.PointerValue<unknown>;
        width: number;
        height: number;
      },
    );

    getContext(
      contextId: OffscreenRenderingContextId,
      options?: any,
    ): OffscreenRenderingContext | null;

    present(): void;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Członkostwo w grupie multicast IPv4.
   *
   * @category Network
   * @experimental
   */
  export interface MulticastV4Membership {
    /** Opuszcza grupę multicast. */
    leave: () => Promise<void>;
    /**
     * Ustawia opcję pętli zwrotnej multicast. Gdy jest włączona, pakiety
     * multicast wracają do lokalnego gniazda.
     */
    setLoopback: (loopback: boolean) => Promise<void>;
    /**
     * Ustawia czas życia (TTL) wychodzących pakietów multicast dla tego
     * gniazda.
     */
    setTTL: (ttl: number) => Promise<void>;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Członkostwo w grupie multicast IPv6.
   *
   * @category Network
   * @experimental
   */
  export interface MulticastV6Membership {
    /** Opuszcza grupę multicast. */
    leave: () => Promise<void>;
    /**
     * Ustawia opcję pętli zwrotnej multicast. Gdy jest włączona, pakiety
     * multicast wracają do lokalnego gniazda.
     */
    setLoopback: (loopback: boolean) => Promise<void>;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Ogólny obiekt nasłuchu transportowego dla protokołów opartych na
   * wiadomościach.
   *
   * @category Network
   * @experimental
   */
  export interface DatagramConn
    extends AsyncIterable<[Uint8Array<ArrayBuffer>, Addr]> {
    /** Dołącza do grupy multicast IPv4. */
    joinMulticastV4(
      address: string,
      networkInterface: string,
    ): Promise<MulticastV4Membership>;

    /** Dołącza do grupy multicast IPv6. */
    joinMulticastV6(
      address: string,
      networkInterface: number,
    ): Promise<MulticastV6Membership>;

    /**
     * Czeka na następną wiadomość do instancji i rozwiązuje się nią.
     *
     * Wiadomości są odbierane jako krotka zawierająca tablicę danych i
     * informacje o adresie.
     */
    receive(p?: Uint8Array): Promise<[Uint8Array<ArrayBuffer>, Addr]>;
    /**
     * Wysyła wiadomość do celu przez połączenie. Metoda rozwiązuje się liczbą
     * wysłanych bajtów.
     */
    send(p: Uint8Array, addr: Addr): Promise<number>;
    /**
     * Close zamyka gniazdo. Wszystkie oczekujące obietnice wiadomości zostaną
     * odrzucone z błędami.
     */
    close(): void;
    /** Zwraca adres instancji. */
    readonly addr: Addr;
    [Symbol.asyncIterator](): AsyncIterableIterator<
      [Uint8Array<ArrayBuffer>, Addr]
    >;
  }

  /**
   * @category Network
   * @experimental
   */
  export interface TcpListenOptions extends ListenOptions {
    /**
     * Przy `true` na obiekcie nasłuchu zostanie ustawiona flaga SO_REUSEPORT.
     * Pozwala to wielu procesom nasłuchiwać na tym samym adresie i porcie.
     *
     * Na Linuksie jądro rozdziela wtedy połączenia przychodzące między procesy
     * nasłuchujące na tym samym adresie i porcie.
     *
     * Ta flaga jest obsługiwana tylko na Linuksie. Na innych platformach jest
     * po cichu pomijana.
     *
     * @default {false}
     */
    reusePort?: boolean;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Niestabilne opcje, które można ustawić przy otwieraniu nasłuchu datagramów
   * przez {@linkcode Deno.listenDatagram}.
   *
   * @category Network
   * @experimental
   */
  export interface UdpListenOptions extends ListenOptions {
    /**
     * Przy `true` podany adres zostanie użyty ponownie, nawet jeśli inny proces
     * już przypiął do niego gniazdo. W praktyce odbiera to gniazdo
     * dotychczasowemu nasłuchującemu.
     *
     * @default {false}
     */
    reuseAddress?: boolean;

    /**
     * Przy `true` wysłane pakiety multicast wracają do lokalnego gniazda.
     *
     * @default {false}
     */
    loopback?: boolean;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Zgłasza nasłuch na lokalnym adresie transportowym.
   *
   * ```ts
   * const listener1 = Deno.listenDatagram({
   *   port: 80,
   *   transport: "udp"
   * });
   * const listener2 = Deno.listenDatagram({
   *   hostname: "golang.org",
   *   port: 80,
   *   transport: "udp"
   * });
   * ```
   *
   * Wymaga uprawnienia `allow-net`.
   *
   * @tags allow-net
   * @category Network
   * @experimental
   */
  export function listenDatagram(
    options: UdpListenOptions & { transport: "udp" },
  ): DatagramConn;

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Niestabilne opcje, które można ustawić przy otwieraniu nasłuchu datagramów
   * `unixpacket` przez {@linkcode Deno.listenDatagram}.
   *
   * @category Network
   * @experimental
   */
  export interface UnixListenDatagramOptions {
    /**
     * Ścieżka do gniazda Unix. Gdy ją pominięto, gniazdo pozostaje
     * nieprzypięte, więc może wysyłać wiadomości, ale nie może ich odbierać.
     */
    path?: string;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Zgłasza nasłuch na lokalnym adresie transportowym.
   *
   * ```ts
   * const listener = Deno.listenDatagram({
   *   path: "/foo/bar.sock",
   *   transport: "unixpacket"
   * });
   * ```
   *
   * Wymaga uprawnień `allow-read`, `allow-write` i `allow-net`. Uprawnienie
   * `allow-net` można zawęzić do ścieżki gniazda przez
   * `--allow-net=unix:<absolute-path>`.
   *
   * @tags allow-read, allow-write, allow-net
   * @category Network
   * @experimental
   */
  export function listenDatagram(
    options: UnixListenDatagramOptions & { transport: "unixpacket" },
  ): DatagramConn;

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Otwiera nowe połączenie {@linkcode Deno.Kv} do trwałego zapisu danych.
   *
   * To niestabilne API; przy uruchamianiu Deno wymaga flagi `--unstable-kv`.
   *
   * Argument `path` przyjmuje kilka postaci:
   *
   * - Ścieżkę do lokalnego **pliku** bazy SQLite (nie katalogu). Plik i
   *   brakujące katalogi nadrzędne są tworzone, jeśli nie istnieją. Na przykład
   *   `Deno.openKv("./my_database.sqlite")`. Wymagany jest dostęp do odczytu i
   *   zapisu pliku.
   * - Specjalną wartość `":memory:"`, która otwiera bazę w pamięci, usuwaną po
   *   zakończeniu procesu.
   * - Adres URL `http://` lub `https://` wskazujący zdalną bazę KV, np.
   *   hostowaną na Deno Deploy.
   *
   * Gdy nie podano ścieżki, baza zostanie otwarta w domyślnym miejscu dla
   * bieżącego skryptu. To miejsce jest trwałe między uruchomieniami skryptu i
   * zależy od klucza pamięci pochodzenia (origin storage key) — tego samego,
   * który określa trwałość `localStorage`. Więcej o kluczu pamięci pochodzenia
   * w podręczniku Deno (Deno Manual).
   *
   * ```ts
   * // Open (or create) a database backed by a local file.
   * const kv = await Deno.openKv("./my_database.sqlite");
   *
   * await kv.set(["users", "alice"], { name: "Alice" });
   * const entry = await kv.get(["users", "alice"]);
   * console.log(entry.value); // { name: "Alice" }
   *
   * kv.close();
   * ```
   *
   * @tags allow-read, allow-write
   * @category Cloud
   * @experimental
   */
  export function openKv(path?: string): Promise<Kv>;

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * CronScheduleExpression to typ pól `minute`, `hour`, `dayOfMonth`, `month` i
   * `dayOfWeek` w {@linkcode CronSchedule}.
   * @category Cloud
   * @experimental
   */
  export type CronScheduleExpression = number | { exact: number | number[] } | {
    start?: number;
    end?: number;
    every?: number;
  };

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * CronSchedule to interfejs harmonogramu cron `schedule` w formacie JSON.
   * @category Cloud
   * @experimental
   */
  export interface CronSchedule {
    minute?: CronScheduleExpression;
    hour?: CronScheduleExpression;
    dayOfMonth?: CronScheduleExpression;
    month?: CronScheduleExpression;
    dayOfWeek?: CronScheduleExpression;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Tworzy zadanie cron, które okresowo wykonuje podaną funkcję obsługi według
   * podanego harmonogramu.
   *
   * To niestabilne API; przy uruchamianiu Deno wymaga flagi `--unstable-cron`.
   *
   * ```ts
   * Deno.cron("sample cron", "20 * * * *", () => {
   *   console.log("cron job executed");
   * });
   * ```
   *
   * ```ts
   * Deno.cron("sample cron", { hour: { every: 6 } }, () => {
   *   console.log("cron job executed");
   * });
   * ```
   *
   * `schedule` może być tekstem w uniksowym formacie cron albo w formacie JSON
   * określonym interfejsem {@linkcode CronSchedule}; czas podaje się w strefie
   * UTC.
   *
   * Wywołanie `Deno.cron` rejestruje zadanie i od razu wraca. Na zwróconą
   * obietnicę nie należy czekać, żeby doczekać się uruchomienia zadania — służy
   * tylko do zgłaszania błędów rejestracji. Zadanie działa w tle przez cały
   * czas życia procesu. Żeby móc zatrzymać zadanie cron (np. przy łagodnym
   * zamykaniu), użyj przeciążenia, które przyjmuje obiekt `options` z
   * {@linkcode AbortSignal}.
   *
   * @category Cloud
   * @experimental
   */
  export function cron(
    name: string,
    schedule: string | CronSchedule,
    handler: () => Promise<void> | void,
  ): Promise<void>;

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Tworzy zadanie cron, które okresowo wykonuje podaną funkcję obsługi według
   * podanego harmonogramu.
   *
   * ```ts
   * Deno.cron("sample cron", "20 * * * *", {
   *   backoffSchedule: [10, 20]
   * }, () => {
   *   console.log("cron job executed");
   * });
   * ```
   *
   * `schedule` może być tekstem w uniksowym formacie cron albo w formacie JSON
   * określonym interfejsem {@linkcode CronSchedule}; czas podaje się w strefie
   * UTC.
   *
   * Opcja `backoffSchedule` pozwala określić zasady ponawiania nieudanych
   * wykonań. Każdy element tablicy to liczba milisekund oczekiwania przed
   * ponowieniem. Na przykład `[1000, 5000, 10000]` oznacza, że nieudane
   * wykonanie zostanie ponowione najwyżej 3 razy, z opóźnieniem 1 sekundy, 5
   * sekund i 10 sekund między kolejnymi próbami. Limit to 5 ponowień i
   * maksymalny odstęp 1 godzina (3600000 milisekund).
   *
   * Opcja `signal` pozwala zatrzymać zadanie cron: przekaż {@linkcode AbortSignal}
   * i go przerwij. Przydaje się to przy łagodnym zamykaniu, bo przerwanie
   * sygnału wyrejestrowuje zadanie:
   *
   * ```ts
   * const ac = new AbortController();
   *
   * Deno.cron("sample cron", "20 * * * *", { signal: ac.signal }, () => {
   *   console.log("cron job executed");
   * });
   *
   * // Later, stop the cron job from running again.
   * ac.abort();
   * ```
   *
   * @category Cloud
   * @experimental
   */
  export function cron(
    name: string,
    schedule: string | CronSchedule,
    options: { backoffSchedule?: number[]; signal?: AbortSignal },
    handler: () => Promise<void> | void,
  ): Promise<void>;

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Klucz zapisywany w {@linkcode Deno.Kv}. Klucz to ciąg części {@linkcode Deno.KvKeyPart}.
   *
   * Klucze są porządkowane leksykograficznie według swoich części. Pierwsza
   * część jest najbardziej znacząca, a ostatnia najmniej. Kolejność części
   * zależy zarówno od typu, jak i od wartości części. Względną ważność typów
   * opisuje dokumentacja typu {@linkcode Deno.KvKeyPart}.
   *
   * Klucz po serializacji może mieć najwyżej 2048 bajtów. Jeśli rozmiar klucza
   * przekracza ten limit, operacja, do której przekazano klucz, rzuci błąd.
   *
   * @category Cloud
   * @experimental
   */
  export type KvKey = readonly KvKeyPart[];

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Pojedyncza część {@linkcode Deno.KvKey}. Części są porządkowane
   * leksykograficznie: najpierw według typu, a w obrębie typu według wartości.
   *
   * Kolejność typów jest taka:
   *
   * 1. `Uint8Array`
   * 2. `string`
   * 3. `number`
   * 4. `bigint`
   * 5. `boolean`
   *
   * W obrębie typu kolejność jest taka:
   *
   * - `Uint8Array` — według kolejności bajtów tablicy
   * - `string` — według kolejności bajtów kodowania UTF-8 tekstu
   * - `number` — według wzoru: `-NaN` < `-Infinity` < `-100.0` < `-1.0` <
   *   -`0.5` < `-0.0` < `0.0` < `0.5` < `1.0` < `100.0` < `Infinity` < `NaN`
   * - `bigint` — według porządku matematycznego: pierwsza jest liczba ujemna o
   *   największej wartości bezwzględnej, a ostatnia — największa liczba
   *   dodatnia
   * - `boolean` — `false` < `true`
   *
   * Oznacza to, że część `1.0` (liczba) jest przed częścią `2.0` (też liczbą),
   * ale jest większa od części `0n` (bigint), bo `1.0` to number, a `0n` to
   * bigint, a kolejność typów ma pierwszeństwo przed kolejnością wartości w
   * obrębie typu.
   *
   * @category Cloud
   * @experimental
   */
  export type KvKeyPart =
    | Uint8Array
    | string
    | number
    | bigint
    | boolean
    | symbol;

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Poziom spójności operacji KV.
   *
   * - `strong` — ta operacja musi być silnie spójna.
   * - `eventual` — dozwolona jest spójność ostateczna (eventual consistency).
   *
   * @category Cloud
   * @experimental
   */
  export type KvConsistencyLevel = "strong" | "eventual";

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Selektor wybierający zakres danych zwracanych przez operację listowania na
   * {@linkcode Deno.Kv}.
   *
   * Selektor może być selektorem prefiksu albo selektorem zakresu. Selektor
   * prefiksu wybiera wszystkie klucze zaczynające się od podanego prefiksu
   * (opcjonalnie od podanego klucza). Selektor zakresu wybiera wszystkie klucze
   * leżące leksykograficznie między podanym kluczem początkowym i końcowym.
   *
   * @category Cloud
   * @experimental
   */
  export type KvListSelector =
    | { prefix: KvKey }
    | { prefix: KvKey; start: KvKey }
    | { prefix: KvKey; end: KvKey }
    | { start: KvKey; end: KvKey };

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Zmiana (mutacja) klucza w {@linkcode Deno.Kv}. Mutacja to połączenie
   * klucza, wartości i typu. Typ określa, jak mutacja jest stosowana do klucza.
   *
   * - `set` — ustawia wartość klucza na podaną, nadpisując istniejącą.
   *   Opcjonalnie można podać opcję `expireIn`, żeby ustawić czas życia (TTL)
   *   klucza. TTL podaje się w milisekundach; klucz zostanie usunięty z bazy
   *   najwcześniej po upływie podanej liczby milisekund. Po upływie tego czasu
   *   klucz może być jeszcze przez jakiś czas widoczny. Jeśli nie podano opcji
   *   `expireIn`, klucz nie wygasa.
   * - `delete` — usuwa klucz z bazy. Jeśli klucz nie istnieje, mutacja nic nie
   *   robi.
   * - `sum` — dodaje podaną wartość do istniejącej wartości klucza. Zarówno
   *   wartość podana w mutacji, jak i istniejąca wartość muszą być typu
   *   `Deno.KvU64`. Jeśli klucz nie istnieje, wartość jest ustawiana na podaną
   *   (zsumowaną z 0). Jeśli wynik sumy przekroczy zakres 64-bitowej liczby
   *   całkowitej bez znaku, wynik jest zawijany (modulo).
   * - `max` — ustawia wartość klucza na większą z istniejącej i podanej.
   *   Zarówno wartość podana w mutacji, jak i istniejąca wartość muszą być typu
   *   `Deno.KvU64`. Jeśli klucz nie istnieje, wartość jest ustawiana na podaną.
   * - `min` — ustawia wartość klucza na mniejszą z istniejącej i podanej.
   *   Zarówno wartość podana w mutacji, jak i istniejąca wartość muszą być typu
   *   `Deno.KvU64`. Jeśli klucz nie istnieje, wartość jest ustawiana na podaną.
   *
   * @category Cloud
   * @experimental
   */
  export type KvMutation =
    & { key: KvKey }
    & (
      | { type: "set"; value: unknown; expireIn?: number }
      | { type: "delete" }
      | { type: "sum"; value: KvU64 }
      | { type: "max"; value: KvU64 }
      | { type: "min"; value: KvU64 }
    );

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Iterator po zakresie wpisów danych w {@linkcode Deno.Kv}.
   *
   * Getter cursor zwraca kursor, którym można później wznowić iterację od
   * bieżącej pozycji.
   *
   * @category Cloud
   * @experimental
   */
  export class KvListIterator<T> implements AsyncIterableIterator<KvEntry<T>> {
    /**
     * Zwraca kursor bieżącej pozycji iteracji. Można nim później wznowić
     * iterację od bieżącej pozycji, przekazując go w opcji `cursor` metody
     * `list`.
     */
    get cursor(): string;

    next(): Promise<IteratorResult<KvEntry<T>, undefined>>;
    [Symbol.asyncIterator](): AsyncIterableIterator<KvEntry<T>>;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Wersjonowana para klucz–wartość w {@linkcode Deno.Kv}.
   *
   * `versionstamp` to tekst oznaczający bieżącą wersję pary klucz–wartość.
   * Pozwala wykonywać operacje atomowe na magazynie KV przez przekazanie go do
   * metody `check` obiektu {@linkcode Deno.AtomicOperation}.
   *
   * @category Cloud
   * @experimental
   */
  export interface KvEntry<T> {
    key: KvKey;
    value: T;
    versionstamp: string;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Opcjonalna wersjonowana para klucz–wartość w {@linkcode Deno.Kv}.
   *
   * To samo co {@linkcode KvEntry}, ale pola `value` i `versionstamp` mogą mieć
   * wartość `null`, jeśli w magazynie KV nie ma wartości dla podanego klucza.
   *
   * @category Cloud
   * @experimental
   */
  export type KvEntryMaybe<T> = KvEntry<T> | {
    key: KvKey;
    value: null;
    versionstamp: null;
  };

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Opcje listowania par klucz–wartość w {@linkcode Deno.Kv}.
   *
   * @category Cloud
   * @experimental
   */
  export interface KvListOptions {
    /**
     * Maksymalna liczba zwracanych par klucz–wartość. Jeśli nie podano,
     * zwracane są wszystkie pasujące pary.
     */
    limit?: number;
    /**
     * Kursor, od którego wznowić iterację. Jeśli nie podano, iteracja zaczyna
     * się od początku.
     */
    cursor?: string;
    /**
     * Czy odwrócić kolejność zwracanych par klucz–wartość. Jeśli nie podano,
     * kolejność jest rosnąca od początku zakresu, według leksykograficznego
     * porządku kluczy. Przy `true` kolejność jest malejąca od końca zakresu.
     *
     * Wartość domyślna to `false`.
     */
    reverse?: boolean;
    /**
     * Poziom spójności operacji listowania. Domyślny poziom spójności to
     * "strong". W niektórych zastosowaniach słabszy poziom spójności może być
     * korzystny. Więcej o poziomach spójności w dokumentacji {@linkcode Deno.KvConsistencyLevel}.
     *
     * Operacje listowania są wykonywane porcjami (o rozmiarze podanym opcją
     * `batchSize`). Poziom spójności operacji listowania dotyczy każdej porcji
     * osobno. Oznacza to, że każda porcja jest na pewno spójna sama w sobie,
     * ale cała operacja listowania może nie być spójna między porcjami, bo
     * między porcjami jakaś mutacja może zmienić parę klucz–wartość w porcji,
     * którą operacja listowania już zwróciła.
     */
    consistency?: KvConsistencyLevel;
    /**
     * Rozmiar porcji, w których wykonywana jest operacja listowania. Większe
     * lub mniejsze porcje mogą poprawić albo pogorszyć wydajność listowania,
     * zależnie od konkretnego zastosowania i sposobu iteracji. Zapytaniom
     * iterowanym powoli może służyć mniejsza porcja (lepsza ogólna spójność), a
     * zapytaniom iterowanym szybko — większa porcja (lepsza wydajność).
     *
     * Domyślny rozmiar porcji jest równy opcji `limit`, a jeśli jej nie
     * ustawiono — 100. Maksymalna wartość tej opcji to 500. Większe wartości są
     * przycinane.
     */
    batchSize?: number;
  }

  /**
   * @category Cloud
   * @experimental
   */
  export interface KvCommitResult {
    ok: true;
    /** versionstamp wartości zatwierdzonej w KV. */
    versionstamp: string;
  }

  /**
   * @category Cloud
   * @experimental
   */
  export interface KvCommitError {
    ok: false;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Sprawdzenie wykonywane w ramach {@linkcode Deno.AtomicOperation}.
   * Sprawdzenie się nie powiedzie, jeśli versionstamp pary klucz–wartość w
   * magazynie KV nie zgadza się z podanym. Sprawdzenie z versionstamp równym
   * `null` sprawdza, czy pary klucz–wartość nie ma obecnie w magazynie KV.
   *
   * @category Cloud
   * @experimental
   */
  export interface AtomicCheck {
    key: KvKey;
    versionstamp: string | null;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Operacja na {@linkcode Deno.Kv}, którą można wykonać atomowo. Operacje
   * atomowe nie zatwierdzają się same; trzeba je jawnie zatwierdzić wywołaniem
   * metody `commit`.
   *
   * Operacje atomowe pozwalają wykonać wiele mutacji magazynu KV w jednej
   * atomowej transakcji. Pozwalają też wykonywać mutacje warunkowe: podaje się
   * jedno lub więcej sprawdzeń {@linkcode Deno.AtomicCheck}, które pilnują,
   * żeby mutacja została wykonana tylko wtedy, gdy para klucz–wartość w KV ma
   * określony versionstamp. Jeśli któreś sprawdzenie się nie powiedzie, cała
   * operacja się nie powiedzie i żadne mutacje nie zostaną wykonane.
   *
   * Gwarantowana kolejność mutacji jest taka sama jak kolejność mutacji
   * podanych w operacji. Sprawdzenia są wykonywane przed wszystkimi mutacjami.
   * Kolejności sprawdzeń nie da się zaobserwować.
   *
   * Operacje atomowe pozwalają zrealizować blokowanie optymistyczne, w którym
   * mutacja jest wykonywana tylko wtedy, gdy para klucz–wartość w magazynie KV
   * nie zmieniła się od ostatniego odczytu. Robi się to przez sprawdzenie, czy
   * versionstamp pary klucz–wartość zgadza się z odczytanym. Jeśli sprawdzenie
   * się nie powiedzie, mutacja nie zostanie wykonana, a operacja się nie
   * powiedzie. Można wtedy ponawiać w pętli operację odczyt–zmiana–zapis, aż
   * się powiedzie.
   *
   * Metoda `commit` operacji atomowej zwraca wartość mówiącą, czy sprawdzenia
   * przeszły i czy mutacje zostały wykonane. Jeśli operacja nie powiodła się z
   * powodu nieudanego sprawdzenia, zwracana wartość to {@linkcode Deno.KvCommitError}
   * z właściwością `ok: false`. Jeśli operacja nie powiodła się z innego powodu
   * (błąd zapisu, niepoprawna wartość itp.), zostanie rzucony wyjątek. Jeśli
   * operacja się powiodła, zwracana wartość to obiekt {@linkcode Deno.KvCommitResult}
   * z właściwością `ok: true` i versionstamp wartości zatwierdzonej w KV.
   *
   * @category Cloud
   * @experimental
   */
  export class AtomicOperation {
    /**
     * Dodaje do operacji sprawdzenie, czy versionstamp pary klucz–wartość w
     * magazynie KV zgadza się z podanym. Jeśli sprawdzenie się nie powiedzie,
     * cała operacja się nie powiedzie i przy zatwierdzaniu żadne mutacje nie
     * zostaną wykonane.
     */
    check(...checks: AtomicCheck[]): this;
    /**
     * Dodaje do operacji mutację, która przy zatwierdzaniu wykona podaną zmianę
     * na podanym kluczu, jeśli wszystkie sprawdzenia przejdą. Typy i znaczenie
     * wszystkich dostępnych mutacji opisuje dokumentacja {@linkcode Deno.KvMutation}.
     */
    mutate(...mutations: KvMutation[]): this;
    /**
     * Skrót do tworzenia mutacji `sum`. Ta metoda opakowuje `n` w {@linkcode Deno.KvU64},
     * więc wartość `n` musi być w zakresie `[0, 2^64-1]`.
     */
    sum(key: KvKey, n: bigint): this;
    /**
     * Skrót do tworzenia mutacji `min`. Ta metoda opakowuje `n` w {@linkcode Deno.KvU64},
     * więc wartość `n` musi być w zakresie `[0, 2^64-1]`.
     */
    min(key: KvKey, n: bigint): this;
    /**
     * Skrót do tworzenia mutacji `max`. Ta metoda opakowuje `n` w {@linkcode Deno.KvU64},
     * więc wartość `n` musi być w zakresie `[0, 2^64-1]`.
     */
    max(key: KvKey, n: bigint): this;
    /**
     * Dodaje do operacji mutację, która przy zatwierdzaniu ustawi wartość
     * podanego klucza na podaną wartość, jeśli wszystkie sprawdzenia przejdą.
     *
     * Opcjonalnie można podać opcję `expireIn`, żeby ustawić czas życia (TTL)
     * klucza. TTL podaje się w milisekundach; klucz zostanie usunięty z bazy
     * najwcześniej po upływie podanej liczby milisekund. Po upływie tego czasu
     * klucz może być jeszcze przez jakiś czas widoczny. Jeśli nie podano opcji
     * `expireIn`, klucz nie wygasa.
     */
    set(key: KvKey, value: unknown, options?: { expireIn?: number }): this;
    /**
     * Dodaje do operacji mutację, która przy zatwierdzaniu usunie podany klucz,
     * jeśli wszystkie sprawdzenia przejdą.
     */
    delete(key: KvKey): this;
    /**
     * Dodaje do operacji mutację, która przy zatwierdzaniu doda wartość do
     * kolejki, jeśli wszystkie sprawdzenia przejdą.
     */
    enqueue(
      value: unknown,
      options?: {
        delay?: number;
        keysIfUndelivered?: KvKey[];
        backoffSchedule?: number[];
      },
    ): this;
    /**
     * Zatwierdza operację w magazynie KV. Zwraca wartość mówiącą, czy
     * sprawdzenia przeszły i czy mutacje zostały wykonane. Jeśli operacja nie
     * powiodła się z powodu nieudanego sprawdzenia, zwracana wartość to
     * {@linkcode Deno.KvCommitError} z właściwością `ok: false`. Jeśli operacja
     * nie powiodła się z innego powodu (błąd zapisu, niepoprawna wartość itp.),
     * zostanie rzucony wyjątek. Jeśli operacja się powiodła, zwracana wartość
     * to obiekt {@linkcode Deno.KvCommitResult} z właściwością `ok: true` i
     * versionstamp wartości zatwierdzonej w KV.
     *
     * Jeśli zatwierdzenie zwróci `ok: false`, można utworzyć nową operację
     * atomową z uaktualnionymi sprawdzeniami i mutacjami i spróbować ją
     * zatwierdzić ponownie. Zobacz uwagę o blokowaniu optymistycznym w
     * dokumentacji {@linkcode Deno.AtomicOperation}.
     */
    commit(): Promise<KvCommitResult | KvCommitError>;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Baza danych klucz–wartość do zapisywania i odczytywania danych.
   *
   * Dane są przechowywane jako pary klucz–wartość, gdzie klucz to {@linkcode Deno.KvKey},
   * a wartość to dowolna wartość JavaScript dająca się serializować
   * strukturalnie. Klucze są porządkowane leksykograficznie, jak opisano w
   * dokumentacji {@linkcode Deno.KvKey}. Klucze są unikalne w obrębie bazy, a
   * przy odczycie klucza zwracana jest ostatnia ustawiona dla niego wartość.
   * Klucze można usuwać z bazy; wtedy przestają być zwracane przy odczycie.
   *
   * Wartości mogą być dowolnymi wartościami JavaScript dającymi się
   * serializować strukturalnie (obiekty, tablice, teksty, liczby itp.).
   * Specjalna wartość {@linkcode Deno.KvU64} pozwala zapisywać w bazie
   * 64-bitowe liczby całkowite bez znaku. Tej specjalnej wartości nie można
   * zagnieżdżać w innych obiektach ani tablicach. Oprócz zwykłych mutacji bazy
   * 64-bitowa liczba całkowita bez znaku obsługuje też mutacje `sum`, `max` i
   * `min`.
   *
   * Klucze są wersjonowane przy zapisie: każdy zapis nadaje kluczowi stale
   * rosnący „versionstamp”. versionstamp oznacza wersję pary klucz–wartość w
   * bazie w danej chwili i pozwala wykonywać na bazie operacje transakcyjne bez
   * żadnego blokowania. Umożliwiają to operacje atomowe, które mogą mieć
   * warunki pilnujące, żeby operacja powiodła się tylko wtedy, gdy versionstamp
   * pary klucz–wartość zgadza się z oczekiwanym.
   *
   * Klucz po serializacji może mieć najwyżej 2048 bajtów. Wartość po
   * serializacji może mieć najwyżej 64 KiB. Serializacja kluczy i wartości jest
   * dość nieprzejrzysta, ale zwykle można przyjąć, że serializacja dowolnej
   * wartości ma mniej więcej tę samą długość co tekst wynikowy serializacji
   * JSON tej samej wartości. Przekroczenie tych limitów powoduje rzucenie
   * wyjątku.
   *
   * @category Cloud
   * @experimental
   */
  export class Kv implements Disposable {
    /**
     * Odczytuje z bazy wartość i versionstamp dla podanego klucza w postaci
     * {@linkcode Deno.KvEntryMaybe}. Jeśli dla klucza nie ma wartości, zwrócony
     * wpis ma wartość i versionstamp równe `null`.
     *
     * ```ts
     * const db = await Deno.openKv();
     * const result = await db.get(["foo"]);
     * result.key; // ["foo"]
     * result.value; // "bar"
     * result.versionstamp; // "00000000000000010000"
     * ```
     *
     * Opcja `consistency` pozwala określić poziom spójności operacji odczytu.
     * Domyślny poziom spójności to "strong". W niektórych zastosowaniach
     * słabszy poziom spójności może być korzystny. Więcej o poziomach spójności
     * w dokumentacji {@linkcode Deno.KvConsistencyLevel}.
     */
    get<T = unknown>(
      key: KvKey,
      options?: { consistency?: KvConsistencyLevel },
    ): Promise<KvEntryMaybe<T>>;

    /**
     * Odczytuje z bazy wiele wartości i versionstamp w postaci tablicy obiektów
     * {@linkcode Deno.KvEntryMaybe}. Zwrócona tablica ma tę samą długość co
     * tablica `keys`, a wpisy są w tej samej kolejności co klucze. Jeśli dla
     * danego klucza nie ma wartości, zwrócony wpis ma wartość i versionstamp
     * równe `null`.
     *
     * ```ts
     * const db = await Deno.openKv();
     * const result = await db.getMany([["foo"], ["baz"]]);
     * result[0].key; // ["foo"]
     * result[0].value; // "bar"
     * result[0].versionstamp; // "00000000000000010000"
     * result[1].key; // ["baz"]
     * result[1].value; // null
     * result[1].versionstamp; // null
     * ```
     *
     * Opcja `consistency` pozwala określić poziom spójności operacji odczytu.
     * Domyślny poziom spójności to "strong". W niektórych zastosowaniach
     * słabszy poziom spójności może być korzystny. Więcej o poziomach spójności
     * w dokumentacji {@linkcode Deno.KvConsistencyLevel}.
     */
    getMany<T extends readonly unknown[]>(
      keys: readonly [...{ [K in keyof T]: KvKey }],
      options?: { consistency?: KvConsistencyLevel },
    ): Promise<{ [K in keyof T]: KvEntryMaybe<T[K]> }>;
    /**
     * Ustawia w bazie wartość dla podanego klucza. Jeśli wartość dla klucza już
     * istnieje, zostanie nadpisana.
     *
     * ```ts
     * const db = await Deno.openKv();
     * await db.set(["foo"], "bar");
     * ```
     *
     * Opcjonalnie można podać opcję `expireIn`, żeby ustawić czas życia (TTL)
     * klucza. TTL podaje się w milisekundach; klucz zostanie usunięty z bazy
     * najwcześniej po upływie podanej liczby milisekund. Po upływie tego czasu
     * klucz może być jeszcze przez jakiś czas widoczny. Jeśli nie podano opcji
     * `expireIn`, klucz nie wygasa.
     */
    set(
      key: KvKey,
      value: unknown,
      options?: { expireIn?: number },
    ): Promise<KvCommitResult>;

    /**
     * Usuwa z bazy wartość dla podanego klucza. Jeśli dla klucza nie ma
     * wartości, ta operacja nic nie robi.
     *
     * ```ts
     * const db = await Deno.openKv();
     * await db.delete(["foo"]);
     * ```
     */
    delete(key: KvKey): Promise<void>;

    /**
     * Odczytuje listę kluczy w bazie. Zwrócona lista to {@linkcode Deno.KvListIterator},
     * którym można przejść po wpisach w bazie.
     *
     * Każda operacja listowania musi podać selektor, który określa zakres
     * zwracanych kluczy. Selektor może być selektorem prefiksu albo selektorem
     * zakresu:
     *
     * - Selektor prefiksu wybiera wszystkie klucze zaczynające się od podanego
     *   prefiksu części klucza. Na przykład selektor `["users"]` wybierze
     *   wszystkie klucze zaczynające się od prefiksu `["users"]`, takie jak
     *   `["users", "alice"]` i `["users", "bob"]`. Nie da się dopasować części
     *   klucza tylko częściowo, więc selektor `["users", "a"]` nie pasuje do
     *   klucza `["users", "alice"]`. Selektor prefiksu może podać klucz
     *   `start`, który pozwala pominąć klucze leksykograficznie mniejsze od
     *   klucza początkowego.
     * - Selektor zakresu wybiera wszystkie klucze leżące leksykograficznie
     *   między podanym kluczem początkowym i końcowym (z początkowym, bez
     *   końcowego). Na przykład selektor `["users", "a"], ["users", "n"]`
     *   wybierze wszystkie klucze zaczynające się od prefiksu `["users"]`,
     *   których druga część leży leksykograficznie między `a` i `n`, takie jak
     *   `["users", "alice"]`, `["users", "bob"]` i `["users", "mike"]`, ale nie
     *   `["users", "noa"]` ani `["users", "zoe"]`.
     *
     * ```ts
     * const db = await Deno.openKv();
     * const entries = db.list({ prefix: ["users"] });
     * for await (const entry of entries) {
     *   entry.key; // ["users", "alice"]
     *   entry.value; // { name: "Alice" }
     *   entry.versionstamp; // "00000000000000010000"
     * }
     * ```
     *
     * Argument `options` pozwala podać dodatkowe opcje operacji listowania.
     * Więcej w dokumentacji {@linkcode Deno.KvListOptions}.
     */
    list<T = unknown>(
      selector: KvListSelector,
      options?: KvListOptions,
    ): KvListIterator<T>;

    /**
     * Dodaje wartość do kolejki bazy danych, skąd zostanie dostarczona do
     * odbiorcy kolejki przez {@linkcode Deno.Kv.listenQueue}.
     *
     * ```ts
     * const db = await Deno.openKv();
     * await db.enqueue("bar");
     * ```
     *
     * Opcja `delay` pozwala podać opóźnienie (w milisekundach) dostarczenia
     * wartości. Domyślne opóźnienie to 0, czyli dostarczenie natychmiast.
     *
     * ```ts
     * const db = await Deno.openKv();
     * await db.enqueue("bar", { delay: 60000 });
     * ```
     *
     * Opcja `keysIfUndelivered` pozwala podać klucze, które zostaną ustawione,
     * jeśli po kilku próbach nie uda się dostarczyć wartości do odbiorcy
     * kolejki. Wartości tych kluczy dostają wartość wiadomości z kolejki.
     *
     * Opcja `backoffSchedule` pozwala określić zasady ponawiania nieudanego
     * dostarczenia wiadomości. Każdy element tablicy to liczba milisekund
     * oczekiwania przed ponowieniem. Na przykład `[1000, 5000, 10000]` oznacza,
     * że nieudane dostarczenie zostanie ponowione najwyżej 3 razy, z
     * opóźnieniem 1 sekundy, 5 sekund i 10 sekund między kolejnymi próbami.
     *
     * ```ts
     * const db = await Deno.openKv();
     * await db.enqueue("bar", {
     *   keysIfUndelivered: [["foo", "bar"]],
     *   backoffSchedule: [1000, 5000, 10000],
     * });
     * ```
     */
    enqueue(
      value: unknown,
      options?: {
        delay?: number;
        keysIfUndelivered?: KvKey[];
        backoffSchedule?: number[];
      },
    ): Promise<KvCommitResult>;

    /**
     * Nasłuchuje wartości dostarczanych z kolejki bazy danych, dodanych przez
     * {@linkcode Deno.Kv.enqueue}. Podana funkcja obsługi jest wywoływana dla
     * każdej wartości pobranej z kolejki. Nieudane wywołanie funkcji jest
     * automatycznie ponawiane wielokrotnie, aż się powiedzie albo zostanie
     * osiągnięta maksymalna liczba ponowień.
     *
     * ```ts
     * const db = await Deno.openKv();
     * db.listenQueue(async (msg: unknown) => {
     *   await db.set(["foo"], msg);
     * });
     * ```
     */
    // deno-lint-ignore no-explicit-any
    listenQueue(handler: (value: any) => Promise<void> | void): Promise<void>;

    /**
     * Tworzy nowy obiekt {@linkcode Deno.AtomicOperation}, który pozwala
     * wykonać na bazie atomową transakcję. Nie wykonuje żadnych operacji na
     * bazie — transakcję atomową trzeba jawnie zatwierdzić metodą {@linkcode Deno.AtomicOperation.commit}
     * po dodaniu do operacji wszystkich sprawdzeń i mutacji.
     */
    atomic(): AtomicOperation;

    /**
     * Obserwuje zmiany podanych kluczy w bazie. Zwrócony strumień to {@linkcode ReadableStream},
     * który emituje nową wartość za każdym razem, gdy któryś z obserwowanych
     * kluczy zmieni versionstamp. Emitowana wartość to tablica obiektów
     * {@linkcode Deno.KvEntryMaybe} o tej samej długości i kolejności co
     * tablica `keys`. Jeśli dla danego klucza nie ma wartości, zwrócony wpis ma
     * wartość i versionstamp równe `null`.
     *
     * Zwrócony strumień nie zwraca każdego pośredniego stanu obserwowanych
     * kluczy, tylko informuje o ich najnowszym stanie. Oznacza to, że jeśli
     * klucz zostanie szybko zmieniony kilka razy, możesz nie dostać
     * powiadomienia o każdej zmianie, tylko o najnowszym stanie klucza.
     *
     * ```ts
     * const db = await Deno.openKv();
     *
     * const stream = db.watch([["foo"], ["bar"]]);
     * for await (const entries of stream) {
     *   entries[0].key; // ["foo"]
     *   entries[0].value; // "bar"
     *   entries[0].versionstamp; // "00000000000000010000"
     *   entries[1].key; // ["bar"]
     *   entries[1].value; // null
     *   entries[1].versionstamp; // null
     * }
     * ```
     *
     * Argument `options` pozwala podać dodatkowe opcje obserwowania. Opcja
     * `raw` określa, czy nowa wartość ma być emitowana przy każdej mutacji
     * któregoś z obserwowanych kluczy (nawet gdy wartość klucza się nie
     * zmienia, np. przy usuwaniu już usuniętego klucza), czy tylko wtedy, gdy
     * wpisy zauważalnie się zmieniły. Przy `raw: true` strumień może czasem
     * emitować wartości, nawet gdy na żadnym z obserwowanych kluczy nie było
     * mutacji. Domyślna wartość tej opcji to `false`.
     */
    watch<T extends readonly unknown[]>(
      keys: readonly [...{ [K in keyof T]: KvKey }],
      options?: { raw?: boolean },
    ): ReadableStream<{ [K in keyof T]: KvEntryMaybe<T[K]> }>;

    /**
     * Zamyka połączenie z bazą. Uniemożliwia to wykonywanie kolejnych operacji
     * na bazie i natychmiast przerywa operacje w toku.
     */
    close(): void;

    /**
     * Pobiera symbol oznaczający versionstamp bieżącej operacji atomowej. Tego
     * symbolu można użyć jako ostatniej części klucza w `.set()`, zarówno
     * bezpośrednio na obiekcie `Kv`, jak i na obiekcie `AtomicOperation`
     * utworzonym z tej instancji `Kv`.
     */
    commitVersionstamp(): symbol;

    [Symbol.dispose](): void;
  }

  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Typ opakowujący 64-bitowe liczby całkowite bez znaku, do użycia jako
   * wartości w {@linkcode Deno.Kv}.
   *
   * @category Cloud
   * @experimental
   */
  export class KvU64 {
    /**
     * Tworzy nową instancję `KvU64` z podanej wartości bigint. Jeśli wartość
     * jest ujemna (ze znakiem) albo większa niż 64 bity, zostanie rzucony błąd.
     */
    constructor(value: bigint);
    /** Wartość tej 64-bitowej liczby całkowitej bez znaku, jako bigint. */
    readonly value: bigint;
  }

  /**
   * Przestrzeń nazw z API środowiska uruchomieniowego dostępnymi w notatnikach
   * Jupyter.
   *
   * Dostęp poza kontekstem notatnika Jupyter rzuca błąd.
   *
   * @category Jupyter
   * @experimental
   */
  export namespace jupyter {
    /**
     * @category Jupyter
     * @experimental
     */
    export interface DisplayOptions {
      raw?: boolean;
      update?: boolean;
      display_id?: string;
    }

    /**
     * @category Jupyter
     * @experimental
     */
    export interface VegaObject {
      $schema: string;
      [key: string]: unknown;
    }

    /**
     * Zbiór obsługiwanych typów mediów i danych dla interfejsów Jupyter.
     *
     * @category Jupyter
     * @experimental
     */
    export interface MediaBundle {
      "text/plain"?: string;
      "text/html"?: string;
      "image/svg+xml"?: string;
      "text/markdown"?: string;
      "application/javascript"?: string;

      // Obrazy (według specyfikacji Jupyter) muszą być zakodowane w base64. Moglibyśmy _pozwolić_
      // na przyjmowanie Uint8Array lub ArrayBuffer w wywołaniach `display`, ale i tak
      // musimy je zakodować dla jupyter.
      "image/png"?: string; // WISH: Uint8Array | ArrayBuffer
      "image/jpeg"?: string; // WISH: Uint8Array | ArrayBuffer
      "image/gif"?: string; // WISH: Uint8Array | ArrayBuffer
      "application/pdf"?: string; // WISH: Uint8Array | ArrayBuffer

      // UWAGA: wszystkie typy JSON muszą być obiektami na najwyższym poziomie (bez tablic, tekstów i innych wartości prostych)
      "application/json"?: object;
      "application/geo+json"?: object;
      "application/vdom.v1+json"?: object;
      "application/vnd.plotly.v1+json"?: object;
      "application/vnd.vega.v5+json"?: VegaObject;
      "application/vnd.vegalite.v4+json"?: VegaObject;
      "application/vnd.vegalite.v5+json"?: VegaObject;

      // Musi obsługiwać pozycję zbiorczą dla własnych typów mediów / typów MIME
      [key: string]: string | object | undefined;
    }

    /**
     * @category Jupyter
     * @experimental
     */
    export const $display: unique symbol;

    /**
     * @category Jupyter
     * @experimental
     */
    export interface Displayable {
      [$display]: () => MediaBundle | Promise<MediaBundle>;
    }

    /**
     * Funkcja wyświetlania dla jądra Jupyter Deno. Naśladuje działanie funkcji
     * `display(obj, raw=True)` z IPython, pozwalając asynchronicznie wyświetlać
     * obiekty w Jupyter.
     *
     * @param obj - Obiekt do wyświetlenia
     * @param options - Opcje wyświetlania, domyślnie { raw: true }
     * @category Jupyter
     * @experimental
     */
    export function display(
      obj: unknown,
      options?: DisplayOptions,
    ): Promise<void>;

    /**
     * Wyświetla Markdown w interfejsach Jupyter za pomocą funkcji szablonu
     * tagowanego (tagged template).
     *
     * Przyjmuje szablon tekstowy i zwraca obiekt do wyświetlenia w interfejsach
     * Jupyter.
     *
     * @example
     * Tworzenie widoku Markdown.
     *
     * ```typescript
     * const { md } = Deno.jupyter;
     * md`# Notebooks in TypeScript via Deno ![Deno logo](https://github.com/denoland.png?size=32)
     *
     * * TypeScript ${Deno.version.typescript}
     * * V8 ${Deno.version.v8}
     * * Deno ${Deno.version.deno}
     *
     * Interactive compute with Jupyter _built into Deno_!
     * `
     * ```
     *
     * @category Jupyter
     * @experimental
     */
    export function md(
      strings: TemplateStringsArray,
      ...values: unknown[]
    ): Displayable;

    /**
     * Wyświetla HTML w interfejsach Jupyter za pomocą funkcji szablonu
     * tagowanego (tagged template).
     *
     * Przyjmuje szablon tekstowy i zwraca obiekt do wyświetlenia w interfejsach
     * Jupyter.
     *
     * @example
     * Tworzenie widoku HTML.
     * ```typescript
     * const { html } = Deno.jupyter;
     * html`<h1>Hello, world!</h1>`
     * ```
     *
     * @category Jupyter
     * @experimental
     */
    export function html(
      strings: TemplateStringsArray,
      ...values: unknown[]
    ): Displayable;

    /**
     * Funkcja szablonu tagowanego SVG.
     *
     * Przyjmuje szablon tekstowy i zwraca obiekt do wyświetlenia w interfejsach
     * Jupyter.
     *
     * Przykład użycia:
     *
     * svg`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
     *      <circle cx="50" cy="50" r="40" stroke="green" stroke-width="4" fill="yellow" />
     *    </svg>`
     *
     * @category Jupyter
     * @experimental
     */
    export function svg(
      strings: TemplateStringsArray,
      ...values: unknown[]
    ): Displayable;

    /**
     * Wyświetla obraz JPG lub PNG.
     *
     * ```
     * Deno.jupyter.image("./cat.jpg");
     * Deno.jupyter.image("./dog.png");
     * ```
     *
     * @category Jupyter
     * @experimental
     */
    export function image(path: string): Displayable;

    /**
     * Wyświetla obraz JPG lub PNG.
     *
     * ```
     * const img = Deno.readFileSync("./cat.jpg");
     * Deno.jupyter.image(img);
     * ```
     *
     * @category Jupyter
     * @experimental
     */
    export function image(data: Uint8Array): Displayable;

    /**
     * Formatuje obiekt do wyświetlenia w Deno
     *
     * @param obj - Obiekt do wyświetlenia
     * @returns Promise<MediaBundle>
     *
     * @category Jupyter
     * @experimental
     */
    export function format(obj: unknown): Promise<MediaBundle>;

    /**
     * Rozgłasza wiadomość na kanale IO pub.
     *
     * ```
     * await Deno.jupyter.broadcast("display_data", {
     *   data: { "text/html": "<b>Processing.</b>" },
     *   metadata: {},
     *   transient: { display_id: "progress" }
     * });
     *
     * await new Promise((resolve) => setTimeout(resolve, 500));
     *
     * await Deno.jupyter.broadcast("update_display_data", {
     *   data: { "text/html": "<b>Processing..</b>" },
     *   metadata: {},
     *   transient: { display_id: "progress" }
     * });
     * ```
     *
     * @category Jupyter
     * @experimental
     */
    export function broadcast(
      msgType: string,
      content: Record<string, unknown>,
      extra?: {
        metadata?: Record<string, unknown>;
        buffers?: Uint8Array[];
      },
    ): Promise<void>;

    export {}; // eksportuj tylko to, co jawnie wyeksportowano
  }

  /**
   * @category Linter
   * @experimental
   */
  export namespace lint {
    /**
     * @category Linter
     * @experimental
     */
    export type Range = [number, number];

    /**
     * @category Linter
     * @experimental
     */
    export interface Fix {
      range: Range;
      text?: string;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface Fixer {
      insertTextAfter(node: Node, text: string): Fix;
      insertTextAfterRange(range: Range, text: string): Fix;
      insertTextBefore(node: Node, text: string): Fix;
      insertTextBeforeRange(range: Range, text: string): Fix;
      remove(node: Node): Fix;
      removeRange(range: Range): Fix;
      replaceText(node: Node, text: string): Fix;
      replaceTextRange(range: Range, text: string): Fix;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface ReportData {
      node?: Node;
      range?: Range;
      message: string;
      hint?: string;
      fix?(fixer: Fixer): Fix | Iterable<Fix>;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface SourceCode {
      /**
       * Pobiera tekst źródłowy węzła. Pomiń `node`, żeby dostać cały kod
       * źródłowy.
       */
      getText(node?: Node): string;
      /**
       * Zwraca tablicę przodków bieżącego węzła, bez samego bieżącego węzła.
       */
      getAncestors(node: Node): Node[];

      /**
       * Pobiera wszystkie komentarze w źródle.
       */
      getAllComments(): Array<LineComment | BlockComment>;

      /**
       * Pobiera komentarze poprzedzające węzeł.
       */
      getCommentsBefore(node: Node): Array<LineComment | BlockComment>;

      /**
       * Pobiera komentarze następujące po węźle.
       */
      getCommentsAfter(node: Node): Array<LineComment | BlockComment>;

      /**
       * Pobiera komentarze wewnątrz węzła.
       */
      getCommentsInside(node: Node): Array<LineComment | BlockComment>;

      /**
       * Pobiera cały kod źródłowy.
       */
      text: string;
      /**
       * Pobiera węzeł główny pliku. To zawsze węzeł `Program`.
       */
      ast: Program;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface RuleContext {
      /**
       * Identyfikator wykonywanej reguły: `<plugin-name>/<rule-name>`
       */
      id: string;
      /**
       * Nazwa pliku, który jest właśnie sprawdzany (lintowany).
       */
      filename: string;
      /**
       * Metody pomocnicze do pracy z surowym kodem źródłowym.
       */
      sourceCode: SourceCode;
      /**
       * Zgłasza błąd lintera.
       */
      report(data: ReportData): void;
      /**
       * @deprecated Użyj zamiast tego `ctx.filename`.
       */
      getFilename(): string;
      /**
       * @deprecated Użyj zamiast tego `ctx.sourceCode`.
       */
      getSourceCode(): SourceCode;
    }

    /**
     * @category Linter
     * @experimental
     */
    export type LintVisitor =
      & {
        [P in Node["type"]]?: (node: Extract<Node, { type: P }>) => void;
      }
      & {
        [P in Node["type"] as `${P}:exit`]?: (
          node: Extract<Node, { type: P }>,
        ) => void;
      }
      & // Custom selectors which cannot be typed by us
      // deno-lint-ignore no-explicit-any
      Partial<{ [key: string]: (node: any) => void }>;

    /**
     * @category Linter
     * @experimental
     */
    export interface Rule {
      create(ctx: RuleContext): LintVisitor;
      destroy?(ctx: RuleContext): void;
    }

    /**
     * W pliku z wtyczkami zrób coś takiego
     *
     * ```ts
     * export default {
     *   name: "my-plugin",
     *   rules: {
     *     "no-foo": {
     *        create(ctx) {
     *          return {
     *             VariableDeclaration(node) {}
     *          }
     *        }
     *     }
     *   }
     * } satisfies Deno.lint.Plugin
     * ```
     * @category Linter
     * @experimental
     */
    export interface Plugin {
      name: string;
      rules: Record<string, Rule>;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface Diagnostic {
      id: string;
      message: string;
      hint?: string;
      range: Range;
      fix?: Fix[];
    }

    /**
     * To API przydaje się do testowania wtyczek lintera.
     *
     * Rzuca błąd, jeśli użyto go poza podpoleceniem `deno test`.
     * @category Linter
     * @experimental
     */
    export function runPlugin(
      plugin: Plugin,
      fileName: string,
      source: string,
    ): Diagnostic[];

    /**
     * @category Linter
     * @experimental
     */
    export interface Program {
      type: "Program";
      range: Range;
      sourceType: "module" | "script";
      body: Statement[];
      comments: Array<LineComment | BlockComment>;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface ImportSpecifier {
      type: "ImportSpecifier";
      range: Range;
      imported: Identifier | StringLiteral;
      local: Identifier;
      importKind: "type" | "value";
      parent: ExportAllDeclaration | ExportNamedDeclaration | ImportDeclaration;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface ImportDefaultSpecifier {
      type: "ImportDefaultSpecifier";
      range: Range;
      local: Identifier;
      parent: ImportDeclaration;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface ImportNamespaceSpecifier {
      type: "ImportNamespaceSpecifier";
      range: Range;
      local: Identifier;
      parent: ImportDeclaration;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface ImportAttribute {
      type: "ImportAttribute";
      range: Range;
      key: Identifier | Literal;
      value: Literal;
      parent:
        | ExportAllDeclaration
        | ExportNamedDeclaration
        | ImportDeclaration
        | TSImportType;
    }

    /**
     * Deklaracja importu, przykłady:
     * @category Linter
     * @experimental
     */
    export interface ImportDeclaration {
      type: "ImportDeclaration";
      range: Range;
      importKind: "type" | "value";
      source: StringLiteral;
      specifiers: Array<
        | ImportDefaultSpecifier
        | ImportNamespaceSpecifier
        | ImportSpecifier
      >;
      attributes: ImportAttribute[];
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface ExportDefaultDeclaration {
      type: "ExportDefaultDeclaration";
      range: Range;
      declaration:
        | ClassDeclaration
        | Expression
        | FunctionDeclaration
        | TSDeclareFunction
        | TSEnumDeclaration
        | TSInterfaceDeclaration
        | TSModuleDeclaration
        | TSTypeAliasDeclaration
        | VariableDeclaration;
      exportKind: "type" | "value";
      parent: BlockStatement | Program | TSModuleBlock;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface ExportNamedDeclaration {
      type: "ExportNamedDeclaration";
      range: Range;
      exportKind: "type" | "value";
      specifiers: ExportSpecifier[];
      declaration:
        | ClassDeclaration
        | FunctionDeclaration
        | TSDeclareFunction
        | TSEnumDeclaration
        | TSImportEqualsDeclaration
        | TSInterfaceDeclaration
        | TSModuleDeclaration
        | TSTypeAliasDeclaration
        | VariableDeclaration
        | null;
      source: StringLiteral | null;
      attributes: ImportAttribute[];
      parent: BlockStatement | Program | TSModuleBlock;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface ExportAllDeclaration {
      type: "ExportAllDeclaration";
      range: Range;
      exportKind: "type" | "value";
      exported: Identifier | null;
      source: StringLiteral;
      attributes: ImportAttribute[];
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSNamespaceExportDeclaration {
      type: "TSNamespaceExportDeclaration";
      range: Range;
      id: Identifier;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSImportEqualsDeclaration {
      type: "TSImportEqualsDeclaration";
      range: Range;
      importKind: "type" | "value";
      id: Identifier;
      moduleReference: Identifier | TSExternalModuleReference | TSQualifiedName;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSExternalModuleReference {
      type: "TSExternalModuleReference";
      range: Range;
      expression: StringLiteral;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface ExportSpecifier {
      type: "ExportSpecifier";
      range: Range;
      exportKind: "type" | "value";
      exported: Identifier | StringLiteral;
      local: Identifier | StringLiteral;
      parent: ExportNamedDeclaration;
    }

    /**
     * Deklaracja zmiennej.
     * @category Linter
     * @experimental
     */
    export interface VariableDeclaration {
      type: "VariableDeclaration";
      range: Range;
      declare: boolean;
      kind: "let" | "var" | "const" | "await using" | "using";
      declarations: VariableDeclarator[];
      parent: Node;
    }

    /**
     * VariableDeclaration może deklarować wiele zmiennych. Ten węzeł to jedna
     * deklaracja spośród nich.
     * @category Linter
     * @experimental
     */
    export interface VariableDeclarator {
      type: "VariableDeclarator";
      range: Range;
      id: ArrayPattern | ObjectPattern | Identifier;
      init: Expression | null;
      definite: boolean;
      parent: VariableDeclaration;
    }

    /**
     * Parametr funkcji/metody
     * @category Linter
     * @experimental
     */
    export type Parameter =
      | ArrayPattern
      | AssignmentPattern
      | Identifier
      | ObjectPattern
      | RestElement
      | TSParameterProperty;

    /**
     * Modyfikatory dostępu TypeScript używane w klasach
     * @category Linter
     * @experimental
     */
    export type Accessibility = "private" | "protected" | "public";

    /**
     * Deklaruje funkcję w bieżącym zakresie
     * @category Linter
     * @experimental
     */
    export interface FunctionDeclaration {
      type: "FunctionDeclaration";
      range: Range;
      declare: boolean;
      async: boolean;
      generator: boolean;
      id: Identifier | null;
      typeParameters: TSTypeParameterDeclaration | undefined;
      returnType: TSTypeAnnotation | undefined;
      body: BlockStatement | null;
      params: Parameter[];
      parent:
        | BlockStatement
        | ExportDefaultDeclaration
        | ExportNamedDeclaration
        | Program;
    }

    /**
     * Eksperymentalne: dekoratory
     * @category Linter
     * @experimental
     */
    export interface Decorator {
      type: "Decorator";
      range: Range;
      expression:
        | ArrayExpression
        | ArrayPattern
        | ArrowFunctionExpression
        | CallExpression
        | ClassExpression
        | FunctionExpression
        | Identifier
        | JSXElement
        | JSXFragment
        | Literal
        | TemplateLiteral
        | MemberExpression
        | MetaProperty
        | ObjectExpression
        | ObjectPattern
        | SequenceExpression
        | Super
        | TaggedTemplateExpression
        | ThisExpression
        | TSAsExpression
        | TSNonNullExpression
        | TSTypeAssertion;
      parent: Node;
    }

    /**
     * Deklaruje klasę w bieżącym zakresie
     * @category Linter
     * @experimental
     */
    export interface ClassDeclaration {
      type: "ClassDeclaration";
      range: Range;
      declare: boolean;
      abstract: boolean;
      id: Identifier | null;
      superClass:
        | ArrayExpression
        | ArrayPattern
        | ArrowFunctionExpression
        | CallExpression
        | ClassExpression
        | FunctionExpression
        | Identifier
        | JSXElement
        | JSXFragment
        | Literal
        | TemplateLiteral
        | MemberExpression
        | MetaProperty
        | ObjectExpression
        | ObjectPattern
        | SequenceExpression
        | Super
        | TaggedTemplateExpression
        | ThisExpression
        | TSAsExpression
        | TSNonNullExpression
        | TSTypeAssertion
        | null;
      implements: TSClassImplements[];
      body: ClassBody;
      parent: Node;
    }

    /**
     * Podobne do ClassDeclaration, ale deklaruje klasę jako wyrażenie. Główna
     * różnica: nazwę klasy (=id) można pominąć.
     * @category Linter
     * @experimental
     */
    export interface ClassExpression {
      type: "ClassExpression";
      range: Range;
      declare: boolean;
      abstract: boolean;
      id: Identifier | null;
      superClass:
        | ArrayExpression
        | ArrayPattern
        | ArrowFunctionExpression
        | CallExpression
        | ClassExpression
        | FunctionExpression
        | Identifier
        | JSXElement
        | JSXFragment
        | Literal
        | TemplateLiteral
        | MemberExpression
        | MetaProperty
        | ObjectExpression
        | ObjectPattern
        | SequenceExpression
        | Super
        | TaggedTemplateExpression
        | ThisExpression
        | TSAsExpression
        | TSNonNullExpression
        | TSTypeAssertion
        | null;
      superTypeArguments: TSTypeParameterInstantiation | undefined;
      typeParameters: TSTypeParameterDeclaration | undefined;
      implements: TSClassImplements[];
      body: ClassBody;
      parent: Node;
    }

    /**
     * Ciało klasy, zawierające wszystkie jej składowe
     * @category Linter
     * @experimental
     */
    export interface ClassBody {
      type: "ClassBody";
      range: Range;
      body: Array<
        | AccessorProperty
        | MethodDefinition
        | PropertyDefinition
        | StaticBlock
        // Propozycja na etapie 1 (Stage 1):
        // https://github.com/tc39/proposal-grouped-and-auto-accessors
        // | TSAbstractAccessorProperty
        | TSAbstractMethodDefinition
        | TSAbstractPropertyDefinition
        | TSIndexSignature
      >;
      parent: ClassDeclaration | ClassExpression;
    }

    /**
     * Statyczny blok inicjalizacji klasy.
     * @category Linter
     * @experimental
     */
    export interface StaticBlock {
      type: "StaticBlock";
      range: Range;
      body: Statement[];
      parent: ClassBody;
    }

    // Propozycja na etapie 1 (Stage 1):
    // https://github.com/tc39/proposal-grouped-and-auto-accessors
    // | TSAbstractAccessorProperty
    /**
     * @category Linter
     * @experimental
     */
    export interface AccessorProperty {
      type: "AccessorProperty";
      range: Range;
      declare: boolean;
      computed: boolean;
      optional: boolean;
      override: boolean;
      readonly: boolean;
      static: boolean;
      accessibility: Accessibility | undefined;
      decorators: Decorator[];
      key: Expression | Identifier | NumberLiteral | StringLiteral;
      value: Expression | null;
      parent: ClassBody;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface PropertyDefinition {
      type: "PropertyDefinition";
      range: Range;
      declare: boolean;
      computed: boolean;
      optional: boolean;
      override: boolean;
      readonly: boolean;
      static: boolean;
      accessibility: Accessibility | undefined;
      decorators: Decorator[];
      key:
        | Expression
        | Identifier
        | NumberLiteral
        | StringLiteral
        | PrivateIdentifier;
      value: Expression | null;
      typeAnnotation: TSTypeAnnotation | undefined;
      parent: ClassBody;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface MethodDefinition {
      type: "MethodDefinition";
      range: Range;
      declare: boolean;
      computed: boolean;
      optional: boolean;
      override: boolean;
      readonly: boolean;
      static: boolean;
      kind: "constructor" | "get" | "method" | "set";
      accessibility: Accessibility | undefined;
      decorators: Decorator[];
      key:
        | PrivateIdentifier
        | Identifier
        | NumberLiteral
        | StringLiteral
        | Expression;
      value: FunctionExpression | TSEmptyBodyFunctionExpression;
      parent: ClassBody;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface BlockStatement {
      type: "BlockStatement";
      range: Range;
      body: Statement[];
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Instrukcja `debugger;`.
     * @category Linter
     * @experimental
     */
    export interface DebuggerStatement {
      type: "DebuggerStatement";
      range: Range;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Przestarzała funkcja JavaScript, której dziś nie zaleca się używać.
     * @deprecated
     * @category Linter
     * @experimental
     */
    export interface WithStatement {
      type: "WithStatement";
      range: Range;
      object: Expression;
      body: Statement;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Zwraca wartość z funkcji.
     * @category Linter
     * @experimental
     */
    export interface ReturnStatement {
      type: "ReturnStatement";
      range: Range;
      argument: Expression | null;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Własny przepływ sterowania oparty na etykietach.
     * @category Linter
     * @experimental
     */
    export interface LabeledStatement {
      type: "LabeledStatement";
      range: Range;
      label: Identifier;
      body: Statement;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Przerywa dowolną pętlę lub instrukcję z etykietą, przykład:
     *
     * ```ts
     * while (true) {
     *   break;
     * }
     *
     * for (let i = 0; i < 10; i++) {
     *   if (i > 5) break;
     * }
     * ```
     * @category Linter
     * @experimental
     */
    export interface BreakStatement {
      type: "BreakStatement";
      range: Range;
      label: Identifier | null;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Kończy bieżący obieg pętli i przechodzi do następnego.
     * @category Linter
     * @experimental
     */
    export interface ContinueStatement {
      type: "ContinueStatement";
      range: Range;
      label: Identifier | null;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Wykonuje instrukcję, jeśli warunek (test) jest spełniony, w przeciwnym
     * razie instrukcję alternatywną, jeśli ją zdefiniowano.
     * @category Linter
     * @experimental
     */
    export interface IfStatement {
      type: "IfStatement";
      range: Range;
      test: Expression;
      consequent: Statement;
      alternate: Statement | null;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Dopasowuje wyrażenie do serii przypadków.
     * @category Linter
     * @experimental
     */
    export interface SwitchStatement {
      type: "SwitchStatement";
      range: Range;
      discriminant: Expression;
      cases: SwitchCase[];
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Pojedynczy przypadek SwitchStatement.
     * @category Linter
     * @experimental
     */
    export interface SwitchCase {
      type: "SwitchCase";
      range: Range;
      test: Expression | null;
      consequent: Statement[];
      parent: SwitchStatement;
    }

    /**
     * Rzuca wyjątek zdefiniowany przez użytkownika. Przerywa wykonanie bieżącej
     * funkcji.
     * @category Linter
     * @experimental
     */
    export interface ThrowStatement {
      type: "ThrowStatement";
      range: Range;
      argument: Expression;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Wykonuje pętlę, dopóki wyrażenie warunku jest prawdziwe (truthy).
     * @category Linter
     * @experimental
     */
    export interface WhileStatement {
      type: "WhileStatement";
      range: Range;
      test: Expression;
      body: Statement;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Powtarza pętlę, dopóki wyrażenie warunku jest prawdziwe (truthy).
     * @category Linter
     * @experimental
     */
    export interface DoWhileStatement {
      type: "DoWhileStatement";
      range: Range;
      test: Expression;
      body: Statement;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Klasyczna pętla for.
     * @category Linter
     * @experimental
     */
    export interface ForStatement {
      type: "ForStatement";
      range: Range;
      init: Expression | VariableDeclaration | null;
      test: Expression | null;
      update: Expression | null;
      body: Statement;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Przechodzi po wszystkich wyliczalnych właściwościach tekstowych obiektu.
     * @category Linter
     * @experimental
     */
    export interface ForInStatement {
      type: "ForInStatement";
      range: Range;
      left: Expression | VariableDeclaration;
      right: Expression;
      body: Statement;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Przechodzi po ciągu wartości z iteratora.
     * @category Linter
     * @experimental
     */
    export interface ForOfStatement {
      type: "ForOfStatement";
      range: Range;
      await: boolean;
      left: Expression | VariableDeclaration;
      right: Expression;
      body: Statement;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Instrukcja zawierająca wyrażenie.
     * @category Linter
     * @experimental
     */
    export interface ExpressionStatement {
      type: "ExpressionStatement";
      range: Range;
      expression: Expression;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Instrukcja try/catch
     * @category Linter
     * @experimental
     */
    export interface TryStatement {
      type: "TryStatement";
      range: Range;
      block: BlockStatement;
      handler: CatchClause | null;
      finalizer: BlockStatement | null;
      parent:
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Klauzula catch instrukcji try/catch
     * @category Linter
     * @experimental
     */
    export interface CatchClause {
      type: "CatchClause";
      range: Range;
      param: ArrayPattern | ObjectPattern | Identifier | null;
      body: BlockStatement;
      parent: TryStatement;
    }

    /**
     * Literał tablicy
     * @category Linter
     * @experimental
     */
    export interface ArrayExpression {
      type: "ArrayExpression";
      range: Range;
      elements: Array<Expression | SpreadElement>;
      parent: Node;
    }

    /**
     * Literał obiektu.
     * @category Linter
     * @experimental
     */
    export interface ObjectExpression {
      type: "ObjectExpression";
      range: Range;
      properties: Array<Property | SpreadElement>;
      parent: Node;
    }

    /**
     * Porównuje lewą i prawą wartość podanym operatorem.
     * @category Linter
     * @experimental
     */
    export interface BinaryExpression {
      type: "BinaryExpression";
      range: Range;
      operator:
        | "&"
        | "**"
        | "*"
        | "||"
        | "|"
        | "^"
        | "==="
        | "=="
        | "!=="
        | "!="
        | ">="
        | ">>>"
        | ">>"
        | ">"
        | "in"
        | "instanceof"
        | "<="
        | "<<"
        | "<"
        | "-"
        | "%"
        | "+"
        | "/";
      left: Expression | PrivateIdentifier;
      right: Expression;
      parent: Node;
    }

    /**
     * Łączy wyrażenia według podanego operatora
     * @category Linter
     * @experimental
     */
    export interface LogicalExpression {
      type: "LogicalExpression";
      range: Range;
      operator: "&&" | "??" | "||";
      left: Expression;
      right: Expression;
      parent: Node;
    }

    /**
     * Deklaruje funkcję jako wyrażenie. Podobne do `FunctionDeclaration`, z
     * opcjonalną nazwą (=id).
     * @category Linter
     * @experimental
     */
    export interface FunctionExpression {
      type: "FunctionExpression";
      range: Range;
      async: boolean;
      generator: boolean;
      id: Identifier | null;
      typeParameters: TSTypeParameterDeclaration | undefined;
      params: Parameter[];
      returnType: TSTypeAnnotation | undefined;
      body: BlockStatement;
      parent: Node;
    }

    /**
     * Wyrażenie funkcji strzałkowej
     * @category Linter
     * @experimental
     */
    export interface ArrowFunctionExpression {
      type: "ArrowFunctionExpression";
      range: Range;
      async: boolean;
      generator: boolean;
      id: null;
      typeParameters: TSTypeParameterDeclaration | undefined;
      params: Parameter[];
      returnType: TSTypeAnnotation | undefined;
      body: BlockStatement | Expression;
      parent: Node;
    }

    /**
     * Słowo kluczowe `this` używane w klasach.
     * @category Linter
     * @experimental
     */
    export interface ThisExpression {
      type: "ThisExpression";
      range: Range;
      parent: Node;
    }

    /**
     * Słowo kluczowe `super` używane w klasach.
     * @category Linter
     * @experimental
     */
    export interface Super {
      type: "Super";
      range: Range;
      parent: Node;
    }

    /**
     * Stosuje do wartości operację według podanego operatora.
     * @category Linter
     * @experimental
     */
    export interface UnaryExpression {
      type: "UnaryExpression";
      range: Range;
      operator: "!" | "+" | "~" | "-" | "delete" | "typeof" | "void";
      argument: Expression;
      parent: Node;
    }

    /**
     * Tworzy nową instancję klasy.
     * @category Linter
     * @experimental
     */
    export interface NewExpression {
      type: "NewExpression";
      range: Range;
      callee: Expression;
      typeArguments: TSTypeParameterInstantiation | undefined;
      arguments: Array<Expression | SpreadElement>;
      parent: Node;
    }

    /**
     * Dynamicznie importuje moduł.
     * @category Linter
     * @experimental
     */
    export interface ImportExpression {
      type: "ImportExpression";
      range: Range;
      source: Expression;
      options: Expression | null;
      parent: Node;
    }

    /**
     * Wywołanie funkcji.
     * @category Linter
     * @experimental
     */
    export interface CallExpression {
      type: "CallExpression";
      range: Range;
      optional: boolean;
      callee: Expression;
      typeArguments: TSTypeParameterInstantiation | null;
      arguments: Array<Expression | SpreadElement>;
      parent: Node;
    }

    /**
     * Lukier składniowy do zwiększania lub zmniejszania wartości.
     * @category Linter
     * @experimental
     */
    export interface UpdateExpression {
      type: "UpdateExpression";
      range: Range;
      prefix: boolean;
      operator: "++" | "--";
      argument: Expression;
      parent: Node;
    }

    /**
     * Aktualizuje zmienną lub właściwość.
     * @category Linter
     * @experimental
     */
    export interface AssignmentExpression {
      type: "AssignmentExpression";
      range: Range;
      operator:
        | "&&="
        | "&="
        | "**="
        | "*="
        | "||="
        | "|="
        | "^="
        | "="
        | ">>="
        | ">>>="
        | "<<="
        | "-="
        | "%="
        | "+="
        | "??="
        | "/=";
      left: Expression;
      right: Expression;
      parent: Node;
    }

    /**
     * Instrukcja warunkowa w jednym wyrażeniu (inline if).
     * @category Linter
     * @experimental
     */
    export interface ConditionalExpression {
      type: "ConditionalExpression";
      range: Range;
      test: Expression;
      consequent: Expression;
      alternate: Expression;
      parent: Node;
    }

    /**
     * MemberExpression
     * @category Linter
     * @experimental
     */
    export interface MemberExpression {
      type: "MemberExpression";
      range: Range;
      optional: boolean;
      computed: boolean;
      object: Expression;
      property: Expression | Identifier | PrivateIdentifier;
      parent: Node;
    }

    /**
     * ChainExpression
     * @category Linter
     * @experimental
     */
    export interface ChainExpression {
      type: "ChainExpression";
      range: Range;
      expression:
        | CallExpression
        | MemberExpression
        | TSNonNullExpression;
      parent: Node;
    }

    /**
     * Wykonuje kolejno wiele wyrażeń.
     * @category Linter
     * @experimental
     */
    export interface SequenceExpression {
      type: "SequenceExpression";
      range: Range;
      expressions: Expression[];
      parent: Node;
    }

    /**
     * Literał szablonowy (template literal).
     * @category Linter
     * @experimental
     */
    export interface TemplateLiteral {
      type: "TemplateLiteral";
      range: Range;
      quasis: TemplateElement[];
      expressions: Expression[];
      parent: Node;
    }

    /**
     * Stała część literału szablonowego.
     * @category Linter
     * @experimental
     */
    export interface TemplateElement {
      type: "TemplateElement";
      range: Range;
      tail: boolean;
      raw: string;
      cooked: string;
      parent: TemplateLiteral | TSTemplateLiteralType;
    }

    /**
     * Wyrażenie szablonu tagowanego.
     * @category Linter
     * @experimental
     */
    export interface TaggedTemplateExpression {
      type: "TaggedTemplateExpression";
      range: Range;
      tag: Expression;
      typeArguments: TSTypeParameterInstantiation | undefined;
      quasi: TemplateLiteral;
      parent: Node;
    }

    /**
     * Wstrzymuje lub wznawia funkcję generatora.
     * @category Linter
     * @experimental
     */
    export interface YieldExpression {
      type: "YieldExpression";
      range: Range;
      delegate: boolean;
      argument: Expression | null;
      parent: Node;
    }

    /**
     * Czeka na `Promise` i pobiera wartość, którą się spełnił.
     * @category Linter
     * @experimental
     */
    export interface AwaitExpression {
      type: "AwaitExpression";
      range: Range;
      argument: Expression;
      parent: Node;
    }

    /**
     * Może to być `import.meta` albo `new.target`.
     * @category Linter
     * @experimental
     */
    export interface MetaProperty {
      type: "MetaProperty";
      range: Range;
      meta: Identifier;
      property: Identifier;
      parent: Node;
    }

    /**
     * Węzeł nazwany przez programistę. Może to być nazwa zmiennej, funkcji,
     * parametru itp.
     * @category Linter
     * @experimental
     */
    export interface Identifier {
      type: "Identifier";
      range: Range;
      name: string;
      optional: boolean;
      typeAnnotation: TSTypeAnnotation | undefined;
      parent: Node;
    }

    /**
     * Prywatne składowe klas; muszą zaczynać się od `#`.
     * @category Linter
     * @experimental
     */
    export interface PrivateIdentifier {
      type: "PrivateIdentifier";
      range: Range;
      name: string;
      parent:
        | TSAbstractPropertyDefinition
        | TSPropertySignature
        | PropertyDefinition
        | MethodDefinition
        | BinaryExpression
        | MemberExpression;
    }

    /**
     * Przypisuje wartości domyślne w parametrach.
     * @category Linter
     * @experimental
     */
    export interface AssignmentPattern {
      type: "AssignmentPattern";
      range: Range;
      left: ArrayPattern | ObjectPattern | Identifier;
      right: Expression;
      parent: Node;
    }

    /**
     * Destrukturyzacja tablicy.
     * @category Linter
     * @experimental
     */
    export interface ArrayPattern {
      type: "ArrayPattern";
      range: Range;
      optional: boolean;
      typeAnnotation: TSTypeAnnotation | undefined;
      elements: Array<
        | ArrayPattern
        | AssignmentPattern
        | Identifier
        | MemberExpression
        | ObjectPattern
        | RestElement
        | null
      >;
      parent: Node;
    }

    /**
     * Destrukturyzacja obiektu.
     * @category Linter
     * @experimental
     */
    export interface ObjectPattern {
      type: "ObjectPattern";
      range: Range;
      optional: boolean;
      typeAnnotation: TSTypeAnnotation | undefined;
      properties: Array<Property | RestElement>;
      parent: Node;
    }

    /**
     * Pozostałe parametry funkcji (rest).
     * @category Linter
     * @experimental
     */
    export interface RestElement {
      type: "RestElement";
      range: Range;
      typeAnnotation: TSTypeAnnotation | undefined;
      argument:
        | ArrayPattern
        | AssignmentPattern
        | Identifier
        | MemberExpression
        | ObjectPattern
        | RestElement;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface SpreadElement {
      type: "SpreadElement";
      range: Range;
      argument: Expression;
      parent:
        | ArrayExpression
        | CallExpression
        | NewExpression
        | ObjectExpression;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface Property {
      type: "Property";
      range: Range;
      shorthand: boolean;
      computed: boolean;
      method: boolean;
      kind: "get" | "init" | "set";
      key: Expression | Identifier | NumberLiteral | StringLiteral;
      value:
        | AssignmentPattern
        | ArrayPattern
        | ObjectPattern
        | Identifier
        | Expression
        | TSEmptyBodyFunctionExpression;
      parent: ObjectExpression | ObjectPattern;
    }

    /**
     * Liczby za duże lub za małe, żeby dało się je przedstawić typem `number`.
     *
     * ```ts
     * const a = 9007199254740991n;
     * ```
     * @category Linter
     * @experimental
     */
    export interface BigIntLiteral {
      type: "Literal";
      range: Range;
      raw: string;
      bigint: string;
      value: bigint;
      parent: Node;
    }

    /**
     * `true` albo `false`
     * @category Linter
     * @experimental
     */
    export interface BooleanLiteral {
      type: "Literal";
      range: Range;
      raw: "false" | "true";
      value: boolean;
      parent: Node;
    }

    /**
     * Literał liczbowy
     *
     * ```ts
     * 1;
     * 1.2;
     * ```
     * @category Linter
     * @experimental
     */
    export interface NumberLiteral {
      type: "Literal";
      range: Range;
      raw: string;
      value: number;
      parent: Node;
    }

    /**
     * Literał `null`
     * @category Linter
     * @experimental
     */
    export interface NullLiteral {
      type: "Literal";
      range: Range;
      raw: "null";
      value: null;
      parent: Node;
    }

    /**
     * Literał tekstowy
     *
     * ```ts
     * "foo";
     * 'foo "bar"';
     * ```
     * @category Linter
     * @experimental
     */
    export interface StringLiteral {
      type: "Literal";
      range: Range;
      raw: string;
      value: string;
      parent: Node;
    }

    /**
     * Literał wyrażenia regularnego:
     *
     * ```ts
     * /foo(bar|baz)$/g
     * ```
     * @category Linter
     * @experimental
     */
    export interface RegExpLiteral {
      type: "Literal";
      range: Range;
      raw: string;
      regex: {
        flags: string;
        pattern: string;
      };
      value: RegExp | null;
      parent: Node;
    }

    /**
     * Typ unii wszystkich literałów
     * @category Linter
     * @experimental
     */
    export type Literal =
      | BigIntLiteral
      | BooleanLiteral
      | NullLiteral
      | NumberLiteral
      | RegExpLiteral
      | StringLiteral;

    /**
     * Identyfikator nazwany przez użytkownika w JSX.
     * @category Linter
     * @experimental
     */
    export interface JSXIdentifier {
      type: "JSXIdentifier";
      range: Range;
      name: string;
      parent:
        | JSXNamespacedName
        | JSXOpeningElement
        | JSXAttribute
        | JSXClosingElement
        | JSXMemberExpression;
    }

    /**
     * Nazwa z przestrzenią nazw w JSX
     * @category Linter
     * @experimental
     */
    export interface JSXNamespacedName {
      type: "JSXNamespacedName";
      range: Range;
      namespace: JSXIdentifier;
      name: JSXIdentifier;
      parent:
        | JSXOpeningElement
        | JSXAttribute
        | JSXClosingElement
        | JSXMemberExpression;
    }

    /**
     * Puste wyrażenie JSX.
     * @category Linter
     * @experimental
     */
    export interface JSXEmptyExpression {
      type: "JSXEmptyExpression";
      range: Range;
      parent: JSXAttribute | JSXElement | JSXFragment;
    }

    /**
     * Element JSX.
     * @category Linter
     * @experimental
     */
    export interface JSXElement {
      type: "JSXElement";
      range: Range;
      openingElement: JSXOpeningElement;
      closingElement: JSXClosingElement | null;
      children: JSXChild[];
      parent: Node;
    }

    /**
     * Znacznik otwierający JSXElement
     * @category Linter
     * @experimental
     */
    export interface JSXOpeningElement {
      type: "JSXOpeningElement";
      range: Range;
      selfClosing: boolean;
      name:
        | JSXIdentifier
        | JSXMemberExpression
        | JSXNamespacedName;
      attributes: Array<JSXAttribute | JSXSpreadAttribute>;
      typeArguments: TSTypeParameterInstantiation | undefined;
      parent: JSXElement;
    }

    /**
     * Atrybut JSX
     * @category Linter
     * @experimental
     */
    export interface JSXAttribute {
      type: "JSXAttribute";
      range: Range;
      name: JSXIdentifier | JSXNamespacedName;
      value:
        | JSXElement
        | JSXExpressionContainer
        | Literal
        | null;
      parent: JSXOpeningElement;
    }

    /**
     * Rozkłada obiekt na atrybuty JSX.
     * @category Linter
     * @experimental
     */
    export interface JSXSpreadAttribute {
      type: "JSXSpreadAttribute";
      range: Range;
      argument: Expression;
      parent: JSXOpeningElement;
    }

    /**
     * Znacznik zamykający JSXElement. Używany tylko, gdy element nie jest
     * samozamykający.
     * @category Linter
     * @experimental
     */
    export interface JSXClosingElement {
      type: "JSXClosingElement";
      range: Range;
      name:
        | JSXIdentifier
        | JSXMemberExpression
        | JSXNamespacedName;
      parent: JSXElement;
    }

    /**
     * Zwykle węzeł przelotowy, pozwalający przekazać kilka sąsiednich
     * elementów, bo składnia JSX wymaga jednego elementu głównego.
     * @category Linter
     * @experimental
     */
    export interface JSXFragment {
      type: "JSXFragment";
      range: Range;
      openingFragment: JSXOpeningFragment;
      closingFragment: JSXClosingFragment;
      children: JSXChild[];
      parent: Node;
    }

    /**
     * Znacznik otwierający JSXFragment.
     * @category Linter
     * @experimental
     */
    export interface JSXOpeningFragment {
      type: "JSXOpeningFragment";
      range: Range;
      parent: JSXFragment;
    }

    /**
     * Znacznik zamykający JSXFragment.
     * @category Linter
     * @experimental
     */
    export interface JSXClosingFragment {
      type: "JSXClosingFragment";
      range: Range;
      parent: JSXFragment;
    }

    /**
     * Wstawia do JSX zwykłe wyrażenie JS.
     * @category Linter
     * @experimental
     */
    export interface JSXExpressionContainer {
      type: "JSXExpressionContainer";
      range: Range;
      expression: Expression | JSXEmptyExpression;
      parent: JSXAttribute | JSXElement | JSXFragment;
    }

    /**
     * Zwykły tekst w JSX.
     * @category Linter
     * @experimental
     */
    export interface JSXText {
      type: "JSXText";
      range: Range;
      raw: string;
      value: string;
      parent: JSXElement | JSXFragment;
    }

    /**
     * Wyrażenie składowej JSX (member expression).
     * @category Linter
     * @experimental
     */
    export interface JSXMemberExpression {
      type: "JSXMemberExpression";
      range: Range;
      object:
        | JSXIdentifier
        | JSXMemberExpression
        | JSXNamespacedName;
      property: JSXIdentifier;
      parent: JSXOpeningElement | JSXClosingElement;
    }

    /**
     * Typ unii wszystkich możliwych węzłów potomnych w JSX
     * @category Linter
     * @experimental
     */
    export type JSXChild =
      | JSXElement
      | JSXExpressionContainer
      | JSXFragment
      | JSXText;

    /**
     * @category Linter
     * @experimental
     */
    export interface TSModuleDeclaration {
      type: "TSModuleDeclaration";
      range: Range;
      declare: boolean;
      kind: "global" | "module" | "namespace";
      id: Identifier | Literal | TSQualifiedName;
      body: TSModuleBlock | undefined;
      parent:
        | ExportDefaultDeclaration
        | ExportNamedDeclaration
        | Program
        | StaticBlock
        | BlockStatement
        | WithStatement
        | LabeledStatement
        | IfStatement
        | SwitchCase
        | WhileStatement
        | DoWhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | TSModuleBlock;
    }

    /**
     * Ciało `TSModuleDeclaration`
     * @category Linter
     * @experimental
     */
    export interface TSModuleBlock {
      type: "TSModuleBlock";
      range: Range;
      body: Array<
        | ExportAllDeclaration
        | ExportDefaultDeclaration
        | ExportNamedDeclaration
        | ImportDeclaration
        | Statement
        | TSImportEqualsDeclaration
        | TSNamespaceExportDeclaration
      >;
      parent: TSModuleDeclaration;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSClassImplements {
      type: "TSClassImplements";
      range: Range;
      expression: Expression;
      typeArguments: TSTypeParameterInstantiation | undefined;
      parent: ClassDeclaration | ClassExpression;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSAbstractMethodDefinition {
      type: "TSAbstractMethodDefinition";
      range: Range;
      computed: boolean;
      optional: boolean;
      override: boolean;
      static: boolean;
      accessibility: Accessibility | undefined;
      kind: "method";
      key: Expression | Identifier | NumberLiteral | StringLiteral;
      value: FunctionExpression | TSEmptyBodyFunctionExpression;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSAbstractPropertyDefinition {
      type: "TSAbstractPropertyDefinition";
      range: Range;
      computed: boolean;
      optional: boolean;
      override: boolean;
      static: boolean;
      definite: boolean;
      declare: boolean;
      readonly: boolean;
      accessibility: Accessibility | undefined;
      decorators: Decorator[];
      key:
        | Expression
        | PrivateIdentifier
        | Identifier
        | NumberLiteral
        | StringLiteral;
      typeAnnotation: TSTypeAnnotation | undefined;
      value: Expression | null;
      parent: ClassBody;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSEmptyBodyFunctionExpression {
      type: "TSEmptyBodyFunctionExpression";
      range: Range;
      declare: boolean;
      expression: boolean;
      async: boolean;
      generator: boolean;
      id: null;
      body: null;
      typeParameters: TSTypeParameterDeclaration | undefined;
      params: Parameter[];
      returnType: TSTypeAnnotation | undefined;
      parent:
        | MethodDefinition
        | Property
        | TSAbstractMethodDefinition
        | TSParameterProperty;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSParameterProperty {
      type: "TSParameterProperty";
      range: Range;
      override: boolean;
      readonly: boolean;
      static: boolean;
      accessibility: Accessibility | undefined;
      decorators: Decorator[];
      parameter:
        | AssignmentPattern
        | ArrayPattern
        | ObjectPattern
        | Identifier
        | RestElement;
      parent:
        | ArrowFunctionExpression
        | FunctionDeclaration
        | FunctionExpression
        | TSDeclareFunction
        | TSEmptyBodyFunctionExpression;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSCallSignatureDeclaration {
      type: "TSCallSignatureDeclaration";
      range: Range;
      typeParameters: TSTypeParameterDeclaration | undefined;
      params: Parameter[];
      returnType: TSTypeAnnotation | undefined;
      parent: TSInterfaceBody | TSTypeLiteral;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSPropertySignature {
      type: "TSPropertySignature";
      range: Range;
      computed: boolean;
      optional: boolean;
      readonly: boolean;
      static: boolean;
      key:
        | PrivateIdentifier
        | Expression
        | Identifier
        | NumberLiteral
        | StringLiteral;
      typeAnnotation: TSTypeAnnotation | undefined;
      parent: TSInterfaceBody | TSTypeLiteral;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSDeclareFunction {
      type: "TSDeclareFunction";
      range: Range;
      async: boolean;
      declare: boolean;
      generator: boolean;
      body: undefined;
      id: Identifier | null;
      params: Parameter[];
      returnType: TSTypeAnnotation | undefined;
      typeParameters: TSTypeParameterDeclaration | undefined;
      parent: Node;
    }

    /**
     * ```ts
     * enum Foo { A, B };
     * ```
     * @category Linter
     * @experimental
     */
    export interface TSEnumDeclaration {
      type: "TSEnumDeclaration";
      range: Range;
      declare: boolean;
      const: boolean;
      id: Identifier;
      body: TSEnumBody;
      parent: Node;
    }

    /**
     * Ciało `TSEnumDeclaration`
     * @category Linter
     * @experimental
     */
    export interface TSEnumBody {
      type: "TSEnumBody";
      range: Range;
      members: TSEnumMember[];
      parent: TSEnumDeclaration;
    }

    /**
     * Składowa `TSEnumDeclaration`
     * @category Linter
     * @experimental
     */
    export interface TSEnumMember {
      type: "TSEnumMember";
      range: Range;
      id:
        | Identifier
        | NumberLiteral
        | StringLiteral;
      initializer: Expression | undefined;
      parent: TSEnumBody;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTypeAssertion {
      type: "TSTypeAssertion";
      range: Range;
      expression: Expression;
      typeAnnotation: TypeNode;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTypeParameterInstantiation {
      type: "TSTypeParameterInstantiation";
      range: Range;
      params: TypeNode[];
      parent:
        | ClassExpression
        | NewExpression
        | CallExpression
        | TaggedTemplateExpression
        | JSXOpeningElement
        | TSClassImplements
        | TSInstantiationExpression
        | TSInterfaceHeritage
        | TSTypeQuery
        | TSTypeReference
        | TSImportType;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTypeAliasDeclaration {
      type: "TSTypeAliasDeclaration";
      range: Range;
      declare: boolean;
      id: Identifier;
      typeParameters: TSTypeParameterDeclaration | undefined;
      typeAnnotation: TypeNode;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSSatisfiesExpression {
      type: "TSSatisfiesExpression";
      range: Range;
      expression: Expression;
      typeAnnotation: TypeNode;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSAsExpression {
      type: "TSAsExpression";
      range: Range;
      expression: Expression;
      typeAnnotation: TypeNode;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSInstantiationExpression {
      type: "TSInstantiationExpression";
      range: Range;
      expression: Expression;
      typeArguments: TSTypeParameterInstantiation;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSNonNullExpression {
      type: "TSNonNullExpression";
      range: Range;
      expression: Expression;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSThisType {
      type: "TSThisType";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSInterfaceDeclaration {
      type: "TSInterfaceDeclaration";
      range: Range;
      declare: boolean;
      id: Identifier;
      extends: TSInterfaceHeritage[];
      typeParameters: TSTypeParameterDeclaration | undefined;
      body: TSInterfaceBody;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSInterfaceBody {
      type: "TSInterfaceBody";
      range: Range;
      body: Array<
        | TSCallSignatureDeclaration
        | TSConstructSignatureDeclaration
        | TSIndexSignature
        | TSMethodSignature
        | TSPropertySignature
      >;
      parent: TSInterfaceDeclaration;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSConstructSignatureDeclaration {
      type: "TSConstructSignatureDeclaration";
      range: Range;
      typeParameters: TSTypeParameterDeclaration | undefined;
      params: Parameter[];
      returnType: TSTypeAnnotation;
      parent: TSInterfaceBody | TSTypeLiteral;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSMethodSignature {
      type: "TSMethodSignature";
      range: Range;
      computed: boolean;
      optional: boolean;
      readonly: boolean;
      static: boolean;
      kind: "get" | "set" | "method";
      key: Expression | Identifier | NumberLiteral | StringLiteral;
      returnType: TSTypeAnnotation | undefined;
      params: Parameter[];
      typeParameters: TSTypeParameterDeclaration | undefined;
      parent: TSInterfaceBody | TSTypeLiteral;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSInterfaceHeritage {
      type: "TSInterfaceHeritage";
      range: Range;
      expression: Expression;
      typeArguments: TSTypeParameterInstantiation | undefined;
      parent: TSInterfaceBody;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSIndexSignature {
      type: "TSIndexSignature";
      range: Range;
      readonly: boolean;
      static: boolean;
      parameters: Parameter[];
      typeAnnotation: TSTypeAnnotation | undefined;
      parent: ClassBody | TSInterfaceBody | TSTypeLiteral;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSUnionType {
      type: "TSUnionType";
      range: Range;
      types: TypeNode[];
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSIntersectionType {
      type: "TSIntersectionType";
      range: Range;
      types: TypeNode[];
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSInferType {
      type: "TSInferType";
      range: Range;
      typeParameter: TSTypeParameter;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTypeOperator {
      type: "TSTypeOperator";
      range: Range;
      operator: "keyof" | "readonly" | "unique";
      typeAnnotation: TypeNode;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSIndexedAccessType {
      type: "TSIndexedAccessType";
      range: Range;
      indexType: TypeNode;
      objectType: TypeNode;
      parent: Node;
    }

    /**
     * ```ts
     * const a: any = null;
     * ```
     * @category Linter
     * @experimental
     */
    export interface TSAnyKeyword {
      type: "TSAnyKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSUnknownKeyword {
      type: "TSUnknownKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSNumberKeyword {
      type: "TSNumberKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSObjectKeyword {
      type: "TSObjectKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSBooleanKeyword {
      type: "TSBooleanKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSBigIntKeyword {
      type: "TSBigIntKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSStringKeyword {
      type: "TSStringKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSSymbolKeyword {
      type: "TSSymbolKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSVoidKeyword {
      type: "TSVoidKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSUndefinedKeyword {
      type: "TSUndefinedKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSNullKeyword {
      type: "TSNullKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSNeverKeyword {
      type: "TSNeverKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSIntrinsicKeyword {
      type: "TSIntrinsicKeyword";
      range: Range;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSRestType {
      type: "TSRestType";
      range: Range;
      typeAnnotation: TypeNode;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSConditionalType {
      type: "TSConditionalType";
      range: Range;
      checkType: TypeNode;
      extendsType: TypeNode;
      trueType: TypeNode;
      falseType: TypeNode;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSMappedType {
      type: "TSMappedType";
      range: Range;
      readonly: boolean;
      optional: boolean;
      nameType: TypeNode | null;
      typeAnnotation: TypeNode | undefined;
      constraint: TypeNode;
      key: Identifier;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSLiteralType {
      type: "TSLiteralType";
      range: Range;
      literal: Literal | TemplateLiteral | UnaryExpression | UpdateExpression;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTemplateLiteralType {
      type: "TSTemplateLiteralType";
      range: Range;
      quasis: TemplateElement[];
      types: TypeNode[];
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTypeLiteral {
      type: "TSTypeLiteral";
      range: Range;
      members: Array<
        | TSCallSignatureDeclaration
        | TSConstructSignatureDeclaration
        | TSIndexSignature
        | TSMethodSignature
        | TSPropertySignature
      >;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSOptionalType {
      type: "TSOptionalType";
      range: Range;
      typeAnnotation: TypeNode;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTypeAnnotation {
      type: "TSTypeAnnotation";
      range: Range;
      typeAnnotation: TypeNode;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSArrayType {
      type: "TSArrayType";
      range: Range;
      elementType: TypeNode;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTypeQuery {
      type: "TSTypeQuery";
      range: Range;
      exprName: Identifier | ThisExpression | TSQualifiedName | TSImportType;
      typeArguments: TSTypeParameterInstantiation | undefined;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTypeReference {
      type: "TSTypeReference";
      range: Range;
      typeName: Identifier | ThisExpression | TSQualifiedName;
      typeArguments: TSTypeParameterInstantiation | undefined;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTypePredicate {
      type: "TSTypePredicate";
      range: Range;
      asserts: boolean;
      parameterName: Identifier | TSThisType;
      typeAnnotation: TSTypeAnnotation | undefined;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTupleType {
      type: "TSTupleType";
      range: Range;
      elementTypes: TypeNode[];
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSNamedTupleMember {
      type: "TSNamedTupleMember";
      range: Range;
      label: Identifier;
      elementType: TypeNode;
      optional: boolean;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTypeParameterDeclaration {
      type: "TSTypeParameterDeclaration";
      range: Range;
      params: TSTypeParameter[];
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSTypeParameter {
      type: "TSTypeParameter";
      range: Range;
      in: boolean;
      out: boolean;
      const: boolean;
      name: Identifier;
      constraint: TypeNode | null;
      default: TypeNode | null;
      parent: TSInferType | TSMappedType | TSTypeParameterDeclaration;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSImportType {
      type: "TSImportType";
      range: Range;
      argument: TypeNode;
      qualifier: Identifier | ThisExpression | TSQualifiedName | null;
      typeArguments: TSTypeParameterInstantiation | null;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSExportAssignment {
      type: "TSExportAssignment";
      range: Range;
      expression: Expression;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSFunctionType {
      type: "TSFunctionType";
      range: Range;
      params: Parameter[];
      returnType: TSTypeAnnotation | undefined;
      typeParameters: TSTypeParameterDeclaration | undefined;
      parent: Node;
    }

    /**
     * @category Linter
     * @experimental
     */
    export interface TSQualifiedName {
      type: "TSQualifiedName";
      range: Range;
      left: Identifier | ThisExpression | TSQualifiedName;
      right: Identifier;
      parent: Node;
    }

    /**
     * Typ unii wszystkich możliwych węzłów instrukcji
     * @category Linter
     * @experimental
     */
    export type Statement =
      | BlockStatement
      | BreakStatement
      | ClassDeclaration
      | ContinueStatement
      | DebuggerStatement
      | DoWhileStatement
      | ExportAllDeclaration
      | ExportDefaultDeclaration
      | ExportNamedDeclaration
      | ExpressionStatement
      | ForInStatement
      | ForOfStatement
      | ForStatement
      | FunctionDeclaration
      | IfStatement
      | ImportDeclaration
      | LabeledStatement
      | ReturnStatement
      | SwitchStatement
      | ThrowStatement
      | TryStatement
      | TSDeclareFunction
      | TSEnumDeclaration
      | TSExportAssignment
      | TSImportEqualsDeclaration
      | TSInterfaceDeclaration
      | TSModuleDeclaration
      | TSNamespaceExportDeclaration
      | TSTypeAliasDeclaration
      | VariableDeclaration
      | WhileStatement
      | WithStatement;

    /**
     * Typ unii wszystkich możliwych węzłów wyrażeń
     * @category Linter
     * @experimental
     */
    export type Expression =
      | ArrayExpression
      | ArrayPattern
      | ArrowFunctionExpression
      | AssignmentExpression
      | AwaitExpression
      | BinaryExpression
      | CallExpression
      | ChainExpression
      | ClassExpression
      | ConditionalExpression
      | FunctionExpression
      | Identifier
      | ImportExpression
      | JSXElement
      | JSXFragment
      | Literal
      | TemplateLiteral
      | LogicalExpression
      | MemberExpression
      | MetaProperty
      | NewExpression
      | ObjectExpression
      | ObjectPattern
      | SequenceExpression
      | Super
      | TaggedTemplateExpression
      | TemplateLiteral
      | ThisExpression
      | TSAsExpression
      | TSInstantiationExpression
      | TSNonNullExpression
      | TSSatisfiesExpression
      | TSTypeAssertion
      | UnaryExpression
      | UpdateExpression
      | YieldExpression;

    /**
     * Typ unii wszystkich możliwych węzłów typów w TypeScript
     * @category Linter
     * @experimental
     */
    export type TypeNode =
      | TSAnyKeyword
      | TSArrayType
      | TSBigIntKeyword
      | TSBooleanKeyword
      | TSConditionalType
      | TSFunctionType
      | TSImportType
      | TSIndexedAccessType
      | TSInferType
      | TSIntersectionType
      | TSIntrinsicKeyword
      | TSLiteralType
      | TSMappedType
      | TSNamedTupleMember
      | TSNeverKeyword
      | TSNullKeyword
      | TSNumberKeyword
      | TSObjectKeyword
      | TSOptionalType
      | TSQualifiedName
      | TSRestType
      | TSStringKeyword
      | TSSymbolKeyword
      | TSTemplateLiteralType
      | TSThisType
      | TSTupleType
      | TSTypeLiteral
      | TSTypeOperator
      | TSTypePredicate
      | TSTypeQuery
      | TSTypeReference
      | TSUndefinedKeyword
      | TSUnionType
      | TSUnknownKeyword
      | TSVoidKeyword;

    /**
     * Komentarz jednowierszowy
     * @category Linter
     * @experimental
     */
    export interface LineComment {
      type: "Line";
      range: Range;
      value: string;
    }

    /**
     * Komentarz blokowy, możliwie wielowierszowy
     * @category Linter
     * @experimental
     */
    export interface BlockComment {
      type: "Block";
      range: Range;
      value: string;
    }

    /**
     * Typ unii wszystkich możliwych węzłów AST
     * @category Linter
     * @experimental
     */
    export type Node =
      | Program
      | Expression
      | Statement
      | TypeNode
      | ImportSpecifier
      | ImportDefaultSpecifier
      | ImportNamespaceSpecifier
      | ImportAttribute
      | TSExternalModuleReference
      | ExportSpecifier
      | VariableDeclarator
      | Decorator
      | ClassBody
      | StaticBlock
      | PropertyDefinition
      | MethodDefinition
      | SwitchCase
      | CatchClause
      | TemplateElement
      | PrivateIdentifier
      | AssignmentPattern
      | RestElement
      | SpreadElement
      | Property
      | JSXIdentifier
      | JSXNamespacedName
      | JSXEmptyExpression
      | JSXOpeningElement
      | JSXAttribute
      | JSXSpreadAttribute
      | JSXClosingElement
      | JSXOpeningFragment
      | JSXClosingFragment
      | JSXExpressionContainer
      | JSXText
      | JSXMemberExpression
      | TSModuleBlock
      | TSClassImplements
      | TSAbstractMethodDefinition
      | TSAbstractPropertyDefinition
      | TSEmptyBodyFunctionExpression
      | TSCallSignatureDeclaration
      | TSPropertySignature
      | TSEnumBody
      | TSEnumMember
      | TSTypeParameterInstantiation
      | TSInterfaceBody
      | TSConstructSignatureDeclaration
      | TSMethodSignature
      | TSInterfaceHeritage
      | TSIndexSignature
      | TSTypeAnnotation
      | TSTypeParameterDeclaration
      | TSTypeParameter
      | LineComment
      | BlockComment;

    export {}; // eksportuj tylko to, co jawnie wyeksportowano
  }

  /**
   * Przestrzeń nazw webgpu udostępnia dodatkowe API, których nie określa
   * specyfikacja WebGPU.
   *
   * @category GPU
   * @experimental
   */
  export namespace webgpu {
    /**
     * Zaczyna przechwytywanie klatki.
     *
     * To API przydaje się do debugowania problemów z grafiką; udostępnia
     * przechwycone dane programom RenderDoc lub XCode (albo innym programom do
     * debugowania klatek)
     *
     * @category GPU
     * @experimental
     */
    export function deviceStartCapture(device: GPUDevice): void;
    /**
     * Kończy przechwytywanie klatki.
     *
     * To API przydaje się do debugowania problemów z grafiką; udostępnia
     * przechwycone dane programom RenderDoc lub XCode (albo innym programom do
     * debugowania klatek)
     *
     * @category GPU
     * @experimental
     */
    export function deviceStopCapture(device: GPUDevice): void;

    export {}; // eksportuj tylko to, co jawnie wyeksportowano
  }

  export {}; // eksportuj tylko to, co jawnie wyeksportowano
}

/**
 * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
 *
 * @category Workers
 * @experimental
 */
interface WorkerOptions {
  /**
   * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
   *
   * Ustawia opcje uprawnień, żeby zmienić poziom dostępu wątku roboczego.
   * Domyślnie wątek dziedziczy uprawnienia. Uprawnień wątku roboczego nie da
   * się rozszerzyć poza zasięg uprawnień jego rodzica.
   *
   * - `"inherit"` — zachowanie domyślne: wątek dostaje uprawnienia wątku, w
   *   którym go utworzono
   * - `"none"` — brak uprawnień
   * - Można podać listę ścieżek, względnych wobec pliku, w którym utworzono
   *   wątek roboczy, żeby ograniczyć jego dostęp (tylko uprawnienia
   *   odczytu/zapisu)
   *
   * Przykład:
   *
   * ```ts
   * // mod.ts
   * const worker = new Worker(
   *   new URL("deno_worker.ts", import.meta.url).href, {
   *     type: "module",
   *     deno: {
   *       permissions: {
   *         read: true,
   *       },
   *     },
   *   }
   * );
   * ```
   */
  deno?: {
    /** Ustaw `"none"`, żeby wyłączyć wszystkie uprawnienia w wątku roboczym. */
    permissions?: Deno.PermissionOptions;
  };
}

/**
 * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
 *
 * @category WebSockets
 * @experimental
 */
interface WebSocketStreamOptions {
  protocols?: string[];
  signal?: AbortSignal;
  headers?: HeadersInit;
}

/**
 * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
 *
 * @category WebSockets
 * @experimental
 */
interface WebSocketConnection {
  readable: ReadableStream<string | Uint8Array<ArrayBuffer>>;
  writable: WritableStream<string | Uint8Array<ArrayBufferLike>>;
  extensions: string;
  protocol: string;
}

/**
 * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
 *
 * @category WebSockets
 * @experimental
 */
interface WebSocketCloseInfo {
  code?: number;
  reason?: string;
}

/**
 * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
 *
 * @tags allow-net
 * @category WebSockets
 * @experimental
 */
interface WebSocketStream {
  url: string;
  opened: Promise<WebSocketConnection>;
  closed: Promise<WebSocketCloseInfo>;
  close(closeInfo?: WebSocketCloseInfo): void;
}

/**
 * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
 *
 * @tags allow-net
 * @category WebSockets
 * @experimental
 */
declare var WebSocketStream: {
  readonly prototype: WebSocketStream;
  new (url: string, options?: WebSocketStreamOptions): WebSocketStream;
};

/**
 * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
 *
 * @tags allow-net
 * @category WebSockets
 * @experimental
 */
interface WebSocketError extends DOMException {
  readonly closeCode: number;
  readonly reason: string;
}

/**
 * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
 *
 * @tags allow-net
 * @category WebSockets
 * @experimental
 */
declare var WebSocketError: {
  readonly prototype: WebSocketError;
  new (message?: string, init?: WebSocketCloseInfo): WebSocketError;
};

/**
 * @category Intl
 * @experimental
 */
declare namespace Intl {
  /**
   * Typy, które można formatować metodami Intl.DateTimeFormat.
   *
   * Ten typ określa, jakie wartości można przekazać do metod
   * Intl.DateTimeFormat przy formatowaniu daty i czasu z uwzględnieniem
   * ustawień regionalnych. Obejmuje standardowe obiekty Date i typy daty/czasu
   * z Temporal API.
   *
   * @example
   * ```ts
   * // Using with Date object
   * const date = new Date();
   * const formatter = new Intl.DateTimeFormat('en-US');
   * console.log(formatter.format(date));
   *
   * // Using with Temporal types (when available)
   * const instant = Temporal.Now.instant();
   * console.log(formatter.format(instant));
   * ```
   *
   * @category Intl
   * @experimental
   */
  export type Formattable =
    | Date
    | Temporal.Instant
    | Temporal.ZonedDateTime
    | Temporal.PlainDate
    | Temporal.PlainTime
    | Temporal.PlainDateTime
    | Temporal.PlainYearMonth
    | Temporal.PlainMonthDay;

  /**
   * Część sformatowanego zakresu dat, tworzonego przez
   * Intl.DateTimeFormat.formatRange().
   *
   * Każda część ma typ i wartość opisujące jej rolę w sformatowanym tekście.
   * Właściwość source mówi, czy część pochodzi z daty początkowej, z daty
   * końcowej, czy jest wspólna dla obu.
   *
   * @example
   * ```ts
   * const dtf = new Intl.DateTimeFormat('en', {
   *   dateStyle: 'long',
   *   timeStyle: 'short'
   * });
   * const parts = dtf.formatRangeToParts(
   *   new Date(2023, 0, 1, 12, 0),
   *   new Date(2023, 0, 3, 15, 30)
   * );
   * console.log(parts);
   * // Parts might include elements like:
   * // { type: 'month', value: 'January', source: 'startRange' }
   * // { type: 'day', value: '1', source: 'startRange' }
   * // { type: 'literal', value: ' - ', source: 'shared' }
   * // { type: 'day', value: '3', source: 'endRange' }
   * // ...
   * ```
   *
   * @category Intl
   * @experimental
   */
  export interface DateTimeFormatRangePart {
    /**
     * Typ składnika daty lub czasu, który przedstawia ta część. Możliwe
     * wartości: 'day', 'dayPeriod', 'era', 'fractionalSecond', 'hour',
     * 'literal', 'minute', 'month', 'relatedYear', 'second', 'timeZoneName',
     * 'weekday', 'year' itd.
     */
    type: string;

    /** Wartość tekstowa tej części. */
    value: string;

    /**
     * Mówi, z której daty zakresu pochodzi ta część.
     * - 'startRange': część pochodzi z daty początkowej
     * - 'endRange': część pochodzi z daty końcowej
     * - 'shared': część jest wspólna dla obu dat (np. separatory)
     */
    source: "shared" | "startRange" | "endRange";
  }

  /**
   * @category Intl
   * @experimental
   */
  export interface DateTimeFormat {
    /**
     * Formatuje datę do tekstu według ustawień regionalnych i opcji
     * formatowania tego obiektu `Intl.DateTimeFormat`.
     *
     * @example
     * ```ts
     * const formatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' });
     * const date = new Date(2023, 0, 1);
     * console.log(formatter.format(date)); // Output: "Sunday, January 1, 2023"
     * ```
     */
    format(date?: Formattable | number): string;

    /**
     * Pozwala formatować z uwzględnieniem ustawień regionalnych teksty tworzone
     * przez formatery `Intl.DateTimeFormat`.
     *
     * @example
     * ```ts
     * const formatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' });
     * const date = new Date(2023, 0, 1);
     * console.log(formatter.format(date)); // Output: "Sunday, January 1, 2023"
     * ```
     */
    formatToParts(
      date?: Formattable | number,
    ): globalThis.Intl.DateTimeFormatPart[];

    /**
     * Formatuje zakres dat w najzwięźlejszy sposób, według ustawień
     * regionalnych i opcji podanych przy tworzeniu tego obiektu
     * `Intl.DateTimeFormat`.
     *
     * @param startDate Data początkowa formatowanego zakresu.
     * @param endDate Data końcowa formatowanego zakresu. Musi być tego samego
     * typu co `startRange`.
     *
     * @example
     * ```ts
     * const formatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' });
     * const startDate = new Date(2023, 0, 1);
     * const endDate = new Date(2023, 0, 5);
     * console.log(formatter.formatRange(startDate, endDate));
     * // Output: "January 1 – 5, 2023"
     * ```
     */
    formatRange<T extends Formattable>(startDate: T, endDate: T): string;
    formatRange(startDate: Date | number, endDate: Date | number): string;

    /**
     * Pozwala formatować z uwzględnieniem ustawień regionalnych tokeny
     * przedstawiające każdą część sformatowanego zakresu dat, tworzonego przez
     * formatery `Intl.DateTimeFormat`.
     *
     * @param startDate Data początkowa formatowanego zakresu.
     * @param endDate Data końcowa formatowanego zakresu. Musi być tego samego
     * typu co `startRange`.
     *
     * @example
     * ```ts
     * const formatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' });
     * const startDate = new Date(2023, 0, 1);
     * const endDate = new Date(2023, 0, 5);
     * const parts = formatter.formatRangeToParts(startDate, endDate);
     * console.log(parts);
     * // Output might include:
     * // [
     * //   { type: 'month', value: 'January', source: 'startRange' },
     * //   { type: 'literal', value: ' ', source: 'shared' },
     * //   { type: 'day', value: '1', source: 'startRange' },
     * //   { type: 'literal', value: ' – ', source: 'shared' },
     * //   { type: 'day', value: '5', source: 'endRange' },
     * //   { type: 'literal', value: ', ', source: 'shared' },
     * //   { type: 'year', value: '2023', source: 'shared' }
     * // ]
     * ```
     */
    formatRangeToParts<T extends Formattable>(
      startDate: T,
      endDate: T,
    ): DateTimeFormatRangePart[];
    formatRangeToParts(
      startDate: Date | number,
      endDate: Date | number,
    ): DateTimeFormatRangePart[];
  }

  /**
   * @category Intl
   * @experimental
   */
  export interface DateTimeFormatOptions {
    // TODO: usunąć poniższe właściwości po aktualizacji deklaracji bibliotek TS
    dayPeriod?: "narrow" | "short" | "long";
    dateStyle?: "full" | "long" | "medium" | "short";
    timeStyle?: "full" | "long" | "medium" | "short";
  }
}

/**
 * @category Platform
 * @experimental
 */
interface RegExpConstructor {
  /**
   * Zwraca nowy tekst, w którym znaki mogące mieć specjalne znaczenie we wzorcu
   * wyrażenia regularnego są zastąpione sekwencjami ucieczki.
   * @param string Tekst do zabezpieczenia (escape).
   *
   * [MDN](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/RegExp/escape)
   */
  escape(string: string): string;
}

/**
 * @category Platform
 * @experimental
 */
interface Uint8Array {
  /**
   * Zamienia ten obiekt `Uint8Array` na tekst base64.
   *
   * [MDN](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toBase64)
   */
  toBase64(options?: {
    alphabet?: "base64" | "base64url";
    omitPadding?: boolean;
  }): string;
  /**
   * Wypełnia ten obiekt `Uint8Array` danymi z tekstu base64.
   *
   * [MDN](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/setFromBase64)
   */
  setFromBase64(string: string, options?: {
    alphabet?: "base64" | "base64url";
    lastChunkHandling?: "loose" | "strict" | "stop-before-partial";
  }): { read: number; written: number };
  /**
   * Zamienia ten obiekt `Uint8Array` na tekst szesnastkowy (hex).
   *
   * [MDN](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toHex)
   */
  toHex(): string;
  /**
   * Wypełnia ten obiekt `Uint8Array` danymi z tekstu szesnastkowego (hex).
   *
   * [MDN](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/setFromHex)
   */
  setFromHex(string: string): { read: number; written: number };
}

/**
 * @category Platform
 * @experimental
 */
interface Uint8ArrayConstructor {
  /**
   * Tworzy nowy obiekt `Uint8Array` z tekstu base64.
   *
   * [MDN](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/fromBase64)
   */
  fromBase64(string: string, options?: {
    alphabet?: "base64" | "base64url";
    lastChunkHandling?: "loose" | "strict" | "stop-before-partial";
  }): Uint8Array<ArrayBuffer>;
  /**
   * Tworzy nowy obiekt `Uint8Array` z tekstu szesnastkowego (hex).
   *
   * [MDN](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/fromHex)
   */
  fromHex(string: string): Uint8Array<ArrayBuffer>;
}

/**
 * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
 *
 * Pojedyncza reguła CSS z {@linkcode CSSStyleSheet}, zwracana przez jej
 * właściwość `cssRules`. Dostępna tylko po włączeniu flagi
 * `--unstable-raw-imports`.
 *
 * Uwaga: `cssText` to dosłowny tekst jednej reguły najwyższego poziomu arkusza
 * stylów; Deno nie implementuje pełnego modelu obiektowego CSS.
 *
 * @category Platform
 * @experimental
 */
interface CSSRule {
  readonly cssText: string;
}

/**
 * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
 *
 * @category Platform
 * @experimental
 */
declare var CSSRule: {
  readonly prototype: CSSRule;
  new (): never;
};

/**
 * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
 *
 * Arkusz stylów stojący za skryptem modułu CSS. Tym właśnie jest wynik importu
 * `import sheet from "./styles.css" with { type: "css" }`. Dostępny tylko po
 * włączeniu flagi `--unstable-raw-imports`.
 *
 * Deno nie ma DOM, więc arkusza nie da się nigdzie przyjąć (adopt);
 * implementacja opiera się na surowym tekście CSS.
 *
 * Uwaga: `cssRules` zwraca zamrożoną tablicę {@linkcode CSSRule} zamiast żywej
 * `CSSRuleList`.
 *
 * @category Platform
 * @experimental
 */
interface CSSStyleSheet {
  readonly cssRules: readonly CSSRule[];
  replace(text: string): Promise<CSSStyleSheet>;
  replaceSync(text: string): void;
}

/**
 * **NIESTABILNE**: nowe API, jeszcze niesprawdzone.
 *
 * @category Platform
 * @experimental
 */
declare var CSSStyleSheet: {
  readonly prototype: CSSStyleSheet;
  new (): CSSStyleSheet;
};
