import { procitaj, zapisi } from './pohrana';

const KLJUC = 'uvod';

/** Uvodna priča sama se pokrene samo jednom; poslije je u glavnom izborniku. */
export const uvodVidjen = (): boolean => procitaj(KLJUC) === true;

export function zapamtiUvod(): void {
  zapisi(KLJUC, true);
}
