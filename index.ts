
export interface Traceable<T extends object> {
    add: <K extends string, E>(key: K, findClue: (x: T) => E | Promise<E>) => Traceable<T & Record<K, E>>;
    guard: (f: (x: T) => boolean, orError: (x: T) => Error) => Traceable<T>;
    merge: <E extends object>(f: (x: T) => E) => Traceable<E>;
    trace: () => Promise<T>;
}

export const Traceable = <T extends object>(p: Promise<T>): Traceable<T> => ({
    add: <K extends string, E>(key: K, findClue: (x: T) => E | Promise<E>): Traceable<T & Record<K, E>> =>
        Traceable(p.then(x => Promise.resolve(findClue(x))
            .then(y => ({ ...x, [key]: y }) as T & Record<K, E>))),

    guard: (f: (x: T) => boolean, orError: (x: T) => Error) =>
        Traceable(p.then(x => f(x) ? p : Promise.reject(orError(x)))),

    merge: <E extends object>(f: (x: T) => E) =>
        Traceable(p.then(x => f(x))),

    trace: () => p,
});

export function Clue<T extends object>(x: T): Traceable<T>;
export function Clue<K extends string, T extends object>(key: K, f: () => T | Promise<T>): Traceable<Record<K, T>>;
export function Clue<K extends string, T extends object>(x: K | T, f?: () => T | Promise<T>): Traceable<T | Record<K, T>> {
    return typeof x === "string"
        ? Traceable(Promise.resolve(() => f!()).then(y => ({ [x]: y }) as Record<K, T>))
        : Traceable(Promise.resolve(x));
}