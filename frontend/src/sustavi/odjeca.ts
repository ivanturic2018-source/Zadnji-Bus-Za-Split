import podaci from '../podaci/odjeca.json';
import { procitaj, zapisi } from './pohrana';
import { ucitajZbirku } from './zbirka';

const KLJUC = 'odjeca';

export interface Odjeca {
  id: string;
  naziv: string;
  opis: string;
  /** Završetak koji je otključava; bez njega je dostupna od početka. */
  zavrsetak?: string;
}

export const ODJECA: readonly Odjeca[] = podaci.stavke;

/** Otključava se iz već skupljenih završetaka, pa vrijede i oni od prije. */
export function otkljucana({ zavrsetak }: Odjeca): boolean {
  return !zavrsetak || ucitajZbirku().zavrseci.includes(zavrsetak);
}

export const odjecaZa = (zavrsetak: string): Odjeca | undefined => ODJECA.find((o) => o.zavrsetak === zavrsetak);

/** Što Mate trenutno nosi; nepoznat ili zaključan zapis znači običnu odjeću. */
export function odabrana(): string {
  const zapis = procitaj(KLJUC);
  return ODJECA.find((o) => o.id === zapis && otkljucana(o))?.id ?? ODJECA[0]!.id;
}

export function zapamtiOdjecu(id: string): void {
  zapisi(KLJUC, id);
}
