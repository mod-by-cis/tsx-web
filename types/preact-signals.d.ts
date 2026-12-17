// Copyright (c) 2022-present Preact Team. MIT license. @preact/signals-core 1.15.0, @preact/signals 2.12.0.
// Pełny tekst licencji: types/LICENSE-MIT.txt

/** Sygnały: wartości, które same powiadamiają o zmianie. Część niezależna od Preacta. */
declare module "@preact/signals-core" {
  const BRAND_SYMBOL: unique symbol;

  /**
   * Sygnał: wartość w polu `value`. Odczyt wewnątrz `computed`, `effect` lub
   * komponentu zapisuje zależność, a zmiana wartości uruchamia je ponownie.
   */
  export class Signal<T = any> {
    constructor(value?: T, options?: SignalOptions<T>);

    /**
     * Wywołuje `fn` od razu i po każdej zmianie wartości.
     *
     * @returns Funkcja, która kończy subskrypcję.
     */
    subscribe(fn: (value: T) => void): () => void;

    /** Nazwa widoczna w narzędziach deweloperskich. */
    name?: string;

    /** To samo co odczyt `value`. */
    valueOf(): T;

    /** Wartość zamieniona na tekst. */
    toString(): string;

    /** Wartość zapisywana przez `JSON.stringify`. */
    toJSON(): T;

    /** Odczytuje wartość bez zapisywania zależności. */
    peek(): T;

    /** Znak, po którym rozpoznaje się sygnał także z innej wersji biblioteki. */
    brand: typeof BRAND_SYMBOL;

    /**
     * Bieżąca wartość. Odczyt zapisuje zależność. Zapis innej wartości niż
     * dotychczasowa (porównanie `!==`) powiadamia zależnych.
     */
    get value(): T;
    set value(value: T);
  }

  /** Opcje sygnału. */
  export interface SignalOptions<T = any> {
    /** Wywoływane, gdy sygnał zyska pierwszego odbiorcę. */
    watched?: (this: Signal<T>) => void;

    /** Wywoływane, gdy sygnał straci ostatniego odbiorcę. */
    unwatched?: (this: Signal<T>) => void;

    /** Nazwa widoczna w narzędziach deweloperskich. */
    name?: string;
  }

  /**
   * Tworzy zwykły sygnał.
   *
   * @param value Wartość początkowa.
   * @param options Opcje.
   * @returns Nowy sygnał.
   *
   * @example
   * ```ts
   * const licznik = signal( 0 );
   * licznik.value += 1;
   * ```
   */
  export function signal<T>(value: T, options?: SignalOptions<T>): Signal<T>;
  export function signal<T = undefined>(): Signal<T | undefined>;

  /** Sygnał tylko do odczytu, np. wynik {@link computed}. */
  export interface ReadonlySignal<T = any> {
    /** Bieżąca wartość. Odczyt zapisuje zależność. */
    readonly value: T;

    /** Odczytuje wartość bez zapisywania zależności. */
    peek(): T;

    /** Wywołuje `fn` od razu i po każdej zmianie. Zwraca funkcję, która to kończy. */
    subscribe(fn: (value: T) => void): () => void;

    /** To samo co odczyt `value`. */
    valueOf(): T;

    /** Wartość zamieniona na tekst. */
    toString(): string;

    /** Wartość zapisywana przez `JSON.stringify`. */
    toJSON(): T;

    /** Znak, po którym rozpoznaje się sygnał. */
    brand: typeof BRAND_SYMBOL;
  }

  /**
   * Tworzy sygnał wyliczany z innych sygnałów. Jest tylko do odczytu i
   * aktualizuje się, gdy zmieni się któryś sygnał odczytany w funkcji.
   *
   * @param fn Funkcja, która wylicza wartość.
   * @param options Opcje.
   * @returns Nowy sygnał tylko do odczytu.
   */
  export function computed<T>(
    fn: () => T,
    options?: SignalOptions<T>,
  ): ReadonlySignal<T>;

  /** Klasa bazowa sygnałów wyliczanych. Zwykle wystarcza {@link computed}. */
  export class Computed<T = any> extends Signal<T> {
    constructor(fn: () => T, options?: SignalOptions<T>);
    get value(): T;
  }

  type EffectFn =
    | ((this: { dispose: () => void }) => void | (() => void))
    | (() => void | (() => void));

  // Dzięki temu projekt nie musi włączać biblioteki ESNext.Disposable.
  type DisposeSymbol = typeof Symbol extends
    { readonly dispose: infer TDispose } ? TDispose : never;
  type DisposableLike = { [K in DisposeSymbol & PropertyKey]: () => void };
  type DisposeFn = (() => void) & DisposableLike;

  /** Klasa bazowa efektów. Zwykle wystarcza {@link effect}. */
  export class Effect {
    constructor(fn: EffectFn, options?: EffectOptions);

    /** Nazwa widoczna w narzędziach deweloperskich. */
    name?: string;

    /** Kończy działanie efektu. */
    dispose(): void;
  }

  /** Opcje efektu. */
  export interface EffectOptions {
    /** Nazwa widoczna w narzędziach deweloperskich. */
    name?: string;
  }

  /**
   * Uruchamia dowolny kod w odpowiedzi na zmiany sygnałów.
   *
   * Efekt zapamiętuje, które sygnały odczytano w `fn`, i wywołuje `fn` ponownie
   * po ich zmianie.
   *
   * `fn` może zwrócić funkcję sprzątającą. Jest ona wywoływana raz: przed
   * następnym uruchomieniem `fn` albo przy zakończeniu efektu, zależnie od tego,
   * co nastąpi wcześniej.
   *
   * @param fn Treść efektu.
   * @param options Opcje.
   * @returns Funkcja, która kończy efekt.
   */
  export function effect(fn: EffectFn, options?: EffectOptions): DisposeFn;

  /**
   * Łączy wiele zmian w jedną, zatwierdzaną na końcu podanej funkcji.
   *
   * Wywołania można zagnieżdżać: zmiany są rozsyłane dopiero po zakończeniu
   * najbardziej zewnętrznego. Odczyt zmienionego sygnału wewnątrz daje już nową
   * wartość.
   *
   * @param fn Funkcja ze zmianami.
   * @returns Wartość zwrócona przez `fn`.
   */
  export function batch<T>(fn: () => T): T;

  /**
   * Uruchamia funkcję, która może odczytywać sygnały bez subskrybowania ich zmian.
   *
   * Wewnątrz funkcji przekazanej do `createModel` wyłącza też przypisywanie
   * efektów do modelu: efekty utworzone w `fn` nie należą do niego i trzeba je
   * zakończyć ręcznie. Zagnieżdżone `createModel` nadal przejmują własne efekty.
   *
   * @param fn Funkcja do uruchomienia.
   * @returns Wartość zwrócona przez `fn`.
   */
  export function untracked<T>(fn: () => T): T;

  /**
   * Tworzy akcję: funkcję, której zmiany są łączone jak w {@link batch}, a odczyty
   * nie zapisują zależności, jak w {@link untracked}.
   */
  export function action<TArgs extends unknown[], TReturn>(
    fn: (...args: TArgs) => TReturn,
  ): (...args: TArgs) => TReturn;

  /** Model zawiera tylko sygnały, akcje i obiekty złożone z sygnałów i akcji. */
  type ValidateModel<TModel> = {
    [Key in keyof TModel]: TModel[Key] extends ReadonlySignal<unknown>
      ? TModel[Key]
      : TModel[Key] extends (...args: any[]) => any ? TModel[Key]
      : TModel[Key] extends object ? ValidateModel<TModel[Key]>
      : `Property ${Key extends string ? `'${Key}' `
        : ""}is not a Signal, Action, or an object that contains only Signals and Actions.`;
  };

  /** Gotowy model wraz z funkcją, która kończy jego efekty (`Symbol.dispose`). */
  export type Model<TModel> = ValidateModel<TModel> & DisposableLike;

  /** Funkcja, która tworzy zawartość modelu. Argument {@link createModel}. */
  export type ModelFactory<TModel, TFactoryArgs extends any[] = []> = (
    ...args: TFactoryArgs
  ) => ValidateModel<TModel>;

  /** Klasa modelu zwracana przez {@link createModel}. */
  export type ModelConstructor<TModel, TFactoryArgs extends any[] = []> = new (
    ...args: TFactoryArgs
  ) => Model<TModel>;

  /**
   * Tworzy klasę modelu: zbioru sygnałów i akcji. Metody stają się akcjami, a
   * efekty utworzone w funkcji należą do modelu i kończą się razem z nim.
   *
   * @example
   * ```ts
   * const Licznik = createModel( ( start: number ) => {
   *   const ile = signal( start );
   *   return { ile, dodaj: () => { ile.value += 1; } };
   * } );
   * const licznik = new Licznik( 5 );
   * ```
   */
  export function createModel<TModel, TFactoryArgs extends any[] = []>(
    modelFactory: ModelFactory<TModel, TFactoryArgs>,
  ): ModelConstructor<TModel, TFactoryArgs>;

  /**
   * Funkcja dla {@link asyncComputed}. Odczyty sygnałów są zapisywane, dopóki nie
   * zwróci ona wyniku, więc funkcja `async` musi odczytać zależności przed
   * pierwszym `await`.
   */
  export type AsyncComputedFn<T> = () => PromiseLike<T> | T;

  /** Stan obliczenia asynchronicznego. */
  export interface AsyncComputedSignal<T>
    extends ReadonlySignal<T | undefined> {
    /** `true`, gdy ostatnie uruchomienie czeka na wynik. */
    readonly pending: ReadonlySignal<boolean>;

    /** `true`, gdy choć jedno uruchomienie się zakończyło, także z `undefined`. */
    readonly settled: ReadonlySignal<boolean>;

    /** Czy ostatnie zakończone uruchomienie zawiodło, także z błędem `undefined`. */
    readonly failed: ReadonlySignal<boolean>;

    /** Błąd ostatniego nieudanego uruchomienia albo `undefined` po udanym. */
    readonly error: ReadonlySignal<unknown>;

    /** Obietnica końca bieżącego uruchomienia, dopóki ono trwa. */
    readonly settlement: Promise<void> | undefined;

    /** Przestaje śledzić zależności i pomija wynik, który jeszcze nie dotarł. */
    dispose(): void;
  }

  /**
   * Tworzy sygnał, którego wartość daje funkcja synchroniczna lub asynchroniczna.
   * Zmiana zależności odczytanych synchronicznie uruchamia obliczenie od nowa.
   * Ostatnia poprawna wartość pozostaje, gdy nowe uruchomienie trwa lub zawiedzie.
   *
   * Funkcja eksperymentalna.
   */
  export function asyncComputed<T>(
    fn: AsyncComputedFn<T>,
    options?: SignalOptions<T | undefined>,
  ): AsyncComputedSignal<T>;

  export {};
}

/**
 * Sygnały w Preakcie. Komponent, który odczyta `sygnal.value`, renderuje się po
 * jego zmianie. Sygnał wstawiony w JSX bez `.value` aktualizuje sam tekst lub
 * atrybut, bez renderowania komponentu.
 */
declare module "@preact/signals" {
  import type {
    AsyncComputedFn,
    AsyncComputedSignal,
    EffectOptions,
    Model,
    ModelConstructor,
    ReadonlySignal,
    Signal,
    SignalOptions,
  } from "@preact/signals-core";

  export {
    action,
    asyncComputed,
    batch,
    computed,
    createModel,
    effect,
    Signal,
    signal,
    untracked,
  } from "@preact/signals-core";
  export type {
    AsyncComputedFn,
    AsyncComputedSignal,
    Model,
    ModelConstructor,
    ModelFactory,
    ReadonlySignal,
  } from "@preact/signals-core";

  /**
   * Tworzy sygnał należący do komponentu. Przy kolejnych renderowaniach zwraca ten
   * sam sygnał.
   *
   * @param value Wartość początkowa.
   * @param options Opcje.
   */
  export function useSignal<T>(value: T, options?: SignalOptions<T>): Signal<T>;
  export function useSignal<T = undefined>(): Signal<T | undefined>;

  /**
   * Tworzy sygnał wyliczany, należący do komponentu.
   *
   * @param compute Funkcja, która wylicza wartość.
   * @param options Opcje.
   */
  export function useComputed<T>(
    compute: () => T,
    options?: SignalOptions<T>,
  ): ReadonlySignal<T>;

  /** Opcje {@link useAsyncComputed}. */
  export interface UseAsyncComputedOptions<T>
    extends SignalOptions<T | undefined> {
    /** Zgłasza bieżący błąd podczas renderowania. Domyślnie `true`. */
    throwOnError?: boolean;

    /**
     * Wstrzymuje komponent, dopóki obliczenie utworzone poza nim nie ma wartości.
     * Obliczenie utworzone przez sam hook nie może wstrzymać pierwszego
     * renderowania, bo stan hooków wstrzymanego komponentu przepada. Domyślnie
     * `false`.
     */
    suspend?: boolean;
  }

  type OwnedAsyncComputedOptions<T> =
    & Omit<UseAsyncComputedOptions<T>, "suspend">
    & { suspend?: false };

  /** Tworzy obliczenie asynchroniczne, które istnieje tak długo jak komponent. */
  export function useAsyncComputed<T>(
    compute: AsyncComputedFn<T>,
    options?: OwnedAsyncComputedOptions<T>,
  ): AsyncComputedSignal<T>;

  /** Obserwuje obliczenie asynchroniczne utworzone poza komponentem, np. w modelu. */
  export function useAsyncComputed<T>(
    instance: AsyncComputedSignal<T>,
    options?: UseAsyncComputedOptions<T>,
  ): AsyncComputedSignal<T>;

  /**
   * Efekt reagujący na zmiany sygnałów, kończony razem z komponentem.
   *
   * @param cb Treść efektu; może zwrócić funkcję sprzątającą.
   * @param options Opcje.
   */
  export function useSignalEffect(
    cb: () => void | (() => void),
    options?: EffectOptions,
  ): void;

  /**
   * Tworzy model należący do komponentu i kończy jego efekty razem z nim.
   *
   * @param factory Klasa z `createModel` albo funkcja, która zwraca model.
   */
  export function useModel<TModel>(
    factory: ModelConstructor<TModel, []> | (() => Model<TModel>),
  ): Model<TModel>;

  export {};
}

/** Dodatki do sygnałów: warunek i lista jako komponenty. */
declare module "@preact/signals/utils" {
  import type { ReadonlySignal, Signal } from "@preact/signals-core";
  import type { ComponentChildren } from "preact";

  interface ShowProps<T = boolean> {
    /** Warunek: sygnał albo funkcja. */
    when: Signal<T> | ReadonlySignal<T> | (() => T);

    /** Treść pokazywana, gdy warunek nie jest spełniony. */
    fallback?: ComponentChildren | (() => ComponentChildren);

    /** Treść pokazywana, gdy warunek jest spełniony; może być funkcją wartości. */
    children:
      | ComponentChildren
      | ((value: NonNullable<T>) => ComponentChildren);
  }

  /** Pokazuje dzieci, gdy `when` ma wartość prawdziwą. */
  export function Show<T = boolean>(
    props: ShowProps<T>,
  ): ComponentChildren | null;

  type ForEach<T> =
    | ReadonlyArray<T>
    | Signal<ReadonlyArray<T>>
    | ReadonlySignal<ReadonlyArray<T>>;

  interface ForProps<T> {
    /** Lista, sygnał z listą albo funkcja, która zwraca jedno z nich. */
    each: ForEach<T> | (() => ForEach<T>);

    /** Treść pokazywana przy pustej liście. */
    fallback?: ComponentChildren | (() => ComponentChildren);

    /** Klucz elementu. Bez tej funkcji kluczem jest numer pozycji. */
    getKey?: (item: T, index: number) => string | number;

    /** Treść jednego elementu listy. */
    children: (value: T, index: number) => ComponentChildren;
  }

  /** Wyświetla listę i zachowuje gotowe elementy, których wartość się nie zmieniła. */
  export function For<T>(props: ForProps<T>): ComponentChildren | null;

  /** Sygnał, który przy każdym renderowaniu przyjmuje wartość podaną w argumencie. */
  export function useLiveSignal<T>(value: T): Signal<T>;

  /** Sygnał, którego można użyć jako `ref`: pole `current` to inna nazwa `value`. */
  export function useSignalRef<T>(value: T): Signal<T> & { current: T };

  export {};
}
