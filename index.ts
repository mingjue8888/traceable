
export interface Traceable<T extends object> {
    add: <K extends string, E>(key: K, findClue: (x: T) => E | Promise<E>) => Traceable<T & Record<K, E>>;
    guard: (f: (x: T) => boolean, orError: (x: T) => Error) => Traceable<T>;
    merge: <E extends object>(f: (x: T) => E) => Traceable<E>;
    trace: () => Promise<T>;
}

export const Traceable = <T extends object>(getData: Promise<T>): Traceable<T> => ({
    add: <K extends string, E>(key: K, findClue: (x: T) => E | Promise<E>): Traceable<T & Record<K, E>> =>
        Traceable(getData.then(x => Promise.resolve(findClue(x))
            .then(y => ({ ...x, [key]: y }) as T & Record<K, E>))),

    guard: (f: (x: T) => boolean, orError: (x: T) => Error) =>
        Traceable(getData.then(x => f(x) ? getData : Promise.reject(orError(x)))),

    merge: <E extends object>(f: (x: T) => E) =>
        Traceable(getData.then(x => f(x))),

    trace: () => getData,
});

export function Clue<T extends object>(data: T): Traceable<T>;
export function Clue<K extends string, T extends object>(key: K, findClue: () => T | Promise<T>): Traceable<Record<K, T>>;
export function Clue<K extends string, T extends object>(x: K | T, findClue?: () => T | Promise<T>): Traceable<T | Record<K, T>> {
    return typeof x === "string"
        ? Traceable(Promise.resolve(() => findClue!()).then(y => ({ [x]: y }) as Record<K, T>))
        : Traceable(Promise.resolve(x));
}